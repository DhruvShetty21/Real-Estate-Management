import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

const PropertyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [showContactForm, setShowContactForm] = useState(false)
  const [showScheduleForm, setShowScheduleForm] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  })
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    time: '',
    notes: ''
  })
  const [notification, setNotification] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const userObj = JSON.parse(userData)
      setUser(userObj)
      setContactForm(prev => ({
        ...prev,
        name: userObj.name,
        email: userObj.email
      }))
    }

    fetchProperty()
  }, [id])

  const fetchProperty = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`http://localhost:5000/api/properties/${id}`)
      
      if (response.data.success) {
        setProperty(response.data.data)
      } else {
        setError('Property not found')
      }
    } catch (error) {
      console.error('Error fetching property:', error)
      if (error.response?.status === 404) {
        setError('Property not found')
      } else {
        setError('Failed to load property details')
      }
    } finally {
      setLoading(false)
    }
  }

  // Get images properly - handle both string and object formats
  const images = property?.images || [];
  const mainImage = images.length > 0 ? 
    (typeof images[selectedImageIndex] === 'string' ? images[selectedImageIndex] : images[selectedImageIndex]?.url) : 
    '/placeholder-property.jpg';

  const nextImage = () => {
    if (images.length > 1) {
      setSelectedImageIndex((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = () => {
    if (images.length > 1) {
      setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };


  const handleContactSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    
    try {
      const token = localStorage.getItem('token')
      
      // Validate that property and agent exist
      if (!property || !property.listedBy || !property.listedBy._id) {
        setNotification('Cannot send message: Agent information not available')
        return
      }

      const messageData = {
        propertyId: property._id,
        receiverId: property.listedBy._id,
        type: 'contact',
        subject: `Interest in ${property.title}`,
        message: contactForm.message,
        phone: contactForm.phone
      }

      console.log('Sending message:', messageData)

      const response = await axios.post('http://localhost:5000/api/messages', messageData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        setNotification('Your message has been sent to the agent!')
        setShowContactForm(false)
        setContactForm({
          name: user?.name || '',
          email: user?.email || '',
          phone: '',
          message: `I'm interested in ${property.title}. Please contact me with more information.`
        })
      }
    } catch (error) {
      console.error('Error sending message:', error)
      if (error.response?.data?.message) {
        setNotification(`Failed to send message: ${error.response.data.message}`)
      } else {
        setNotification('Failed to send message. Please try again.')
      }
    } finally {
      setSending(false)
      setTimeout(() => setNotification(''), 5000)
    }
  }

  const handleScheduleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    
    try {
      const token = localStorage.getItem('token')
      
      // Validate that property and agent exist
      if (!property || !property.listedBy || !property.listedBy._id) {
        setNotification('Cannot schedule tour: Agent information not available')
        return
      }

      const messageData = {
        propertyId: property._id,
        receiverId: property.listedBy._id,
        type: 'tour_request',
        subject: `Tour Request for ${property.title}`,
        message: scheduleForm.notes || `I would like to schedule a tour for ${property.title}.`,
        phone: contactForm.phone,
        preferredDate: scheduleForm.date,
        preferredTime: scheduleForm.time
      }

      console.log('Scheduling tour:', messageData)

      const response = await axios.post('http://localhost:5000/api/messages', messageData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        setNotification('Tour scheduled successfully! The agent will contact you to confirm.')
        setShowScheduleForm(false)
        setScheduleForm({
          date: '',
          time: '',
          notes: ''
        })
      }
    } catch (error) {
      console.error('Error scheduling tour:', error)
      if (error.response?.data?.message) {
        setNotification(`Failed to schedule tour: ${error.response.data.message}`)
      } else {
        setNotification('Failed to schedule tour. Please try again.')
      }
    } finally {
      setSending(false)
      setTimeout(() => setNotification(''), 5000)
    }
  }

  const handleContactAgent = () => {
    if (!user) {
      alert('Please login to contact the agent')
      navigate('/login')
      return
    }
    
    // Check if agent information is available
    if (!property || !property.listedBy) {
      setNotification('Agent information not available. Cannot send message.')
      setTimeout(() => setNotification(''), 5000)
      return
    }
    
    setShowContactForm(true)
    setShowScheduleForm(false)
    setContactForm(prev => ({
      ...prev,
      message: `I'm interested in ${property.title}. Please contact me with more information.`
    }))
  }

  const handleScheduleTour = () => {
    if (!user) {
      alert('Please login to schedule a tour')
      navigate('/login')
      return
    }
    
    // Check if agent information is available
    if (!property || !property.listedBy) {
      setNotification('Agent information not available. Cannot schedule tour.')
      setTimeout(() => setNotification(''), 5000)
      return
    }
    
    setShowScheduleForm(true)
    setShowContactForm(false)
  }

  const handleSendMessage = () => {
    if (!user) {
      alert('Please login to send a message')
      navigate('/login')
      return
    }
    
    // Check if agent information is available
    if (!property || !property.listedBy) {
      setNotification('Agent information not available. Cannot send message.')
      setTimeout(() => setNotification(''), 5000)
      return
    }
    
    setShowContactForm(true)
    setShowScheduleForm(false)
  }

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading property details...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <h2>{error}</h2>
        <button onClick={() => navigate('/properties')} style={styles.backButton}>
          Back to Properties
        </button>
      </div>
    )
  }

  if (!property) {
    return (
      <div style={styles.errorContainer}>
        <h2>Property not found</h2>
        <button onClick={() => navigate('/properties')} style={styles.backButton}>
          Back to Properties
        </button>
      </div>
    )
  }

  return (
    <div className="container" style={styles.container}>
      {/* Notification */}
      {notification && (
        <div style={styles.notification}>
          {notification}
        </div>
      )}

      {/* Breadcrumb */}
      <div style={styles.breadcrumb}>
        <button onClick={() => navigate('/properties')} style={styles.backButton}>
          ← Back to Properties
        </button>
      </div>

      <div style={styles.propertyHeader}>
        <h1 style={styles.title}>{property.title}</h1>
        <p style={styles.location}>
          {property.location?.address && `${property.location.address}, `}
          {property.location?.city}
          {property.location?.state && `, ${property.location.state}`}
          {property.location?.zipCode && ` ${property.location.zipCode}`}
        </p>
        <p style={styles.price}>${property.price?.toLocaleString()}</p>
      </div>

       <div style={styles.content}>
        {/* Enhanced Image Section */}
        <div style={styles.imageSection}>
          <div style={styles.mainImageContainer}>
            <img 
              src={mainImage}
              alt={property?.title}
              style={styles.mainImage}
              onError={(e) => {
                e.target.src = '/placeholder-property.jpg'
              }}
            />
            {images.length > 1 && (
              <>
                <button 
                  style={styles.imageNavButtonLeft}
                  onClick={prevImage}
                >
                  ‹
                </button>
                <button 
                  style={styles.imageNavButtonRight}
                  onClick={nextImage}
                >
                  ›
                </button>
                <div style={styles.imageCounter}>
                  {selectedImageIndex + 1} / {images.length}
                </div>
              </>
            )}
          </div>
          
          {images.length > 1 && (
            <div style={styles.thumbnailGrid}>
              {images.map((image, index) => (
                <img 
                  key={index}
                  src={typeof image === 'string' ? image : image.url}
                  alt={`${property?.title} ${index + 1}`}
                  style={{
                    ...styles.thumbnail,
                    ...(selectedImageIndex === index && styles.selectedThumbnail)
                  }}
                  onClick={() => setSelectedImageIndex(index)}
                  onError={(e) => {
                    e.target.src = '/placeholder-property.jpg'
                  }}
                />
              ))}
            </div>
          )}
        </div>
          
        

        {/* Details */}
        <div style={styles.detailsSection}>
          {/* Quick Details Card */}
          <div style={styles.quickDetailsCard}>
            <h3>Property Overview</h3>
            <div style={styles.quickDetailsGrid}>
              <div style={styles.quickDetailItem}>
                <strong>Type:</strong>
                <span>{property.type?.charAt(0).toUpperCase() + property.type?.slice(1) || 'N/A'}</span>
              </div>
              <div style={styles.quickDetailItem}>
                <strong>Bedrooms:</strong>
                <span>{property.bedrooms || 'N/A'}</span>
              </div>
              <div style={styles.quickDetailItem}>
                <strong>Bathrooms:</strong>
                <span>{property.bathrooms || 'N/A'}</span>
              </div>
              {property.squareFootage && (
                <div style={styles.quickDetailItem}>
                  <strong>Square Feet:</strong>
                  <span>{property.squareFootage.toLocaleString()} sq ft</span>
                </div>
              )}
              {property.yearBuilt && (
                <div style={styles.quickDetailItem}>
                  <strong>Year Built:</strong>
                  <span>{property.yearBuilt}</span>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div style={styles.descriptionCard}>
            <h3>Description</h3>
            <p style={styles.description}>
              {property.description || 'No description available for this property.'}
            </p>
          </div>

          {/* Agent Information */}
          {property.listedBy && (
            <div style={styles.agentCard}>
              <h3>Listed By</h3>
              <div style={styles.agentInfo}>
                <div style={styles.agentAvatar}>
                  {property.listedBy.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div style={styles.agentDetails}>
                  <strong>{property.listedBy.name || 'Unknown Agent'}</strong>
                  <p>{property.listedBy.email || 'No email provided'}</p>
                  {property.listedBy.phone && <p>Phone: {property.listedBy.phone}</p>}
                  <p style={styles.agentRole}>
                    {property.listedBy.role ? 
                      property.listedBy.role.charAt(0).toUpperCase() + property.listedBy.role.slice(1) : 
                      'Agent'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Contact Forms */}
          {showContactForm && (
            <div style={styles.formCard}>
              <h3>Contact Agent</h3>
              <form onSubmit={handleContactSubmit}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Name *</label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    style={styles.input}
                    required
                    disabled={!!user}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email *</label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    style={styles.input}
                    required
                    disabled={!!user}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Phone</label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                    style={styles.input}
                    placeholder="Your phone number"
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Message *</label>
                  <textarea
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                    style={styles.textarea}
                    required
                    rows="4"
                    placeholder="I'm interested in this property. Please contact me with more information."
                  />
                </div>
                <div style={styles.formActions}>
                  <button 
                    type="submit" 
                    style={{
                      ...styles.submitButton,
                      ...(sending && styles.buttonDisabled)
                    }}
                    disabled={sending}
                  >
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowContactForm(false)}
                    style={styles.cancelButton}
                    disabled={sending}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {showScheduleForm && (
            <div style={styles.formCard}>
              <h3>Schedule a Tour</h3>
              <form onSubmit={handleScheduleSubmit}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Preferred Date *</label>
                  <input
                    type="date"
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm({...scheduleForm, date: e.target.value})}
                    style={styles.input}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Preferred Time *</label>
                  <select
                    value={scheduleForm.time}
                    onChange={(e) => setScheduleForm({...scheduleForm, time: e.target.value})}
                    style={styles.input}
                    required
                  >
                    <option value="">Select a time</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="13:00">1:00 PM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                  </select>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Additional Notes</label>
                  <textarea
                    value={scheduleForm.notes}
                    onChange={(e) => setScheduleForm({...scheduleForm, notes: e.target.value})}
                    style={styles.textarea}
                    rows="3"
                    placeholder="Any special requests or questions..."
                  />
                </div>
                <div style={styles.formActions}>
                  <button 
                    type="submit" 
                    style={{
                      ...styles.submitButton,
                      ...(sending && styles.buttonDisabled)
                    }}
                    disabled={sending}
                  >
                    {sending ? 'Scheduling...' : 'Schedule Tour'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowScheduleForm(false)}
                    style={styles.cancelButton}
                    disabled={sending}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Contact Actions */}
          {!showContactForm && !showScheduleForm && (
            <div style={styles.contactCard}>
              <h3>Interested in this property?</h3>
              <button onClick={handleContactAgent} style={styles.contactButton}>
                📞 Contact Agent
              </button>
              <button onClick={handleScheduleTour} style={styles.contactButtonSecondary}>
                📅 Schedule a Tour
              </button>
              <button onClick={handleSendMessage} style={styles.contactButtonSecondary}>
                💬 Send Message
              </button>
              {property.listedBy && (
                <div style={styles.contactInfo}>
                  <p style={styles.contactNote}>
                    Agent: <strong>{property.listedBy.name}</strong>
                  </p>
                  <p style={styles.contactNote}>
                    Email: <strong>{property.listedBy.email}</strong>
                  </p>
                  {property.listedBy.phone && (
                    <p style={styles.contactNote}>
                      Phone: <strong>{property.listedBy.phone}</strong>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ... (styles remain exactly the same as your original)
const styles = {

  mainImageContainer: {
    position: 'relative',
    marginBottom: '1rem'
  },
  imageNavButtonLeft: {
    position: 'absolute',
    left: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    cursor: 'pointer',
    fontSize: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  imageNavButtonRight: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    cursor: 'pointer',
    fontSize: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  imageCounter: {
    position: 'absolute',
    bottom: '10px',
    right: '10px',
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem'
  },
  selectedThumbnail: {
    border: '3px solid #3498db'
  },

  container: {
    padding: '2rem 0',
    maxWidth: '1200px'
  },
  notification: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '1rem',
    borderRadius: '5px',
    marginBottom: '1rem',
    border: '1px solid #c3e6cb',
    textAlign: 'center'
  },
  breadcrumb: {
    marginBottom: '2rem'
  },
  backButton: {
    backgroundColor: 'transparent',
    color: '#3498db',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '1rem',
    textDecoration: 'none',
    display: 'inline-block'
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    fontSize: '1.2rem'
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '50vh',
    textAlign: 'center'
  },
  propertyHeader: {
    textAlign: 'center',
    marginBottom: '3rem',
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '0.5rem',
    color: '#2c3e50'
  },
  location: {
    fontSize: '1.2rem',
    color: '#7f8c8d',
    marginBottom: '1rem'
  },
  price: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#e74c3c',
    margin: 0
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '3rem',
    alignItems: 'start'
  },
  imageSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  mainImage: {
    width: '100%',
    height: '400px',
    objectFit: 'cover',
    borderRadius: '10px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
  },
  thumbnailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem'
  },
  thumbnail: {
    width: '100%',
    height: '100px',
    objectFit: 'cover',
    borderRadius: '5px',
    cursor: 'pointer',
    transition: 'transform 0.3s ease'
  },
  detailsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  quickDetailsCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  quickDetailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '1rem',
    marginTop: '1rem'
  },
  quickDetailItem: {
    display: 'flex',
    flexDirection: 'column',
    padding: '0.75rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '5px',
    textAlign: 'center'
  },
  descriptionCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  description: {
    lineHeight: '1.6',
    marginTop: '1rem',
    color: '#555'
  },
  agentCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  agentInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '1rem'
  },
  agentAvatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#3498db',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    fontWeight: 'bold'
  },
  agentDetails: {
    flex: 1
  },
  agentRole: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: 0
  },
  formCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  formGroup: {
    marginBottom: '1rem'
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#34495e'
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
    minHeight: '80px'
  },
  formActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1.5rem'
  },
  submitButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    flex: 1
  },
  cancelButton: {
    backgroundColor: '#95a5a6',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    flex: 1
  },
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
    cursor: 'not-allowed'
  },
  contactCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  contactButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    marginBottom: '1rem',
    width: '100%',
    transition: 'background-color 0.3s ease'
  },
  contactButtonSecondary: {
    backgroundColor: 'transparent',
    color: '#3498db',
    padding: '1rem 2rem',
    border: '2px solid #3498db',
    borderRadius: '5px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    marginBottom: '0.5rem',
    width: '100%',
    transition: 'all 0.3s ease'
  },
  contactInfo: {
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid #eee'
  },
  contactNote: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: '0.25rem 0'
  }
}

export default PropertyDetails