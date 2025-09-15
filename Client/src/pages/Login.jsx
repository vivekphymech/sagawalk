import React, { useEffect, useState } from 'react'
import { FcGoogle } from 'react-icons/fc';
import { signInWithPopup, onAuthStateChanged } from 'firebase/auth';
import {auth, authProvider} from '../firebase/firebaseconfig'
import {useNavigate} from 'react-router-dom'
import axios from 'axios'
import { userService } from '../services/firestoreService'

function Login() {
  
  const Navigator = useNavigate();
  const [user, setUser] = useState('');

  const sendTokenToBackend = async(token) => {
     try{
      console.log('Sending token to backend...');
      
      const res = await axios.post('http://localhost:5000/api/auth', {},{
        headers:{
          Authorization: `Bearer ${token}`
        }
      });

      console.log('Backend response:', res.status);
      
      if(res.status === 200){
        console.log('Authentication successful, navigating to AppBuilder');
        Navigator('/AppBuilder');
      }
     } catch(err){
      console.error('Backend authentication error:', err);
      alert('Backend authentication failed. Please try again.');
     }
  }


  const handleGoogleSignin = async()=>{
    try{
      console.log('Starting Google sign-in...');
      
      const response = await signInWithPopup(auth, authProvider);
      const user = response.user;
      
      console.log('Google sign-in successful:', user.email);
      
      const token = await user.getIdToken();
      console.log('Token obtained successfully');
      
      await sendTokenToBackend(token); 
      
    }catch(err){
      console.error('Google sign-in error:', err);
      alert('Sign-in failed: ' + err.message);
    }
  }

  useEffect(()=>{
    const unsubscribe = onAuthStateChanged(auth,(user)=>{
    setUser(user)})

    return () => unsubscribe()
  }, [])

  

  return(
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
       <div className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-xl text-center space-y-6">
          <h2 className="text-2xl font-semibold">Welcome</h2>
          <p className="text-gray-500">Sign in to continue</p>
          <button  onClick = {handleGoogleSignin}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 border border-gray-300 rounded-full shadow-sm hover:shadow-md bg-white text-sm font-medium text-gray-700 transition-all duration-200 hover:bg-gray-50"
          >
            <FcGoogle  className="w-5 h-5"/>
               Sign in with Google
          </button>
          <p className="text-xs text-gray-400 mt-4">
             By signing in, you agree to our Terms and Privacy Policy.
          </p>
       </div>
     </div>
  )
} 

export default Login