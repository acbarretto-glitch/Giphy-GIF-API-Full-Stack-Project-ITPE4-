import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const Forum = ({ currentUser }) => {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [gifUrl, setGifUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [gifSearchTerm, setGifSearchTerm] = useState('');
  const [gifResults, setGifResults] = useState([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [users, setUsers] = useState([]); // For real user data
  const messagesEndRef = useRef(null);
  
  // New states for comments and likes
  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState({});
  const [likes, setLikes] = useState({});
  const [likedPosts, setLikedPosts] = useState({});
  const [showComments, setShowComments] = useState({});

  // Fetch all forum posts
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5005/api/forum');
      setPosts(response.data);
      // Fetch likes for each post
      response.data.forEach(post => {
        fetchLikesCount(post._id);
        if (currentUser) {
          checkIfLiked(post._id);
        }
      });
    } catch (err) {
      setError('Failed to fetch forum posts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all users for chat
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await axios.get('http://localhost:5005/api/auth/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  // Fetch messages between current user and selected user
  const fetchMessages = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await axios.get(`http://localhost:5005/api/messages/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setMessages(response.data);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  };

  // Fetch comments for a post
  const fetchComments = async (postId) => {
    try {
      const response = await axios.get(`http://localhost:5005/api/comments/forum/${postId}`);
      setComments(prev => ({ ...prev, [postId]: response.data }));
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  // Add a comment to a post
  const handleAddComment = async (postId) => {
    if (!newComment[postId] || !newComment[postId].trim()) return;
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to comment');
        return;
      }

      await axios.post(
        'http://localhost:5005/api/comments',
        { forumId: postId, content: newComment[postId] },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNewComment(prev => ({ ...prev, [postId]: '' }));
      fetchComments(postId);
    } catch (err) {
      setError('Failed to add comment');
      console.error(err);
    }
  };

  // Toggle comments visibility
  const toggleComments = (postId) => {
    setShowComments(prev => ({ ...prev, [postId]: !prev[postId] }));
    if (!showComments[postId] && !comments[postId]) {
      fetchComments(postId);
    }
  };

  // Fetch likes count for a post
  const fetchLikesCount = async (postId) => {
    try {
      const response = await axios.get(`http://localhost:5005/api/likes/forum/${postId}/count`);
      setLikes(prev => ({ ...prev, [postId]: response.data.count }));
    } catch (err) {
      console.error('Failed to fetch likes:', err);
    }
  };

  // Check if current user has liked a post
  const checkIfLiked = async (postId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`http://localhost:5005/api/likes/forum/${postId}/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setLikedPosts(prev => ({ ...prev, [postId]: response.data.liked }));
    } catch (err) {
      console.error('Failed to check like status:', err);
    }
  };

  // Toggle like on a post
  const handleToggleLike = async (postId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to like posts');
        return;
      }

      await axios.post(
        `http://localhost:5005/api/likes/forum/${postId}/toggle`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchLikesCount(postId);
      checkIfLiked(postId);
    } catch (err) {
      setError('Failed to toggle like');
      console.error(err);
    }
  };

  // Create a new forum post
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to post');
        return;
      }

      const response = await axios.post(
        'http://localhost:5005/api/forum',
        { title, content, gifUrl },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess('Post created successfully!');
      setTitle('');
      setContent('');
      setGifUrl('');
      
      // Refresh posts
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    }
  };

  // Delete a forum post
  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5005/api/forum/${postId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSuccess('Post deleted successfully!');
      // Refresh posts
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete post');
    }
  };

  // Open chat with a user
  const openChat = async (user) => {
    setSelectedUser(user);
    setShowChat(true);
    // Fetch real messages
    await fetchMessages(user.id);
  };

  // Close chat
  const closeChat = () => {
    setShowChat(false);
    setSelectedUser(null);
    setMessages([]);
    setNewMessage('');
    setShowGifPicker(false);
    setGifSearchTerm('');
    setGifResults([]);
  };

  // Send a new message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === '' && !gifUrl) return;
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to send messages');
        return;
      }
      
      const response = await axios.post(
        'http://localhost:5005/api/messages',
        {
          receiverId: selectedUser.id,
          content: newMessage,
          gifUrl: gifUrl || null
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      // Add the new message to the messages list
      setMessages([...messages, response.data]);
      setNewMessage('');
      setGifUrl('');
      setShowGifPicker(false);
    } catch (err) {
      console.error('Failed to send message:', err);
      setError('Failed to send message');
    }
  };

  // Search for GIFs
  const searchGifs = async (term) => {
    if (!term.trim()) {
      setGifResults([]);
      return;
    }
    
    setGifLoading(true);
    try {
      const apiKey = process.env.REACT_APP_GIPHY_API_KEY;
      const response = await axios.get(`https://api.giphy.com/v1/gifs/search`, {
        params: {
          q: term,
          api_key: apiKey,
          limit: 24
        }
      });
      setGifResults(response.data.data);
    } catch (err) {
      console.error('Error searching GIFs:', err);
    } finally {
      setGifLoading(false);
    }
  };

  // Handle GIF search input change
  const handleGifSearchChange = (e) => {
    const term = e.target.value;
    setGifSearchTerm(term);
    if (term.length > 2) {
      searchGifs(term);
    } else {
      setGifResults([]);
    }
  };

  // Select a GIF to send
  const selectGif = (gifUrl) => {
    setGifUrl(gifUrl);
    setShowGifPicker(false);
    setGifSearchTerm('');
    setGifResults([]);
  };

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    fetchPosts();
    fetchUsers();
    
    // Add scroll event listener for infinite scroll
    const handleScroll = () => {
      const postsContainer = document.querySelector('.posts-container');
      if (postsContainer) {
        const { scrollTop, scrollHeight, clientHeight } = postsContainer;
        if (scrollTop + clientHeight >= scrollHeight - 50 && !loading) {
          // User has scrolled to bottom - could load more posts here
          console.log('Reached bottom - load more posts');
        }
      }
    };
    
    const postsContainer = document.querySelector('.posts-container');
    if (postsContainer) {
      postsContainer.addEventListener('scroll', handleScroll);
      return () => postsContainer.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // Format date for display
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="forum-layout">
      {/* Sidebar Card */}
      <div className="forum-sidebar">
        <div className="card">
          {/* Mac-style window controls */}
          <div className="tools">
            <div className="circle">
              <span className="box red"></span>
            </div>
            <div className="circle">
              <span className="box yellow"></span>
            </div>
            <div className="circle">
              <span className="box green"></span>
            </div>
          </div>
          
          <div className="card__content">
            <div className="sidebar-header">
              <h3>Online Users</h3>
            </div>
            <div className="sidebar-content">
              <div className="user-list">
                {users.map((user) => (
                  <div key={user.id} className="user-card online">
                    <div className="user-avatar">
                      <div className="avatar-placeholder">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                    </div>
                    <div className="user-info">
                      <div className="user-name">{user.username}</div>
                      <div className="user-status">
                        <span className="status-indicator online"></span>
                        Online
                      </div>
                    </div>
                    <button className="message-button" onClick={() => openChat(user)}>Message</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="forum-main">
        <div className="card">
          {/* Mac-style window controls */}
          <div className="tools">
            <div className="circle">
              <span className="box red"></span>
            </div>
            <div className="circle">
              <span className="box yellow"></span>
            </div>
            <div className="circle">
              <span className="box green"></span>
            </div>
          </div>
          
          <div className="card__content">
            <div className="forum-header">
              <h2>Community Forum</h2>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {/* Create Post Form */}
            {currentUser && (
              <div className="create-post-form">
                <h3>Create New Post</h3>
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Post Title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <textarea
                      placeholder="What would you like to share?"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="form-textarea"
                      rows="4"
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="GIF URL (optional)"
                      value={gifUrl}
                      onChange={(e) => setGifUrl(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <button type="submit" className="submit-button" disabled={loading}>
                    {loading ? 'Posting...' : 'Create Post'}
                  </button>
                </form>
              </div>
            )}

            {!currentUser && (
              <div className="login-prompt">
                <p>Please log in to create posts and participate in discussions.</p>
              </div>
            )}

            {/* Forum Posts */}
            <div className="forum-posts">
              <h3>Recent Posts</h3>
              <div className="posts-container">
                {loading && posts.length === 0 ? (
                  <div className="loading">Loading posts...</div>
                ) : posts.length === 0 ? (
                  <p className="no-posts">No posts yet. Be the first to create one!</p>
                ) : (
                  posts.map((post) => (
                    <div key={post._id} className="forum-post">
                      <div className="post-header">
                        <h4 className="post-title">{post.title}</h4>
                        <div className="post-meta">
                          <span className="post-author">by {post.username}</span>
                          <span className="post-date">{formatDate(post.createdAt)}</span>
                        </div>
                      </div>
                      <div className="post-content">
                        <p>{post.content}</p>
                        {post.gifUrl && (
                          <div className="post-gif">
                            <img src={post.gifUrl} alt="Post GIF" className="gif-image" />
                          </div>
                        )}
                      </div>
                      {currentUser && currentUser.id === post.userId && (
                        <div className="post-actions">
                          <button 
                            className="delete-button"
                            onClick={() => handleDelete(post._id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                      <div className="post-interactions">
                        <button 
                          className={`like-button ${likedPosts[post._id] ? 'liked' : ''}`}
                          onClick={() => currentUser ? handleToggleLike(post._id) : setError('Please log in to like posts')}
                        >
                          {likedPosts[post._id] ? '❤️' : '🤍'} {likes[post._id] || 0}
                        </button>
                        <button 
                          className="comment-button"
                          onClick={() => toggleComments(post._id)}
                        >
                          💬 {comments[post._id]?.length || 0}
                        </button>
                      </div>
                      {showComments[post._id] && (
                        <div className="comments-section">
                          <div className="comments-list">
                            {comments[post._id]?.map((comment) => (
                              <div key={comment._id} className="comment">
                                <strong>{comment.username}:</strong> {comment.content}
                                <span className="comment-date">{formatDate(comment.createdAt)}</span>
                              </div>
                            ))}
                          </div>
                          {currentUser && (
                            <div className="add-comment">
                              <input
                                type="text"
                                placeholder="Add a comment..."
                                value={newComment[post._id] || ''}
                                onChange={(e) => setNewComment(prev => ({ ...prev, [post._id]: e.target.value }))}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddComment(post._id)}
                                className="comment-input"
                              />
                              <button 
                                className="comment-submit"
                                onClick={() => handleAddComment(post._id)}
                              >
                                Post
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Modal */}
      {showChat && selectedUser && (
        <div className="modal-overlay" onClick={closeChat}>
          <div className="chat-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card">
              <div className="tools">
                <div className="circle">
                  <span className="box red" onClick={closeChat}></span>
                </div>
                <div className="circle">
                  <span className="box yellow"></span>
                </div>
                <div className="circle">
                  <span className="box green"></span>
                </div>
                <div className="close-button" onClick={closeChat}>×</div>
              </div>
              
              <div className="card__content" style={{ position: 'relative', paddingBottom: '70px' }}>
                <div className="chat-header">
                  <h3>Chat with {selectedUser.username}</h3>
                </div>
                
                <div className="chat-messages">
                  {messages.map((message) => (
                    <div 
                      key={message.id} 
                      className={`message ${message.senderId === currentUser.id ? 'sent' : 'received'}`}
                    >
                      <div className="message-content">
                        {message.content && <div className="message-text">{message.content}</div>}
                        {message.gifUrl && (
                          <div className="message-gif">
                            <img src={message.gifUrl} alt="GIF" className="gif-image" />
                          </div>
                        )}
                        <div className="message-time">{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                
                <div className="chat-input">
                  <form onSubmit={sendMessage}>
                    <div className="input-container">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="message-input"
                      />
                      <button 
                        type="button" 
                        className="gif-button"
                        onClick={() => setShowGifPicker(!showGifPicker)}
                      >
                        GIF
                      </button>
                      <button type="submit" className="send-button">Send</button>
                    </div>
                  </form>
                  
                  {showGifPicker && (
                    <div className="gif-picker">
                      <div className="gif-search">
                        <input
                          type="text"
                          value={gifSearchTerm}
                          onChange={handleGifSearchChange}
                          placeholder="Search for GIFs..."
                          className="gif-search-input"
                        />
                      </div>
                      <div className="gif-results">
                        {gifLoading ? (
                          <div className="gif-loading">Loading GIFs...</div>
                        ) : gifResults.length > 0 ? (
                          gifResults.map((gif) => (
                            <img
                              key={gif.id}
                              src={gif.images.fixed_height_small.url}
                              alt={gif.title}
                              className="gif-result"
                              onClick={() => selectGif(gif.images.original.url)}
                            />
                          ))
                        ) : (
                          <div className="no-gifs">No GIFs found. Try another search.</div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {gifUrl && (
                    <div className="selected-gif-preview">
                      <img src={gifUrl} alt="Selected GIF" className="gif-preview" />
                      <button 
                        type="button" 
                        className="remove-gif"
                        onClick={() => setGifUrl('')}
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Forum;