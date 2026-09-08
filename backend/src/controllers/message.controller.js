const Message = require('../models/message.model');

// 1. Send a new message
const sendMessage = async (req, res) => {
  try {
    const { recipientId, content, text } = req.body; // dono handle karne ke liye
    const senderId = req.user._id;

    const messageText = content || text;

    if (!recipientId || !messageText) {
      return res.status(400).json({ error: "Recipient and message text are required." });
    }

    const newMessage = await Message.create({
      sender: senderId,
      recipient: recipientId,
      text: messageText, // schema ke anusaar
    });

    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. Get chat history with a specific user
const getChatHistory = async (req, res) => {
  try {
    const myId = req.user._id;
    const { receiverId } = req.params;

    // Dono users ke beech ki saari chat fetch karein (Chahe sender aap ho ya receiver)
    const messages = await Message.find({
      $or: [
        { sender: myId, recipient: receiverId },
        { sender: receiverId, recipient: myId },
      ],
    }).sort({ createdAt: 1 }); // Purane se naye messages ke kram mein

    // Jaise hi chat khulegi, unread messages ko 'read: true' mark kar denge
    await Message.updateMany(
      { sender: receiverId, recipient: myId, read: false },
      { $set: { read: true } }
    );

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
};