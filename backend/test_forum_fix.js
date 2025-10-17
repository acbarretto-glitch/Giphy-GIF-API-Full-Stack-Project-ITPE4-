const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testForumFix() {
  try {
    console.log('Testing forum fix...');
    
    // First, get a valid user ID from the database
    console.log('\n1. Getting valid user ID...');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (usersError) {
      console.log('Failed to get users:', usersError.message);
      return;
    }
    
    if (!users || users.length === 0) {
      console.log('No users found in database');
      return;
    }
    
    const userId = users[0].id;
    console.log('Using user ID:', userId);
    
    // Test forum post creation with correct structure
    console.log('\n2. Creating forum post with correct structure...');
    const { data: forumData, error: forumError } = await supabase
      .from('forums')
      .insert([
        {
          user_id: userId,
          title: 'Test Post After Fix',
          content: 'This is a test post after fixing the forum model',
          gif_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select();
    
    if (forumError) {
      console.log('Forum post creation failed:', forumError.message);
    } else {
      console.log('Forum post creation succeeded!');
      console.log('Created post:', forumData[0]);
      
      // Test retrieving the post with user information
      console.log('\n3. Retrieving forum post with user information...');
      const { data: retrievedData, error: retrievedError } = await supabase
        .from('forums')
        .select(`
          *,
          users(username)
        `)
        .eq('id', forumData[0].id)
        .single();
      
      if (retrievedError) {
        console.log('Failed to retrieve post:', retrievedError.message);
      } else {
        console.log('Successfully retrieved post with user info:');
        console.log('Title:', retrievedData.title);
        console.log('Username:', retrievedData.users?.username || 'Unknown');
      }
    }
    
  } catch (error) {
    console.error('Forum fix test failed:', error.message);
  }
}

testForumFix();