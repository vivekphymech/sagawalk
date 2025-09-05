const express = require('express')
const cors = require('cors')
const admin = require('firebase-admin')
const key = require('../config/firebase-service-key.json')
const axios = require('axios')
const { GoogleGenerativeAI } = require('@google/generative-ai');
const system_prompt = require('./systemprompt')
const E2BManager = require('../parser/e2binteg')
const app = express();
const genAI = new GoogleGenerativeAI("AIzaSyAbWJy4HVApIaa31QLdy4d2VgG4B_svDUY");

app.use(cors());
app.use(express.json())
admin.initializeApp({
  credential: admin.credential.cert(key)
})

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
   res.send({message:`Welcome to sagawalk ${req.user.name}`})
})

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