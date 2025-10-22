import React, { useState } from 'react';
import axios from 'axios';

const ContactForm = ({ property, agent, onClose }) => {
  const [formData, setFormData] = useState({
    subject: `Inquiry about ${property?.title}`,
    message: '',
    phone: '',
    preferredDate: '',
    preferredTime: '',
    type: 'contact'
  });
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + attachments.length > 5) {
      alert('Maximum 5 files allowed');
      return;
    }
    
    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!validTypes.includes(file.type)) {
        alert(`Invalid file type: ${file.name}. Only images, PDFs, and Word documents are allowed.`);
        return false;
      }
      
      if (file.size > maxSize) {
        alert(`File too large: ${file.name}. Maximum size is 10MB.`);
        return false;
      }
      
      return true;
    });

    setAttachments(prev => [...prev, ...validFiles]);
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      if (attachments.length > 0) {
        // Use the enhanced endpoint with attachments
        const formDataObj = new FormData();
        formDataObj.append('propertyId', property._id);
        formDataObj.append('receiverId', agent._id);
        formDataObj.append('type', formData.type);
        formDataObj.append('subject', formData.subject);
        formDataObj.append('message', formData.message);
        formDataObj.append('phone', formData.phone);
        if (formData.preferredDate) formDataObj.append('preferredDate', formData.preferredDate);
        if (formData.preferredTime) formDataObj.append('preferredTime', formData.preferredTime);
        
        attachments.forEach(file => {
          formDataObj.append('attachments', file);
        });

        await axios.post('http://localhost:5000/api/messages/with-attachments', formDataObj, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        // Use regular message endpoint
        await axios.post('http://localhost:5000/api/messages', {
          propertyId: property._id,
          receiverId: agent._id,
          ...formData
        }, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.success}>
        <h3>Message Sent Successfully!</h3>
        <p>The agent will contact you soon.</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h3>Contact Agent</h3>
      <p>About: {property?.title}</p>
      
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label>Subject:</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label>Message:</label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            required
            rows="5"
            style={styles.textarea}
            placeholder="I'm interested in this property..."
          />
        </div>

        <div style={styles.formGroup}>
          <label>Phone Number:</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            style={styles.input}
            placeholder="Optional"
          />
        </div>

        <div style={styles.formRow}>
          <div style={styles.formGroup}>
            <label>Preferred Date:</label>
            <input
              type="date"
              name="preferredDate"
              value={formData.preferredDate}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label>Preferred Time:</label>
            <select
              name="preferredTime"
              value={formData.preferredTime}
              onChange={handleChange}
              style={styles.input}
            >
              <option value="">Select Time</option>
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
        </div>

        {/* File Attachments Section */}
        <div style={styles.formGroup}>
          <label>Attachments (Optional):</label>
          <div style={styles.fileUploadArea}>
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              style={styles.fileInput}
              accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
              id="file-upload"
            />
            <label htmlFor="file-upload" style={styles.fileUploadLabel}>
              <div style={styles.fileUploadContent}>
                <span style={styles.uploadIcon}>📎</span>
                <p>Click to add attachments</p>
                <small>Max 5 files, 10MB each (Images, PDF, Word)</small>
              </div>
            </label>
          </div>
          
          {attachments.length > 0 && (
            <div style={styles.attachmentsList}>
              <p style={styles.attachmentsTitle}>Selected files ({attachments.length}/5):</p>
              {attachments.map((file, index) => (
                <div key={index} style={styles.attachmentItem}>
                  <span style={styles.fileName}>{file.name}</span>
                  <span style={styles.fileSize}>
                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    style={styles.removeAttachment}
                    title="Remove file"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={styles.buttonGroup}>
          <button
            type="button"
            onClick={onClose}
            style={styles.cancelButton}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitButton,
              ...(loading && styles.buttonDisabled)
            }}
          >
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </div>
      </form>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    maxWidth: '500px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px'
  },
  input: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '16px'
  },
  textarea: {
    padding: '10px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    fontSize: '16px',
    resize: 'vertical'
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end'
  },
  cancelButton: {
    padding: '10px 20px',
    border: '1px solid #ddd',
    borderRadius: '5px',
    backgroundColor: 'white',
    cursor: 'pointer'
  },
  submitButton: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '5px',
    backgroundColor: '#3498db',
    color: 'white',
    cursor: 'pointer'
  },
  buttonDisabled: {
    backgroundColor: '#95a5a6',
    cursor: 'not-allowed'
  },
  success: {
    textAlign: 'center',
    padding: '20px',
    color: '#27ae60'
  },
  fileUploadArea: {
    border: '2px dashed #ddd',
    borderRadius: '8px',
    padding: '20px',
    textAlign: 'center',
    transition: 'border-color 0.3s ease',
    cursor: 'pointer'
  },
  fileInput: {
    display: 'none'
  },
  fileUploadLabel: {
    cursor: 'pointer',
    display: 'block'
  },
  fileUploadContent: {
    color: '#666'
  },
  uploadIcon: {
    fontSize: '2rem',
    marginBottom: '10px'
  },
  attachmentsList: {
    marginTop: '10px',
    padding: '15px',
    backgroundColor: '#f8f9fa',
    borderRadius: '5px',
    border: '1px solid #e9ecef'
  },
  attachmentsTitle: {
    margin: '0 0 10px 0',
    fontWeight: 'bold',
    color: '#495057'
  },
  attachmentItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 0',
    borderBottom: '1px solid #dee2e6',
    gap: '10px'
  },
  fileName: {
    flex: 1,
    fontSize: '14px',
    color: '#495057'
  },
  fileSize: {
    fontSize: '12px',
    color: '#6c757d'
  },
  removeAttachment: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
};

export default ContactForm;