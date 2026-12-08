import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'

import Projects from './pages/Projects'
import ProjectCreate from './pages/ProjectCreate'
import ProjectEdit from './pages/ProjectEdit'

import Blogposts from './pages/Blogposts'
import BlogpostCreate from './pages/BlogpostCreate'
import BlogpostEdit from './pages/BlogpostEdit'

import Register from './pages/Register'
import Login from './pages/Login'

function ProtectedRoute({ children }) {
  const roles = JSON.parse(
    localStorage.getItem('userRoles') || '[]'
  )

  const hasAccess =
    roles.includes('Editor') ||
    roles.includes('Admin')

  return hasAccess ? children : <Navigate to="/" replace />
}

function App() {
  const location = useLocation()

  const hideLayout = ['/projects/create', '/register', '/login'].includes(location.pathname)

  return (
    <>
      {!hideLayout && <Navbar />}

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/create" element={<ProtectedRoute><ProjectCreate /></ProtectedRoute>}/>
          <Route path="/projects/edit/:id" element={<ProtectedRoute><ProjectEdit /></ProtectedRoute>}/>

          <Route path="/blogposts" element={<Blogposts />} />
          <Route path="/blogposts/create" element={<ProtectedRoute><BlogpostCreate /></ProtectedRoute>}/>
          <Route path="/blogposts/edit/:id" element={<ProtectedRoute><BlogpostEdit /></ProtectedRoute>
    }
/>

          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>

      {!hideLayout && <Footer />}
    </>
  )
}

export default App