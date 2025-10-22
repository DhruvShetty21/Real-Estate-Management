import React from 'react'
import { Link } from 'react-router-dom'

const PropertyCard = ({ property }) => {
  // Handle missing or null values
  const title = property.title || 'Untitled Property'
  const price = property.price ? `$${property.price.toLocaleString()}` : 'Price not set'
  const city = property.location?.city || 'Location not specified'
  const bedrooms = property.bedrooms || 'N/A'
  const bathrooms = property.bathrooms || 'N/A'
  const squareFootage = property.squareFootage ? `${property.squareFootage.toLocaleString()} sq ft` : null
  const description = property.description ? `${property.description.substring(0, 100)}...` : 'No description available'

  return (
    <div style={styles.card}>
      <img 
        src={property.images && property.images.length > 0 ? property.images[0] : '/placeholder-property.jpg'} 
        alt={title}
        style={styles.image}
        onError={(e) => {
          e.target.src = '/placeholder-property.jpg'
        }}
      />
      <div style={styles.content}>
        <h3 style={styles.title}>{title}</h3>
        <p style={styles.price}>{price}</p>
        <p style={styles.location}>{city}</p>
        <div style={styles.details}>
          <span>{bedrooms} BD</span>
          <span>{bathrooms} BA</span>
          {squareFootage && <span>{squareFootage}</span>}
        </div>
        <p style={styles.description}>{description}</p>
        <div style={styles.footer}>
          <Link to={`/properties/${property._id}`} style={styles.button}>
            View Details
          </Link>
          {property.listedBy && (
            <span style={styles.agent}>
              Listed by: {property.listedBy.name || 'Unknown Agent'}
            </span>
          )}
        </div>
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
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    cursor: 'pointer',
    height: '100%',
    display: 'flex',
    flexDirection: 'column'
  },
  image: {
    width: '100%',
    height: '200px',
    objectFit: 'cover'
  },
  content: {
    padding: '1.5rem',
    flex: 1,
    display: 'flex',
    flexDirection: 'column'
  },
  title: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
    color: '#2c3e50',
    lineHeight: '1.3'
  },
  price: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: '0.5rem'
  },
  location: {
    color: '#7f8c8d',
    marginBottom: '1rem',
    fontSize: '1rem'
  },
  details: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1rem',
    color: '#34495e',
    fontSize: '0.9rem'
  },
  description: {
    color: '#666',
    marginBottom: '1.5rem',
    lineHeight: '1.5',
    fontSize: '0.9rem',
    flex: 1
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto'
  },
  button: {
    display: 'inline-block',
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '5px',
    textDecoration: 'none',
    textAlign: 'center',
    transition: 'background-color 0.3s ease',
    fontSize: '0.9rem',
    fontWeight: 'bold'
  },
  agent: {
    fontSize: '0.8rem',
    color: '#7f8c8d',
    textAlign: 'right'
  }
}

export default PropertyCard