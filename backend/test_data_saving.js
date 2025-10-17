const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration from your .env file
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

console.log('Testing data saving functionality...');
console.log('Supabase URL:', supabaseUrl);

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testSaving() {
  try {
    console.log('Testing if tables exist by attempting to insert a test user...');
    
    // Try to insert a test user
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          username: 'testuser',
          email: 'test@example.com',
          password: 'testpassword123',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select();
    
    if (error) {
      if (error.message.includes('relation "users" does not exist')) {
        console.log('❌ Tables not created yet. Please follow the instructions in CREATE_TABLES_INSTRUCTIONS.md');
        console.log('Then run this test again.');
      } else {
        console.log('❌ Error inserting test user:', error.message);
        console.log('This might be a permission issue. Make sure you have the correct credentials.');
      }
    } else {
      console.log('✅ Successfully inserted test user!');
      console.log('User data:', data);
      
      // Try to retrieve the user
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('email', 'test@example.com');
      
      if (userError) {
        console.log('❌ Error retrieving user:', userError.message);
      } else {
        console.log('✅ Successfully retrieved user from database!');
        console.log('Retrieved user count:', userData.length);
        
        // Clean up - delete the test user
        const { error: deleteError } = await supabase
          .from('users')
          .delete()
          .eq('email', 'test@example.com');
        
        if (deleteError) {
          console.log('Warning: Could not clean up test user:', deleteError.message);
        } else {
          console.log('✅ Cleaned up test user');
        }
      }
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

// Run the test
testSaving();