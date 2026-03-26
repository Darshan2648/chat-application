const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Simple login endpoint
router.post('/login', async (req, res) => {
  try {
    const { username } = req.body;
    if (!username || username.trim() === '') {
      return res.status(400).json({ error: 'Username is required' });
    }

    let user = await User.findOne({ username });
    if (!user) {
      user = new User({ username });
      await user.save();
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get online users
router.get('/users/online', async (req, res) => {
  try {
    const onlineUsers = await User.find({ status: 'online' }).select('-__v');
    res.json(onlineUsers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get online users' });
  }
});

module.exports = router;
