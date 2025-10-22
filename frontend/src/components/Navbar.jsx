import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'

const Navbar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const userObj = JSON.parse(userData)
      setUser(userObj)
      if (userObj.role === 'agent') {
        fetchUnreadCount()
      }
    }
  }, [location])

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        const response = await axios.get('http://localhost:5000/api/messages/unread/count', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        if (response.data.success) {
          setUnreadCount(response.data.data.count)
        }
      }
    } catch (error) {
      console.error('Error fetching unread count:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setUnreadCount(0)
    navigate('/')
  }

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
          
          {user ? (
            <>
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
                to="/messages" 
                style={{
                  ...styles.navLink,
                  ...(location.pathname === '/messages' && styles.activeLink)
                }}
              >
                Messages {unreadCount > 0 && `(${unreadCount})`}
              </Link>
              {user.role === 'agent' && (
                <Link 
                  to="/add-property" 
                  style={{
                    ...styles.navLink,
                    ...(location.pathname === '/add-property' && styles.activeLink)
                  }}
                >
                  Add Property
                </Link>
              )}
              <button onClick={handleLogout} style={styles.logoutButton}>
                Logout
              </button>
              <span style={styles.userWelcome}>Hello, {user.name}</span>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                style={{
                  ...styles.navLink,
                  ...(location.pathname === '/login' && styles.activeLink)
                }}
              >
                Login
              </Link>
              <Link 
                to="/register" 
                style={{
                  ...styles.navLink,
                  ...(location.pathname === '/register' && styles.activeLink)
                }}
              >
                Register
              </Link>
            </>
          )}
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
    gap: '1rem',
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
  },
  logoutButton: {
    backgroundColor: 'transparent',
    color: 'white',
    border: '1px solid white',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease'
  },
  userWelcome: {
    color: 'white',
    fontSize: '0.9rem',
    marginLeft: '0.5rem'
  }
}

export default Navbar