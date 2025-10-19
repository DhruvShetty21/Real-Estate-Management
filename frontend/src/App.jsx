import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import PropertyList from './pages/PropertyList';
import PropertyDetails from './pages/PropertyDetails';
import AddProperty from './pages/AddProperty';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MortgageCalculator from './pages/MortgageCalculator';

export default function App(){
  return (
    <Routes>
      <Route path='/' element={<Home/>} />
      <Route path='/properties' element={<PropertyList/>} />
      <Route path='/property/:id' element={<PropertyDetails/>} />
      <Route path='/add-property' element={<AddProperty/>} />
      <Route path='/login' element={<Login/>} />
      <Route path='/register' element={<Register/>} />
      <Route path='/dashboard' element={<Dashboard/>} />
      <Route path='/calculator' element={<MortgageCalculator/>} />
    </Routes>
  );
}
