import React, { useState, useEffect } from 'react'
import PropertyCard from '../components/PropertyCard'
import axios from 'axios'




const PropertyList = () => {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)

  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    city: '',
    type: '',
    bedrooms: '',
    bathrooms: ''
  })

  // Get token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('token') || localStorage.getItem('authToken') || localStorage.getItem('userToken')
  }

  useEffect(() => {
    fetchProperties()
  }, [])

  const fetchProperties = async () => {
    try {
      setLoading(true)
      const token = getAuthToken()
      const config = token ? {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      } : {}

      const response = await axios.get('http://localhost:5000/api/properties', config)
      
      // Handle both response formats
      if (response.data.data) {
        setProperties(response.data.data)
      } else if (Array.isArray(response.data)) {
        setProperties(response.data)
      } else {
        setProperties([])
      }
    } catch (error) {
      console.error('Error fetching properties:', error)
      setError('Failed to load properties. Please try again later.')
      setProperties([])
    } finally {
      setLoading(false)
    }
  }

  // Delete function with Authorization header
  const handleDeleteProperty = async (propertyId) => {
    if (!propertyId) {
      console.error('No property ID provided for deletion')
      setError('Invalid property ID')
      return
    }

    // Check if user is logged in
    const token = getAuthToken()
    if (!token) {
      setError('You need to be logged in to delete properties')
      alert('Please log in to delete properties')
      return
    }

    if (!window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      return
    }

    try {
      setDeleteLoading(true)
      console.log('Deleting property with ID:', propertyId)

      const config = {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }

      const response = await axios.delete(`http://localhost:5000/api/properties/${propertyId}`, config)
      
      if (response.status === 200 || response.status === 204) {
        // Remove the deleted property from the state
        setProperties(prevProperties => 
          prevProperties.filter(property => property._id !== propertyId)
        )
        console.log('Property deleted successfully')
        
        // Show success message
        setError('')
        alert('Property deleted successfully!')
      } else {
        throw new Error('Failed to delete property')
      }
    } catch (error) {
      console.error('Error deleting property:', error)
      
      let errorMessage = 'Failed to delete property. Please try again.'
      
      if (error.response?.status === 401) {
        errorMessage = 'Unauthorized: Please log in again.'
        // Clear invalid token
        localStorage.removeItem('token')
        localStorage.removeItem('authToken')
        localStorage.removeItem('userToken')
      } else if (error.response?.status === 403) {
        errorMessage = 'Forbidden: You do not have permission to delete this property.'
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.message) {
        errorMessage = error.message
      }
      
      setError(errorMessage)
      alert(errorMessage)
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  const handlePropertyDelete = async (propertyId) => {
    console.log('DELETE: Starting deletion for:', propertyId);
    
    setDeleteLoading(propertyId)
    try {
      const token = localStorage.getItem('token')
      
      console.log('DELETE: Making API call...');
      const response = await axios.delete(`http://localhost:5000/api/properties/${propertyId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      console.log('DELETE: API Response:', response.data);

      if (response.data.success) {
        console.log('DELETE: Removing from UI...');
        // Remove from state - this should make the card disappear
        setProperties(prev => prev.filter(property => property._id !== propertyId))
        console.log('DELETE: Success!');
      } else {
        throw new Error(response.data.message || 'Failed to delete property')
      }
    } catch (error) {
      console.error('DELETE: Error:', error);
      alert(error.response?.data?.message || 'Failed to delete property. Please try again.')
    } finally {
      setDeleteLoading(null)
    }
  }

  const applyFilters = async () => {
    try {
      setLoading(true)
      const queryParams = new URLSearchParams()
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value)
      })

      const token = getAuthToken()
      const config = token ? {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      } : {}

      const response = await axios.get(`http://localhost:5000/api/properties?${queryParams}`, config)
      
      if (response.data.data) {
        setProperties(response.data.data)
      } else if (Array.isArray(response.data)) {
        setProperties(response.data)
      } else {
        setProperties([])
      }
    } catch (error) {
      console.error('Error filtering properties:', error)
      setError('Failed to apply filters')
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      city: '',
      type: '',
      bedrooms: '',
      bathrooms: ''
    })
    fetchProperties()
  }

  // Check if user is logged in
  const isLoggedIn = !!getAuthToken()

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading properties...</div>
      </div>
    )
  }

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Properties for Sale</h1>
      
      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      {!isLoggedIn && (
        <div style={styles.warning}>
          ⚠️ Log in to manage properties (edit/delete)
        </div>
      )}
      
      {/* Filters */}
      <div style={styles.filters}>
        <h3 style={styles.filterTitle}>Find Your Perfect Home</h3>
        <div style={styles.filterGrid}>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Min Price</label>
            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleFilterChange}
              style={styles.filterInput}
              placeholder="Min Price"
            />
          </div>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Max Price</label>
            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              style={styles.filterInput}
              placeholder="Max Price"
            />
          </div>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>City</label>
            <input
              type="text"
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              style={styles.filterInput}
              placeholder="Enter city"
            />
          </div>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Type</label>
            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              style={styles.filterInput}
            >
              <option value="">All Types</option>
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="condo">Condo</option>
              <option value="townhouse">Townhouse</option>
              <option value="villa">Villa</option>
            </select>
          </div>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Bedrooms</label>
            <select
              name="bedrooms"
              value={filters.bedrooms}
              onChange={handleFilterChange}
              style={styles.filterInput}
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
            </select>
          </div>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Bathrooms</label>
            <select
              name="bathrooms"
              value={filters.bathrooms}
              onChange={handleFilterChange}
              style={styles.filterInput}
            >
              <option value="">Any</option>
              <option value="1">1+</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
            </select>
          </div>
        </div>
        <div style={styles.filterActions}>
          <button onClick={applyFilters} style={styles.applyButton}>
            Apply Filters
          </button>
          <button onClick={clearFilters} style={styles.clearButton}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Property Grid */}
      {properties.length > 0 ? (
        <>
          <div style={styles.resultsInfo}>
            Found {properties.length} propert{properties.length === 1 ? 'y' : 'ies'}
            {isLoggedIn && ' - You can manage these properties'}
          </div>
          <div style={styles.propertyGrid}>
            {properties.map(property => (
              <PropertyCard 
                key={property._id || property.id} 
                property={property}
                showDeleteButton={isLoggedIn} // Only show delete button if user is logged in
                onDelete={handleDeleteProperty}
                deleteLoading={deleteLoading}
              />
            ))}
          </div>
        </>
      ) : (
        <div style={styles.noProperties}>
          <h3>No properties found</h3>
          <p>Try adjusting your filters or check back later for new listings.</p>
          <button onClick={clearFilters} style={styles.clearButton}>
            Show All Properties
          </button>
        </div>
      )}
    </div>
  )
}

// ... keep your existing styles the same ...

const styles = {
  container: {
    padding: '2rem 0'
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '2rem',
    color: '#2c3e50',
    textAlign: 'center'
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    fontSize: '1.2rem'
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '1rem',
    borderRadius: '5px',
    marginBottom: '2rem',
    textAlign: 'center'
  },
  filters: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '2rem'
  },
  filterTitle: {
    marginBottom: '1rem',
    color: '#2c3e50'
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1rem'
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  filterLabel: {
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#34495e'
  },
  filterInput: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem'
  },
  filterActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center'
  },
  applyButton: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1rem'
  },
  clearButton: {
    backgroundColor: '#95a5a6',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1rem'
  },
  resultsInfo: {
    marginBottom: '1rem',
    color: '#7f8c8d',
    fontSize: '1.1rem'
  },
  propertyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem'
  },
  noProperties: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  }
}

export default PropertyList