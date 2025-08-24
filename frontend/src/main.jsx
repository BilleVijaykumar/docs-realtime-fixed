import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home.jsx'
import DocPage from './pages/DocPage.jsx'
import Login from './pages/Login.jsx'
import './styles.css'
function App(){
  return (
    <BrowserRouter>
      <nav className='nav'>
        <Link to='/'>📝 Merndocs</Link>
        <div style={{marginLeft:'auto', display:'flex', gap:'.8rem'}}>
          <Link to='/login'>Login</Link>
        </div>
      </nav>
      <div className='container'>
        <Routes>
          <Route path='/' element={<Home/>} />
          <Route path='/login' element={<Login/>} />
          <Route path='/doc/:id' element={<DocPage/>} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
createRoot(document.getElementById('root')).render(<App />)
