const Message = require('../models/Message');
const Property = require('../models/Property');
const User = require('../models/User');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
exports.sendMessage = async (req, res) => {
  try {
    const { propertyId, receiverId, type, subject, message, phone, preferredDate, preferredTime } = req.body;

    // Validation
    if (!propertyId || !receiverId || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Property, receiver, subject, and message are required'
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

    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found'
      });
    }

    // Create message
    const newMessage = await Message.create({
      property: propertyId,
      sender: req.user.id,
      receiver: receiverId,
      type: type || 'contact',
      subject,
      message,
      phone,
      preferredDate,
      preferredTime
    });

    // Populate the message with related data
    const populatedMessage = await Message.findById(newMessage._id)
      .populate('property', 'title price location images')
      .populate('sender', 'name email phone')
      .populate('receiver', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: populatedMessage
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get messages for logged in user
// @route   GET /api/messages
// @access  Private
exports.getMyMessages = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 10 } = req.query;

    // Build filter
    let filter = {
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ],
      isDeleted: false
    };

    if (type) filter.type = type;
    if (status) filter.status = status;

    const messages = await Message.find(filter)
      .populate('property', 'title price location images')
      .populate('sender', 'name email phone')
      .populate('receiver', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments(filter);

    res.json({
      success: true,
      count: messages.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: messages
    });

  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching messages',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get received messages
// @route   GET /api/messages/received
// @access  Private
exports.getReceivedMessages = async (req, res) => {
  try {
    const { type, status, page = 1, limit = 10 } = req.query;

    let filter = {
      receiver: req.user.id,
      isDeleted: false
    };

    if (type) filter.type = type;
    if (status) filter.status = status;

    const messages = await Message.find(filter)
      .populate('property', 'title price location images')
      .populate('sender', 'name email phone')
      .populate('receiver', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments(filter);

    // Mark messages as read when fetched
    await Message.updateMany(
      { _id: { $in: messages.map(m => m._id) }, status: 'unread' },
      { $set: { status: 'read' } }
    );

    res.json({
      success: true,
      count: messages.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: messages
    });

  } catch (error) {
    console.error('Get received messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching received messages',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get sent messages
// @route   GET /api/messages/sent
// @access  Private
exports.getSentMessages = async (req, res) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;

    let filter = {
      sender: req.user.id,
      isDeleted: false
    };

    if (type) filter.type = type;

    const messages = await Message.find(filter)
      .populate('property', 'title price location images')
      .populate('sender', 'name email phone')
      .populate('receiver', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments(filter);

    res.json({
      success: true,
      count: messages.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: messages
    });

  } catch (error) {
    console.error('Get sent messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching sent messages',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get message by ID
// @route   GET /api/messages/:id
// @access  Private
exports.getMessageById = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('property', 'title price location images')
      .populate('sender', 'name email phone')
      .populate('receiver', 'name email phone');

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user has access to this message
    if (message.sender._id.toString() !== req.user.id && message.receiver._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this message'
      });
    }

    // Mark as read if receiver is viewing
    if (message.receiver._id.toString() === req.user.id && message.status === 'unread') {
      message.status = 'read';
      await message.save();
    }

    res.json({
      success: true,
      data: message
    });

  } catch (error) {
    console.error('Get message error:', error);
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update message status
// @route   PUT /api/messages/:id/status
// @access  Private
exports.updateMessageStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user has access to this message
    if (message.receiver._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this message'
      });
    }

    message.status = status;
    await message.save();

    res.json({
      success: true,
      message: 'Message status updated successfully',
      data: message
    });

  } catch (error) {
    console.error('Update message status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating message status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete message
// @route   DELETE /api/messages/:id
// @access  Private
exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }

    // Check if user has access to this message
    if (message.sender._id.toString() !== req.user.id && message.receiver._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this message'
      });
    }

    // Soft delete
    message.isDeleted = true;
    await message.save();

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get unread message count
// @route   GET /api/messages/unread/count
// @access  Private
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user.id,
      status: 'unread',
      isDeleted: false
    });

    res.json({
      success: true,
      data: { count }
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching unread count',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};