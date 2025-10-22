import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const PropertyCard = ({ property }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Handle missing or null values
  const title = property.title || 'Untitled Property'
  const price = property.price ? `$${property.price.toLocaleString()}` : 'Price not set'
  const city = property.location?.city || 'Location not specified'
  const bedrooms = property.bedrooms || 'N/A'
  const bathrooms = property.bathrooms || 'N/A'
  const squareFootage = property.squareFootage ? `${property.squareFootage.toLocaleString()} sq ft` : null
  const description = property.description ? `${property.description.substring(0, 100)}...` : 'No description available'

  // Get images array - handle both old string array and new object array
  const images = property.images || [];
  const mainImage = images.length > 0 ? 
    (typeof images[0] === 'string' ? images[0] : images[0].url) : 
    '/placeholder-property.jpg';

  const handleImageError = (e) => {
    e.target.src = '/placeholder-property.jpg';
  };

  const nextImage = (e) => {
    e.stopPropagation();
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.imageContainer}>
        <img 
          src={typeof images[currentImageIndex] === 'string' ? images[currentImageIndex] : (images[currentImageIndex]?.url || mainImage)}
          alt={title}
          style={styles.image}
          onError={handleImageError}
        />
        {images.length > 1 && (
          <>
            <div style={styles.imageCounter}>
              📷 {images.length}
            </div>
            <button 
              style={styles.navButtonLeft}
              onClick={prevImage}
              onMouseDown={(e) => e.stopPropagation()}
            >
              ‹
            </button>
            <button 
              style={styles.navButtonRight}
              onClick={nextImage}
              onMouseDown={(e) => e.stopPropagation()}
            >
              ›
            </button>
          </>
        )}
      </div>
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
    flexDirection: 'column',
    ':hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
    }
  },
  imageContainer: {
    position: 'relative',
    overflow: 'hidden'
  },
  image: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
    transition: 'transform 0.3s ease'
  },
  imageCounter: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '12px',
    fontSize: '0.8rem'
  },
  navButtonLeft: {
    position: 'absolute',
    left: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'background-color 0.3s ease'
  },
  navButtonRight: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '30px',
    height: '30px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'background-color 0.3s ease'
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
    fontWeight: 'bold',
    ':hover': {
      backgroundColor: '#2980b9'
    }
  },
  agent: {
    fontSize: '0.8rem',
    color: '#7f8c8d',
    textAlign: 'right'
  }
}

export default PropertyCard