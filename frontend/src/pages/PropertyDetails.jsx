import React from 'react'
import { useParams } from 'react-router-dom'

const PropertyDetails = () => {
  const { id } = useParams()
  
  // Mock property data - in real app, fetch from API
  const property = {
    id: 1,
    title: 'Modern Apartment in Downtown',
    price: 350000,
    location: '123 Main St, New York, NY 10001',
    bedrooms: 2,
    bathrooms: 2,
    squareFootage: 1200,
    yearBuilt: 2018,
    description: 'This beautiful modern apartment is located in the heart of downtown with stunning city views. The open floor plan features high ceilings, large windows, and premium finishes throughout. The kitchen boasts stainless steel appliances, quartz countertops, and custom cabinetry.',
    features: [
      'Central Air Conditioning',
      'Hardwood Floors',
      'In-unit Laundry',
      'Balcony',
      'Fitness Center',
      'Swimming Pool',
      '24/7 Security'
    ],
    images: [
      '/apartment1.jpg',
      '/apartment2.jpg',
      '/apartment3.jpg'
    ]
  }

  return (
    <div className="container" style={styles.container}>
      <div style={styles.propertyHeader}>
        <h1 style={styles.title}>{property.title}</h1>
        <p style={styles.location}>{property.location}</p>
        <p style={styles.price}>${property.price.toLocaleString()}</p>
      </div>

      <div style={styles.content}>
        {/* Images */}
        <div style={styles.imageSection}>
          <img 
            src={property.images[0]} 
            alt={property.title}
            style={styles.mainImage}
          />
          <div style={styles.thumbnailGrid}>
            {property.images.slice(1).map((image, index) => (
              <img 
                key={index}
                src={image} 
                alt={`${property.title} ${index + 2}`}
                style={styles.thumbnail}
              />
            ))}
          </div>
        </div>

        {/* Details */}
        <div style={styles.detailsSection}>
          <div style={styles.detailsCard}>
            <h3>Property Details</h3>
            <div style={styles.detailsGrid}>
              <div style={styles.detailItem}>
                <strong>Bedrooms:</strong> {property.bedrooms}
              </div>
              <div style={styles.detailItem}>
                <strong>Bathrooms:</strong> {property.bathrooms}
              </div>
              <div style={styles.detailItem}>
                <strong>Square Footage:</strong> {property.squareFootage} sq ft
              </div>
              <div style={styles.detailItem}>
                <strong>Year Built:</strong> {property.yearBuilt}
              </div>
            </div>
          </div>

          {/* Features */}
          <div style={styles.featuresCard}>
            <h3>Features & Amenities</h3>
            <ul style={styles.featuresList}>
              {property.features.map((feature, index) => (
                <li key={index} style={styles.featureItem}>{feature}</li>
              ))}
            </ul>
          </div>

          {/* Description */}
          <div style={styles.descriptionCard}>
            <h3>Description</h3>
            <p style={styles.description}>{property.description}</p>
          </div>

          {/* Contact Agent */}
          <div style={styles.contactCard}>
            <h3>Contact Agent</h3>
            <button style={styles.contactButton}>
              Schedule a Viewing
            </button>
            <button style={styles.contactButtonSecondary}>
              Message Agent
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem 0'
  },
  propertyHeader: {
    textAlign: 'center',
    marginBottom: '3rem'
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '0.5rem',
    color: '#2c3e50'
  },
  location: {
    fontSize: '1.2rem',
    color: '#7f8c8d',
    marginBottom: '1rem'
  },
  price: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#e74c3c'
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '3rem',
    alignItems: 'start'
  },
  imageSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  mainImage: {
    width: '100%',
    height: '400px',
    objectFit: 'cover',
    borderRadius: '10px'
  },
  thumbnailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem'
  },
  thumbnail: {
    width: '100%',
    height: '100px',
    objectFit: 'cover',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  detailsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  detailsCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    marginTop: '1rem'
  },
  detailItem: {
    padding: '0.5rem 0'
  },
  featuresCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  featuresList: {
    columns: 2,
    marginTop: '1rem'
  },
  featureItem: {
    marginBottom: '0.5rem',
    paddingLeft: '0.5rem'
  },
  descriptionCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  description: {
    lineHeight: '1.6',
    marginTop: '1rem'
  },
  contactCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  contactButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    marginBottom: '1rem',
    width: '100%'
  },
  contactButtonSecondary: {
    backgroundColor: 'transparent',
    color: '#3498db',
    padding: '1rem 2rem',
    border: '2px solid #3498db',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    width: '100%'
  }
}

export default PropertyDetails