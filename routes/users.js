const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get all users
router.get('/', async (req, res) => {
    try {
        const users = await User.find().select('-followers'); // Don't send follower lists to save bandwidth
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Follow a user
router.post('/follow/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        const currentUser = await User.findById(req.body.currentUserId);
        
        if (!user || !currentUser) return res.status(404).json({ error: 'User not found' });

        if (!user.followers.includes(currentUser._id)) {
            user.followers.push(currentUser._id);
            await user.save();
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;