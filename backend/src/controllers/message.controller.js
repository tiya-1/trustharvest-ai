const Message = require('../models/message.model');

// 1. Send a new message
const sendMessage = async (req, res) => {
  try {
    const { recipientId, receiverId, content, text, equipmentId } = req.body; 
    const senderId = req.user._id;

    const messageText = content || text;
    const targetReceiver = recipientId || receiverId;

    if (!targetReceiver || !messageText) {
      return res.status(400).json({ error: "Receiver and message text are required." });
    }

    const newMessage = await Message.create({
      sender: senderId,
      receiver: targetReceiver, // Schema ke mutabiq 'receiver'
      text: messageText,
      equipment: equipmentId || null
    });

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error in sendMessage:", error);
    res.status(500).json({ error: error.message });
  }
};

// 2. Get chat history with a specific user
const getChatHistory = async (req, res) => {
  try {
    const myId = req.user._id;
    const { receiverId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: receiverId },
        { sender: receiverId, receiver: myId },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error in getChatHistory:", error);
    res.status(500).json({ error: error.message });
  }
};

// 3. Get all unique conversations list for sidebar
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    })
    .populate('sender receiver', 'name fullName email')
    .sort({ createdAt: -1 });

    const conversationMap = new Map();

    messages.forEach((msg) => {
      if (!msg.sender || !msg.receiver) return;
      const isSender = msg.sender._id.toString() === userId.toString();
      const otherUser = isSender ? msg.receiver : msg.sender;

      if (!otherUser) return;

      const otherUserId = otherUser._id.toString();

      if (!conversationMap.has(otherUserId)) {
        conversationMap.set(otherUserId, {
          id: otherUserId,
          _id: otherUserId,
          ownerId: otherUserId,
          ownerName: otherUser.name || otherUser.fullName || "Equipment Owner",
          equipmentName: "Equipment Chat",
          lastMessage: msg.text,
          messages: []
        });
      }
    });

    res.status(200).json(Array.from(conversationMap.values()));
  } catch (error) {
    console.error("Error in getConversations:", error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  getConversations,
};