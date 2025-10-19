import React from 'react';
import Navbar from '../components/Navbar';

export default function AddProperty(){
  return (
    <div>
      <Navbar />
      <main style={{padding:'1rem'}}>
        <h2>Add Property</h2>
        <p>Form to add property (protected route).</p>
      </main>
    </div>
  );
}
