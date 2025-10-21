const bcrypt = require('bcryptjs');
const supabase = require('./config/supabase');

/**
 * Complete Admin System Setup
 * 
 * This script:
 * 1. Adds the 'role' column to the users table
 * 2. Creates a default admin user
 */

async function setupAdminSystem() {
  try {
    console.log('🚀 Starting Admin System Setup...\n');

    // Step 1: Add role column to users table
    console.log('📋 Step 1: Adding role column to users table...');
    
    try {
      // Check if role column already exists by trying to select it
      const { data: testData, error: testError } = await supabase
        .from('users')
        .select('role')
        .limit(1);

      if (testError && testError.message.includes('role')) {
        console.log('   Adding role column via direct SQL...');
        
        // Use Supabase RPC or direct SQL execution
        // Note: We'll update existing users manually through Supabase dashboard
        console.log('   ⚠️  Please run this SQL in your Supabase SQL Editor:');
        console.log('\n   ═══════════════════════════════════════════');
        console.log('   ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT \'user\';');
        console.log('   CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);');
        console.log('   ═══════════════════════════════════════════\n');
        
        console.log('   After running the SQL, press Enter to continue...');
        
        // Wait for user input in a non-blocking way
        await new Promise((resolve) => {
          process.stdin.once('data', () => resolve());
        });
        
      } else {
        console.log('   ✅ Role column already exists');
      }
    } catch (error) {
      console.log('   ⚠️  Could not check role column, attempting to continue...');
    }

    // Step 2: Create default admin user
    console.log('\n📋 Step 2: Creating default admin user...');

    const adminData = {
      username: 'admin',
      email: 'admin@giphyloopify.com',
      password: 'Admin@2025',
      role: 'admin'
    };

    // Check if admin already exists
    const { data: existingAdmin } = await supabase
      .from('users')
      .select('*')
      .eq('email', adminData.email)
      .single();

    if (existingAdmin) {
      console.log('   ℹ️  Admin user already exists');
      console.log('   📧 Email:', adminData.email);
      
      // Check if existing user has admin role
      if (existingAdmin.role !== 'admin') {
        console.log('   ⚠️  Updating existing user to admin role...');
        const { error: updateError } = await supabase
          .from('users')
          .update({ role: 'admin' })
          .eq('email', adminData.email);

        if (updateError) {
          console.log('   ❌ Could not update role. Please update manually in Supabase dashboard.');
        } else {
          console.log('   ✅ User role updated to admin');
        }
      }
    } else {
      // Hash the password
      console.log('   🔒 Hashing password...');
      const hashedPassword = await bcrypt.hash(adminData.password, 10);

      // Insert admin user
      console.log('   💾 Creating new admin user...');
      const { error: insertError } = await supabase
        .from('users')
        .insert([{
          username: adminData.username,
          email: adminData.email,
          password: hashedPassword,
          role: adminData.role,
          created_at: new Date().toISOString()
        }]);

      if (insertError) {
        throw new Error(`Failed to create admin: ${insertError.message}`);
      }

      console.log('   ✅ Admin user created successfully!');
    }

    // Final success message
    console.log('\n');
    console.log('═══════════════════════════════════════════════════════');
    console.log('✅ ADMIN SYSTEM SETUP COMPLETE!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('\n📝 DEFAULT ADMIN CREDENTIALS:');
    console.log('   📧 Email:    ', adminData.email);
    console.log('   🔑 Password: ', adminData.password);
    console.log('   👤 Username: ', adminData.username);
    console.log('\n🔐 SECURITY RECOMMENDATIONS:');
    console.log('   1. Change the default password immediately after first login');
    console.log('   2. Use a strong, unique password');
    console.log('   3. Enable two-factor authentication if available');
    console.log('\n🚀 HOW TO LOGIN AS ADMIN:');
    console.log('   1. Go to the main login page');
    console.log('   2. Click the "Admin" toggle button');
    console.log('   3. Enter the credentials above');
    console.log('   4. You will be redirected to the admin dashboard');
    console.log('\n═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.error('\n💡 Manual Setup Instructions:');
    console.error('   1. Run this SQL in Supabase SQL Editor:');
    console.error('      ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT \'user\';');
    console.error('      CREATE INDEX idx_users_role ON users(role);');
    console.error('\n   2. Insert admin user manually:');
    console.error('      -- Hash password using: bcrypt.hash("Admin@2025", 10)');
    console.error('      INSERT INTO users (username, email, password, role)');
    console.error('      VALUES (\'admin\', \'admin@giphyloopify.com\', \'HASHED_PASSWORD\', \'admin\');');
    console.error('');
    process.exit(1);
  }
}

// Run the setup
console.log('╔═══════════════════════════════════════════════════════╗');
console.log('║       GIPHY LOOPIFY - ADMIN SYSTEM SETUP             ║');
console.log('╚═══════════════════════════════════════════════════════╝\n');

setupAdminSystem()
  .then(() => {
    console.log('✨ Setup completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Setup failed:', error.message);
    process.exit(1);
  });
