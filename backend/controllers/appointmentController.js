const Appointment = require('../models/Appointment');
const Message = require('../models/Message');
const Property = require('../models/Property');
const User = require('../models/User');

const Appointment = require('../models/Appointment');
const Message = require('../models/Message');
const Property = require('../models/Property');
const User = require('../models/User');

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Private
exports.createAppointment = async (req, res) => {
  try {
    const { propertyId, agentId, date, time, duration, type, notes, location } = req.body;

    // Validation
    if (!propertyId || !agentId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Property, agent, date, and time are required'
      });
    }

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Check if agent exists
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent') {
      return res.status(404).json({
        success: false,
        message: 'Agent not found'
      });
    }

    // Check for scheduling conflicts
    const conflictingAppointment = await Appointment.findOne({
      agent: agentId,
      date: new Date(date),
      time: time,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'Agent already has an appointment at this time'
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      property: propertyId,
      client: req.user.id,
      agent: agentId,
      date: new Date(date),
      time,
      duration: duration || 60,
      type: type || 'in_person',
      notes,
      location: location || property.location.address
    });

    // Create related message with proper formatting
    const message = await Message.create({
      property: propertyId,
      sender: req.user.id,
      receiver: agentId,
      type: 'appointment',
      subject: `Tour Appointment Request - ${property.title}`,
      message: `I would like to schedule a ${type || 'in_person'} tour for ${property.title} on ${new Date(date).toLocaleDateString()} at ${time}. ${notes ? `Notes: ${notes}` : ''}`,
      phone: req.user.phone,
      preferredDate: new Date(date),
      preferredTime: time,
      relatedAppointment: appointment._id,
      status: 'unread',
      priority: 'high'
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('property', 'title price location images')
      .populate('client', 'name email phone')
      .populate('agent', 'name email phone');

    // Populate the message as well
    const populatedMessage = await Message.findById(message._id)
      .populate('property', 'title price location images')
      .populate('sender', 'name email phone')
      .populate('receiver', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Appointment scheduled successfully',
      data: {
        appointment: populatedAppointment,
        message: populatedMessage
      }
    });

  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ... rest of the appointmentController.js remains the same ...
// (getMyAppointments, getAgentAppointments, getClientAppointments, getAppointmentById, updateAppointment, cancelAppointment)

// @desc    Get user's appointments
// @route   GET /api/appointments
// @access  Private
exports.getMyAppointments = async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;

    let filter = {
      $or: [
        { client: req.user.id },
        { agent: req.user.id }
      ],
      isDeleted: false
    };

    if (status) filter.status = status;
    if (type) filter.type = type;

    const appointments = await Appointment.find(filter)
      .populate('property', 'title price location images')
      .populate('client', 'name email phone')
      .populate('agent', 'name email phone')
      .sort({ date: 1, time: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(filter);

    res.json({
      success: true,
      count: appointments.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: appointments
    });

  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get agent appointments
// @route   GET /api/appointments/agent
// @access  Private
exports.getAgentAppointments = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 10 } = req.query;

    let filter = {
      agent: req.user.id,
      isDeleted: false
    };

    if (status) filter.status = status;
    if (date) filter.date = new Date(date);

    const appointments = await Appointment.find(filter)
      .populate('property', 'title price location images')
      .populate('client', 'name email phone')
      .populate('agent', 'name email phone')
      .sort({ date: 1, time: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(filter);

    res.json({
      success: true,
      count: appointments.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: appointments
    });

  } catch (error) {
    console.error('Get agent appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching agent appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get client appointments
// @route   GET /api/appointments/client
// @access  Private
exports.getClientAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let filter = {
      client: req.user.id,
      isDeleted: false
    };

    if (status) filter.status = status;

    const appointments = await Appointment.find(filter)
      .populate('property', 'title price location images')
      .populate('client', 'name email phone')
      .populate('agent', 'name email phone')
      .sort({ date: 1, time: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(filter);

    res.json({
      success: true,
      count: appointments.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: appointments
    });

  } catch (error) {
    console.error('Get client appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching client appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get appointment by ID
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('property', 'title price location images')
      .populate('client', 'name email phone')
      .populate('agent', 'name email phone');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user has access to this appointment
    if (appointment.client._id.toString() !== req.user.id && appointment.agent._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this appointment'
      });
    }

    res.json({
      success: true,
      data: appointment
    });

  } catch (error) {
    console.error('Get appointment error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private
exports.updateAppointment = async (req, res) => {
  try {
    const { date, time, duration, type, status, notes, location, meetingLink } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user has access to update this appointment
    if (appointment.agent._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this appointment'
      });
    }

    // Update fields
    if (date) appointment.date = new Date(date);
    if (time) appointment.time = time;
    if (duration) appointment.duration = duration;
    if (type) appointment.type = type;
    if (status) appointment.status = status;
    if (notes) appointment.notes = notes;
    if (location) appointment.location = location;
    if (meetingLink) appointment.meetingLink = meetingLink;

    await appointment.save();

    const updatedAppointment = await Appointment.findById(appointment._id)
      .populate('property', 'title price location images')
      .populate('client', 'name email phone')
      .populate('agent', 'name email phone');

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: updatedAppointment
    });

  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user has access to cancel this appointment
    if (appointment.client._id.toString() !== req.user.id && appointment.agent._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment'
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });

  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};