import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'

const Dashboard = () => {
  const [user, setUser] = useState(null)
  const [favoriteProperties, setFavoriteProperties] = useState([])
  const [myProperties, setMyProperties] = useState([])
  const [messages, setMessages] = useState([])
  const [appointments, setAppointments] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'overview')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')

      if (!token || !userData) {
        navigate('/login')
        return
      }

      try {
        const parsedUser = JSON.parse(userData)
        setUser(parsedUser)
        
        // Fetch all data in parallel
        await Promise.all([
          fetchUserProperties(token, parsedUser),
          fetchMessagesAndAppointments(token, parsedUser)
        ])
        
      } catch (error) {
        console.error('Error fetching user data:', error)
        if (error.response?.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/login')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [navigate])

  // Update URL when tab changes
  useEffect(() => {
    setSearchParams({ tab: activeTab })
  }, [activeTab, setSearchParams])

  const fetchUserProperties = async (token, user) => {
    try {
      if (user.role === 'agent') {
        const propertiesResponse = await axios.get('http://localhost:5000/api/properties/my-properties', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        setMyProperties(propertiesResponse.data.data || [])
      }
      // In a real app, you'd fetch favorite properties here
      setFavoriteProperties([])
    } catch (error) {
      console.error('Error fetching properties:', error)
    }
  }

  const fetchMessagesAndAppointments = async (token, user) => {
    try {
      if (user.role === 'agent') {
        // For agents, fetch received messages and their appointments
        const [messagesRes, appointmentsRes, unreadRes] = await Promise.all([
          axios.get('http://localhost:5000/api/messages/received?limit=10', {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => ({ data: { data: [] } })),
          axios.get('http://localhost:5000/api/appointments/agent?limit=10', {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => ({ data: { data: [] } })),
          axios.get('http://localhost:5000/api/messages/unread/count', {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => ({ data: { data: { count: 0 } } }))
        ])

        setMessages(messagesRes.data.data || [])
        setAppointments(appointmentsRes.data.data || [])
        setUnreadCount(unreadRes.data.data?.count || 0)
      } else {
        // For regular users, fetch sent messages and their appointments
        const [messagesRes, appointmentsRes, unreadRes] = await Promise.all([
          axios.get('http://localhost:5000/api/messages/sent?limit=10', {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => ({ data: { data: [] } })),
          axios.get('http://localhost:5000/api/appointments/client?limit=10', {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => ({ data: { data: [] } })),
          axios.get('http://localhost:5000/api/messages/unread/count', {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(() => ({ data: { data: { count: 0 } } }))
        ])

        setMessages(messagesRes.data.data || [])
        setAppointments(appointmentsRes.data.data || [])
        setUnreadCount(unreadRes.data.data?.count || 0)
      }
    } catch (error) {
      console.error('Error fetching messages and appointments:', error)
      setMessages([])
      setAppointments([])
      setUnreadCount(0)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const handleEditProfile = () => {
    navigate('/edit-profile')
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (status, type = 'message') => {
    const statusColors = {
      message: {
        unread: '#e74c3c',
        read: '#3498db',
        replied: '#27ae60',
        archived: '#95a5a6'
      },
      appointment: {
        pending: '#f39c12',
        confirmed: '#27ae60',
        cancelled: '#e74c3c',
        completed: '#3498db'
      }
    }

    const colors = statusColors[type]
    
    return (
      <span style={{
        ...styles.statusBadge,
        backgroundColor: colors[status] || '#95a5a6'
      }}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const refreshData = async () => {
    const token = localStorage.getItem('token')
    if (token && user) {
      setLoading(true)
      await Promise.all([
        fetchUserProperties(token, user),
        fetchMessagesAndAppointments(token, user)
      ])
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (messageId) => {
    try {
      const token = localStorage.getItem('token')
      await axios.put(`http://localhost:5000/api/messages/${messageId}/status`, 
        { status: 'read' },
        { headers: { Authorization: `Bearer ${token}` }}
      )
      refreshData()
    } catch (error) {
      console.error('Error marking message as read:', error)
    }
  }

  const handleConfirmAppointment = async (appointmentId) => {
    try {
      const token = localStorage.getItem('token')
      await axios.put(`http://localhost:5000/api/appointments/${appointmentId}`, 
        { status: 'confirmed' },
        { headers: { Authorization: `Bearer ${token}` }}
      )
      refreshData()
    } catch (error) {
      console.error('Error confirming appointment:', error)
    }
  }

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading your dashboard...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="container" style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Welcome, {user.name}!</h1>
        <div style={styles.headerActions}>
          <button onClick={refreshData} style={styles.refreshButton}>
            🔄 Refresh
          </button>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'overview' && styles.activeTab)
          }}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'messages' && styles.activeTab)
          }}
          onClick={() => setActiveTab('messages')}
        >
          Messages {unreadCount > 0 && `(${unreadCount})`}
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'appointments' && styles.activeTab)
          }}
          onClick={() => setActiveTab('appointments')}
        >
          Appointments ({appointments.filter(apt => apt.status === 'confirmed' || apt.status === 'pending').length})
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* User Info */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Profile Information</h2>
            <div style={styles.profileCard}>
              <p><strong>Name:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> <span style={styles.roleBadge}>{user.role}</span></p>
              {user.phone && <p><strong>Phone:</strong> {user.phone}</p>}
              <button onClick={handleEditProfile} style={styles.editButton}>
                Edit Profile
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Quick Stats</h2>
            <div style={styles.statsGrid}>
              {user.role === 'agent' && (
                <>
                  <div style={styles.statCard}>
                    <h3>My Properties</h3>
                    <p style={styles.statNumber}>{myProperties.length}</p>
                    <p style={styles.statLabel}>Listed Properties</p>
                  </div>
                  <div style={styles.statCard}>
                    <h3>Unread Messages</h3>
                    <p style={styles.statNumber}>{unreadCount}</p>
                    <p style={styles.statLabel}>Require Attention</p>
                  </div>
                  <div style={styles.statCard}>
                    <h3>Upcoming Appointments</h3>
                    <p style={styles.statNumber}>
                      {appointments.filter(apt => apt.status === 'confirmed' || apt.status === 'pending').length}
                    </p>
                    <p style={styles.statLabel}>Scheduled Tours</p>
                  </div>
                </>
              )}
              {user.role === 'buyer' && (
                <>
                  <div style={styles.statCard}>
                    <h3>My Appointments</h3>
                    <p style={styles.statNumber}>{appointments.length}</p>
                    <p style={styles.statLabel}>Scheduled Tours</p>
                  </div>
                  <div style={styles.statCard}>
                    <h3>Sent Messages</h3>
                    <p style={styles.statNumber}>{messages.length}</p>
                    <p style={styles.statLabel}>Inquiries Sent</p>
                  </div>
                  <div style={styles.statCard}>
                    <h3>Unread Messages</h3>
                    <p style={styles.statNumber}>{unreadCount}</p>
                    <p style={styles.statLabel}>New Responses</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Quick Actions</h2>
            <div style={styles.actionsGrid}>
              {user.role === 'agent' && (
                <Link to="/add-property" style={styles.actionCard}>
                  <h3>➕ Add Property</h3>
                  <p>List a new property for sale or rent</p>
                </Link>
              )}
              <Link to="/properties" style={styles.actionCard}>
                <h3>🏠 Browse Properties</h3>
                <p>View all available properties</p>
              </Link>
              <Link to="/mortgage-calculator" style={styles.actionCard}>
                <h3>📊 Mortgage Calculator</h3>
                <p>Calculate your mortgage payments</p>
              </Link>
              <Link to="/messages" style={styles.actionCard}>
                <h3>💬 View Messages</h3>
                <p>Check your messages and inquiries</p>
              </Link>
            </div>
          </div>

          {/* Recent Messages Preview */}
          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Recent Messages</h2>
              <Link to="/messages" style={styles.viewAllLink}>View All Messages →</Link>
            </div>
            {messages.length > 0 ? (
              <div style={styles.messagesList}>
                {messages.slice(0, 3).map(message => (
                  <div key={message._id} style={{
                    ...styles.messageItem,
                    ...(message.status === 'unread' && styles.unreadMessage)
                  }}>
                    <div style={styles.messageHeader}>
                      <strong style={styles.messageSubject}>
                        {message.subject}
                      </strong>
                      {getStatusBadge(message.status, 'message')}
                    </div>
                    <p style={styles.messagePreview}>
                      {message.message.substring(0, 100)}...
                    </p>
                    <div style={styles.messageMeta}>
                      <span>
                        {user.role === 'agent' ? 'From: ' : 'To: '}
                        {user.role === 'agent' ? message.sender?.name : message.receiver?.name}
                      </span>
                      <span>{formatDate(message.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.emptyState}>
                <p>No messages yet. Start exploring properties to send inquiries!</p>
                <Link to="/properties" style={styles.browseButton}>
                  Browse Properties
                </Link>
              </div>
            )}
          </div>

          {/* Recent Appointments Preview */}
          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Upcoming Appointments</h2>
              <button 
                onClick={() => setActiveTab('appointments')} 
                style={styles.viewAllLink}
              >
                View All Appointments →
              </button>
            </div>
            {appointments.filter(apt => apt.status === 'confirmed' || apt.status === 'pending').length > 0 ? (
              <div style={styles.appointmentsList}>
                {appointments
                  .filter(apt => apt.status === 'confirmed' || apt.status === 'pending')
                  .slice(0, 3)
                  .map(appointment => (
                    <div key={appointment._id} style={styles.appointmentItem}>
                      <div style={styles.appointmentHeader}>
                        <strong>{appointment.property?.title}</strong>
                        {getStatusBadge(appointment.status, 'appointment')}
                      </div>
                      <p style={styles.appointmentDetails}>
                        <strong>Date:</strong> {formatDate(appointment.date)} at {appointment.time}
                      </p>
                      <p style={styles.appointmentDetails}>
                        <strong>With:</strong> {user.role === 'agent' ? appointment.client?.name : appointment.agent?.name}
                      </p>
                      <p style={styles.appointmentDetails}>
                        <strong>Type:</strong> {appointment.type?.replace('_', ' ') || 'In Person'}
                      </p>
                    </div>
                  ))}
              </div>
            ) : (
              <div style={styles.emptyState}>
                <p>No upcoming appointments scheduled.</p>
                {user.role === 'buyer' && (
                  <Link to="/properties" style={styles.browseButton}>
                    Browse Properties to Schedule Tours
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* My Properties (for agents) */}
          {user.role === 'agent' && (
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>My Properties ({myProperties.length})</h2>
                <Link to="/add-property" style={styles.viewAllLink}>Add New Property →</Link>
              </div>
              {myProperties.length > 0 ? (
                <div style={styles.propertiesGrid}>
                  {myProperties.slice(0, 3).map(property => (
                    <div key={property._id} style={styles.propertyCard}>
                      <h4>{property.title}</h4>
                      <p style={styles.price}>${property.price?.toLocaleString()}</p>
                      <p style={styles.location}>{property.location?.city}, {property.location?.state}</p>
                      <p style={styles.propertyType}>{property.type}</p>
                      <Link to={`/properties/${property._id}`} style={styles.viewButton}>
                        View Details
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={styles.emptyState}>
                  <p>You haven't listed any properties yet.</p>
                  <Link to="/add-property" style={styles.addPropertyButton}>
                    ➕ Add Your First Property
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Favorite Properties */}
          {user.role === 'buyer' && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Favorite Properties</h2>
              {favoriteProperties.length > 0 ? (
                <div style={styles.propertiesGrid}>
                  {favoriteProperties.slice(0, 3).map(property => (
                    <div key={property.id} style={styles.propertyCard}>
                      <h4>{property.title}</h4>
                      <p style={styles.price}>${property.price?.toLocaleString()}</p>
                      <p style={styles.location}>{property.location}</p>
                      <Link to={`/properties/${property.id}`} style={styles.viewButton}>
                        View Details
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={styles.emptyState}>
                  <p>No favorite properties yet. Start browsing to add some!</p>
                  <Link to="/properties" style={styles.browseButton}>
                    🏠 Browse Properties
                  </Link>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>My Messages</h2>
            <button onClick={refreshData} style={styles.refreshButton}>
              🔄 Refresh
            </button>
          </div>
          {messages.length > 0 ? (
            <div style={styles.fullMessagesList}>
              {messages.map(message => (
                <div key={message._id} style={{
                  ...styles.fullMessageItem,
                  ...(message.status === 'unread' && styles.unreadMessage)
                }}>
                  <div style={styles.messageHeader}>
                    <strong style={styles.messageSubject}>
                      {message.subject}
                    </strong>
                    {getStatusBadge(message.status, 'message')}
                  </div>
                  <p style={styles.messageContent}>
                    {message.message}
                  </p>
                  <div style={styles.messageMeta}>
                    <span>
                      {user.role === 'agent' ? 'From: ' : 'To: '}
                      <strong>{user.role === 'agent' ? message.sender?.name : message.receiver?.name}</strong>
                    </span>
                    <span>{formatDate(message.createdAt)}</span>
                  </div>
                  <div style={styles.messageActions}>
                    <Link 
                      to={`/properties/${message.property?._id}`}
                      style={styles.viewPropertyButton}
                    >
                      View Property
                    </Link>
                    {user.role === 'agent' && message.status === 'unread' && (
                      <button 
                        onClick={() => handleMarkAsRead(message._id)}
                        style={styles.markReadButton}
                      >
                        Mark as Read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.emptyState}>
              <p>No messages found.</p>
              <Link to="/properties" style={styles.browseButton}>
                Browse Properties to Send Inquiries
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Appointments Tab */}
      {activeTab === 'appointments' && (
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>My Appointments</h2>
            <button onClick={refreshData} style={styles.refreshButton}>
              🔄 Refresh
            </button>
          </div>
          {appointments.length > 0 ? (
            <div style={styles.fullAppointmentsList}>
              {appointments.map(appointment => (
                <div key={appointment._id} style={styles.fullAppointmentItem}>
                  <div style={styles.appointmentHeader}>
                    <div>
                      <strong style={styles.appointmentTitle}>{appointment.property?.title}</strong>
                      <p style={styles.appointmentPrice}>${appointment.property?.price?.toLocaleString()}</p>
                    </div>
                    {getStatusBadge(appointment.status, 'appointment')}
                  </div>
                  <div style={styles.appointmentDetails}>
                    <p><strong>Date:</strong> {formatDate(appointment.date)}</p>
                    <p><strong>Time:</strong> {appointment.time}</p>
                    <p><strong>Duration:</strong> {appointment.duration || 60} minutes</p>
                    <p><strong>Type:</strong> {appointment.type?.replace('_', ' ') || 'In Person'}</p>
                    <p><strong>{user.role === 'agent' ? 'Client:' : 'Agent:'}</strong> {user.role === 'agent' ? appointment.client?.name : appointment.agent?.name}</p>
                    {appointment.notes && <p><strong>Notes:</strong> {appointment.notes}</p>}
                    {appointment.location && <p><strong>Location:</strong> {appointment.location}</p>}
                  </div>
                  <div style={styles.appointmentActions}>
                    <Link 
                      to={`/properties/${appointment.property?._id}`}
                      style={styles.viewPropertyButton}
                    >
                      View Property
                    </Link>
                    {appointment.status === 'pending' && user.role === 'agent' && (
                      <button 
                        onClick={() => handleConfirmAppointment(appointment._id)}
                        style={styles.confirmButton}
                      >
                        Confirm Appointment
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.emptyState}>
              <p>No appointments found.</p>
              <Link to="/properties" style={styles.browseButton}>
                Browse Properties to Schedule Tours
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem 0',
    maxWidth: '1200px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  headerActions: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center'
  },
  title: {
    fontSize: '2.5rem',
    color: '#2c3e50',
    margin: 0
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1rem'
  },
  refreshButton: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    fontSize: '1.2rem'
  },
  tabs: {
    display: 'flex',
    gap: '0',
    marginBottom: '2rem',
    borderBottom: '1px solid #ddd',
    flexWrap: 'wrap'
  },
  tab: {
    padding: '1rem 2rem',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontSize: '1rem',
    borderBottom: '3px solid transparent',
    transition: 'all 0.3s ease'
  },
  activeTab: {
    borderBottomColor: '#3498db',
    color: '#3498db',
    fontWeight: 'bold'
  },
  section: {
    marginBottom: '3rem'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  sectionTitle: {
    fontSize: '1.8rem',
    marginBottom: '1rem',
    color: '#34495e'
  },
  viewAllLink: {
    color: '#3498db',
    textDecoration: 'none',
    fontSize: '0.9rem',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer'
  },
  profileCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  roleBadge: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: 'bold'
  },
  editButton: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    marginTop: '1rem'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
    transition: 'transform 0.3s ease'
  },
  statNumber: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#3498db',
    margin: '0.5rem 0 0 0'
  },
  statLabel: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: 0
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem'
  },
  actionCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.3s ease',
    textAlign: 'center'
  },
  propertiesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem'
  },
  propertyCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s ease'
  },
  price: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#e74c3c',
    margin: '0.5rem 0'
  },
  location: {
    color: '#7f8c8d',
    marginBottom: '0.5rem'
  },
  propertyType: {
    color: '#3498db',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    marginBottom: '1rem'
  },
  viewButton: {
    display: 'inline-block',
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontSize: '0.9rem'
  },
  emptyState: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  addPropertyButton: {
    display: 'inline-block',
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '5px',
    textDecoration: 'none',
    marginTop: '1rem'
  },
  browseButton: {
    display: 'inline-block',
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '5px',
    textDecoration: 'none',
    marginTop: '1rem'
  },
  messagesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  messageItem: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease'
  },
  unreadMessage: {
    backgroundColor: '#fff3cd',
    borderLeft: '4px solid #f39c12'
  },
  messageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem'
  },
  messageSubject: {
    fontSize: '1rem',
    margin: 0,
    flex: 1
  },
  statusBadge: {
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: 'bold'
  },
  messagePreview: {
    color: '#666',
    fontSize: '0.9rem',
    margin: '0 0 0.5rem 0',
    lineHeight: '1.4'
  },
  messageContent: {
    color: '#666',
    fontSize: '0.9rem',
    margin: '0 0 0.5rem 0',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap'
  },
  messageMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    color: '#7f8c8d'
  },
  appointmentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  appointmentItem: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  appointmentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem'
  },
  appointmentDetails: {
    margin: '0.25rem 0',
    fontSize: '0.9rem',
    color: '#666'
  },
  fullMessagesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  fullMessageItem: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  messageActions: {
    marginTop: '1rem',
    display: 'flex',
    gap: '1rem'
  },
  markReadButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  },
  fullAppointmentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  fullAppointmentItem: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  appointmentTitle: {
    fontSize: '1.2rem',
    margin: 0
  },
  appointmentPrice: {
    color: '#e74c3c',
    fontWeight: 'bold',
    margin: '0.25rem 0 0 0'
  },
  appointmentActions: {
    marginTop: '1rem',
    display: 'flex',
    gap: '1rem'
  },
  confirmButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  },
  viewPropertyButton: {
    display: 'inline-block',
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontSize: '0.9rem'
  }
}

export default Dashboard