import React from 'react';
import { Link } from 'react-router-dom';

export default function PropertyCard({property}){
  return (
    <div style={{border:'1px solid #eee', padding: '1rem'}}>
      <h3>{property?.title || 'Property Title'}</h3>
      <p>{property?.city} - ₹{property?.price}</p>
      <Link to={`/property/${property?._id || '1'}`}>View</Link>
    </div>
  );
}
