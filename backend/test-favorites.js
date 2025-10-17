const axios = require('axios');

const API_BASE_URL = 'http://localhost:5005/api';
let authToken = '';

async function testFavorites() {
  try {
    // First, login to get a token
    console.log('Logging in to get auth token...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    
    authToken = loginResponse.data.token;
    console.log('Login successful, token received.');
    
    // Test adding a favorite
    console.log('\nTesting adding a favorite...');
    const favoriteResponse = await axios.post(`${API_BASE_URL}/favorites`, {
      gifId: 'testGif123',
      title: 'Test GIF',
      url: 'https://giphy.com/test',
      imageUrl: 'https://media.giphy.com/test.gif',
      user: 'testuser'
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('Favorite added:', favoriteResponse.data);
    
    // Test getting all favorites
    console.log('\nTesting getting all favorites...');
    const favoritesResponse = await axios.get(`${API_BASE_URL}/favorites`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log('Favorites retrieved:', favoritesResponse.data);
    
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

testFavorites();
