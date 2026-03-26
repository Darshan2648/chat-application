const express = require('express');
const Message = require('../models/Message');
const router = express.Router();

router.get('/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await Message.find({ room: roomId })
      .populate('sender', 'username')
      .sort({ timestamp: 1 })
      .limit(100); // Only return the last 100 messages for simplicity
    
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

module.exports = router;
