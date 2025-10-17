const axios = require('axios');

async function testAPI() {
  try {
    console.log('Testing login endpoint...');
    const response = await axios.post('http://localhost:5005/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Success:', response.data);
  } catch (error) {
    console.log('Error:', error.response?.data || error.message);
  }
}

testAPI();
