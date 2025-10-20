import React from 'react'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import LandingPage from './pages/Landing'
import Login from './pages/Login'
import AiAppStudio from './pages/AppBuilder'
import History from './pages/History'
import Catalog from './pages/Catalog'
import ProjectView from './pages/ProjectView'
import ComponentLibrary from './pages/ComponentLibrary'
import Cart from './pages/Cart'
import './App.css'

function App(){
  return(
    <div>
      <Router>
        <Routes>
          <Route path='/' element={<LandingPage/>} />
          <Route path='/login' element={<Login/>} />
          <Route path='/AppBuilder' element={<AiAppStudio/>}/>
          <Route path='/history' element={<History/>}/>
          <Route path='/catalog' element={<Catalog/>}/>
          <Route path='/project' element={<ProjectView/>}/>
          <Route path='/project/:projectId/components' element={<ComponentLibrary/>}/>
          <Route path='/project/:projectId/cart' element={<Cart/>}/>
        </Routes>
      </Router>
    </div>
  )
}
 export default App
