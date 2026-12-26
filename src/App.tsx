import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import RequireAuth from './components/RequireAuth'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Categories from './pages/Categories'
import HowItWorks from './pages/HowItWorks'
import Community from './pages/Community'
import TalentProfile from './pages/TalentProfile'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="categories" element={<Categories />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="community" element={<Community />} />
        <Route path="talent/:id" element={<TalentProfile />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route
          path="dashboard/:tab?"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
