const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testDatabaseSchema() {
  try {
    console.log('Testing database schema...');
    
    // Test users table
    console.log('\n1. Testing users table...');
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('*')
      .limit(1);
    
    if (usersError) {
      console.log('❌ Users table error:', usersError.message);
    } else {
      console.log('✅ Users table accessible');
      console.log('Sample data:', usersData);
    }
    
    // Test forums table
    console.log('\n2. Testing forums table...');
    const { data: forumsData, error: forumsError } = await supabase
      .from('forums')
      .select('*')
      .limit(1);
    
    if (forumsError) {
      console.log('❌ Forums table error:', forumsError.message);
    } else {
      console.log('✅ Forums table accessible');
      console.log('Sample data:', forumsData);
    }
    
    // Test likes table
    console.log('\n3. Testing likes table...');
    const { data: likesData, error: likesError } = await supabase
      .from('likes')
      .select('*')
      .limit(1);
    
    if (likesError) {
      console.log('❌ Likes table error:', likesError.message);
    } else {
      console.log('✅ Likes table accessible');
      console.log('Sample data:', likesData);
    }
    
    // Test messages table
    console.log('\n4. Testing messages table...');
    const { data: messagesData, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .limit(1);
    
    if (messagesError) {
      console.log('❌ Messages table error:', messagesError.message);
    } else {
      console.log('✅ Messages table accessible');
      console.log('Sample data:', messagesData);
    }
    
    // Test favorites table
    console.log('\n5. Testing favorites table...');
    const { data: favoritesData, error: favoritesError } = await supabase
      .from('favorites')
      .select('*')
      .limit(1);
    
    if (favoritesError) {
      console.log('❌ Favorites table error:', favoritesError.message);
    } else {
      console.log('✅ Favorites table accessible');
      console.log('Sample data:', favoritesData);
    }
    
    // Test comments table
    console.log('\n6. Testing comments table...');
    const { data: commentsData, error: commentsError } = await supabase
      .from('comments')
      .select('*')
      .limit(1);
    
    if (commentsError) {
      console.log('❌ Comments table error:', commentsError.message);
    } else {
      console.log('✅ Comments table accessible');
      console.log('Sample data:', commentsData);
    }
    
    // Test gif_interactions table
    console.log('\n7. Testing gif_interactions table...');
    const { data: interactionsData, error: interactionsError } = await supabase
      .from('gif_interactions')
      .select('*')
      .limit(1);
    
    if (interactionsError) {
      console.log('❌ Gif interactions table error:', interactionsError.message);
    } else {
      console.log('✅ Gif interactions table accessible');
      console.log('Sample data:', interactionsData);
    }
    
    // Test notifications table
    console.log('\n8. Testing notifications table...');
    const { data: notificationsData, error: notificationsError } = await supabase
      .from('notifications')
      .select('*')
      .limit(1);
    
    if (notificationsError) {
      console.log('❌ Notifications table error:', notificationsError.message);
    } else {
      console.log('✅ Notifications table accessible');
      console.log('Sample data:', notificationsData);
    }
    
  } catch (error) {
    console.error('Database schema test failed:', error.message);
  }
}

testDatabaseSchema();