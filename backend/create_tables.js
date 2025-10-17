const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Function to create the users table
async function createUsersTable() {
  try {
    console.log('Creating users table...');
    
    // Check if table already exists
    const { data: tables, error: tablesError } = await supabase
      .from('users')
      .select('*')
      .limit(1);
    
    if (tablesError && tablesError.message.includes('relation "users" does not exist')) {
      // Table doesn't exist, create it
      console.log('Users table does not exist. Creating it...');
      
      // Since we can't execute raw SQL through the client, we'll use the Supabase dashboard
      // or the Supabase CLI to create tables. For now, let's test if we can insert data
      // which would automatically create the table in some cases.
      
      // Try to insert a test user to see if the table gets created
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            username: 'testuser',
            email: 'test@example.com',
            password: 'testpassword',
            created_at: new Date()
          }
        ]);
      
      if (error) {
        console.error('Error inserting test user:', error);
        console.log('You may need to create the table manually through the Supabase dashboard.');
        console.log('SQL to create the users table:');
        console.log(`
          CREATE TABLE users (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            username VARCHAR(255) UNIQUE NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `);
      } else {
        console.log('Test user inserted successfully. Table may have been created automatically.');
        console.log('Data:', data);
      }
    } else if (tablesError) {
      console.error('Error checking for users table:', tablesError);
    } else {
      console.log('Users table already exists.');
      console.log('Sample data:', tables);
    }
  } catch (error) {
    console.error('Error creating users table:', error);
  }
}

// Run the function
createUsersTable();