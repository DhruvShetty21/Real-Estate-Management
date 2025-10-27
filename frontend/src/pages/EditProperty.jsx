import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

const EditProperty = () => {
  const { id } = useParams()
  const navigate = useNavigate()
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
    type: 'apartment',
    yearBuilt: '',
    amenities: [],
    isActive: true
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProperty()
  }, [id])

  const fetchProperty = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const response = await axios.get(`http://localhost:5000/api/properties/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        const property = response.data.data
        setFormData({
          title: property.title || '',
          description: property.description || '',
          price: property.price || '',
          location: {
            address: property.location?.address || '',
            city: property.location?.city || '',
            state: property.location?.state || '',
            zipCode: property.location?.zipCode || ''
          },
          bedrooms: property.bedrooms || '',
          bathrooms: property.bathrooms || '',
          squareFootage: property.squareFootage || '',
          type: property.type || 'apartment',
          yearBuilt: property.yearBuilt || '',
          amenities: property.amenities || [],
          isActive: property.isActive !== false
        })
      }
    } catch (error) {
      console.error('Error fetching property:', error)
      setError('Failed to load property')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    
    if (name.startsWith('location.')) {
      const locationField = name.split('.')[1]
      setFormData({
        ...formData,
        location: {
          ...formData.location,
          [locationField]: value
        }
      })
    } else if (type === 'checkbox') {
      setFormData({
        ...formData,
        [name]: checked
      })
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const token = localStorage.getItem('token')
      const response = await axios.put(`http://localhost:5000/api/properties/${id}`, formData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        alert('Property updated successfully!')
        navigate('/my-properties')
      }
    } catch (error) {
      console.error('Error updating property:', error)
      setError(error.response?.data?.message || 'Failed to update property')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading property...</div>
      </div>
    )
  }

  return (
    <div className="container" style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Edit Property</h1>
        <button onClick={() => navigate('/my-properties')} style={styles.backButton}>
          ← Back to My Properties
        </button>
      </div>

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
              disabled={saving}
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
              disabled={saving}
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
              disabled={saving}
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
              disabled={saving}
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
                disabled={saving}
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
                disabled={saving}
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
              disabled={saving}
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
                disabled={saving}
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
                disabled={saving}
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
                disabled={saving}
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
                disabled={saving}
                min="1800"
                max={new Date().getFullYear()}
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Property Type *</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              style={styles.select}
              required
              disabled={saving}
            >
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="condo">Condo</option>
              <option value="townhouse">Townhouse</option>
              <option value="villa">Villa</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                style={styles.checkbox}
                disabled={saving}
              />
              Property is active and visible to users
            </label>
          </div>
        </div>

        <div style={styles.formActions}>
          <button 
            type="submit" 
            style={{
              ...styles.submitButton,
              ...(saving && styles.buttonDisabled)
            }}
            disabled={saving}
          >
            {saving ? 'Updating Property...' : 'Update Property'}
          </button>
          <button 
            type="button"
            onClick={() => navigate('/my-properties')}
            style={styles.cancelButton}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem 0',
    maxWidth: '800px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  title: {
    fontSize: '2rem',
    color: '#2c3e50',
    margin: 0
  },
  backButton: {
    backgroundColor: '#95a5a6',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    textDecoration: 'none',
    fontSize: '0.9rem'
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
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#2c3e50',
    cursor: 'pointer'
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem'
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
  checkbox: {
    width: 'auto'
  },
  formActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center'
  },
  submitButton: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    flex: 1
  },
  cancelButton: {
    backgroundColor: '#95a5a6',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    flex: 1
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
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
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    fontSize: '1.2rem'
  }
}

export default EditProperty