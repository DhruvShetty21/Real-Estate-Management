import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Navbar = () => {
  const location = useLocation()

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          RealEstate
        </Link>
        <div style={styles.navLinks}>
          <Link 
            to="/" 
            style={{
              ...styles.navLink,
              ...(location.pathname === '/' && styles.activeLink)
            }}
          >
            Home
          </Link>
          <Link 
            to="/properties" 
            style={{
              ...styles.navLink,
              ...(location.pathname === '/properties' && styles.activeLink)
            }}
          >
            Properties
          </Link>
          <Link 
            to="/mortgage-calculator" 
            style={{
              ...styles.navLink,
              ...(location.pathname === '/mortgage-calculator' && styles.activeLink)
            }}
          >
            Mortgage Calculator
          </Link>
          <Link 
            to="/dashboard" 
            style={{
              ...styles.navLink,
              ...(location.pathname === '/dashboard' && styles.activeLink)
            }}
          >
            Dashboard
          </Link>
          <Link 
            to="/login" 
            style={{
              ...styles.navLink,
              ...(location.pathname === '/login' && styles.activeLink)
            }}
          >
            Login
          </Link>
        </div>
      </div>
    </nav>
  )
}

const styles = {
  navbar: {
    backgroundColor: '#2c3e50',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none'
  },
  navLinks: {
    display: 'flex',
    gap: '2rem',
    alignItems: 'center'
  },
  navLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    transition: 'background-color 0.3s ease'
  },
  activeLink: {
    backgroundColor: '#34495e'
  }
}

export default Navbar