import { Routes, Route, Link } from 'react-router-dom'; import Layout from './components/Layout'; import Guard from './components/Guard'; import Home from './pages/Home'; import Explore from './pages/Explore'; import Login from './pages/Login';
import CarDetails from './pages/CarDetails'; import Sell from './pages/Sell'; import Dashboard from './pages/Dashboard'; import Favorites from './pages/Favorites'; import Admin from './pages/Admin'; import Splash from './pages/Splash'; import SellAI from './pages/SellAI'; import Valuation from './pages/Valuation'; import ResetPassword from './pages/ResetPassword';
export default function App() {
  return <Routes><Route element={<Layout />}><Route index element={<Home />} /><Route path="explore" element={<Explore />} /><Route path="cars/:slug" element={<CarDetails />} /><Route path="welcome" element={<Splash />} /><Route path="sell-ai" element={<SellAI />} /><Route path="valuation" element={<Valuation />} /><Route path="login" element={<Login />} /><Route path="reset-password" element={<ResetPassword />} />
    <Route element={<Guard />}><Route path="sell" element={<Sell />} /><Route path="dashboard" element={<Dashboard />} /><Route path="favorites" element={<Favorites />} /></Route>
    <Route element={<Guard roles={['admin']} />}><Route path="admin" element={<Admin />} /></Route>
    <Route path="*" element={<div className="wrap card empty">404 · <Link to="/">Home</Link></div>} /></Route></Routes>;
}
