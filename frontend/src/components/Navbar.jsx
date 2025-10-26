// Navbar.jsx - Premium Redesign
import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'

const Navbar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const userObj = JSON.parse(userData)
      setUser(userObj)
      if (userObj.role === 'agent') {
        fetchUnreadCount()
      }
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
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

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <nav style={{
      ...styles.navbar,
      ...(isScrolled && styles.navbarScrolled)
    }}>
      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}>🏠</div>
          <div style={styles.logoText}>
            <span style={styles.logoPrimary}>Real</span>
            <span style={styles.logoSecondary}>Estate</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div style={styles.navLinks}>
          <div style={styles.navGroup}>
            <Link 
              to="/" 
              style={{
                ...styles.navLink,
                ...(location.pathname === '/' && styles.navLinkActive)
              }}
            >
              Home
            </Link>
            <Link 
              to="/properties" 
              style={{
                ...styles.navLink,
                ...(location.pathname === '/properties' && styles.navLinkActive)
              }}
            >
              Properties
            </Link>
            <Link 
              to="/mortgage-calculator" 
              style={{
                ...styles.navLink,
                ...(location.pathname === '/mortgage-calculator' && styles.navLinkActive)
              }}
            >
              Calculator
            </Link>
          </div>

          {user ? (
            <div style={styles.userSection}>
              <Link 
                to="/dashboard" 
                style={styles.dashboardLink}
              >
                Dashboard
              </Link>
              <div style={styles.userMenu}>
                <div style={styles.userAvatar}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div style={styles.userInfo}>
                  <div style={styles.userName}>{user.name}</div>
                  <div style={styles.userRole}>{user.role}</div>
                </div>
                <div style={styles.dropdown}>
                  <Link to="/messages" style={styles.dropdownItem}>
                    Messages {unreadCount > 0 && <span style={styles.notificationBadge}>{unreadCount}</span>}
                  </Link>
                  {user.role === 'agent' && (
                    <Link to="/add-property" style={styles.dropdownItem}>
                      Add Property
                    </Link>
                  )}
                  <button onClick={handleLogout} style={styles.dropdownItem}>
                    Logout
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div style={styles.authSection}>
              <Link 
                to="/login" 
                style={styles.loginButton}
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                style={styles.registerButton}
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          style={styles.mobileMenuButton}
          onClick={toggleMobileMenu}
        >
          <div style={{
            ...styles.menuIcon,
            ...(isMobileMenuOpen && styles.menuIconOpen)
          }}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div style={styles.mobileMenu}>
          <div style={styles.mobileMenuContent}>
            <Link 
              to="/" 
              style={styles.mobileNavLink}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link 
              to="/properties" 
              style={styles.mobileNavLink}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Properties
            </Link>
            <Link 
              to="/mortgage-calculator" 
              style={styles.mobileNavLink}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Mortgage Calculator
            </Link>
            
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  style={styles.mobileNavLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link 
                  to="/messages" 
                  style={styles.mobileNavLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Messages {unreadCount > 0 && `(${unreadCount})`}
                </Link>
                {user.role === 'agent' && (
                  <Link 
                    to="/add-property" 
                    style={styles.mobileNavLink}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Add Property
                  </Link>
                )}
                <div style={styles.mobileUserInfo}>
                  <div style={styles.mobileUserName}>{user.name}</div>
                  <div style={styles.mobileUserRole}>{user.role}</div>
                </div>
                <button 
                  onClick={handleLogout} 
                  style={styles.mobileLogoutButton}
                >
                  Logout
                </button>
              </>
            ) : (
              <div style={styles.mobileAuthButtons}>
                <Link 
                  to="/login" 
                  style={styles.mobileLoginButton}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link 
                  to="/register" 
                  style={styles.mobileRegisterButton}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

const styles = {
  navbar: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 20, 25, 0.8)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    padding: '1rem 0',
    transition: 'all 0.3s ease',
    zIndex: 1000,
  },
  navbarScrolled: {
    backgroundColor: 'rgba(15, 20, 25, 0.95)',
    padding: '0.8rem 0',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    textDecoration: 'none',
  },
  logoIcon: {
    fontSize: '2rem',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  logoText: {
    fontSize: '1.8rem',
    fontWeight: 'bold',
  },
  logoPrimary: {
    color: 'white',
  },
  logoSecondary: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '3rem',
    '@media (max-width: 968px)': {
      display: 'none',
    }
  },
  navGroup: {
    display: 'flex',
    gap: '2rem',
    alignItems: 'center',
  },
  navLink: {
    color: 'rgba(255,255,255,0.8)',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    fontWeight: '500',
    position: 'relative',
    ':hover': {
      color: 'white',
      backgroundColor: 'rgba(255,255,255,0.1)',
    }
  },
  navLinkActive: {
    color: 'white',
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  dashboardLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.7rem 1.5rem',
    borderRadius: '12px',
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    border: '1px solid rgba(102, 126, 234, 0.3)',
    transition: 'all 0.3s ease',
    fontWeight: '500',
    ':hover': {
      backgroundColor: 'rgba(102, 126, 234, 0.3)',
    }
  },
  userMenu: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    cursor: 'pointer',
    padding: '0.5rem',
    borderRadius: '12px',
    transition: 'background-color 0.3s ease',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.1)',
    }
  },
  userAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#667eea',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.1rem',
  },
  userInfo: {
    
  },
  userName: {
    color: 'white',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  userRole: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: '0.8rem',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    backgroundColor: 'rgba(30, 35, 40, 0.95)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '15px',
    padding: '0.5rem',
    minWidth: '200px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
    opacity: 0,
    visibility: 'hidden',
    transform: 'translateY(-10px)',
    transition: 'all 0.3s ease',
  },
  dropdownItem: {
    display: 'block',
    color: 'rgba(255,255,255,0.8)',
    textDecoration: 'none',
    padding: '0.8rem 1rem',
    borderRadius: '8px',
    transition: 'all 0.3s ease',
    fontSize: '0.9rem',
    border: 'none',
    backgroundColor: 'transparent',
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
    ':hover': {
      color: 'white',
      backgroundColor: 'rgba(255,255,255,0.1)',
    }
  },
  notificationBadge: {
    backgroundColor: '#e74c3c',
    color: 'white',
    borderRadius: '10px',
    padding: '0.2rem 0.5rem',
    fontSize: '0.7rem',
    marginLeft: '0.5rem',
  },
  authSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  loginButton: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.7rem 1.5rem',
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    fontWeight: '500',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.1)',
    }
  },
  registerButton: {
    backgroundColor: '#667eea',
    color: 'white',
    textDecoration: 'none',
    padding: '0.7rem 1.5rem',
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    fontWeight: '500',
    ':hover': {
      backgroundColor: '#5a6fd8',
      transform: 'translateY(-2px)',
    }
  },
  mobileMenuButton: {
    display: 'none',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem',
    '@media (max-width: 968px)': {
      display: 'block',
    }
  },
  menuIcon: {
    width: '24px',
    height: '18px',
    position: 'relative',
    span: {
      display: 'block',
      position: 'absolute',
      height: '2px',
      width: '100%',
      backgroundColor: 'white',
      borderRadius: '2px',
      opacity: 1,
      left: 0,
      transform: 'rotate(0deg)',
      transition: 'all 0.3s ease',
      ':nth-child(1)': {
        top: 0,
      },
      ':nth-child(2)': {
        top: '8px',
      },
      ':nth-child(3)': {
        top: '16px',
      },
    },
  },
  menuIconOpen: {
    span: {
      ':nth-child(1)': {
        top: '8px',
        transform: 'rotate(45deg)',
      },
      ':nth-child(2)': {
        opacity: 0,
      },
      ':nth-child(3)': {
        top: '8px',
        transform: 'rotate(-45deg)',
      },
    },
  },
  mobileMenu: {
    position: 'fixed',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 20, 25, 0.95)',
    backdropFilter: 'blur(20px)',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    zIndex: 999,
  },
  mobileMenuContent: {
    padding: '2rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  mobileNavLink: {
    color: 'white',
    textDecoration: 'none',
    padding: '1rem',
    borderRadius: '12px',
    transition: 'background-color 0.3s ease',
    fontSize: '1.1rem',
    fontWeight: '500',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.1)',
    }
  },
  mobileUserInfo: {
    padding: '1rem',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    marginTop: '1rem',
  },
  mobileUserName: {
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: '600',
  },
  mobileUserRole: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: '0.9rem',
    marginTop: '0.3rem',
  },
  mobileLogoutButton: {
    backgroundColor: 'rgba(231, 76, 60, 0.2)',
    color: 'white',
    border: '1px solid rgba(231, 76, 60, 0.3)',
    padding: '1rem',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '500',
    transition: 'all 0.3s ease',
    ':hover': {
      backgroundColor: 'rgba(231, 76, 60, 0.3)',
    }
  },
  mobileAuthButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    marginTop: '1rem',
  },
  mobileLoginButton: {
    color: 'white',
    textDecoration: 'none',
    padding: '1rem',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.2)',
    textAlign: 'center',
    transition: 'background-color 0.3s ease',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.1)',
    }
  },
  mobileRegisterButton: {
    backgroundColor: '#667eea',
    color: 'white',
    textDecoration: 'none',
    padding: '1rem',
    borderRadius: '12px',
    textAlign: 'center',
    transition: 'background-color 0.3s ease',
    ':hover': {
      backgroundColor: '#5a6fd8',
    }
  },
}

export default Navbar