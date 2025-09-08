import React from 'react'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import LandingPage from './pages/Landing'
import Login from './pages/Login'
import AiAppStudio from './pages/AppBuilder'
import './App.css'

function App(){
  return(
    <div>
      <Router>
        <Routes>
          <Route path='/' element={<LandingPage/>} />
          <Route path='/login' element={<Login/>} />
          <Route path='/AppBuilder' element={<AiAppStudio/>}/>
        </Routes>
      </Router>
    </div>
  )
}
 export default App
