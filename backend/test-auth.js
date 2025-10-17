const axios = require('axios');

const API_BASE_URL = 'http://localhost:5005/api';

async function testAuth() {
  try {
    // Test registration
    console.log('Testing user registration...');
    const registerResponse = await axios.post(`${API_BASE_URL}/auth/register`, {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('Registration response:', registerResponse.data);
    
    // Test login
    console.log('\nTesting user login...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('Login response:', loginResponse.data);
    
    // Test profile (protected route)
    console.log('\nTesting protected profile route...');
    const profileResponse = await axios.get(`${API_BASE_URL}/auth/profile`, {
      headers: {
        'Authorization': `Bearer ${loginResponse.data.token}`
      }
    });
    
    console.log('Profile response:', profileResponse.data);
    
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

testAuth();
