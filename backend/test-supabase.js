const supabase = require('./config/supabase');

async function testSupabase() {
  try {
    console.log('Testing Supabase connection...');
    
    // Test query
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (error) {
      console.log('Supabase connection test error:', error.message);
      console.log('This might be because the users table does not exist yet.');
      return;
    }

    console.log('Supabase connection successful!');
    console.log('Sample data:', data);
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testSupabase();
