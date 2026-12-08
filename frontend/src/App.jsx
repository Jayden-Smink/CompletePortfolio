import { Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Projects from './pages/Projects'
import Blogposts from './pages/Blogposts'

function ProjectDetail() {
  return <h1>Projectdetails</h1>
}

function BlogpostDetail() {
  return <h1>Blogpostdetails</h1>
}

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/blogposts" element={<Blogposts />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/blogposts/:id" element={<BlogpostDetail />} />
        </Routes>
      </main>

      <Footer />
    </>
  )
}

export default App