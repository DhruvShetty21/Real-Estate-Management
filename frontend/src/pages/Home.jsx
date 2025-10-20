import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Find Your Dream Home</h1>
          <p style={styles.heroSubtitle}>
            Discover the perfect property that matches your lifestyle and budget
          </p>
          <Link to="/properties" style={styles.heroButton}>
            Browse Properties
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.features}>
        <div className="container">
          <h2 style={styles.sectionTitle}>Why Choose Us?</h2>
          <div style={styles.featuresGrid}>
            <div style={styles.feature}>
              <h3>Wide Selection</h3>
              <p>Thousands of properties to choose from across the country</p>
            </div>
            <div style={styles.feature}>
              <h3>Expert Agents</h3>
              <p>Professional real estate agents to guide you every step of the way</p>
            </div>
            <div style={styles.feature}>
              <h3>Best Prices</h3>
              <p>Competitive pricing and transparent fee structure</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

const styles = {
  hero: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '6rem 0',
    textAlign: 'center'
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '0 20px'
  },
  heroTitle: {
    fontSize: '3rem',
    marginBottom: '1rem',
    fontWeight: 'bold'
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    marginBottom: '2rem',
    opacity: 0.9
  },
  heroButton: {
    display: 'inline-block',
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '1rem 2rem',
    borderRadius: '5px',
    textDecoration: 'none',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    transition: 'background-color 0.3s ease'
  },
  features: {
    padding: '5rem 0',
    backgroundColor: 'white'
  },
  sectionTitle: {
    textAlign: 'center',
    fontSize: '2.5rem',
    marginBottom: '3rem',
    color: '#2c3e50'
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem'
  },
  feature: {
    textAlign: 'center',
    padding: '2rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '10px'
  }
}

export default Home