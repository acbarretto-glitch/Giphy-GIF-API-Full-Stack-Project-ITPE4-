const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkTableStructure() {
  try {
    console.log('Checking actual table structures...');
    
    // Since we can't directly query table schema through the Supabase client,
    // let's try to insert data with only the columns we know exist
    
    console.log('\n1. Testing forums table with correct columns...');
    const { data: forumData, error: forumError } = await supabase
      .from('forums')
      .insert([
        {
          user_id: 'test-user-id',
          title: 'Test Post',
          content: 'This is a test post',
          gif_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select();
    
    if (forumError) {
      console.log('Forums insertion failed:', forumError.message);
    } else {
      console.log('Forums insertion succeeded');
      console.log('Data:', forumData);
    }
    
    // Now let's test with the username column to confirm it's missing
    console.log('\n2. Testing forums table with username column (should fail)...');
    const { data: forumData2, error: forumError2 } = await supabase
      .from('forums')
      .insert([
        {
          user_id: 'test-user-id-2',
          title: 'Test Post 2',
          content: 'This is a test post 2',
          gif_url: null,
          username: 'testuser', // This should cause an error
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select();
    
    if (forumError2) {
      console.log('Forums insertion with username failed (expected):', forumError2.message);
    } else {
      console.log('Forums insertion with username succeeded (unexpected)');
      console.log('Data:', forumData2);
    }
    
    // Test users table
    console.log('\n3. Testing users table...');
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, username, email')
      .limit(1);
    
    if (userError) {
      console.log('Users query failed:', userError.message);
    } else {
      console.log('Users query succeeded');
      console.log('Data:', userData);
    }
    
  } catch (error) {
    console.error('Table structure check failed:', error.message);
  }
}

checkTableStructure();