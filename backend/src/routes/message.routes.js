const express = require('express');
const router = express.Router();

// 1. Aapke project ke folder structure ke mutabiq Message model ka sahi path
const Message = require('../models/message.model'); // agar file ka naam message.model.js hai

// 2. Controller ka sahi path (Aapke mutabiq .controller karke hai)
const { 
  sendMessage, 
  getChatHistory 
} = require('../controllers/message.controller'); // agar file ka naam message.controller.js hai

// 3. Auth middleware ka path (agar zaroorat ho)
const protect = require('../middleware/auth.middleware');

// Unread count route
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Message.countDocuments({ recipient: req.user._id, read: false });
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send a new message
router.post('/send', protect, sendMessage);

// Get chat history with a specific user
router.get('/:receiverId', protect, getChatHistory);

module.exports = router;