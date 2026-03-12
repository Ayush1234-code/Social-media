// Configuration
const API_URL = 'http://localhost:3000/api';

// Mock Current User (In a real app, this comes from Auth)
const currentUser = {
    id: 1,
    username: 'alice_dev',
    avatar: 'https://i.pravatar.cc/150?u=1'
};

// DOM Elements
const feedContainer = document.getElementById('feed-container');
const postInput = document.getElementById('post-input');
const postBtn = document.getElementById('post-btn');
const userList = document.getElementById('user-list');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateProfileUI();
    loadPosts();
    loadUsers();
});

// --- UI Updates ---
function updateProfileUI() {
    document.getElementById('nav-username').innerText = currentUser.username;
    document.getElementById('nav-avatar').src = currentUser.avatar;
    document.getElementById('profile-username').innerText = currentUser.username;
    document.getElementById('profile-avatar').src = currentUser.avatar;
    document.getElementById('create-avatar').src = currentUser.avatar;
}

// --- API Calls ---

async function loadPosts() {
    try {
        const res = await fetch(`${API_URL}/posts`);
        const posts = await res.json();
        renderPosts(posts);
    } catch (error) {
        console.error('Error loading posts:', error);
    }
}

function renderPosts(posts) {
    feedContainer.innerHTML = '';
    
    if (posts.length === 0) {
        feedContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No posts yet. Be the first to post!</p>';
        return;
    }

    posts.forEach(post => {
        const postEl = createPostElement(post);
        feedContainer.appendChild(postEl);
    });
}

function createPostElement(post) {
    const div = document.createElement('div');
    div.className = 'post card';
    
    // Check if current user liked this post
    const isLiked = post.likes && post.likes.some(like => like._id === currentUser.id || like === currentUser.id);
    const likeClass = isLiked ? 'liked' : '';
    const likeIcon = isLiked ? 'fas' : 'far';
    const likeCount = post.likes ? post.likes.length : 0;

    div.innerHTML = `
        <div class="post-header">
            <img src="${post.author?.avatar || currentUser.avatar}" alt="avatar">
            <div class="post-info">
                <h4>${post.author?.username || 'Unknown'}</h4>
                <span>@${post.author?.username || 'user'} • Just now</span>
            </div>
        </div>
        <div class="post-content">
            ${escapeHtml(post.content)}
        </div>
        <div class="post-actions">
            <button class="action-btn ${likeClass}" onclick="toggleLike(${post._id || post.id})">
                <i class="${likeIcon} fa-heart"></i> ${likeCount}
            </button>
            <button class="action-btn" onclick="toggleComments(${post._id || post.id})">
                <i class="far fa-comment"></i> ${post.comments?.length || 0}
            </button>
            <button class="action-btn">
                <i class="far fa-share-square"></i> Share
            </button>
        </div>
        <div id="comments-${post._id || post.id}" class="comments-section" style="display:none;">
            ${post.comments?.map(c => `
                <div class="comment">
                    <strong>${c.username}:</strong> ${escapeHtml(c.text)}
                </div>
            `).join('') || '<p style="color: #999; font-size: 0.85rem;">No comments yet</p>'}
            <div class="comment-form">
                <input type="text" id="input-${post._id || post.id}" placeholder="Write a comment...">
                <button onclick="addComment(${post._id || post.id})">Send</button>
            </div>
        </div>
    `;
    return div;
}

// --- Event Handlers ---

async function toggleLike(postId) {
    try {
        const res = await fetch(`${API_URL}/posts/${postId}/like`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id })
        });
        await res.json();
        loadPosts(); // Reload to update counts
    } catch (error) {
        console.error('Error liking post:', error);
    }
}

async function addComment(postId) {
    const input = document.getElementById(`input-${postId}`);
    const text = input.value.trim();
    if (!text) return;

    try {
        const res = await fetch(`${API_URL}/posts/${postId}/comment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: currentUser.username,
                text: text 
            })
        });
        await res.json();
        loadPosts(); // Reload to show new comment
    } catch (error) {
        console.error('Error adding comment:', error);
    }
}

function toggleComments(postId) {
    const section = document.getElementById(`comments-${postId}`);
    section.style.display = section.style.display === 'none' ? 'block' : 'none';
}

async function createPost() {
    const content = postInput.value.trim();
    if (!content) return;

    try {
        const res = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                authorId: currentUser.id,
                content: content 
            })
        });
        const newPost = await res.json();
        
        // Add new post to top of feed without full reload
        const postEl = createPostElement(newPost);
        feedContainer.insertBefore(postEl, feedContainer.firstChild);
        
        postInput.value = '';
    } catch (error) {
        console.error('Error creating post:', error);
    }
}

async function loadUsers() {
    try {
        const res = await fetch(`${API_URL}/users`);
        const users = await res.json();
        
        userList.innerHTML = '';
        users.forEach(user => {
            if (user._id === currentUser.id || user.id === currentUser.id) return; // Don't show self

            const li = document.createElement('li');
            li.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${user.avatar}" style="width: 35px; height: 35px; border-radius: 50%;">
                    <span style="font-weight: 500;">${user.username}</span>
                </div>
                <button onclick="followUser(${user._id || user.id})">Follow</button>
            `;
            userList.appendChild(li);
        });
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function followUser(userId) {
    try {
        const res = await fetch(`${API_URL}/users/follow/${userId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentUserId: currentUser.id })
        });
        const data = await res.json();
        if (data.success) {
            alert('You are now following this user!');
        }
    } catch (error) {
        console.error('Error following user:', error);
    }
}

// --- Utility Functions ---

// Prevent XSS attacks
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
postBtn.addEventListener('click', createPost);

// Allow posting with Ctrl+Enter
postInput.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        createPost();
    }
});