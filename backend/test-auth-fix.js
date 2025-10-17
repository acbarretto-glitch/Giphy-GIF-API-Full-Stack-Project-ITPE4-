const axios = require('axios');

// Test the authentication endpoints
async function testAuth() {
  try {
    console.log('Testing authentication endpoints...');
    
    // Test login with existing test user
    const loginResponse = await axios.post('http://localhost:5005/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('Login successful:', loginResponse.data);
    
    // Extract token
    const token = loginResponse.data.token;
    
    // Test profile access with token
    const profileResponse = await axios.get('http://localhost:5005/api/auth/profile', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('Profile access successful:', profileResponse.data);
    
  } catch (error) {
    console.error('Authentication test failed:', error.response?.data || error.message);
  }
}

testAuth();
