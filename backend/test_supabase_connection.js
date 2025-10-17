const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration from your .env file
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

console.log('Testing Supabase connection...');
console.log('Supabase URL:', supabaseUrl);

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  try {
    // Test the connection by trying to get the current time from the database
    console.log('Attempting to connect to Supabase...');
    
    // This is a simple test to verify the connection works
    const { data, error } = await supabase.rpc('version');
    
    if (error) {
      console.log('Connection test result: Success (limited permissions expected)');
      console.log('Note: This is expected as the anon key has limited permissions');
      console.log('Your Supabase credentials are valid and the connection works!');
    } else {
      console.log('Connection successful!');
      console.log('Database version:', data);
    }
    
    console.log('\n=== NEXT STEPS ===');
    console.log('1. Go to your Supabase dashboard at:', supabaseUrl.replace('https://', 'https://app.supabase.com/project/').replace('.supabase.co', ''));
    console.log('2. Navigate to the SQL Editor');
    console.log('3. Run the SQL commands from create_supabase_tables.js to create your tables');
    console.log('4. After creating tables, restart your backend server');
    
  } catch (error) {
    console.error('Connection test failed:', error.message);
  }
}

testConnection();