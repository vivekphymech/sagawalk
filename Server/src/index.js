const express = require('express')
const cors = require('cors')
const admin = require('firebase-admin')
const key = require('../config/firebase-service-key.json')
const axios = require('axios')
const { GoogleGenerativeAI } = require('@google/generative-ai');
const system_prompt = require('./systemprompt')
const E2BManager = require('../parser/e2binteg')
const MessageProcessor = require('../parser/messageProcessor')
const AIContextManager = require('../context/AIContextManager')
const ContextAwareMessageProcessor = require('../context/ContextAwareMessageProcessor')
const ContextAwareE2BManager = require('../context/ContextAwareE2BManager')
const contextRoutes = require('../routes/contextRoutes')
const app = express();
const genAI = new GoogleGenerativeAI("AIzaSyAbWJy4HVApIaa31QLdy4d2VgG4B_svDUY");

// Store active sandbox instances
const activeSandboxes = new Map();
const chatHistories = new Map();

app.use(cors());
app.use(express.json())
admin.initializeApp({
  credential: admin.credential.cert(key)
})

// Initialize global context manager
const globalContextManager = new AIContextManager();

// Add context-aware routes
app.use('/api/context', contextRoutes);

const authhandler = async(req,res,next) =>{
  console.log('Attempting to authenticate user...');
  const token = req.headers.authorization.split(' ')[1]; // Fixed: space instead of empty string
  try{
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded
    console.log(`Authentication successful for user: ${req.user.name}`);
    next();
  }catch(err){
    console.error('Authentication failed:', err);
    res.status(401).send({error: 'unauthorized'})
  }
}

app.post('/api/auth', authhandler, (req,res)=>{
   console.log(`Responding to auth request for user: ${req.user.name}`);
   res.status(200).json({message:`Welcome to sagawalk ${req.user.name}`})
})

// API endpoint to get files from sandbox
app.get('/api/files/:requestId', async (req, res) => {
  const requestId = req.params.requestId;
  console.log(`[API] Getting files for request: ${requestId}`);
  
  try {
    const e2bManager = activeSandboxes.get(requestId);
    
    if (!e2bManager || !e2bManager.sandbox) {
      return res.status(404).json({ error: 'Sandbox not found or no longer active' });
    }
    
    // First, let's see what's in /home/user/
    console.log(`[API] Exploring /home/user/ directory for request ${requestId}`);
    const lsResult = await e2bManager.sandbox.commands.run('ls -la /home/user/');
    console.log(`[API] Directory contents:`, lsResult.stdout);
    
    // Get app files, excluding node_modules and other dependency folders
    const findResult = await e2bManager.sandbox.commands.run('find /home/user -type f \\( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.json" -o -name "*.css" -o -name "*.html" -o -name "*.md" \\) | grep -v node_modules | grep -v "\.git" | grep -v "\.expo" | grep -v "\.npm" | head -50');
    
    console.log(`[API] Find command result:`, findResult.stdout);
    console.log(`[API] Find command stderr:`, findResult.stderr);
    
    if (!findResult.stdout || findResult.stdout.trim() === '') {
      console.log(`[API] No files found with find command, trying alternative approach`);
      
      // Try to get files from main app folders directly
      const altResult = await e2bManager.sandbox.commands.run('find /home/user/ -maxdepth 3 -type f \\( -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.json" \\) ! -path "*/node_modules/*" 2>/dev/null');
      console.log(`[API] Alternative find result:`, altResult.stdout);
      
      if (!altResult.stdout || altResult.stdout.trim() === '') {
        return res.json({ 
          files: [], 
          debug: { 
            lsOutput: lsResult.stdout,
            findOutput: findResult.stdout,
            findStderr: findResult.stderr,
            altOutput: altResult.stdout 
          }
        });
      }
      var filePaths = altResult.stdout.trim().split('\n').filter(path => path.length > 0);
    } else {
      var filePaths = findResult.stdout.trim().split('\n').filter(path => path.length > 0);
    }
    
    console.log(`[API] Found ${filePaths.length} files:`, filePaths);
    const files = [];
    
    // Read content of each file
    for (const filePath of filePaths) {
      try {
        const content = await e2bManager.sandbox.files.read(filePath);
        files.push({
          path: filePath,
          name: filePath.split('/').pop(),
          content: content,
          size: content.length
        });
      } catch (readError) {
        console.warn(`Could not read file ${filePath}:`, readError.message);
        files.push({
          path: filePath,
          name: filePath.split('/').pop(),
          content: `// Error reading file: ${readError.message}`,
          size: 0,
          error: true
        });
      }
    }
    
    console.log(`[API] Retrieved ${files.length} files for request ${requestId}`);
    res.json({ files });
    
  } catch (error) {
    console.error(`[API] Error getting files for request ${requestId}:`, error);
    res.status(500).json({ error: 'Failed to retrieve files', details: error.message });
  }
})

// Context-aware streaming endpoint
app.post('/api/stream-context', async(req, res) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  console.log(`[STREAM-CONTEXT-${requestId}] Received new context-aware streaming request`);
  
  // Set up Server-Sent Events
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });
  
  let e2bparse = null;
  
  try {
    const { prompt, sessionId, includeFullContext = true } = req.body;
    
    if (!prompt) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Prompt is required', requestId })}\n\n`);
      res.end();
      return;
    }
    
    if (!sessionId) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Session ID is required for context-aware chat', requestId })}\n\n`);
      res.end();
      return;
    }
    
    console.log(`[STREAM-CONTEXT-${requestId}] Processing context-aware prompt for session: ${sessionId}`);
    
    // Send initial status
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Loading conversation context...', requestId })}\n\n`);
    
    // Store user message in context
    await globalContextManager.addConversationMessage(sessionId, {
      role: 'user',
      content: prompt
    });
    
    // Build context-aware prompt
    const contextPrompt = await globalContextManager.buildContextPrompt(
      sessionId, 
      prompt,
      {
        historyLimit: includeFullContext ? 20 : 5,
        executionLimit: includeFullContext ? 10 : 3
      }
    );
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Initializing AI model with context...', requestId })}\n\n`);
    
    // Initialize Generative AI Model with enhanced system prompt
    const enhancedSystemPrompt = system_prompt + 
      `\n\nIMPORTANT: You have full context awareness including previous conversations, ` +
      `current code state, and execution history. Use this context to provide better, ` +
      `more informed responses. When making changes, always consider existing code and previous errors.`;
    
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: enhancedSystemPrompt
    });
    
    // Get or create E2B Manager - reuse existing sandbox if available
    const existingSession = activeSandboxes.get(sessionId);
    
    if (existingSession && existingSession.sandbox) {
        res.write(`data: ${JSON.stringify({ type: 'status', message: 'Reusing existing development environment...', requestId })}\n\n`);
        e2bparse = existingSession;
        console.log(`[STREAM-CONTEXT-${requestId}] Reusing existing E2B session for ${sessionId}`);
    } else {
        res.write(`data: ${JSON.stringify({ type: 'status', message: 'Setting up context-aware development environment...', requestId })}\n\n`);
        
        e2bparse = new ContextAwareE2BManager(globalContextManager, sessionId);
        await e2bparse.startSandbox();
        
        // Check if we need to restore previous code state
        const existingContext = globalContextManager.getContext(sessionId);
        if (existingContext && existingContext.currentCodeState.size > 0) {
            res.write(`data: ${JSON.stringify({ type: 'status', message: `Restoring ${existingContext.currentCodeState.size} files from previous session...`, requestId })}\n\n`);
            await e2bparse.restoreCodeState();
        }
        
        // Store the new E2B manager
        activeSandboxes.set(sessionId, e2bparse);
        console.log(`[STREAM-CONTEXT-${requestId}] Created new E2B session for ${sessionId}`);
    }
    
    // Set up context-aware message processor
    const messageProcessor = new ContextAwareMessageProcessor(
      globalContextManager,
      sessionId,
      {
        captureAll: true,
        storeCodeChanges: true,
        storeExecutions: true
      }
    );
    
    // Listen for text chunks from message processor
    messageProcessor.on('textChunk', (text) => {
      res.write(`data: ${JSON.stringify({ type: 'text', content: text.trim(), requestId })}\n\n`);
    });
    
    // Listen for XML processing events from message processor
    messageProcessor.on('xmlProcessing', ({ type, filePath }) => {
      const message = messageProcessor.getProcessingMessage(type, filePath);
      res.write(`data: ${JSON.stringify({ type: 'processing', message, processingType: type, filePath, requestId })}\n\n`);
    });
    
    // Listen for processing events from the artifact processor
    e2bparse.parser.on('processing', ({ type, message, filePath, command }) => {
      res.write(`data: ${JSON.stringify({ type: 'processing', message, processingType: type, filePath, command, requestId })}\n\n`);
    });
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Generating context-aware response...', requestId })}\n\n`);
    
    // Generate content stream with context
    const response = await model.generateContentStream({
      contents: [{ role: "user", parts: [{ text: contextPrompt }] }],
      generationConfig: {
        maxOutputTokens: 8000,
        temperature: 0.1,
      },
    });
    
    // Process stream
    const stream = response.stream;
    let chunkCount = 0;
    let modelResponse = '';
    
    for await (const chunk of stream) {
      const chunkText = chunk.text();
      modelResponse += chunkText;
      chunkCount++;
      
      // Process chunk through context-aware message processor
      await messageProcessor.processChunk(chunkText);
      
      // Also process through E2B for actual file operations
      await e2bparse.processChunk(chunkText);
    }
    
    // Finalize message processing
    await messageProcessor.finalize();
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Starting your app...', requestId })}\n\n`);
    
    // Start Expo
    const thexpourl = await e2bparse.startExpoAndGetUrl();
    
    console.log(`[STREAM-CONTEXT-${requestId}] Expo URL received: ${thexpourl}`);
    
    // Get final context stats
    const contextStats = globalContextManager.getContextStats(sessionId);
    
    // Send completion with context info
    res.write(`data: ${JSON.stringify({ 
      type: 'complete', 
      expoUrl: thexpourl, 
      requestId, 
      sessionId,
      contextStats,
      message: 'Your context-aware app is ready! 🎉' 
    })}\n\n`);
    
    // Store the sandbox instance for later file access (use sessionId for persistence)
    activeSandboxes.set(sessionId, e2bparse);
    // Also store by requestId for backward compatibility with file access endpoint
    activeSandboxes.set(requestId, e2bparse);
    
    const totalDuration = Date.now() - startTime;
    console.log(`[STREAM-CONTEXT-${requestId}] Context-aware request completed successfully in ${totalDuration}ms`);
    
  } catch (error) {
    console.error(`[STREAM-CONTEXT-${requestId}] Error in context-aware streaming endpoint:`, error);
    
    res.write(`data: ${JSON.stringify({ 
      type: 'error', 
      message: 'Sorry, there was an error generating your context-aware app. Please try again.', 
      details: error.message, 
      requestId 
    })}\n\n`);
    
    // Cleanup E2B sandbox on error
    if (e2bparse && e2bparse.sandbox) {
      try {
        await e2bparse.stopSandbox();
      } catch (cleanupError) {
        console.error(`[STREAM-CONTEXT-${requestId}] Error during cleanup:`, cleanupError);
      }
    }
  }
  
  res.end();
});

// Original streaming endpoint (kept for backward compatibility)
app.post('/api/stream-prompt', async(req, res) => {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  console.log(`[STREAM-${requestId}] Received new streaming prompt request`);
  
  // Set up Server-Sent Events
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });
  
  let e2bparse = null;
  
  try {
    const prompt = req.body.prompt;
    
    if (!prompt) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Prompt is required', requestId })}\n\n`);
      res.end();
      return;
    }
    
    console.log(`[STREAM-${requestId}] Processing prompt: "${prompt.substring(0, 50)}..."`);
    
    // Send initial status
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Initializing AI model...', requestId })}\n\n`);
    
    // Initialize Generative AI Model
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: system_prompt 
    });
    
    // Initialize E2B Manager
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Setting up development environment...', requestId })}\n\n`);
    
    e2bparse = new E2BManager();
    await e2bparse.startSandbox();
    
    // Set up message processor for text/XML separation
    const messageProcessor = new MessageProcessor();
    
    // Listen for text chunks from message processor
    messageProcessor.on('textChunk', (text) => {
      res.write(`data: ${JSON.stringify({ type: 'text', content: text.trim(), requestId })}\n\n`);
    });
    
    // Listen for XML processing events from message processor
    messageProcessor.on('xmlProcessing', ({ type, filePath }) => {
      const message = messageProcessor.getProcessingMessage(type, filePath);
      res.write(`data: ${JSON.stringify({ type: 'processing', message, processingType: type, filePath, requestId })}\n\n`);
    });
    
    // Listen for processing events from the artifact processor
    e2bparse.parser.on('processing', ({ type, message, filePath, command }) => {
      res.write(`data: ${JSON.stringify({ type: 'processing', message, processingType: type, filePath, command, requestId })}\n\n`);
    });
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Generating your app with AI...', requestId })}\n\n`);
    
    const history = chatHistories.get(requestId) || [];
    // Generate content stream
    const response = await model.generateContentStream({
      contents: [...history, { role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: 8000,
        temperature: 0.1,
      },
    });
    
    // Process stream
    const stream = response.stream;
    let chunkCount = 0;
    let modelResponse = '';
    
    for await (const chunk of stream) {
      const chunkText = chunk.text();
      modelResponse += chunkText;
      chunkCount++;
      
      // Process chunk through message processor for text/XML separation
      messageProcessor.processChunk(chunkText);
      
      // Also process through E2B for actual file operations
      await e2bparse.processChunk(chunkText);
    }
    
    // Finalize message processing
    messageProcessor.finalize();

    // Update chat history
    const newHistory = [...history, { role: "user", parts: [{ text: prompt }] }, { role: "model", parts: [{ text: modelResponse }] }];
    chatHistories.set(requestId, newHistory);
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Starting your app...', requestId })}\n\n`);
    
    // Start Expo
    const thexpourl = await e2bparse.startExpoAndGetUrl();
    
    console.log(`[STREAM-${requestId}] Expo URL received: ${thexpourl}`);
    
    // Send completion
    res.write(`data: ${JSON.stringify({ type: 'complete', expoUrl: thexpourl, requestId, message: 'Your app is ready! 🎉' })}\n\n`);
    
    // Store the sandbox instance for later file access
    activeSandboxes.set(requestId, e2bparse);
    
    const totalDuration = Date.now() - startTime;
    console.log(`[STREAM-${requestId}] Request completed successfully in ${totalDuration}ms`);
    
  } catch (error) {
    console.error(`[STREAM-${requestId}] Error in streaming endpoint:`, error);
    
    res.write(`data: ${JSON.stringify({ type: 'error', message: 'Sorry, there was an error generating your app. Please try again.', details: error.message, requestId })}\n\n`);
    
    // Cleanup E2B sandbox on error
    if (e2bparse && e2bparse.sandbox) {
      try {
        await e2bparse.stopSandbox();
      } catch (cleanupError) {
        console.error(`[STREAM-${requestId}] Error during cleanup:`, cleanupError);
      }
    }
  }
  
  res.end();
});

app.post('/api/prompt', async(req,res)=> {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  console.log(`[API-${requestId}] Received new prompt request at ${new Date(startTime).toISOString()}`);
  
  let e2bparse = null;
  
  try {
    const prompt = req.body.prompt;
    
    if (!prompt) {
      console.log(`[API-${requestId}] Prompt is missing from the request.`);
      return res.status(400).json({ error: 'Prompt is required', requestId });
    }
    console.log(`[API-${requestId}] Received prompt: "${prompt.substring(0, 50)}..." (${prompt.length} characters)`);
    
    // Initialize Generative AI Model
    const modelInitStart = Date.now();
    console.log(`[API-${requestId}] Initializing generative model...`);
    
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: system_prompt 
    });
    
    const modelInitDuration = Date.now() - modelInitStart;
    console.log(`[API-${requestId}] Generative model initialized in ${modelInitDuration}ms`);

    // Initialize E2B Manager
    const e2bInitStart = Date.now();
    console.log(`[API-${requestId}] Creating E2B Manager...`);
    
    e2bparse = new E2BManager();
    
    console.log(`[API-${requestId}] Starting E2B sandbox...`);
    await e2bparse.startSandbox();
    
    const e2bInitDuration = Date.now() - e2bInitStart;
    console.log(`[API-${requestId}] E2B sandbox started successfully in ${e2bInitDuration}ms`);
    
    // Generate content stream
    const streamStart = Date.now();
    console.log(`[API-${requestId}] Calling generative model...`);
    
    const response = await model.generateContentStream({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        maxOutputTokens: 8000,
        temperature: 0.1,
      },
    });
    
    const streamInitDuration = Date.now() - streamStart;
    console.log(`[API-${requestId}] Stream initialized in ${streamInitDuration}ms`);
    
    // Process stream
    const stream = response.stream;
    console.log(`[API-${requestId}] Processing stream from generative model...`);
    
    let chunkCount = 0;
    let totalChunkSize = 0;
    const processingStart = Date.now();
    
    for await (const chunk of stream) {
      const chunkText = chunk.text();
      chunkCount++;
      totalChunkSize += chunkText.length;
      
      console.log(`[API-${requestId}] Processing chunk ${chunkCount}: ${chunkText.length} characters`);
      await e2bparse.processChunk(chunkText);
    }
    
    const processingDuration = Date.now() - processingStart;
    console.log(`[API-${requestId}] Finished processing ${chunkCount} chunks (${totalChunkSize} total characters) in ${processingDuration}ms`);
    
    // Start Expo
    const expoStart = Date.now();
    console.log(`[API-${requestId}] Starting Expo and getting URL...`);
    
    const thexpourl = await e2bparse.startExpoAndGetUrl();
    
    const expoDuration = Date.now() - expoStart;
    const totalDuration = Date.now() - startTime;
    
    console.log(`[API-${requestId}] Expo started in ${expoDuration}ms`);
    console.log(`[API-${requestId}] Expo URL received: ${thexpourl}`);
    console.log(`[API-${requestId}] Request completed successfully in ${totalDuration}ms`);
    
    // Store the sandbox instance for later file access
    activeSandboxes.set(requestId, e2bparse);
    
    res.json({
      thexpourl,
      requestId,
      performance: {
        totalDuration,
        modelInit: modelInitDuration,
        e2bInit: e2bInitDuration,
        streamInit: streamInitDuration,
        processing: processingDuration,
        expoStart: expoDuration,
        chunksProcessed: chunkCount,
        totalChunkSize
      }
    });

  } catch (error) {
    const errorTime = Date.now();
    const errorDuration = errorTime - startTime;
    
    console.error(`[API-${requestId}] Error in /api/prompt after ${errorDuration}ms:`, {
      error: error.message,
      stack: error.stack,
      timestamp: new Date(errorTime).toISOString(),
      requestId
    });
    
    // Cleanup E2B sandbox on error
    if (e2bparse && e2bparse.sandbox) {
      try {
        console.log(`[API-${requestId}] Cleaning up E2B sandbox due to error...`);
        await e2bparse.stopSandbox();
        console.log(`[API-${requestId}] E2B sandbox cleaned up successfully`);
      } catch (cleanupError) {
        console.error(`[API-${requestId}] Error during E2B cleanup:`, cleanupError);
      }
    }
    
    res.status(500).json({ 
      error: 'Internal server error', 
      details: error.message,
      requestId,
      duration: errorDuration
    });
  }
})

app.listen(5000, ()=> console.log("server is running at localhost:5000"))