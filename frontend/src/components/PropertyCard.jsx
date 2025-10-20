import React from 'react'
import { Link } from 'react-router-dom'

const PropertyCard = ({ property }) => {
  return (
    <div style={styles.card}>
      <img 
        src={property.image || '/placeholder-property.jpg'} 
        alt={property.title}
        style={styles.image}
      />
      <div style={styles.content}>
        <h3 style={styles.title}>{property.title}</h3>
        <p style={styles.price}>${property.price.toLocaleString()}</p>
        <p style={styles.location}>{property.location}</p>
        <div style={styles.details}>
          <span>{property.bedrooms} BD</span>
          <span>{property.bathrooms} BA</span>
          <span>{property.squareFootage} sq ft</span>
        </div>
        <p style={styles.description}>{property.description.substring(0, 100)}...</p>
        <Link to={`/properties/${property.id}`} style={styles.button}>
          View Details
        </Link>
      </div>
    </div>
  )
}

const styles = {
  card: {
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
  },
  image: {
    width: '100%',
    height: '200px',
    objectFit: 'cover'
  },
  content: {
    padding: '1.5rem'
  },
  title: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
    color: '#2c3e50'
  },
  price: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: '0.5rem'
  },
  location: {
    color: '#7f8c8d',
    marginBottom: '1rem'
  },
  details: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1rem',
    color: '#34495e'
  },
  description: {
    color: '#666',
    marginBottom: '1.5rem',
    lineHeight: '1.5'
  },
  button: {
    display: 'inline-block',
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '5px',
    textDecoration: 'none',
    textAlign: 'center',
    transition: 'background-color 0.3s ease'
  }
}

export default PropertyCard