import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const PropertyCardWithDelete = ({ property, showDeleteButton = true, onDelete, deleteLoading = false }) => {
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
    if (typeof image === 'string') return image;
    if (image.url) return image.url;
    return '/placeholder-property.jpg';
  };

  const images = property.images || [];
  const currentImage = images.length > 0 ? getImageUrl(images[currentImageIndex]) : '/placeholder-property.jpg';
  const primaryImage = images.find(img => img.isPrimary);
  const displayImage = primaryImage ? getImageUrl(primaryImage) : currentImage;

  const handleDeleteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Delete button clicked for property:', property._id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    console.log('Confirming delete for property:', property._id);
    setIsDeleting(true);
    try {
      if (onDelete) {
        console.log('Calling onDelete with ID:', property._id);
        await onDelete(property._id);
        console.log('Delete successful');
      } else {
        console.error('onDelete function is not provided');
        alert('Delete function not available - check console');
      }
    } catch (error) {
      console.error('Error deleting property:', error);
      alert('Failed to delete property. Please try again.');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  const isLoading = isDeleting || deleteLoading;

  return (
    <div 
      style={styles.card}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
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
            onError={(e) => e.target.src = '/placeholder-property.jpg'}
            onLoad={() => setImageLoaded(true)}
          />
          {!imageLoaded && <div style={styles.imageSkeleton}></div>}
          <div style={styles.imageOverlay}></div>
        </div>
        
        {/* Badges */}
        <div style={styles.badgeContainer}>
          <div style={styles.typeBadge}>
            {propertyType}
          </div>
          {property.featured && (
            <div style={styles.featuredBadge}>
              ⭐ Featured
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{
          ...styles.actionOverlay,
          opacity: isHovered ? 1 : 0,
          transform: isHovered ? 'translateY(0)' : 'translateY(10px)'
        }}>
          <Link 
            to={`/edit-property/${property._id}`} 
            style={styles.editOverlayButton}
            onClick={(e) => e.stopPropagation()}
          >
            ✏️ Edit
          </Link>
          
          {showDeleteButton && (
            <button 
              style={{
                ...styles.deleteOverlayButton,
                opacity: isLoading ? 0.7 : 1
              }}
              onClick={handleDeleteClick}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Deleting...' : '🗑️ Delete'}
            </button>
          )}
        </div>
      </div>
      
      {/* Content Section */}
      <div style={styles.content}>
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
            {property.price && <div style={styles.priceSubtitle}>Asking Price</div>}
          </div>
        </div>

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
              style={styles.ctaButton}
            >
              <span>View Details</span>
              <div style={styles.ctaArrow}>→</div>
            </Link>
          </div>
        </div>
      </div>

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
  },
  featuredBadge: {
    backgroundColor: 'rgba(255, 193, 7, 0.95)',
    color: '#000',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '600',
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
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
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
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  content: {
    padding: '24px',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1a202c',
    margin: '0 0 8px 0',
  },
  location: {
    color: '#718096',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  price: {
    fontSize: '1.6rem',
    fontWeight: '700',
    color: '#2d3748',
    margin: '0',
  },
  priceSubtitle: {
    fontSize: '0.8rem',
    color: '#718096',
    marginTop: '4px',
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
  detailValue: {
    color: '#2d3748',
    fontSize: '1.2rem',
    fontWeight: '600',
  },
  detailLabel: {
    color: '#718096',
    fontSize: '0.85rem',
    marginTop: '2px',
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
  },
  agentDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  agentName: {
    color: '#2d3748',
    fontSize: '0.95rem',
    fontWeight: '600',
  },
  agentCompany: {
    color: '#718096',
    fontSize: '0.8rem',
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
  },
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
  confirmDeleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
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
    flex: 1,
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
    cursor: 'not-allowed',
  },
};

export default PropertyCardWithDelete;