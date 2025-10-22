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
  getUnreadCount
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', sendMessage);
router.get('/', getMyMessages);
router.get('/received', getReceivedMessages);
router.get('/sent', getSentMessages);
router.get('/unread/count', getUnreadCount);
router.get('/:id', getMessageById);
router.put('/:id/status', updateMessageStatus);
router.delete('/:id', deleteMessage);

module.exports = router;