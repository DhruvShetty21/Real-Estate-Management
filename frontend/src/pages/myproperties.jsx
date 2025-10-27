import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import PropertyCard from '../components/PropertyCard'
import PropertyCardWithDelete from '../components/PropertyCardWithDelete'

const MyProperties = () => {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const userObj = JSON.parse(userData)
      setUser(userObj)
      if (userObj.role === 'agent') {
        fetchMyProperties()
      }
    }
  }, [])

  const fetchMyProperties = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/properties/my-properties', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.data.success) {
        setProperties(response.data.data || [])
      }
    } catch (error) {
      console.error('Error fetching my properties:', error)
      setError('Failed to load your properties')
    } finally {
      setLoading(false)
    }
  }

  // SIMPLIFIED DELETE FUNCTION - Try this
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

  if (!user || user.role !== 'agent') {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center bg-white rounded-lg shadow-md p-8 max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">Only agents can manage properties.</p>
          <Link 
            to="/dashboard" 
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition duration-200"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-xl text-gray-600">Loading your properties...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Manage My Properties</h1>
        <p className="text-xl text-gray-600 mb-8">
          View, edit, and manage all your listed properties
        </p>
        <Link 
          to="/add-property" 
          className="bg-green-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-green-600 transition duration-200 inline-block"
        >
          + Add New Property
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-8 text-center">
          {error}
          <button 
            onClick={fetchMyProperties} 
            className="ml-4 bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600 transition duration-200"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Properties Grid - FIXED: Make sure onDelete is passed correctly */}
      {properties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map(property => (
            <PropertyCardWithDelete 
            key={property._id} 
            property={property}
            showDeleteButton={true}
            onDelete={handlePropertyDelete}
            deleteLoading={deleteLoading === property._id}
          />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center max-w-2xl mx-auto">
          <div className="text-6xl mb-6">🏠</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-4">No Properties Listed</h3>
          <p className="text-gray-600 mb-8 text-lg">
            You haven't listed any properties yet. Start by adding your first property!
          </p>
          <Link 
            to="/add-property" 
            className="bg-blue-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-600 transition duration-200 inline-block"
          >
            Add Your First Property
          </Link>
        </div>
      )}
    </div>
  )
}

export default MyProperties;