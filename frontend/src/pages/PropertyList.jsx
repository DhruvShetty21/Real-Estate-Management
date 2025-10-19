import React from 'react';
import Navbar from '../components/Navbar';
import PropertyCard from '../components/PropertyCard';

export default function PropertyList(){
  const dummy = [{_id:1,title:'Sample Flat',city:'Mumbai',price:7500000}];
  return (
    <div>
      <Navbar />
      <main style={{padding:'1rem'}}>
        <h2>Properties</h2>
        {dummy.map(p => <PropertyCard key={p._id} property={p} />)}
      </main>
    </div>
  );
}
