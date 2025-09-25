const express = require('express')
const cors = require('cors')
const admin = require('firebase-admin')
const key = require('../config/firebase-service-key.json')
const axios = require('axios')
const { GoogleGenerativeAI } = require('@google/generative-ai');
const system_prompt = require('./systemprompt')
const E2BManager = require('../parser/e2binteg')
const MessageProcessor = require('../parser/messageProcessor')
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

// Initialize Firestore
const db = admin.firestore();

// Import Firestore services
const { userService, conversationService, messageService, appRecreationService, firestoreUtils } = require('../services/firestoreService');

const authhandler = async(req,res,next) =>{
  console.log('Attempting to authenticate user...');
  const token = req.headers.authorization.split(' ')[1];
  try{
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    
    // Store/update user in Firestore from auth token
    try {
      await userService.createOrUpdateUserFromAuth({
        uid: decoded.uid,
        email: decoded.email,
        displayName: decoded.name,
        photoURL: decoded.picture
      });
    } catch (firestoreError) {
      console.error('Error updating user in Firestore:', firestoreError);
      // Don't fail auth if Firestore update fails
    }
    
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

// New streaming endpoint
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
    
    // Listen for intro text from message processor
    messageProcessor.on('introText', (text) => {
      console.log(`[STREAM-${requestId}] Sending intro text:`, text.substring(0, 100) + '...');
      res.write(`data: ${JSON.stringify({ type: 'intro', content: text.trim(), requestId })}\n\n`);
    });
    
    // Listen for conclusion text from message processor
    messageProcessor.on('conclusionText', (text) => {
      console.log(`[STREAM-${requestId}] Sending conclusion text:`, text.substring(0, 100) + '...');
      res.write(`data: ${JSON.stringify({ type: 'conclusion', content: text.trim(), requestId })}\n\n`);
    });
    
    // Listen for phase transitions
    messageProcessor.on('phaseTransition', ({ from, to }) => {
      console.log(`[STREAM-${requestId}] Phase transition: ${from} → ${to}`);
      res.write(`data: ${JSON.stringify({ type: 'phase', from, to, requestId })}\n\n`);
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
    
    // Send completion with full AI response
    res.write(`data: ${JSON.stringify({ 
      type: 'complete', 
      expoUrl: thexpourl, 
      requestId, 
      message: 'Your app is ready! 🎉',
      fullResponse: modelResponse // Send the complete AI response for storage
    })}\n\n`);
    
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

// Endpoint to recreate app from stored conversation
app.post('/api/recreate-app/:conversationId', authhandler, async (req, res) => {
  const { conversationId } = req.params;
  const userId = req.user.uid;
  const requestId = `recreate_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startTime = Date.now();
  
  console.log(`[RECREATE-${requestId}] Starting app recreation for conversation: ${conversationId}`);
  
  // Set up Server-Sent Events for real-time updates
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Cache-Control'
  });
  
  let e2bparse = null;
  
  try {
    // Check if user owns the conversation
    const ownsConversation = await firestoreUtils.verifyConversationOwnership(conversationId, userId);
    if (!ownsConversation) {
      res.write(`data: ${JSON.stringify({ type: 'error', message: 'Unauthorized: You do not own this conversation', requestId })}\n\n`);
      res.end();
      return;
    }
    
    // Check for cached recreation first
    const cachedRecreation = await appRecreationService.getCachedRecreation(conversationId);
    if (cachedRecreation) {
      console.log(`[RECREATE-${requestId}] Using cached recreation`);
      res.write(`data: ${JSON.stringify({ 
        type: 'complete', 
        expoUrl: cachedRecreation.currentSandbox.expoUrl, 
        requestId, 
        message: 'App recreated from cache! 🚀',
        fromCache: true
      })}\n\n`);
      res.end();
      return;
    }
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Loading conversation history...', requestId })}\n\n`);
    
    // Get conversation and AI responses for recreation
    const recreationData = await appRecreationService.recreateAppFromConversation(conversationId, userId);
    
    console.log(`[RECREATE-${requestId}] Processing ${recreationData.totalResponses} AI responses`);
    res.write(`data: ${JSON.stringify({ type: 'status', message: `Processing ${recreationData.totalResponses} messages...`, requestId })}\n\n`);
    
    // Initialize E2B Manager for recreation
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Setting up development environment...', requestId })}\n\n`);
    
    e2bparse = new E2BManager();
    await e2bparse.startSandbox();
    
    // Set up message processor for text/XML separation
    const messageProcessor = new MessageProcessor();
    
    // Listen for processing events
    e2bparse.parser.on('processing', ({ type, message, filePath, command }) => {
      res.write(`data: ${JSON.stringify({ type: 'processing', message, processingType: type, filePath, command, requestId })}\n\n`);
    });
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Recreating app from conversation...', requestId })}\n\n`);
    
    // Process all AI responses to recreate the app
    for (const aiResponse of recreationData.aiResponses) {
      await e2bparse.processChunk(aiResponse);
    }
    
    res.write(`data: ${JSON.stringify({ type: 'status', message: 'Installing dependencies...', requestId })}\n\n`);
    
    // Start Expo
    const thexpourl = await e2bparse.startExpoAndGetUrl();
    
    console.log(`[RECREATE-${requestId}] Expo URL received: ${thexpourl}`);
    
    // Store recreation result in cache
    await appRecreationService.storeRecreationResult(conversationId, {
      userId,
      expoUrl: thexpourl,
      requestId,
      totalResponses: recreationData.totalResponses,
      buildTime: Date.now() - startTime
    });
    
    // Store the sandbox instance for later file access
    activeSandboxes.set(requestId, e2bparse);
    
    const totalDuration = Date.now() - startTime;
    console.log(`[RECREATE-${requestId}] App recreation completed successfully in ${totalDuration}ms`);
    
    // Send completion
    res.write(`data: ${JSON.stringify({ 
      type: 'complete', 
      expoUrl: thexpourl, 
      requestId, 
      message: `App recreated successfully! 🎉 (${Math.round(totalDuration/1000)}s)` 
    })}\n\n`);
    
  } catch (error) {
    console.error(`[RECREATE-${requestId}] Error in app recreation:`, error);
    
    res.write(`data: ${JSON.stringify({ 
      type: 'error', 
      message: 'Sorry, there was an error recreating your app. Please try again.', 
      details: error.message, 
      requestId 
    })}\n\n`);
    
    // Cleanup E2B sandbox on error
    if (e2bparse && e2bparse.sandbox) {
      try {
        await e2bparse.stopSandbox();
      } catch (cleanupError) {
        console.error(`[RECREATE-${requestId}] Error during cleanup:`, cleanupError);
      }
    }
  }
  
  res.end();
});

// Endpoint to get user's conversations
app.get('/api/conversations', authhandler, async (req, res) => {
  console.log('📄 [API] Getting conversations for user:', req.user.uid);
  try {
    const userId = req.user.uid;
    const db = admin.firestore();
    
    // Use simpler query without orderBy to avoid composite index requirement
    console.log('📄 [API] Querying conversations collection...');
    const conversationsQuery = await db.collection('conversations')
      .where('userId', '==', userId)
      .get();
    
    console.log('📄 [API] Query returned', conversationsQuery.size, 'conversations');
    
    const conversations = [];
    conversationsQuery.forEach((doc) => {
      const data = doc.data();
      conversations.push({ id: doc.id, ...data });
      console.log('📄 [API] Found conversation:', {
        id: doc.id,
        title: data.title,
        createdAt: data.createdAt?.toDate?.(),
        messageCount: data.messageCount,
        hasGeneratedApp: data.hasGeneratedApp
      });
    });
    
    // Sort on the server side after fetching to avoid index requirements
    conversations.sort((a, b) => {
      const aTime = a.updatedAt?.toDate?.() || a.updatedAt || 0;
      const bTime = b.updatedAt?.toDate?.() || b.updatedAt || 0;
      return bTime - aTime;
    });
    
    // Limit to 20 most recent
    const limitedConversations = conversations.slice(0, 20);
    
    console.log('📄 [API] Returning', limitedConversations.length, 'conversations to client');
    res.json({ conversations: limitedConversations });
  } catch (error) {
    console.error('❌ [API] Error getting conversations:', error);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
});

// Endpoint to get conversations with generated apps
app.get('/api/conversations/with-apps', authhandler, async (req, res) => {
  try {
    const userId = req.user.uid;
    const db = admin.firestore();
    
    // Use simpler query and filter client-side to avoid composite index requirement
    const conversationsQuery = await db.collection('conversations')
      .where('userId', '==', userId)
      .get();
    
    const allConversations = [];
    conversationsQuery.forEach((doc) => {
      const data = doc.data();
      allConversations.push({ id: doc.id, ...data });
    });
    
    // Filter for conversations with apps client-side
    const conversationsWithApps = allConversations.filter(conv => conv.hasGeneratedApp === true);
    
    // Sort by updatedAt descending
    conversationsWithApps.sort((a, b) => {
      const aTime = a.updatedAt?.toDate?.() || a.updatedAt || 0;
      const bTime = b.updatedAt?.toDate?.() || b.updatedAt || 0;
      return bTime - aTime;
    });
    
    res.json({ conversations: conversationsWithApps });
  } catch (error) {
    console.error('Error getting conversations with apps:', error);
    res.status(500).json({ error: 'Failed to get conversations with apps' });
  }
});

// Endpoint to get messages from a conversation
app.get('/api/conversations/:conversationId/messages', authhandler, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user.uid;
    const db = admin.firestore();
    
    // Verify ownership
    const conversationDoc = await db.collection('conversations').doc(conversationId).get();
    if (!conversationDoc.exists || conversationDoc.data().userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const messagesQuery = await db.collection('conversations')
      .doc(conversationId)
      .collection('messages')
      .orderBy('timestamp', 'asc')
      .get();
    
    const messages = [];
    messagesQuery.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    
    res.json({ messages });
  } catch (error) {
    console.error('Error getting conversation messages:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

app.listen(5000, ()=> console.log("server is running at localhost:5000"))
