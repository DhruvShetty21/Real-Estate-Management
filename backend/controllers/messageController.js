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

// Add to existing messageController.js

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for message attachments
const attachmentStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/messages/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'message-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadAttachment = multer({
  storage: attachmentStorage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg', 
      'image/png', 
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// @desc    Send message with attachments
// @route   POST /api/messages/with-attachments
// @access  Private
exports.sendMessageWithAttachments = [
  uploadAttachment.array('attachments', 5),
  async (req, res) => {
    try {
      const { propertyId, receiverId, type, subject, message, phone, preferredDate, preferredTime, priority } = req.body;

      // Validation
      if (!propertyId || !receiverId || !subject || !message) {
        // Clean up uploaded files if validation fails
        if (req.files) {
          req.files.forEach(file => {
            fs.unlinkSync(file.path);
          });
        }
        return res.status(400).json({
          success: false,
          message: 'Property, receiver, subject, and message are required'
        });
      }

      // Check if property exists
      const property = await Property.findById(propertyId);
      if (!property) {
        if (req.files) {
          req.files.forEach(file => {
            fs.unlinkSync(file.path);
          });
        }
        return res.status(404).json({
          success: false,
          message: 'Property not found'
        });
      }

      // Check if receiver exists
      const receiver = await User.findById(receiverId);
      if (!receiver) {
        if (req.files) {
          req.files.forEach(file => {
            fs.unlinkSync(file.path);
          });
        }
        return res.status(404).json({
          success: false,
          message: 'Receiver not found'
        });
      }

      // Process attachments
      const attachments = req.files ? req.files.map(file => ({
        filename: file.originalname,
        url: `/uploads/messages/${file.filename}`,
        fileType: file.mimetype
      })) : [];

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
        preferredTime,
        priority: priority || 'normal',
        attachments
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
      console.error('Send message with attachments error:', error);
      
      // Clean up uploaded files on error
      if (req.files) {
        req.files.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
      }

      res.status(500).json({
        success: false,
        message: 'Server error while sending message',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
];

// @desc    Get conversation between two users for a property
// @route   GET /api/messages/conversation/:propertyId/:otherUserId
// @access  Private
exports.getConversation = async (req, res) => {
  try {
    const { propertyId, otherUserId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const filter = {
      property: propertyId,
      $or: [
        { sender: req.user.id, receiver: otherUserId },
        { sender: otherUserId, receiver: req.user.id }
      ],
      isDeleted: false
    };

    const messages = await Message.find(filter)
      .populate('property', 'title price location images')
      .populate('sender', 'name email phone')
      .populate('receiver', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments(filter);

    // Mark messages as read
    await Message.updateMany(
      { 
        _id: { $in: messages.filter(m => 
          m.receiver._id.toString() === req.user.id && 
          m.status === 'unread'
        ).map(m => m._id) 
      }},
      { $set: { status: 'read' } }
    );

    res.json({
      success: true,
      count: messages.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: messages.reverse() // Return in chronological order
    });

  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching conversation',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Mark multiple messages as read
// @route   PUT /api/messages/mark-read
// @access  Private
exports.markMessagesAsRead = async (req, res) => {
  try {
    const { messageIds } = req.body;

    if (!messageIds || !Array.isArray(messageIds)) {
      return res.status(400).json({
        success: false,
        message: 'Message IDs array is required'
      });
    }

    await Message.updateMany(
      { 
        _id: { $in: messageIds },
        receiver: req.user.id 
      },
      { $set: { status: 'read' } }
    );

    res.json({
      success: true,
      message: 'Messages marked as read successfully'
    });

  } catch (error) {
    console.error('Mark messages as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating messages',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get message statistics for agent
// @route   GET /api/messages/statistics
// @access  Private
exports.getMessageStatistics = async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));

    const totalMessages = await Message.countDocuments({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ],
      isDeleted: false
    });

    const unreadCount = await Message.countDocuments({
      receiver: req.user.id,
      status: 'unread',
      isDeleted: false
    });

    const todayMessages = await Message.countDocuments({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ],
      createdAt: { $gte: startOfToday },
      isDeleted: false
    });

    const thisWeekMessages = await Message.countDocuments({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ],
      createdAt: { $gte: startOfWeek },
      isDeleted: false
    });

    res.json({
      success: true,
      data: {
        totalMessages,
        unreadCount,
        todayMessages,
        thisWeekMessages
      }
    });

  } catch (error) {
    console.error('Get message statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching message statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
