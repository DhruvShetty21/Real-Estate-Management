// PropertyCard.jsx - Premium Redesign with Fixed Image Handling
import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const PropertyCard = ({ property }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  // Handle missing or null values
  const title = property.title || 'Luxury Property'
  const price = property.price ? `$${property.price.toLocaleString()}` : 'Price Upon Request'
  const city = property.location?.city || 'Prime Location'
  const state = property.location?.state || ''
  const bedrooms = property.bedrooms || 'N/A'
  const bathrooms = property.bathrooms || 'N/A'
  const squareFootage = property.squareFootage ? `${property.squareFootage.toLocaleString()} sq ft` : null
  const propertyType = property.type?.charAt(0).toUpperCase() + property.type?.slice(1) || 'Luxury Home'

  // Enhanced image handling function
  const getImageUrl = (image) => {
    if (!image) return '/placeholder-property.jpg';
    
    if (typeof image === 'string') {
      return image.startsWith('http') ? image : 
             image.startsWith('/') ? image : `/${image}`;
    }
    
    if (image.url) {
      return image.url.startsWith('http') ? image.url : 
             image.url.startsWith('/') ? image.url : `/${image.url}`;
    }
    
    return '/placeholder-property.jpg';
  };

  // Get images array with proper URL handling
  const images = property.images || [];
  const currentImage = images.length > 0 ? 
    getImageUrl(images[currentImageIndex]) : 
    '/placeholder-property.jpg';

  // Find primary image
  const primaryImage = images.find(img => img.isPrimary);
  const displayImage = primaryImage ? getImageUrl(primaryImage) : currentImage;

  const handleImageError = (e) => {
    console.log('Image failed to load:', e.target.src);
    e.target.src = '/placeholder-property.jpg';
  };

  const nextImage = (e) => {
    e.stopPropagation();
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
      setImageLoaded(false);
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (images.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
      setImageLoaded(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      house: '#667eea',
      apartment: '#f093fb',
      condo: '#4facfe',
      townhouse: '#43e97b',
      villa: '#fa709a'
    };
    return colors[type] || '#667eea';
  };

  return (
    <div 
      style={styles.card}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container with Enhanced Features */}
      <div style={styles.imageContainer}>
        <div style={styles.imageWrapper}>
          <img 
            src={displayImage}
            alt={title}
            style={{
              ...styles.image,
              opacity: imageLoaded ? 1 : 0,
              transform: isHovered ? 'scale(1.05)' : 'scale(1)'
            }}
            onError={handleImageError}
            onLoad={() => {
              console.log('Image loaded successfully:', displayImage);
              setImageLoaded(true);
            }}
          />
          {!imageLoaded && <div style={styles.imageSkeleton}></div>}
          
          {/* Gradient Overlay */}
          <div style={styles.imageOverlay}></div>
        </div>
        
        {/* Premium Badges */}
        <div style={styles.badgeContainer}>
          <div style={{
            ...styles.typeBadge,
            backgroundColor: getTypeColor(property.type)
          }}>
            {propertyType}
          </div>
          {property.featured && (
            <div style={styles.featuredBadge}>
              ⭐ Featured
            </div>
          )}
        </div>

        {/* Image Navigation */}
        {images.length > 1 && (
          <>
            <div style={styles.imageCounter}>
              <span style={styles.counterIcon}>📷</span>
              {currentImageIndex + 1}/{images.length}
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

        {/* Quick Actions Overlay */}
        <div style={{
          ...styles.quickActions,
          opacity: isHovered ? 1 : 0,
          transform: isHovered ? 'translateY(0)' : 'translateY(10px)'
        }}>
          <button style={styles.wishlistButton}>
            ♡
          </button>
          <button style={styles.shareButton}>
            ↗
          </button>
        </div>
      </div>
      
      {/* Content Section */}
      <div style={styles.content}>
        {/* Header with Price */}
        <div style={styles.header}>
          <div style={styles.titleSection}>
            <h3 style={styles.title}>{title}</h3>
            <div style={styles.location}>
              <span style={styles.locationIcon}>📍</span>
              {city}{state && `, ${state}`}
            </div>
          </div>
          <div style={styles.priceSection}>
            <div style={styles.price}>{price}</div>
            {property.price && (
              <div style={styles.priceSubtitle}>Asking Price</div>
            )}
          </div>
        </div>

        {/* Property Details */}
        <div style={styles.details}>
          <div style={styles.detailItem}>
            <div style={styles.detailIcon}>🛏️</div>
            <div style={styles.detailContent}>
              <div style={styles.detailValue}>{bedrooms}</div>
              <div style={styles.detailLabel}>Bedrooms</div>
            </div>
          </div>
          <div style={styles.detailItem}>
            <div style={styles.detailIcon}>🚿</div>
            <div style={styles.detailContent}>
              <div style={styles.detailValue}>{bathrooms}</div>
              <div style={styles.detailLabel}>Bathrooms</div>
            </div>
          </div>
          {squareFootage && (
            <div style={styles.detailItem}>
              <div style={styles.detailIcon}>📐</div>
              <div style={styles.detailContent}>
                <div style={styles.detailValue}>{squareFootage.split(' ')[0]}</div>
                <div style={styles.detailLabel}>Sq Ft</div>
              </div>
            </div>
          )}
        </div>

        {/* Amenities Preview */}
        {property.amenities && property.amenities.length > 0 && (
          <div style={styles.amenities}>
            <div style={styles.amenitiesLabel}>Key Features:</div>
            <div style={styles.amenitiesList}>
              {property.amenities.slice(0, 3).map((amenity, index) => (
                <span key={index} style={styles.amenityTag}>
                  {amenity}
                </span>
              ))}
              {property.amenities.length > 3 && (
                <span style={styles.moreTag}>
                  +{property.amenities.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Footer with CTA */}
        <div style={styles.footer}>
          <div style={styles.agentInfo}>
            {property.listedBy && (
              <>
                <div style={styles.agentAvatar}>
                  {property.listedBy.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div style={styles.agentDetails}>
                  <div style={styles.agentName}>
                    {property.listedBy.name || 'Premium Agent'}
                  </div>
                  <div style={styles.agentCompany}>
                    {property.listedBy.company || 'Luxury Real Estate'}
                  </div>
                </div>
              </>
            )}
          </div>
          
          <Link 
            to={`/properties/${property._id}`} 
            style={{
              ...styles.ctaButton,
              transform: isHovered ? 'translateY(0)' : 'translateY(5px)'
            }}
          >
            <span>View Details</span>
            <div style={styles.ctaArrow}>→</div>
          </Link>
        </div>

        {/* Status Indicator */}
        {property.status && (
          <div style={styles.statusIndicator}>
            <div style={{
              ...styles.statusDot,
              backgroundColor: property.status === 'sold' ? '#e74c3c' : 
                             property.status === 'pending' ? '#f39c12' : '#27ae60'
            }}></div>
            <span style={styles.statusText}>
              {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
            </span>
          </div>
        )}
      </div>

      {/* Hover Effect Border */}
      <div style={{
        ...styles.hoverBorder,
        opacity: isHovered ? 1 : 0
      }}></div>
    </div>
  )
}

// ... styles object remains exactly the same as in your original file ...
const styles = {
  card: {
    position: 'relative',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    backdropFilter: 'blur(20px)',
    borderRadius: '24px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  },
  imageContainer: {
    position: 'relative',
    overflow: 'hidden',
    height: '280px',
    borderRadius: '20px 20px 0 0',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'all 0.5s ease',
  },
  imageSkeleton: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    animation: 'pulse 2s infinite',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    background: 'linear-gradient(transparent 0%, rgba(0,0,0,0.7) 100%)',
    pointerEvents: 'none',
  },
  badgeContainer: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  typeBadge: {
    backgroundColor: '#667eea',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
  },
  featuredBadge: {
    backgroundColor: 'rgba(255, 193, 7, 0.9)',
    color: '#000',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: '600',
    backdropFilter: 'blur(10px)',
  },
  imageCounter: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '500',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  counterIcon: {
    fontSize: '0.7rem',
  },
  navButtonLeft: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#2c3e50',
    border: 'none',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  },
  navButtonRight: {
    position: 'absolute',
    right: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#2c3e50',
    border: 'none',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  },
  quickActions: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    display: 'flex',
    gap: '8px',
    transition: 'all 0.3s ease',
  },
  wishlistButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    border: 'none',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)',
  },
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    border: 'none',
    borderRadius: '50%',
    width: '36px',
    height: '36px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)',
  },
  content: {
    padding: '24px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'relative',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: '1.4rem',
    fontWeight: 'bold',
    color: 'white',
    lineHeight: '1.3',
    margin: '0 0 8px 0',
    background: 'linear-gradient(135deg, #ffffff 0%, #a8b5db 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  location: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '0.9rem',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  locationIcon: {
    fontSize: '0.8rem',
  },
  priceSection: {
    textAlign: 'right',
  },
  price: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#667eea',
    margin: '0',
  },
  priceSubtitle: {
    fontSize: '0.75rem',
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: '2px',
  },
  details: {
    display: 'flex',
    gap: '16px',
    padding: '16px 0',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  },
  detailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1,
  },
  detailIcon: {
    fontSize: '1.2rem',
    opacity: 0.8,
  },
  detailContent: {
    
  },
  detailValue: {
    color: 'white',
    fontSize: '1rem',
    fontWeight: '600',
  },
  detailLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '0.8rem',
    marginTop: '2px',
  },
  amenities: {
    
  },
  amenitiesLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '0.8rem',
    marginBottom: '8px',
  },
  amenitiesList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  amenityTag: {
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    color: '#667eea',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    border: '1px solid rgba(102, 126, 234, 0.3)',
  },
  moreTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    color: 'rgba(255, 255, 255, 0.7)',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
  },
  agentInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  agentAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#667eea',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1rem',
  },
  agentDetails: {
    
  },
  agentName: {
    color: 'white',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  agentCompany: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '0.75rem',
  },
  ctaButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#667eea',
    color: 'white',
    padding: '12px 20px',
    borderRadius: '16px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    border: '1px solid rgba(102, 126, 234, 0.3)',
  },
  ctaArrow: {
    fontSize: '1rem',
    transition: 'transform 0.3s ease',
  },
  statusIndicator: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: '6px 12px',
    borderRadius: '20px',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  statusText: {
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: '500',
  },
  hoverBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: '24px',
    border: '2px solid #667eea',
    pointerEvents: 'none',
    transition: 'opacity 0.3s ease',
  },
}

export default PropertyCard