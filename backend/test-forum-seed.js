const axios = require('axios');

const API_BASE_URL = 'http://localhost:5005/api';

async function testForumSeed() {
  try {
    console.log('🔍 Testing forum seeding...');
    
    // Fetch all forum posts
    const response = await axios.get(`${API_BASE_URL}/forum`);
    const posts = response.data;
    
    console.log(`✅ Successfully retrieved ${posts.length} forum posts`);
    
    // Display summary of posts
    console.log('\n📋 Forum Posts Summary:');
    console.log('====================');
    
    posts.forEach((post, index) => {
      console.log(`${index + 1}. "${post.title}" by ${post.username}`);
      console.log(`   Created: ${new Date(post.createdAt).toLocaleString()}`);
      console.log(`   Content preview: ${post.content.substring(0, 50)}...`);
      if (post.gifUrl) {
        console.log(`   GIF: ${post.gifUrl.substring(0, 50)}...`);
      }
      console.log('');
    });
    
    // Verify content quality
    console.log('✨ Content Quality Check:');
    console.log('======================');
    
    const totalPosts = posts.length;
    const postsWithGifs = posts.filter(post => post.gifUrl).length;
    const postsWithEmojis = posts.filter(post => /[\u{1F600}-\u{1F64F}|\u{1F300}-\u{1F5FF}|\u{1F680}-\u{1F6FF}|\u{1F1E0}-\u{1F1FF}|\u{2600}-\u{26FF}|\u{2700}-\u{27BF}]/u.test(post.content)).length;
    
    console.log(`Total posts: ${totalPosts}`);
    console.log(`Posts with GIFs: ${postsWithGifs}/${totalPosts} (${Math.round((postsWithGifs/totalPosts)*100)}%)`);
    console.log(`Posts with emojis: ${postsWithEmojis}/${totalPosts} (${Math.round((postsWithEmojis/totalPosts)*100)}%)`);
    
    // Check for engaging content (posts with questions)
    const postsWithQuestions = posts.filter(post => post.content.includes('?')).length;
    console.log(`Posts with questions (engagement): ${postsWithQuestions}/${totalPosts} (${Math.round((postsWithQuestions/totalPosts)*100)}%)`);
    
    console.log('\n🎉 Forum seeding verification completed successfully!');
    
  } catch (error) {
    console.error('💥 Error during forum seeding verification:', error.response ? error.response.data : error.message);
  }
}

testForumSeed();
