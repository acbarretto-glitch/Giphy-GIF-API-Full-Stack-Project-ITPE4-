const axios = require('axios');

const API_BASE_URL = 'http://localhost:5003/api';
let authToken = '';

// Enhanced stylish placeholder forum posts with more variety
const placeholderPosts = [
  {
    title: "The Art of Perfect GIF Reactions",
    content: "Just discovered this amazing collection of reaction GIFs that perfectly capture every emotion. What's your go-to reaction GIF for awkward moments? 🤭\n\nThese little animations have become the universal language of the internet. They say what words cannot, expressing our feelings in ways that resonate with everyone who sees them.",
    gifUrl: "https://media.giphy.com/media/3o7TKsQ8UQX6jN9r6M/giphy.gif"
  },
  {
    title: "Nostalgia Wave: 90s Animations",
    content: "Remember when simple animations brought so much joy? These classic 90s GIFs take me back to dial-up internet days. Which one brings back your childhood memories?\n\nThe pixelated charm of these animations has a timeless quality that modern HD videos sometimes lack. There's something magical about their simplicity.",
    gifUrl: "https://media.giphy.com/media/l0HlG8vJXW0X5J1vW/giphy.gif"
  },
  {
    title: "Cats Being Cats - The Ultimate Collection",
    content: "Cats will be cats, and these GIFs prove it! From dramatic zoomies to subtle judgmental looks, felines never fail to entertain. What's your cat's personality like? 🐱\n\nThe internet's obsession with cats shows no signs of slowing down, and honestly, I'm not complaining. These creatures are natural-born entertainers.",
    gifUrl: "https://media.giphy.com/media/3oriO7gxrlqXJEwhVu/giphy.gif"
  },
  {
    title: "Dance Like Nobody's Watching",
    content: "These dance GIFs are pure energy! Whether it's classic moves or viral sensations, there's something here for everyone. Which dance style gets you moving? 💃🕺\n\nDance is a universal language that transcends cultural barriers. These animated snippets capture the joy and freedom of movement in its purest form.",
    gifUrl: "https://media.giphy.com/media/ASd0Ukj0y3qMM/giphy.gif"
  },
  {
    title: "Foodie GIFs That Make You Hungry",
    content: "Warning: Viewing these food GIFs may cause sudden cravings! From sizzling steaks to melting cheese, these animations are a feast for the eyes. What's your favorite comfort food? 🍔🍕\n\nThe visual appeal of these food animations is almost as satisfying as the real thing. They capture the essence of culinary artistry in motion.",
    gifUrl: "https://media.giphy.com/media/3o7TKU2Vm3jT6NTU2c/giphy.gif"
  },
  {
    title: "Motivational Monday Vibes",
    content: "Start your week with these uplifting GIFs that inspire productivity and positivity. Sometimes a little visual motivation is all we need to tackle our goals! What's on your Monday agenda? 🌟\n\nThe power of positive visualization cannot be understated. These animations serve as tiny reminders that every new week brings fresh opportunities.",
    gifUrl: "https://media.giphy.com/media/l0HlNaQ6gWfllcjDO/giphy.gif"
  },
  {
    title: "Tech Fails and Wins",
    content: "Every developer knows these moments! From epic fails to satisfying solutions, these tech GIFs capture the rollercoaster of coding life. Ever had one of those 'it works!' moments? 💻🔧\n\nThe journey from frustration to triumph is beautifully illustrated in these animations. They remind us that persistence pays off in the end.",
    gifUrl: "https://media.giphy.com/media/3orieVnqYGRM4NcVrW/giphy.gif"
  },
  {
    title: "Nature's Beauty in Motion",
    content: "Sometimes we need to slow down and appreciate nature's wonders. These serene GIFs showcase everything from blooming flowers to flowing waterfalls. Which natural phenomenon amazes you most? 🌸🌊\n\nThe cyclical patterns of nature find perfect expression in these looping animations. They capture the eternal dance of the natural world.",
    gifUrl: "https://media.giphy.com/media/3o7TKGTkI5QrGuOSco/giphy.gif"
  },
  {
    title: "Sports Highlights Reel",
    content: "These incredible sports moments captured in GIF form are absolutely breathtaking! From buzzer-beaters to game-changing plays, athletic prowess never looked better. What's your favorite sport? ⚽🏀\n\nThe combination of human skill and split-second timing creates magic that these animations preserve forever. Each frame is a testament to dedication and talent.",
    gifUrl: "https://media.giphy.com/media/l0HlI4zvcMuep0O9G/giphy.gif"
  },
  {
    title: "Travel Dreams in GIF Form",
    content: "Stuck at home but dreaming of adventures? These travel GIFs showcase stunning destinations around the world. They might just inspire your next vacation spot! Where's your dream destination? ✈️🌴\n\nThe wanderlust these animations evoke is real and powerful. They capture the essence of places in ways that static photos sometimes cannot.",
    gifUrl: "https://media.giphy.com/media/3o7TKGTkI5QrGvNbaU/giphy.gif"
  },
  {
    title: "Movie Magic Moments",
    content: "These iconic movie scenes captured as GIFs bring back all the feels! From dramatic monologues to epic action sequences, cinema's greatest moments live on in these loops. Which film moment gives you chills every time? 🎬🍿\n\nThe emotional impact of these scenes is preserved in these animated snippets, allowing us to relive our favorite cinematic moments whenever we want.",
    gifUrl: "https://media.giphy.com/media/3o7TKGTkI5QrGvNbaU/giphy.gif"
  },
  {
    title: "Animal Antics That Never Get Old",
    content: "From puppies' first steps to majestic wildlife encounters, these animal GIFs capture the full spectrum of adorable behavior. Which of these furry friends melts your heart? 🐶🐻\n\nThe innocence and joy displayed by these animals remind us of life's simple pleasures. They're a daily dose of happiness in animated form.",
    gifUrl: "https://media.giphy.com/media/3o7TKGTkI5QrGuOSco/giphy.gif"
  },
  {
    title: "Science in Motion",
    content: "Complex scientific concepts made simple through animation! These educational GIFs demonstrate everything from physics principles to chemical reactions. Learning has never been this visually engaging. 🔬⚛️\n\nThe ability to visualize abstract concepts makes these animations incredibly valuable for education. They turn complicated ideas into digestible visual stories.",
    gifUrl: "https://media.giphy.com/media/3orieVnqYGRM4NcVrW/giphy.gif"
  },
  {
    title: "Fashion Through the Decades",
    content: "Style evolution captured in motion! These fashion GIFs showcase iconic looks from different eras, proving that style is truly cyclical. Which decade's fashion speaks to you? 👗👠\n\nThe influence of past trends on current fashion is evident in these animations. They serve as a visual timeline of cultural expression through clothing.",
    gifUrl: "https://media.giphy.com/media/l0HlG8vJXW0X5J1vW/giphy.gif"
  },
  {
    title: "Space Exploration Wonders",
    content: "Journey beyond our planet with these astronomical GIFs! From stunning nebulae to spacecraft maneuvers, the cosmos never cease to amaze. What aspect of space exploration fascinates you most? 🌌🚀\n\nThe vastness and mystery of space find perfect representation in these animations. They bring the wonders of the universe closer to home.",
    gifUrl: "https://media.giphy.com/media/3o7TKsQ8UQX6jN9r6M/giphy.gif"
  }
];

// Additional user data for variety
const users = [
  { email: 'test@example.com', password: 'password123', username: 'giphy_fan' },
  // We could add more users here if needed
];

async function seedForum() {
  try {
    console.log('🚀 Starting forum seeding process...');
    
    // Login to get a token
    console.log('🔐 Logging in to get auth token...');
    const loginResponse = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'password123'
    });
    
    authToken = loginResponse.data.token;
    console.log('✅ Login successful, token received.');
    
    // Fetch existing posts to avoid duplicates
    console.log('🔍 Checking existing posts...');
    const existingPostsResponse = await axios.get(`${API_BASE_URL}/forum`);
    const existingPosts = existingPostsResponse.data;
    
    console.log(`📊 Found ${existingPosts.length} existing posts.`);
    
    // Filter out posts that might already exist (based on title)
    const postsToCreate = placeholderPosts.filter(newPost => 
      !existingPosts.some(existingPost => existingPost.title === newPost.title)
    );
    
    if (postsToCreate.length === 0) {
      console.log('💡 All posts already exist. No new posts to create.');
      return;
    }
    
    console.log(`➕ Creating ${postsToCreate.length} new posts...`);
    
    // Seed forum posts
    for (let i = 0; i < postsToCreate.length; i++) {
      const post = postsToCreate[i];
      try {
        // Add a small delay to simulate more natural posting
        if (i > 0) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        const response = await axios.post(`${API_BASE_URL}/forum`, post, {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        });
        console.log(`✅ Created post: ${response.data.title}`);
      } catch (error) {
        console.error(`❌ Error creating post "${post.title}":`, error.response ? error.response.data : error.message);
      }
    }
    
    console.log('\n🎉 Forum seeding completed successfully!');
    console.log(`📊 Summary: ${postsToCreate.length} new posts added.`);
    
  } catch (error) {
    console.error('💥 Error during seeding process:', error.response ? error.response.data : error.message);
  }
}

// Run the seeding function
seedForum();