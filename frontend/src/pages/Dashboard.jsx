import React from 'react';
import Navbar from '../components/Navbar';

export default function Dashboard(){
  return (
    <div>
      <Navbar />
      <main style={{padding:'1rem'}}>
        <h2>Dashboard</h2>
        <p>Your properties / favorites listed here.</p>
      </main>
    </div>
  );
}
