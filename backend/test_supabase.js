const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Anon Key:', supabaseAnonKey ? 'Key loaded' : 'Key not found');

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  try {
    console.log('Testing Supabase connection...');
    
    // Test basic connection by getting the Supabase status
    // This is a simple way to verify the connection without querying specific tables
    const { data, error } = await supabase
      .rpc('now'); // Call a simple function that should always exist
    
    if (error) {
      console.log('✗ Connection failed:', error.message);
    } else {
      console.log('✓ Connection successful!');
      console.log('Current time from database:', data);
    }
  } catch (error) {
    console.error('Connection test failed:', error);
  }
}

// Run the test
testConnection();
