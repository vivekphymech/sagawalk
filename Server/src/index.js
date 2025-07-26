const express = require('express')
const cors = require('cors')
const admin = require('firebase-admin')
const key = require('../config/firebase-service-key.json')
const axios = require('axios')
const { GoogleGenerativeAI } = require('@google/generative-ai');
const system_prompt = require('./systemprompt')
const app = express();
const genAI = new GoogleGenerativeAI("AIzaSyAbWJy4HVApIaa31QLdy4d2VgG4B_svDUY");

app.use(cors());
app.use(express.json())
admin.initializeApp({
  credential: admin.credential.cert(key)
})

const authhandler = async(req,res,next) =>{
  const token = req.headers.authorization.split(' ')[1]; // Fixed: space instead of empty string
  try{
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded
    next();
  }catch(err){
    res.status(401).send({error: 'unauthorized'})
  }
}

app.post('/api/auth', authhandler, (req,res)=>{
   res.send({message:`Welcome to sagawalk ${req.user.name}`})
})

app.post('/api/prompt', async(req,res)=> {
  try {
    const prompt = req.body.prompt;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }
    
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: system_prompt 
    });
    
    const response = await model.generateContent({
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
    
    let fullResponse = '';
    for await (const chunk of response) {
      console.log(chunk.text()); 
      fullResponse += chunk.text();
    }
    
    res.json({ message: fullResponse }); 
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
})

app.listen(5000, ()=> console.log("server is running at localhost:5000"))