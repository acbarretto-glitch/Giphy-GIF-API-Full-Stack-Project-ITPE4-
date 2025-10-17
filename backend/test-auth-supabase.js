const supabase = require('./config/supabase');
const User = require('./models/User');

async function testAuth() {
  try {
    console.log('Testing authentication with Supabase...');
    
    // Test user registration
    console.log('Testing user registration...');
    const user = new User({
      username: 'supabaseuser',
      email: 'supabase@example.com',
      password: 'supabase123',
      created_at: new Date()
    });
    
    const savedUser = await user.save();
    console.log('User registered successfully:', savedUser);
    
    // Test user login
    console.log('Testing user login...');
    const foundUser = await User.findOne({ email: 'supabase@example.com' });
    console.log('User found:', foundUser);
    
    if (foundUser) {
      const isMatch = await foundUser.comparePassword('supabase123');
      console.log('Password match:', isMatch);
    }
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testAuth();
