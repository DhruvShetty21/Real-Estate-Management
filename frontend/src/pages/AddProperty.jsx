import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const AddProperty = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: {
      address: '',
      city: '',
      state: '',
      zipCode: ''
    },
    bedrooms: '',
    bathrooms: '',
    squareFootage: '',
    propertyType: 'apartment',
    yearBuilt: '',
    amenities: []
  })
  const [photos, setPhotos] = useState([])
  const [photoPreviews, setPhotoPreviews] = useState([])
  const [uploadingPhotos, setUploadingPhotos] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    
    if (name.startsWith('location.')) {
      const locationField = name.split('.')[1]
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          [locationField]: value
        }
      })
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
    
    if (error) setError('')
  }

  // Handle photo selection
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files)
    if (files.length + photos.length > 10) {
      setError('Maximum 10 photos allowed')
      return
    }

    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
      const maxSize = 5 * 1024 * 1024; // 5MB
      
      if (!validTypes.includes(file.type)) {
        alert(`Invalid file type: ${file.name}. Only JPEG, PNG, and GIF images are allowed.`);
        return false;
      }
      
      if (file.size > maxSize) {
        alert(`File too large: ${file.name}. Maximum size is 5MB.`);
        return false;
      }
      
      return true;
    });

    // Create previews
    const newPreviews = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      isPrimary: photoPreviews.length === 0 && photos.length === 0 // First photo is primary
    }))

    setPhotoPreviews(prev => [...prev, ...newPreviews])
    setPhotos(prev => [...prev, ...validFiles])
  }

  const removePhoto = (index) => {
    URL.revokeObjectURL(photoPreviews[index].preview)
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index))
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  const setPrimaryPhoto = (index) => {
    const newPreviews = photoPreviews.map((preview, i) => ({
      ...preview,
      isPrimary: i === index
    }))
    setPhotoPreviews(newPreviews)
  }

  // Upload photos after property creation
  const uploadPropertyPhotos = async (propertyId) => {
    if (photos.length === 0) return

    setUploadingPhotos(true)
    const token = localStorage.getItem('token')
    
    const uploadFormData = new FormData()
    photos.forEach((photo, index) => {
      uploadFormData.append('photos', photo)
      // Add caption if needed
      if (photoPreviews[index]?.caption) {
        if (!uploadFormData.has('captions')) {
          uploadFormData.append('captions', [])
        }
        // This would need backend support for captions
      }
    })

    try {
      await axios.post(`http://localhost:5000/api/properties/${propertyId}/photos`, uploadFormData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      })
    } catch (error) {
      console.error('Error uploading photos:', error)
      throw new Error('Failed to upload photos')
    } finally {
      setUploadingPhotos(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const token = localStorage.getItem('token')
    if (!token) {
      setError('Please login to add a property')
      setLoading(false)
      return
    }

    // Basic validation
    if (!formData.title || !formData.description || !formData.price || !formData.location.city) {
      setError('Please fill in all required fields')
      setLoading(false)
      return
    }

    try {
      // First create the property
      const response = await axios.post('http://localhost:5000/api/properties', formData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      const propertyId = response.data.data._id

      // Then upload photos if any
      if (photos.length > 0) {
        await uploadPropertyPhotos(propertyId)
      }

      alert('Property added successfully!')
      navigate('/dashboard')
    } catch (error) {
      console.error('Error creating property:', error)
      if (error.response) {
        setError(error.response.data.message || 'Failed to create property')
      } else if (error.request) {
        setError('Cannot connect to server. Please try again later.')
      } else {
        setError('An unexpected error occurred')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Add New Property</h1>
      
      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formSection}>
          <h3 style={styles.sectionTitle}>Basic Information</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Property Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              style={styles.input}
              required
              disabled={loading}
              placeholder="e.g., Modern Apartment in Downtown"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              style={styles.textarea}
              required
              rows="4"
              disabled={loading}
              placeholder="Describe your property in detail..."
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Price *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              style={styles.input}
              required
              disabled={loading}
              placeholder="350000"
              min="0"
            />
          </div>
        </div>

        <div style={styles.formSection}>
          <h3 style={styles.sectionTitle}>Location</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Address</label>
            <input
              type="text"
              name="location.address"
              value={formData.location.address}
              onChange={handleChange}
              style={styles.input}
              disabled={loading}
              placeholder="123 Main Street"
            />
          </div>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>City *</label>
              <input
                type="text"
                name="location.city"
                value={formData.location.city}
                onChange={handleChange}
                style={styles.input}
                required
                disabled={loading}
                placeholder="New York"
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>State</label>
              <input
                type="text"
                name="location.state"
                value={formData.location.state}
                onChange={handleChange}
                style={styles.input}
                disabled={loading}
                placeholder="NY"
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>ZIP Code</label>
            <input
              type="text"
              name="location.zipCode"
              value={formData.location.zipCode}
              onChange={handleChange}
              style={styles.input}
              disabled={loading}
              placeholder="10001"
            />
          </div>
        </div>

        <div style={styles.formSection}>
          <h3 style={styles.sectionTitle}>Property Details</h3>
          
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Bedrooms *</label>
              <input
                type="number"
                name="bedrooms"
                value={formData.bedrooms}
                onChange={handleChange}
                style={styles.input}
                required
                disabled={loading}
                placeholder="2"
                min="0"
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Bathrooms *</label>
              <input
                type="number"
                name="bathrooms"
                value={formData.bathrooms}
                onChange={handleChange}
                style={styles.input}
                required
                disabled={loading}
                placeholder="2"
                min="0"
              />
            </div>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Square Footage</label>
              <input
                type="number"
                name="squareFootage"
                value={formData.squareFootage}
                onChange={handleChange}
                style={styles.input}
                disabled={loading}
                placeholder="1200"
                min="0"
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Year Built</label>
              <input
                type="number"
                name="yearBuilt"
                value={formData.yearBuilt}
                onChange={handleChange}
                style={styles.input}
                disabled={loading}
                placeholder="2018"
                min="1800"
                max={new Date().getFullYear()}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Property Type *</label>
            <select
              name="propertyType"
              value={formData.propertyType}
              onChange={handleChange}
              style={styles.select}
              required
              disabled={loading}
            >
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="condo">Condo</option>
              <option value="townhouse">Townhouse</option>
              <option value="villa">Villa</option>
            </select>
          </div>
        </div>

        {/* Photo Upload Section */}
        <div style={styles.formSection}>
          <h3 style={styles.sectionTitle}>Property Photos</h3>
          <p style={styles.photoHelpText}>Add up to 10 photos. The first photo will be used as the primary image.</p>
          
          <div style={styles.photoUploadArea}>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotoUpload}
              style={styles.fileInput}
              id="photo-upload"
              disabled={loading || uploadingPhotos}
            />
            <label htmlFor="photo-upload" style={styles.uploadLabel}>
              <div style={styles.uploadContent}>
                <span style={styles.uploadIcon}>📷</span>
                <p>Click to upload photos</p>
                <small>Maximum 10 photos, 5MB each (JPEG, PNG, GIF)</small>
              </div>
            </label>
          </div>

          {/* Photo Previews */}
          {photoPreviews.length > 0 && (
            <div style={styles.photoPreviews}>
              <h4>Selected Photos ({photoPreviews.length}/10)</h4>
              <div style={styles.previewsGrid}>
                {photoPreviews.map((preview, index) => (
                  <div key={index} style={styles.photoPreview}>
                    <img 
                      src={preview.preview} 
                      alt={`Preview ${index + 1}`}
                      style={styles.previewImage}
                    />
                    <div style={styles.photoActions}>
                      {preview.isPrimary && (
                        <span style={styles.primaryBadge}>Primary</span>
                      )}
                      {!preview.isPrimary && (
                        <button
                          type="button"
                          onClick={() => setPrimaryPhoto(index)}
                          style={styles.primaryButton}
                          disabled={loading}
                        >
                          Set Primary
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        style={styles.removeButton}
                        disabled={loading}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button 
          type="submit" 
          style={{
            ...styles.submitButton,
            ...((loading || uploadingPhotos) && styles.buttonDisabled)
          }}
          disabled={loading || uploadingPhotos}
        >
          {loading ? 'Adding Property...' : 
           uploadingPhotos ? 'Uploading Photos...' : 'Add Property'}
        </button>
      </form>
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem 0',
    maxWidth: '800px'
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '2rem',
    color: '#2c3e50',
    textAlign: 'center'
  },
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  formSection: {
    marginBottom: '2rem',
    paddingBottom: '2rem',
    borderBottom: '1px solid #eee'
  },
  sectionTitle: {
    fontSize: '1.5rem',
    marginBottom: '1.5rem',
    color: '#34495e'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem'
  },
  formGroup: {
    marginBottom: '1.5rem'
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#2c3e50'
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem',
    transition: 'border-color 0.3s ease'
  },
  textarea: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem',
    resize: 'vertical',
    minHeight: '100px'
  },
  select: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem',
    backgroundColor: 'white'
  },
  submitButton: {
    width: '100%',
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease'
  },
  buttonDisabled: {
    backgroundColor: '#95a5a6',
    cursor: 'not-allowed'
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '0.75rem',
    borderRadius: '5px',
    marginBottom: '1rem',
    border: '1px solid #f5c6cb'
  },
  photoHelpText: {
    color: '#666',
    marginBottom: '1rem',
    fontSize: '0.9rem'
  },
  photoUploadArea: {
    border: '2px dashed #ddd',
    borderRadius: '10px',
    padding: '2rem',
    textAlign: 'center',
    marginBottom: '1rem',
    transition: 'border-color 0.3s ease',
    ':hover': {
      borderColor: '#3498db'
    }
  },
  fileInput: {
    display: 'none'
  },
  uploadLabel: {
    cursor: 'pointer',
    display: 'block'
  },
  uploadContent: {
    color: '#666'
  },
  uploadIcon: {
    fontSize: '3rem',
    marginBottom: '1rem'
  },
  photoPreviews: {
    marginTop: '1rem'
  },
  previewsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '1rem',
    marginTop: '1rem'
  },
  photoPreview: {
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    border: '2px solid transparent'
  },
  previewImage: {
    width: '100%',
    height: '120px',
    objectFit: 'cover'
  },
  photoActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'rgba(0,0,0,0.7)',
    padding: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem'
  },
  primaryBadge: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '0.25rem',
    borderRadius: '3px',
    fontSize: '0.7rem',
    textAlign: 'center'
  },
  primaryButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '0.25rem',
    borderRadius: '3px',
    fontSize: '0.7rem',
    cursor: 'pointer'
  },
  removeButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '0.25rem',
    borderRadius: '3px',
    fontSize: '0.7rem',
    cursor: 'pointer'
  }
}

export default AddProperty