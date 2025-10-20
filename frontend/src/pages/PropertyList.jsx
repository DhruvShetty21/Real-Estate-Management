import React, { useState } from 'react'
import PropertyCard from '../components/PropertyCard'

const PropertyList = () => {
  const [properties] = useState([
    {
      id: 1,
      title: 'Modern Apartment in Downtown',
      price: 350000,
      location: 'New York, NY',
      bedrooms: 2,
      bathrooms: 2,
      squareFootage: 1200,
      description: 'Beautiful modern apartment in the heart of downtown with stunning city views.',
      image: '/apartment1.jpg'
    },
    {
      id: 2,
      title: 'Luxury Villa with Ocean View',
      price: 1200000,
      location: 'Miami, FL',
      bedrooms: 4,
      bathrooms: 3,
      squareFootage: 2800,
      description: 'Stunning luxury villa with panoramic ocean views and private pool.',
      image: '/villa1.jpg'
    },
    {
      id: 3,
      title: 'Cozy Suburban Family Home',
      price: 450000,
      location: 'Austin, TX',
      bedrooms: 3,
      bathrooms: 2,
      squareFootage: 1800,
      description: 'Perfect family home in a quiet suburban neighborhood with great schools.',
      image: '/house1.jpg'
    }
  ])

  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    location: ''
  })

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>Properties for Sale</h1>
      
      {/* Filters */}
      <div style={styles.filters}>
        <h3>Filters</h3>
        <div style={styles.filterGrid}>
          <div style={styles.filterGroup}>
            <label>Min Price</label>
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
            <label>Max Price</label>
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
            <label>Bedrooms</label>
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
            <label>Location</label>
            <input
              type="text"
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
              style={styles.filterInput}
              placeholder="City, State"
            />
          </div>
        </div>
      </div>

      {/* Property Grid */}
      <div style={styles.propertyGrid}>
        {properties.map(property => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>
    </div>
  )
}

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
  filters: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '2rem'
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginTop: '1rem'
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  filterInput: {
    padding: '0.5rem',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '1rem'
  },
  propertyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem'
  }
}

export default PropertyList