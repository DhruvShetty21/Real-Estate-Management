import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const Dashboard = () => {
  const [user] = useState({
    name: 'John Doe',
    email: 'john@example.com'
  })

  const [favoriteProperties] = useState([
    {
      id: 1,
      title: 'Modern Apartment in Downtown',
      price: 350000,
      location: 'New York, NY'
    },
    {
      id: 2,
      title: 'Luxury Villa with Ocean View',
      price: 1200000,
      location: 'Miami, FL'
    }
  ])

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Dashboard</h1>
      
      {/* User Info */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Profile Information</h2>
        <div style={styles.profileCard}>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <button style={styles.editButton}>Edit Profile</button>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.actionsGrid}>
          <Link to="/add-property" style={styles.actionCard}>
            <h3>Add Property</h3>
            <p>List a new property for sale or rent</p>
          </Link>
          <Link to="/properties" style={styles.actionCard}>
            <h3>Browse Properties</h3>
            <p>View all available properties</p>
          </Link>
          <Link to="/mortgage-calculator" style={styles.actionCard}>
            <h3>Mortgage Calculator</h3>
            <p>Calculate your mortgage payments</p>
          </Link>
        </div>
      </div>

      {/* Favorite Properties */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Favorite Properties</h2>
        {favoriteProperties.length > 0 ? (
          <div style={styles.propertiesGrid}>
            {favoriteProperties.map(property => (
              <div key={property.id} style={styles.propertyCard}>
                <h4>{property.title}</h4>
                <p style={styles.price}>${property.price.toLocaleString()}</p>
                <p style={styles.location}>{property.location}</p>
                <Link to={`/properties/${property.id}`} style={styles.viewButton}>
                  View Details
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p>No favorite properties yet.</p>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem 0'
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '2rem',
    color: '#2c3e50'
  },
  section: {
    marginBottom: '3rem'
  },
  sectionTitle: {
    fontSize: '1.8rem',
    marginBottom: '1rem',
    color: '#34495e'
  },
  profileCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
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
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  price: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#e74c3c',
    margin: '0.5rem 0'
  },
  location: {
    color: '#7f8c8d',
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
  }
}

export default Dashboard