const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getMyMessages,
  getReceivedMessages,
  getSentMessages,
  getMessageById,
  updateMessageStatus,
  deleteMessage,
  getUnreadCount,
  sendMessageWithAttachments,
  getConversation,
  markMessagesAsRead,
  getMessageStatistics
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', sendMessage);
router.post('/with-attachments', sendMessageWithAttachments);
router.get('/', getMyMessages);
router.get('/received', getReceivedMessages);
router.get('/sent', getSentMessages);
router.get('/unread/count', getUnreadCount);
router.get('/statistics', getMessageStatistics);
router.get('/conversation/:propertyId/:otherUserId', getConversation);
router.get('/:id', getMessageById);
router.put('/:id/status', updateMessageStatus);
router.put('/mark-read', markMessagesAsRead);
router.delete('/:id', deleteMessage);

module.exports = router;