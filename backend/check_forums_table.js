const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkForumsTable() {
  try {
    console.log('Checking forums table structure...');
    
    // Try to get table information
    const { data, error } = await supabase
      .from('forums')
      .select('*')
      .limit(1);
    
    if (error) {
      console.log('Forums table error:', error.message);
      
      // Try a simpler query
      const { data: simpleData, error: simpleError } = await supabase
        .from('forums')
        .select('id')
        .limit(1);
      
      if (simpleError) {
        console.log('Simple query also failed:', simpleError.message);
      } else {
        console.log('Simple query succeeded:', simpleData);
      }
    } else {
      console.log('Forums table query succeeded');
      console.log('Sample data:', data);
    }
    
    // Check if we can insert a test forum post
    console.log('\nTesting forum post insertion...');
    const { data: insertData, error: insertError } = await supabase
      .from('forums')
      .insert([
        {
          user_id: 'test-user-id',
          title: 'Test Post',
          content: 'This is a test post',
          gif_url: null,
          username: 'testuser',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ])
      .select();
    
    if (insertError) {
      console.log('Forum post insertion failed:', insertError.message);
    } else {
      console.log('Forum post insertion succeeded');
      console.log('Inserted data:', insertData);
    }
    
  } catch (error) {
    console.error('Forums table check failed:', error.message);
  }
}

checkForumsTable();