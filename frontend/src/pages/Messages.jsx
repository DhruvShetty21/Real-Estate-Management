import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const Messages = () => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('received') // 'received', 'sent'
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }
    fetchMessages()
    fetchUnreadCount()
  }, [activeTab, navigate])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const endpoint = activeTab === 'received' ? '/received' : '/sent'
      
      const response = await axios.get(`http://localhost:5000/api/messages${endpoint}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        setMessages(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/messages/unread/count', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        setUnreadCount(response.data.data.count)
      }
    } catch (error) {
      console.error('Error fetching unread count:', error)
    }
  }

  const handleMessageClick = async (message) => {
    setSelectedMessage(message)
    
    // Mark as read if it's a received message
    if (activeTab === 'received' && message.status === 'unread') {
      try {
        const token = localStorage.getItem('token')
        await axios.put(`http://localhost:5000/api/messages/${message._id}/status`, 
          { status: 'read' },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
        // Update local state
        setMessages(prev => prev.map(msg => 
          msg._id === message._id ? { ...msg, status: 'read' } : msg
        ))
        setUnreadCount(prev => Math.max(0, prev - 1))
      } catch (error) {
        console.error('Error updating message status:', error)
      }
    }
  }

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return

    try {
      const token = localStorage.getItem('token')
      const response = await axios.delete(`http://localhost:5000/api/messages/${messageId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        setMessages(prev => prev.filter(msg => msg._id !== messageId))
        if (selectedMessage && selectedMessage._id === messageId) {
          setSelectedMessage(null)
        }
      }
    } catch (error) {
      console.error('Error deleting message:', error)
      alert('Failed to delete message')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderAttachments = (message) => {
  if (!message.attachments || message.attachments.length === 0) return null;

  return (
    <div style={attachmentStyles.attachmentsSection}>
      <strong>Attachments:</strong>
      <div style={attachmentStyles.attachmentsList}>
        {message.attachments.map((attachment, index) => (
          <div key={index} style={attachmentStyles.attachmentItem}>
            {attachment.fileType?.startsWith('image/') ? (
              <img 
                src={`http://localhost:5000${attachment.url}`}
                alt={attachment.filename}
                style={attachmentStyles.attachmentImage}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : null}
            <a 
              href={`http://localhost:5000${attachment.url}`}
              target="_blank"
              rel="noopener noreferrer"
              style={attachmentStyles.attachmentLink}
            >
              📎 {attachment.filename}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

  const getStatusBadge = (status) => {
    const statusColors = {
      unread: '#e74c3c',
      read: '#3498db',
      replied: '#27ae60',
      archived: '#95a5a6'
    }
    
    return (
      <span style={{
        ...styles.statusBadge,
        backgroundColor: statusColors[status] || '#95a5a6'
      }}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  if (loading) {
    return (
      <div style={styles.loading}>
        <div>Loading messages...</div>
      </div>
    )
  }

  return (
    <div className="container" style={styles.container}>
      <h1 style={styles.title}>My Messages</h1>
      
      <div style={styles.messagesLayout}>
        {/* Messages List */}
        <div style={styles.messagesList}>
          <div style={styles.tabs}>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === 'received' && styles.activeTab)
              }}
              onClick={() => setActiveTab('received')}
            >
              Received {unreadCount > 0 && `(${unreadCount})`}
            </button>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === 'sent' && styles.activeTab)
              }}
              onClick={() => setActiveTab('sent')}
            >
              Sent
            </button>
          </div>

          {messages.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No {activeTab} messages found.</p>
            </div>
          ) : (
            <div style={styles.messages}>
              {messages.map(message => (
                <div
                  key={message._id}
                  style={{
                    ...styles.messageItem,
                    ...(selectedMessage?._id === message._id && styles.selectedMessage),
                    ...(message.status === 'unread' && styles.unreadMessage)
                  }}
                  onClick={() => handleMessageClick(message)}
                >
                  <div style={styles.messageHeader}>
                    <strong style={styles.messageSubject}>
                      {message.subject}
                    </strong>
                    {activeTab === 'received' && getStatusBadge(message.status)}
                  </div>
                  <p style={styles.messagePreview}>
                    {message.message.substring(0, 100)}...
                  </p>
                  <div style={styles.messageMeta}>
                    <span>
                      {activeTab === 'received' ? 'From: ' : 'To: '}
                      {activeTab === 'received' ? message.sender.name : message.receiver.name}
                    </span>
                    <span>{formatDate(message.createdAt)}</span>
                  </div>
                  <div style={styles.messageActions}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteMessage(message._id)
                      }}
                      style={styles.deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Message Detail */}
        <div style={styles.messageDetail}>
          {selectedMessage ? (
            <div style={styles.messageDetailContent}>
              <div style={styles.detailHeader}>
                <h2>{selectedMessage.subject}</h2>
                <div style={styles.detailMeta}>
                  <p>
                    <strong>{activeTab === 'received' ? 'From:' : 'To:'}</strong>{' '}
                    {activeTab === 'received' ? selectedMessage.sender.name : selectedMessage.receiver.name}
                  </p>
                  <p>
                    <strong>Email:</strong>{' '}
                    {activeTab === 'received' ? selectedMessage.sender.email : selectedMessage.receiver.email}
                  </p>
                  {selectedMessage.phone && (
                    <p>
                      <strong>Phone:</strong> {selectedMessage.phone}
                    </p>
                  )}
                  <p>
                    <strong>Date:</strong> {formatDate(selectedMessage.createdAt)}
                  </p>
                  {selectedMessage.preferredDate && (
                    <p>
                      <strong>Preferred Tour Date:</strong> {formatDate(selectedMessage.preferredDate)}
                    </p>
                  )}
                  {selectedMessage.preferredTime && (
                    <p>
                      <strong>Preferred Tour Time:</strong> {selectedMessage.preferredTime}
                    </p>
                  )}
                  {renderAttachments(selectedMessage)}
                </div>
              </div>

              <div style={styles.propertyInfo}>
                <h4>Property Information</h4>
                <p><strong>Title:</strong> {selectedMessage.property.title}</p>
                <p><strong>Price:</strong> ${selectedMessage.property.price?.toLocaleString()}</p>
                <p><strong>Location:</strong> {selectedMessage.property.location?.city}</p>
                <button
                  onClick={() => navigate(`/properties/${selectedMessage.property._id}`)}
                  style={styles.viewPropertyButton}
                >
                  View Property
                </button>
              </div>

              <div style={styles.messageContent}>
                <h4>Message</h4>
                <div style={styles.messageText}>
                  {selectedMessage.message}
                </div>
              </div>

              <div style={styles.detailActions}>
                <button
                  onClick={() => handleDeleteMessage(selectedMessage._id)}
                  style={styles.deleteButton}
                >
                  Delete Message
                </button>
                {activeTab === 'received' && (
                  <button style={styles.replyButton}>
                    Reply
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div style={styles.noSelection}>
              <p>Select a message to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem 0',
    maxWidth: '1400px'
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
  messagesLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: '2rem',
    height: '70vh'
  },
  messagesList: {
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #eee'
  },
  tab: {
    flex: 1,
    padding: '1rem',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'background-color 0.3s ease'
  },
  activeTab: {
    backgroundColor: '#3498db',
    color: 'white'
  },
  messages: {
    flex: 1,
    overflowY: 'auto'
  },
  messageItem: {
    padding: '1rem',
    borderBottom: '1px solid #eee',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease'
  },
  selectedMessage: {
    backgroundColor: '#e3f2fd'
  },
  unreadMessage: {
    backgroundColor: '#fff3cd',
    fontWeight: 'bold'
  },
  messageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem'
  },
  messageSubject: {
    fontSize: '1rem',
    margin: 0,
    flex: 1
  },
  statusBadge: {
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: 'bold'
  },
  messagePreview: {
    color: '#666',
    fontSize: '0.9rem',
    margin: '0 0 0.5rem 0',
    lineHeight: '1.4'
  },
  messageMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    color: '#7f8c8d'
  },
  messageActions: {
    marginTop: '0.5rem'
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '0.25rem 0.5rem',
    borderRadius: '3px',
    fontSize: '0.8rem',
    cursor: 'pointer'
  },
  messageDetail: {
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    padding: '2rem',
    overflowY: 'auto'
  },
  messageDetailContent: {
    height: '100%'
  },
  detailHeader: {
    borderBottom: '1px solid #eee',
    paddingBottom: '1rem',
    marginBottom: '1rem'
  },
  detailMeta: {
    fontSize: '0.9rem',
    color: '#666'
  },
  propertyInfo: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '5px',
    marginBottom: '1rem'
  },
  viewPropertyButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    cursor: 'pointer',
    marginTop: '0.5rem'
  },
  messageContent: {
    marginBottom: '1rem'
  },
  messageText: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '5px',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap'
  },
  detailActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '2rem'
  },
  replyButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '5px',
    cursor: 'pointer'
  },
  emptyState: {
    padding: '2rem',
    textAlign: 'center',
    color: '#7f8c8d'
  },
  noSelection: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
    color: '#7f8c8d',
    fontSize: '1.1rem'
  },

  attachmentsSection: {
    margin: '1rem 0',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '5px',
    border: '1px solid #e9ecef'
  },
  attachmentsList: {
    marginTop: '0.5rem'
  },
  attachmentItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 0',
    borderBottom: '1px solid #dee2e6'
  },
  attachmentImage: {
    width: '50px',
    height: '50px',
    objectFit: 'cover',
    borderRadius: '5px'
  },
  attachmentLink: {
    color: '#3498db',
    textDecoration: 'none',
    fontSize: '0.9rem'
  }
}

export default Messages