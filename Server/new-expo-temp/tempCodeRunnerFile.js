const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI("AIzaSyAbWJy4HVApIaa31QLdy4d2VgG4B_svDUY");
const system_prompt = require('../src/systemprompt')


const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });





    async function oii(){
      
      try{
      const result = await model.generateContentStream(system_prompt);

      
      
      let response = ""
      for await (const chunks of result.stream){
        response += chunks.text()
        console.log(response);
      }
  
      
    } catch (error) {
      console.log( error);
    }
  }
oii();