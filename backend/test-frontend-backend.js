// Simple test to verify frontend can communicate with backend
const axios = require('axios');

async function testFrontendBackend() {
  try {
    console.log('Testing frontend to backend communication...');
    
    // Test if we can access the backend API
    const response = await axios.post('http://localhost:5005/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('Backend API test successful:');
    console.log('Status:', response.status);
    console.log('Message:', response.data.message);
    console.log('User:', response.data.user.username);
    
    // Test if frontend can access the backend through proxy
    console.log('\nIf you can see this message, the backend is running correctly.');
    console.log('Please open your browser and navigate to http://localhost:3000 to test the frontend.');
    console.log('Use these credentials to log in:');
    console.log('Email: test@example.com');
    console.log('Password: password123');
    
  } catch (error) {
    console.error('Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testFrontendBackend();
