const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');

// Get all posts with user info
router.get('/', async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('author', 'username avatar')
            .populate('likes', 'username')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a post
router.post('/', async (req, res) => {
    try {
        const newPost = new Post({
            author: req.body.authorId,
            content: req.body.content
        });
        const savedPost = await newPost.save();
        const populatedPost = await savedPost.populate('author', 'username avatar');
        res.json(populatedPost);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Like a post
router.post('/:id/like', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        const userId = req.body.userId;

        if (post.likes.includes(userId)) {
            post.likes = post.likes.filter(id => id.toString() !== userId);
        } else {
            post.likes.push(userId);
        }
        await post.save();
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add comment
router.post('/:id/comment', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        post.comments.push({
            username: req.body.username,
            text: req.body.text
        });
        await post.save();
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;