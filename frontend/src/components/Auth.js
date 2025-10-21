import React, { useState } from 'react';
import axios from 'axios';

const Auth = ({ onLogin, onAdminLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginRole, setLoginRole] = useState('user'); // 'user' or 'admin'
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Block admin signup
      if (!isLogin && loginRole === 'admin') {
        throw new Error('Admin accounts cannot be self-registered. Please contact an administrator.');
      }

      // Validation
      if (!isLogin && formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (!isLogin && formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      // Determine endpoint based on role and action
      let endpoint, requestData;
      
      if (isLogin) {
        // Login - route based on selected role
        endpoint = loginRole === 'admin' 
          ? 'http://localhost:5005/api/admin/auth/login'
          : 'http://localhost:5005/api/auth/login';
        requestData = { email: formData.email, password: formData.password };
      } else {
        // Signup - only for users
        endpoint = 'http://localhost:5005/api/auth/register';
        requestData = { username: formData.username, email: formData.email, password: formData.password };
      }

      const response = await axios.post(endpoint, requestData);

      // Handle token storage based on role
      if (loginRole === 'admin' && isLogin) {
        // Admin login - store admin token and call admin login handler
        localStorage.setItem('adminToken', response.data.token);
        
        // Call admin login handler if provided
        if (onAdminLogin) {
          onAdminLogin(response.data.admin);
        }
      } else {
        // User login or registration - store user token
        localStorage.setItem('token', response.data.token);
        
        // Call parent login function
        onLogin(response.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>
        <p>{isLogin ? 'Sign in to your account' : 'Join GiphLoopify today'}</p>
        
        {/* Role Toggle - Only show on login */}
        {isLogin && (
          <div className="role-toggle-container">
            <div className="role-toggle">
              <button
                type="button"
                className={`role-option ${loginRole === 'user' ? 'active' : ''}`}
                onClick={() => setLoginRole('user')}
              >
                <span className="role-icon">👤</span>
                User
              </button>
              <button
                type="button"
                className={`role-option ${loginRole === 'admin' ? 'active' : ''}`}
                onClick={() => setLoginRole('admin')}
              >
                <span className="role-icon">🛡️</span>
                Admin
              </button>
            </div>
          </div>
        )}
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                required={!isLogin}
                className="auth-input"
              />
            </div>
          )}
          
          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              className="auth-input"
            />
          </div>
          
          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              className="auth-input"
            />
          </div>
          
          {!isLogin && (
            <div className="form-group">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required={!isLogin}
                className="auth-input"
              />
            </div>
          )}
          
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>
        
        <div className="auth-toggle">
          <p>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="toggle-button"
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;