const express = require('express');
const router = express.Router();

// 1. Message model ka path
const Message = require('../models/message.model'); 

// 2. Controller ka path (getConversations bhi import kiya gaya hai)
const { 
  sendMessage, 
  getChatHistory,
  getConversations 
} = require('../controllers/message.controller'); 

// 3. Auth middleware ka path
const protect = require('../middleware/auth.middleware');

// 4. Unread count route (Schema ke mutabiq 'recipient' ki jagah 'receiver' kiya gaya hai)
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Message.countDocuments({ receiver: req.user._id, read: false });
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Get all conversations list (Yeh route hamesha '/:receiverId' ke UPAR hona chahiye)
router.get('/conversations', protect, getConversations);

// 6. Send a new message
router.post('/send', protect, sendMessage);

// 7. Get chat history with a specific user
router.get('/:receiverId', protect, getChatHistory);

module.exports = router;