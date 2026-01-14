import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/Landing'
import Login from './pages/Login'
import History from './pages/History'
import Catalog from './pages/Catalog'
import ProjectView from './pages/ProjectView'
import AppBuilderLayout from './layouts/AppBuilderLayout'
import ComponentLibrary from './pages/ComponentLibrary'
import Cart from './pages/Cart'
import CodeView from './pages/CodeView'
import './App.css'

function App() {
  return (
    <div>
      <Router>
        <Routes>
          <Route path='/' element={<LandingPage />} />
          <Route path='/login' element={<Login />} />
          <Route path='/history' element={<History />} />
          <Route path='/catalog' element={<Catalog />} />
          <Route path='/project' element={<ProjectView />} />

          {/* Nested App Builder Routes */}
          <Route path='/AppBuilder' element={<AppBuilderLayout />}>
            <Route index element={<div />} /> {/* Empty route for default view */}
            <Route path='components' element={<ComponentLibrary />} />
            <Route path='cart' element={<Cart />} />
            <Route path='code' element={<CodeView />} />
          </Route>
        </Routes>
      </Router>
    </div>
  )
}
export default App
