const axios = require('axios');

const API_BASE_URL = 'http://localhost:5003/api';
let authToken = '';

// Stylish placeholder forum posts
const placeholderPosts = [
  {
    title: "The Art of Perfect GIF Reactions",
    content: "Just discovered this amazing collection of reaction GIFs that perfectly capture every emotion. What's your go-to reaction GIF for awkward moments? 🤭",
    gifUrl: "https://media.giphy.com/media/3o7TKsQ8UQX6jN9r6M/giphy.gif"
  },
  {
    title: "Nostalgia Wave: 90s Animations",
    content: "Remember when simple animations brought so much joy? These classic 90s GIFs take me back to dial-up internet days. Which one brings back your childhood memories?",
    gifUrl: "https://media.giphy.com/media/l0HlG8vJXW0X5J1vW/giphy.gif"
  },
  {
    title: "Cats Being Cats - The Ultimate Collection",
    content: "Cats will be cats, and these GIFs prove it! From dramatic zoomies to subtle judgmental looks, felines never fail to entertain. What's your cat's personality like? 🐱",
    gifUrl: "https://media.giphy.com/media/3oriO7gxrlqXJEwhVu/giphy.gif"
  },
  {
    title: "Dance Like Nobody's Watching",
    content: "These dance GIFs are pure energy! Whether it's classic moves or viral sensations, there's something here for everyone. Which dance style gets you moving? 💃🕺",
    gifUrl: "https://media.giphy.com/media/ASd0Ukj0y3qMM/giphy.gif"
  },
  {
    title: "Foodie GIFs That Make You Hungry",
    content: "Warning: Viewing these food GIFs may cause sudden cravings! From sizzling steaks to melting cheese, these animations are a feast for the eyes. What's your favorite comfort food? 🍔🍕",
    gifUrl: "https://media.giphy.com/media/3o7TKU2Vm3jT6NTU2c/giphy.gif"
  },
  {
    title: "Motivational Monday Vibes",
    content: "Start your week with these uplifting GIFs that inspire productivity and positivity. Sometimes a little visual motivation is all we need to tackle our goals! What's on your Monday agenda? 🌟",
    gifUrl: "https://media.giphy.com/media/l0HlNaQ6gWfllcjDO/giphy.gif"
  },
  {
    title: "Tech Fails and Wins",
    content: "Every developer knows these moments! From epic fails to satisfying solutions, these tech GIFs capture the rollercoaster of coding life. Ever had one of those 'it works!' moments? 💻🔧",
    gifUrl: "https://media.giphy.com/media/3orieVnqYGRM4NcVrW/giphy.gif"
  },
  {
    title: "Nature's Beauty in Motion",
    content: "Sometimes we need to slow down and appreciate nature's wonders. These serene GIFs showcase everything from blooming flowers to flowing waterfalls. Which natural phenomenon amazes you most? 🌸🌊",
    gifUrl: "https://media.giphy.com/media/3o7TKGTkI5QrGuOSco/giphy.gif"
  },
  {
    title: "Sports Highlights Reel",
    content: "These incredible sports moments captured in GIF form are absolutely breathtaking! From buzzer-beaters to game-changing plays, athletic prowess never looked better. What's your favorite sport? ⚽🏀",
    gifUrl: "https://media.giphy.com/media/l0HlI4zvcMuep0O9G/giphy.gif"
  },
  {
    title: "Travel Dreams in GIF Form",
    content: "Stuck at home but dreaming of adventures? These travel GIFs showcase stunning destinations around the world. They might just inspire your next vacation spot! Where's your dream destination? ✈️🌴",
    gifUrl: "https://media.giphy.com/media/3o7TKGTkI5QrGvNbaU/giphy.gif"
  }
];

async function seedForum() {
  try {
    // First, login to get a token
    console.log('Logging in to get auth token...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    
    authToken = loginResponse.data.token;
    console.log('Login successful, token received.');
    
    // Seed forum posts
    console.log('\nSeeding forum posts...');
    for (const post of placeholderPosts) {
      try {
        const response = await axios.post(`${API_BASE_URL}/forum`, post, {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        });
        console.log(`Created post: ${response.data.title}`);
      } catch (error) {
        console.error(`Error creating post ${post.title}:`, error.response ? error.response.data : error.message);
      }
    }
    
    console.log('\nForum seeding completed!');
    
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

seedForum();