import React from 'react';
import Navbar from '../components/Navbar';

export default function PropertyDetails(){
  return (
    <div>
      <Navbar />
      <main style={{padding:'1rem'}}>
        <h2>Property Details</h2>
        <p>Full property info will be shown here.</p>
      </main>
    </div>
  );
}
