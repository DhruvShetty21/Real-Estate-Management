import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const PropertyCard = ({ property, showDeleteButton = true, onDelete, deleteLoading = false }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Handle missing or null values
  const title = property.title || 'Luxury Property'
  const price = property.price ? `$${property.price.toLocaleString()}` : 'Price Upon Request'
  const city = property.location?.city || 'Prime Location'
  const state = property.location?.state || ''
  const bedrooms = property.bedrooms || 'N/A'
  const bathrooms = property.bathrooms || 'N/A'
  const squareFootage = property.squareFootage ? `${property.squareFootage.toLocaleString()} sq ft` : null
  const propertyType = property.type?.charAt(0).toUpperCase() + property.type?.slice(1) || 'Luxury Home'

  const getImageUrl = (image) => {
    if (!image) return '/placeholder-property.jpg';
    
    if (typeof image === 'string') {
      return image;
    }
    
    if (image.url) {
      return image.url;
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

  const handleDeleteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Delete button clicked for property:', property._id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
  console.log('🟡 STEP 1: confirmDelete called for property:', property._id);
  console.log('🟡 onDelete function exists:', !!onDelete);
  
  setIsDeleting(true);
  try {
    if (onDelete) {
      console.log('🟡 STEP 2: Calling onDelete with ID:', property._id);
      await onDelete(property._id);
      console.log('🟢 STEP 3: onDelete completed successfully');
    } else {
      console.error('🔴 onDelete function is not provided');
      alert('Delete function not available');
    }
  } catch (error) {
    console.error('🔴 Error in confirmDelete:', error);
    alert('Failed to delete property. Please try again.');
  } finally {
    setIsDeleting(false);
    setShowDeleteConfirm(false);
  }
};

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  // Combined loading state from both local and parent
  const isLoading = isDeleting || deleteLoading;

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

        {/* Action Buttons Overlay */}
        <div style={{
          ...styles.actionOverlay,
          opacity: isHovered ? 1 : 0,
          transform: isHovered ? 'translateY(0)' : 'translateY(10px)'
        }}>
          {/* Edit Button - Always Visible for Property Management */}
          <Link 
            to={`/edit-property/${property._id}`} 
            style={styles.editOverlayButton}
            onClick={(e) => e.stopPropagation()}
          >
            ✏️ Edit
          </Link>
          
          {/* Delete Button - Only when showDeleteButton is true */}
          {showDeleteButton && (
            <button 
              style={{
                ...styles.deleteOverlayButton,
                opacity: isLoading ? 0.7 : 1
              }}
              onClick={handleDeleteClick}
              disabled={isLoading}
              onMouseDown={(e) => e.stopPropagation()}
            >
              {isLoading ? '⏳ Deleting...' : '🗑️ Delete'}
            </button>
          )}
        </div>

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
          
          <div style={styles.actionButtons}>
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

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalIcon}>🗑️</div>
            <h3 style={styles.modalTitle}>Delete Property</h3>
            <p style={styles.modalText}>
              Are you sure you want to delete "<strong>{title}</strong>"? 
              This action cannot be undone.
            </p>
            <div style={styles.modalActions}>
              <button 
                onClick={confirmDelete} 
                style={{
                  ...styles.confirmDeleteButton,
                  ...(isLoading && styles.buttonDisabled)
                }}
                disabled={isLoading}
              >
                {isLoading ? '⏳ Deleting...' : 'Yes, Delete'}
              </button>
              <button 
                onClick={cancelDelete} 
                style={styles.modalCancelButton}
                disabled={isLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  card: {
    position: 'relative',
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    border: '1px solid #e8ecef',
    overflow: 'hidden',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  imageContainer: {
    position: 'relative',
    overflow: 'hidden',
    height: '260px',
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
    backgroundColor: '#f8f9fa',
    animation: 'pulse 2s infinite',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    background: 'linear-gradient(transparent 0%, rgba(0,0,0,0.4) 100%)',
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
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
    fontFamily: 'inherit',
    letterSpacing: '0.3px',
  },
  featuredBadge: {
    backgroundColor: 'rgba(255, 193, 7, 0.95)',
    color: '#000',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
    fontFamily: 'inherit',
    letterSpacing: '0.3px',
  },
  imageCounter: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    color: 'white',
    padding: '8px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '500',
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  counterIcon: {
    fontSize: '0.7rem',
  },
  navButtonLeft: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    color: '#2d3748',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  navButtonRight: {
    position: 'absolute',
    right: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    color: '#2d3748',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  actionOverlay: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    transition: 'all 0.3s ease',
    zIndex: 10,
  },
  editOverlayButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
    boxShadow: '0 2px 8px rgba(52, 152, 219, 0.3)',
    transition: 'all 0.3s ease',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    textAlign: 'center',
  },
  deleteOverlayButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
    boxShadow: '0 2px 8px rgba(231, 76, 60, 0.3)',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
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
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  shareButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  content: {
    padding: '24px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    position: 'relative',
    backgroundColor: '#ffffff',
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
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1a202c',
    lineHeight: '1.3',
    margin: '0 0 8px 0',
    fontFamily: 'inherit',
    letterSpacing: '-0.2px',
  },
  location: {
    color: '#718096',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: 'inherit',
    fontWeight: '500',
  },
  locationIcon: {
    fontSize: '0.9rem',
  },
  priceSection: {
    textAlign: 'right',
  },
  price: {
    fontSize: '1.6rem',
    fontWeight: '700',
    color: '#2d3748',
    margin: '0',
    fontFamily: 'inherit',
    letterSpacing: '-0.5px',
  },
  priceSubtitle: {
    fontSize: '0.8rem',
    color: '#718096',
    marginTop: '4px',
    fontFamily: 'inherit',
    fontWeight: '500',
  },
  details: {
    display: 'flex',
    gap: '20px',
    padding: '20px 0',
    borderTop: '1px solid #e8ecef',
    borderBottom: '1px solid #e8ecef',
  },
  detailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  detailIcon: {
    fontSize: '1.4rem',
    opacity: 0.8,
  },
  detailContent: {
    display: 'flex',
    flexDirection: 'column',
  },
  detailValue: {
    color: '#2d3748',
    fontSize: '1.2rem',
    fontWeight: '600',
    fontFamily: 'inherit',
  },
  detailLabel: {
    color: '#718096',
    fontSize: '0.85rem',
    marginTop: '2px',
    fontFamily: 'inherit',
    fontWeight: '500',
  },
  amenities: {
    marginBottom: '8px',
  },
  amenitiesLabel: {
    color: '#4a5568',
    fontSize: '0.9rem',
    marginBottom: '12px',
    fontFamily: 'inherit',
    fontWeight: '600',
  },
  amenitiesList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  amenityTag: {
    backgroundColor: '#edf2f7',
    color: '#4a5568',
    padding: '6px 12px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontFamily: 'inherit',
    fontWeight: '500',
    border: '1px solid #e2e8f0',
  },
  moreTag: {
    backgroundColor: '#f7fafc',
    color: '#718096',
    padding: '6px 12px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontFamily: 'inherit',
    fontWeight: '500',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: '16px',
  },
  agentInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  agentAvatar: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    backgroundColor: '#667eea',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '1.1rem',
    fontFamily: 'inherit',
  },
  agentDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  agentName: {
    color: '#2d3748',
    fontSize: '0.95rem',
    fontWeight: '600',
    fontFamily: 'inherit',
  },
  agentCompany: {
    color: '#718096',
    fontSize: '0.8rem',
    fontFamily: 'inherit',
    fontWeight: '500',
  },
  actionButtons: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  ctaButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#667eea',
    color: 'white',
    padding: '12px 20px',
    borderRadius: '12px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
    boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)',
  },
  ctaArrow: {
    fontSize: '1rem',
    transition: 'transform 0.3s ease',
    fontFamily: 'inherit',
  },
  statusIndicator: {
    position: 'absolute',
    top: '20px',
    right: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    padding: '8px 16px',
    borderRadius: '20px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  statusText: {
    color: 'white',
    fontSize: '0.8rem',
    fontWeight: '600',
    fontFamily: 'inherit',
  },
  hoverBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: '20px',
    border: '2px solid #667eea',
    pointerEvents: 'none',
    transition: 'opacity 0.3s ease',
  },
  // Modal Styles
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modal: {
    backgroundColor: 'white',
    padding: '32px',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    maxWidth: '400px',
    width: '100%',
    textAlign: 'center',
  },
  modalIcon: {
    fontSize: '3rem',
    marginBottom: '16px',
  },
  modalTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#2d3748',
    margin: '0 0 16px 0',
    fontFamily: 'inherit',
  },
  modalText: {
    color: '#718096',
    fontSize: '1rem',
    lineHeight: '1.5',
    margin: '0 0 24px 0',
    fontFamily: 'inherit',
  },
  modalActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
  },
  confirmDeleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.3s ease',
    flex: 1,
  },
  modalCancelButton: {
    backgroundColor: '#718096',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.3s ease',
    flex: 1,
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
    cursor: 'not-allowed',
  },
};

export default PropertyCard;