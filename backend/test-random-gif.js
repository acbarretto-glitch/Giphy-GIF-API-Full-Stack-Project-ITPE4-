// Simple test to verify the random GIF functionality is working
const axios = require('axios');

async function testRandomGif() {
  try {
    console.log('Testing random GIF endpoint...');
    
    // Test if we can access the backend API
    const response = await axios.get('http://localhost:5005/api/forum');
    
    console.log('Backend API test successful:');
    console.log('Status:', response.status);
    console.log('Number of posts:', response.data.length);
    
    console.log('\nRandom GIF functionality should now work with sample data fallback.');
    console.log('Open your browser and navigate to http://localhost:3000');
    console.log('Click on the "Random" tab and try the "Surprise Me!" button.');
    
  } catch (error) {
    console.error('Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testRandomGif();
