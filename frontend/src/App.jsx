import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

import Home          from './pages/public/Home'
import Projects      from './pages/public/Projects'
import ProjectDetail from './pages/public/ProjectDetail'
import Contact       from './pages/public/Contact'
import CVPage        from './pages/public/CVPage'
import SkillDetail   from './pages/public/SkillDetail'

import AdminLogin    from './pages/admin/AdminLogin'
import Dashboard     from './pages/admin/Dashboard'
import AdminProjects from './pages/admin/AdminProjects'
import AdminMessages from './pages/admin/AdminMessages'
import AdminCV       from './pages/admin/AdminCV'
import AdminSkills   from './pages/admin/AdminSkills'
import AdminHome     from './pages/admin/AdminHome'
import AdminAdmins   from './pages/admin/AdminAdmins'

function PrivateRoute({ children }) {
  const { isAdmin } = useAuth()
  return isAdmin ? children : <Navigate to="/admin/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/projects"      element={<Projects />} />
          <Route path="/projects/:id"  element={<ProjectDetail />} />
          <Route path="/contact"       element={<Contact />} />
          <Route path="/cv"            element={<CVPage />} />
          <Route path="/skills/:id"    element={<SkillDetail />} />

          <Route path="/admin/login"    element={<AdminLogin />} />
          <Route path="/admin"          element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/admin/home"     element={<PrivateRoute><AdminHome /></PrivateRoute>} />
          <Route path="/admin/projects" element={<PrivateRoute><AdminProjects /></PrivateRoute>} />
          <Route path="/admin/messages" element={<PrivateRoute><AdminMessages /></PrivateRoute>} />
          <Route path="/admin/cv"       element={<PrivateRoute><AdminCV /></PrivateRoute>} />
          <Route path="/admin/skills"   element={<PrivateRoute><AdminSkills /></PrivateRoute>} />
          <Route path="/admin/admins"   element={<PrivateRoute><AdminAdmins /></PrivateRoute>} />
          <Route path="*"               element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
