// In-memory user storage for testing purposes
let users = [];

// Simple User class to mimic Mongoose model
class User {
  constructor(userData) {
    this._id = userData._id || Date.now().toString();
    this.username = userData.username;
    this.email = userData.email;
    this.password = userData.password;
    this.createdAt = userData.createdAt || new Date();
  }

  // Save user to in-memory array
  async save() {
    // Check if user already exists
    const existingUser = users.find(u => u.email === this.email || u.username === this.username);
    if (existingUser) {
      throw new Error('User with this email or username already exists');
    }
    
    users.push(this);
    return this;
  }

  // Static method to find user by email
  static async findOne(query) {
    if (query.email) {
      return users.find(u => u.email === query.email) || null;
    }
    if (query.username) {
      return users.find(u => u.username === query.username) || null;
    }
    if (query._id) {
      return users.find(u => u._id === query._id) || null;
    }
    // For $or queries
    if (query.$or) {
      for (const condition of query.$or) {
        const result = await User.findOne(condition);
        if (result) return result;
      }
      return null;
    }
    return null;
  }

  static async findById(userId) {
    return users.find(u => u._id === userId) || null;
  }

  // Compare password method
  async comparePassword(candidatePassword) {
    // For testing, we'll just compare directly
    // In a real app, you would use bcrypt
    return candidatePassword === this.password;
  }

  // Select method to exclude password
  static async findByIdAndSelect(userId, select) {
    const user = await User.findById(userId);
    if (user && select === '-password') {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return user;
  }
}

// Add a test user for immediate testing
users.push(new User({
  _id: '1',
  username: 'testuser',
  email: 'test@example.com',
  password: 'password123', // In a real app, this would be hashed
  createdAt: new Date()
}));

module.exports = User;