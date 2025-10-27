import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import PropertyList from './pages/PropertyList'
import PropertyDetails from './pages/PropertyDetails'
import AddProperty from './pages/AddProperty'
import MortgageCalculator from './pages/MortgageCalculator'
import Messages from './pages/Messages'
import EditProfile from './pages/EditProfile'
import MyProperties from './pages/MyProperties'
import EditProperty from './pages/EditProperty'

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/properties" element={<PropertyList />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
          <Route path="/add-property" element={<AddProperty />} />
          <Route path="/edit-property/:id" element={<EditProperty />} />
          <Route path="/mortgage-calculator" element={<MortgageCalculator />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/my-properties" element={<MyProperties />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App