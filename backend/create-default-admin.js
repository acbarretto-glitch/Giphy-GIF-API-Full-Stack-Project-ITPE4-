const bcrypt = require('bcryptjs');
const supabase = require('./config/supabase');

/**
 * Create Default Admin User
 * 
 * This script creates a default admin user with the following credentials:
 * Email: admin@giphyloopify.com
 * Password: Admin@2025
 * 
 * IMPORTANT: Change this password after first login!
 */

async function createDefaultAdmin() {
  try {
    console.log('🔐 Creating default admin user...\n');

    const adminData = {
      username: 'admin',
      email: 'admin@giphyloopify.com',
      password: 'Admin@2025', // Change this after first login!
      role: 'admin'
    };

    // Check if admin already exists
    const { data: existingAdmin, error: checkError } = await supabase
      .from('users')
      .select('*')
      .eq('email', adminData.email)
      .single();

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists with email:', adminData.email);
      console.log('📧 Email:', adminData.email);
      console.log('🔑 If you forgot the password, update it directly in the database.\n');
      return;
    }

    // Hash the password
    console.log('🔒 Hashing password...');
    const hashedPassword = await bcrypt.hash(adminData.password, 10);

    // Insert admin user
    console.log('💾 Inserting admin user into database...');
    const { data, error } = await supabase
      .from('users')
      .insert([{
        username: adminData.username,
        email: adminData.email,
        password: hashedPassword,
        role: adminData.role,
        created_at: new Date().toISOString()
      }])
      .select();

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    console.log('✅ Default admin user created successfully!\n');
    console.log('═══════════════════════════════════════════');
    console.log('📝 ADMIN CREDENTIALS (Save these!)');
    console.log('═══════════════════════════════════════════');
    console.log('📧 Email:    ', adminData.email);
    console.log('🔑 Password: ', adminData.password);
    console.log('👤 Username: ', adminData.username);
    console.log('🛡️  Role:     ', adminData.role);
    console.log('═══════════════════════════════════════════');
    console.log('\n⚠️  SECURITY WARNING:');
    console.log('   Please change this password immediately after first login!');
    console.log('   Go to Admin Dashboard > Account Settings to update.\n');
    console.log('🚀 You can now login at the main sign-in page:');
    console.log('   1. Select "Admin" role toggle');
    console.log('   2. Enter the credentials above');
    console.log('   3. You will be redirected to the admin dashboard\n');

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Ensure your database is running');
    console.error('   2. Check SUPABASE_URL and SUPABASE_ANON_KEY in backend/.env');
    console.error('   3. Verify the "users" table exists with a "role" column');
    console.error('   4. Run the migration: backend/migrations/add_admin_role.sql\n');
    process.exit(1);
  }
}

// Run the script
createDefaultAdmin()
  .then(() => {
    console.log('✨ Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Script failed:', error.message);
    process.exit(1);
  });
