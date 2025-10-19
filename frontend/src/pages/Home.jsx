import React from 'react';
import Navbar from '../components/Navbar';

export default function Home(){
  return (
    <div>
      <Navbar />
      <main style={{padding: '1rem'}}>
        <h1>Welcome to Real Estate Platform</h1>
        <p>Featured properties will appear here.</p>
      </main>
    </div>
  );
}
