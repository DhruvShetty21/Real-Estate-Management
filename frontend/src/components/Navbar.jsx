import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar(){
  return (
    <nav style={{padding: '1rem', borderBottom: '1px solid #ddd'}}>
      <Link to='/'>Home</Link> | <Link to='/properties'>Properties</Link> | <Link to='/login'>Login</Link>
    </nav>
  );
}
