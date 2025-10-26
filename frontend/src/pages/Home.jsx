// Home.jsx - Premium Redesign
import React from 'react'
import { Link } from 'react-router-dom'

const Home = () => {
  return (
    <div style={styles.container}>
      {/* Premium Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroBackground}>
          <div style={styles.heroOverlay}></div>
          <div style={styles.heroPattern}></div>
        </div>
        
        <div style={styles.heroContent}>
          <div style={styles.heroText}>
            <div style={styles.badge}>
              🏆 Trusted by 10,000+ Homeowners
            </div>
            <h1 style={styles.heroTitle}>
              Discover Your <span style={styles.gradientText}>Perfect</span> Home Sanctuary
            </h1>
            <p style={styles.heroSubtitle}>
              Experience luxury living with our curated collection of premium properties. 
              From smart homes to waterfront estates, find your dream home with expert guidance.
            </p>
            
            <div style={styles.heroActions}>
              <Link to="/properties" style={styles.primaryCta}>
                <span>Explore Properties</span>
                <div style={styles.ctaIcon}>→</div>
              </Link>
              <Link to="/mortgage-calculator" style={styles.secondaryCta}>
                <span>Calculate Payment</span>
              </Link>
            </div>

            <div style={styles.trustIndicators}>
              <div style={styles.trustItem}>
                <div style={styles.trustIcon}>🔒</div>
                <span>Secure Transactions</span>
              </div>
              <div style={styles.trustItem}>
                <div style={styles.trustIcon}>⭐</div>
                <span>5-Star Service</span>
              </div>
              <div style={styles.trustItem}>
                <div style={styles.trustIcon}>🏅</div>
                <span>Award Winning</span>
              </div>
            </div>
          </div>

          <div style={styles.heroVisual}>
            <div style={styles.floatingCard}>
              <div style={styles.cardImage}></div>
              <div style={styles.cardContent}>
                <h4>Modern Villa</h4>
                <p>$1,200,000</p>
                <div style={styles.cardFeatures}>
                  <span>4 Beds</span>
                  <span>3 Baths</span>
                  <span>Pool</span>
                </div>
              </div>
            </div>
            <div style={styles.floatingCardSecondary}>
              <div style={styles.cardImageSecondary}></div>
              <div style={styles.cardContent}>
                <h4>City Apartment</h4>
                <p>$750,000</p>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div style={styles.scrollIndicator}>
          <div style={styles.scrollText}>Scroll to explore</div>
          <div style={styles.scrollArrow}>↓</div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={styles.features}>
        <div style={styles.sectionContainer}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Why We're Different</h2>
            <p style={styles.sectionSubtitle}>
              We combine cutting-edge technology with personalized service to deliver 
              an unmatched real estate experience
            </p>
          </div>

          <div style={styles.featuresGrid}>
            <div style={styles.featureCard}>
              <div style={styles.featureIconWrapper}>
                <div style={styles.featureIcon}>🤖</div>
              </div>
              <h3>AI-Powered Matching</h3>
              <p>Our intelligent system learns your preferences to show only properties you'll love</p>
              <div style={styles.featureHighlight}>NEW</div>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIconWrapper}>
                <div style={styles.featureIcon}>🎯</div>
              </div>
              <h3>Precision Search</h3>
              <p>Filter by commute time, school districts, amenities, and lifestyle preferences</p>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIconWrapper}>
                <div style={styles.featureIcon}>💰</div>
              </div>
              <h3>Best Price Guarantee</h3>
              <p>We ensure you get the best deal with our extensive market analysis</p>
            </div>

            <div style={styles.featureCard}>
              <div style={styles.featureIconWrapper}>
                <div style={styles.featureIcon}>🛡️</div>
              </div>
              <h3>Full Protection</h3>
              <p>Comprehensive support from search to settlement and beyond</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={styles.stats}>
        <div style={styles.statsContainer}>
          <div style={styles.statItem}>
            <div style={styles.statNumber}>$2B+</div>
            <div style={styles.statLabel}>Property Value Sold</div>
          </div>
          <div style={styles.statItem}>
            <div style={styles.statNumber}>5,000+</div>
            <div style={styles.statLabel}>Happy Families</div>
          </div>
          <div style={styles.statItem}>
            <div style={styles.statNumber}>98%</div>
            <div style={styles.statLabel}>Client Satisfaction</div>
          </div>
          <div style={styles.statItem}>
            <div style={styles.statNumber}>24/7</div>
            <div style={styles.statLabel}>Support Available</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={styles.cta}>
        <div style={styles.ctaContainer}>
          <div style={styles.ctaContent}>
            <h2 style={styles.ctaTitle}>Ready to Start Your Journey?</h2>
            <p style={styles.ctaDescription}>
              Join thousands of satisfied customers who found their perfect home with us. 
              Your dream home is just a click away.
            </p>
            <div style={styles.ctaButtons}>
              <Link to="/register" style={styles.ctaPrimary}>
                Start Free Trial
              </Link>
              <Link to="/properties" style={styles.ctaSecondary}>
                Browse Properties
              </Link>
            </div>
          </div>
          <div style={styles.ctaVisual}>
            <div style={styles.ctaBadge}>
              <div style={styles.badgeStar}>⭐</div>
              <div style={styles.badgeText}>Rated 4.9/5 Stars</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
  },
  hero: {
    position: 'relative',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 50%, #16213e 100%)',
  },
  heroBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%)',
  },
  heroPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
  },
  heroContent: {
    position: 'relative',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 40px',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '6rem',
    alignItems: 'center',
    zIndex: 2,
  },
  heroText: {
    color: 'white',
  },
  badge: {
    display: 'inline-block',
    backgroundColor: 'rgba(255,255,255,0.1)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '50px',
    fontSize: '0.9rem',
    marginBottom: '2rem',
    fontWeight: '500',
  },
  heroTitle: {
    fontSize: '4rem',
    fontWeight: 'bold',
    marginBottom: '1.5rem',
    lineHeight: '1.1',
    background: 'linear-gradient(135deg, #ffffff 0%, #a8b5db 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  gradientText: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  heroSubtitle: {
    fontSize: '1.3rem',
    marginBottom: '3rem',
    opacity: 0.8,
    lineHeight: '1.6',
    fontWeight: '300',
  },
  heroActions: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
    marginBottom: '3rem',
  },
  primaryCta: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    backgroundColor: '#667eea',
    color: 'white',
    padding: '1.2rem 2.5rem',
    borderRadius: '15px',
    textDecoration: 'none',
    fontSize: '1.1rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)',
    ':hover': {
      transform: 'translateY(-3px)',
      boxShadow: '0 15px 40px rgba(102, 126, 234, 0.6)',
      backgroundColor: '#5a6fd8',
    }
  },
  ctaIcon: {
    fontSize: '1.2rem',
    transition: 'transform 0.3s ease',
  },
  secondaryCta: {
    display: 'inline-block',
    backgroundColor: 'transparent',
    color: 'white',
    padding: '1.2rem 2.5rem',
    borderRadius: '15px',
    textDecoration: 'none',
    fontSize: '1.1rem',
    fontWeight: '600',
    border: '2px solid rgba(255,255,255,0.3)',
    transition: 'all 0.3s ease',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderColor: 'rgba(255,255,255,0.5)',
    }
  },
  trustIndicators: {
    display: 'flex',
    gap: '2rem',
    alignItems: 'center',
  },
  trustItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    opacity: 0.8,
  },
  trustIcon: {
    fontSize: '1rem',
  },
  heroVisual: {
    position: 'relative',
    height: '500px',
  },
  floatingCard: {
    position: 'absolute',
    top: '50%',
    right: '0',
    transform: 'translateY(-50%)',
    width: '300px',
    backgroundColor: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(20px)',
    borderRadius: '20px',
    padding: '1.5rem',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    border: '1px solid rgba(255,255,255,0.2)',
  },
  cardImage: {
    height: '180px',
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '12px',
    marginBottom: '1rem',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  cardContent: {
    color: '#2c3e50',
  },
  cardFeatures: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
    fontSize: '0.9rem',
  },
  floatingCardSecondary: {
    position: 'absolute',
    top: '20%',
    right: '200px',
    width: '250px',
    backgroundColor: 'rgba(255,255,255,0.9)',
    backdropFilter: 'blur(15px)',
    borderRadius: '15px',
    padding: '1rem',
    boxShadow: '0 15px 40px rgba(0,0,0,0.2)',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  cardImageSecondary: {
    height: '120px',
    backgroundColor: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    borderRadius: '8px',
    marginBottom: '1rem',
    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  },
  scrollIndicator: {
    position: 'absolute',
    bottom: '40px',
    left: '50%',
    transform: 'translateX(-50%)',
    color: 'white',
    textAlign: 'center',
    opacity: 0.7,
  },
  scrollText: {
    fontSize: '0.9rem',
    marginBottom: '0.5rem',
  },
  scrollArrow: {
    fontSize: '1.2rem',
    animation: 'bounce 2s infinite',
  },
  features: {
    padding: '8rem 0',
    backgroundColor: '#f8fafc',
  },
  sectionContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 40px',
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '5rem',
  },
  sectionTitle: {
    fontSize: '3rem',
    marginBottom: '1.5rem',
    color: '#2c3e50',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  sectionSubtitle: {
    fontSize: '1.3rem',
    color: '#7f8c8d',
    maxWidth: '700px',
    margin: '0 auto',
    lineHeight: '1.6',
    fontWeight: '300',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2.5rem',
  },
  featureCard: {
    backgroundColor: 'white',
    padding: '3rem 2rem',
    borderRadius: '25px',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
    transition: 'all 0.3s ease',
    border: '1px solid #f1f3f4',
    position: 'relative',
    ':hover': {
      transform: 'translateY(-10px)',
      boxShadow: '0 25px 60px rgba(0,0,0,0.15)',
    }
  },
  featureIconWrapper: {
    width: '80px',
    height: '80px',
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
  },
  featureIcon: {
    fontSize: '2.5rem',
  },
  featureHighlight: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.3rem 0.8rem',
    borderRadius: '15px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
  },
  stats: {
    padding: '6rem 0',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
  },
  statsContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 40px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '3rem',
    textAlign: 'center',
  },
  statItem: {
    
  },
  statNumber: {
    fontSize: '3.5rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
    background: 'linear-gradient(135deg, #ffffff 0%, #e0e7ff 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  statLabel: {
    fontSize: '1.1rem',
    opacity: 0.9,
    fontWeight: '300',
  },
  cta: {
    padding: '8rem 0',
    backgroundColor: '#0f1419',
    color: 'white',
  },
  ctaContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 40px',
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    gap: '4rem',
    alignItems: 'center',
  },
  ctaContent: {
    
  },
  ctaTitle: {
    fontSize: '3rem',
    marginBottom: '1.5rem',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #ffffff 0%, #a8b5db 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  ctaDescription: {
    fontSize: '1.3rem',
    marginBottom: '2.5rem',
    opacity: 0.8,
    lineHeight: '1.6',
    fontWeight: '300',
  },
  ctaButtons: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
  },
  ctaPrimary: {
    display: 'inline-block',
    backgroundColor: '#667eea',
    color: 'white',
    padding: '1.2rem 2.5rem',
    borderRadius: '15px',
    textDecoration: 'none',
    fontSize: '1.1rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)',
    ':hover': {
      transform: 'translateY(-3px)',
      boxShadow: '0 15px 40px rgba(102, 126, 234, 0.6)',
    }
  },
  ctaSecondary: {
    display: 'inline-block',
    backgroundColor: 'transparent',
    color: 'white',
    padding: '1.2rem 2.5rem',
    borderRadius: '15px',
    textDecoration: 'none',
    fontSize: '1.1rem',
    fontWeight: '600',
    border: '2px solid rgba(255,255,255,0.3)',
    transition: 'all 0.3s ease',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderColor: 'rgba(255,255,255,0.5)',
    }
  },
  ctaVisual: {
    position: 'relative',
  },
  ctaBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    backgroundColor: 'rgba(255,255,255,0.1)',
    backdropFilter: 'blur(10px)',
    padding: '1rem 1.5rem',
    borderRadius: '50px',
    border: '1px solid rgba(255,255,255,0.2)',
  },
  badgeStar: {
    fontSize: '1.5rem',
  },
  badgeText: {
    fontSize: '1rem',
    fontWeight: '500',
  },
}

export default Home