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

    try {
      const response = await axios.post('http://localhost:5000/api/properties', formData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      console.log('Property created:', response.data)
      alert('Property added successfully!')
      navigate('/properties')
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

        <button 
          type="submit" 
          style={{
            ...styles.submitButton,
            ...(loading && styles.buttonDisabled)
          }}
          disabled={loading}
        >
          {loading ? 'Adding Property...' : 'Add Property'}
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
  }
}

export default AddProperty