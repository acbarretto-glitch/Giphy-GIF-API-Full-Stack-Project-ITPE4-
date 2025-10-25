// User model - adapted for Supabase database
const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');

class User {
  constructor(userData) {
    this._id = userData.id || userData._id;
    this.username = userData.username;
    this.email = userData.email;
    this.password = userData.password;
    this.role = userData.role || 'user'; // 'user' or 'admin'
    this.status = userData.status || 'active'; // 'active'|'suspended'|'banned'
    this.deletedAt = userData.deleted_at || userData.deletedAt || null;
    this.lastLoginAt = userData.last_login_at || userData.lastLoginAt || null;
    this.failedLoginCount = (userData.failed_login_count !== undefined ? userData.failed_login_count : (userData.failedLoginCount !== undefined ? userData.failedLoginCount : 0));
    this.createdAt = userData.created_at || userData.createdAt || new Date();
  }

  // Save user to Supabase
  async save() {
    try {
      // Check if user already exists
      const { data: existingUsers, error: existingError } = await supabase
        .from('users')
        .select('*')
        .or(`email.eq.${this.email},username.eq.${this.username}`);

      if (existingError) {
        throw new Error(existingError.message);
      }

      if (existingUsers && existingUsers.length > 0) {
        throw new Error('User with this email or username already exists');
      }

      // Insert new user
      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            username: this.username,
            email: this.email,
            password: this.password, // Password should be hashed before this point
            role: this.role,
            status: this.status || 'active',
            created_at: this.createdAt
          }
        ])
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        this._id = data[0].id;
        return this;
      } else {
        throw new Error('Failed to create user');
      }
    } catch (error) {
      throw error;
    }
  }

  // Static method to find user by email
  static async findOne(query) {
    try {
      let supabaseQuery = supabase.from('users').select('*');
      
      if (query.email) {
        supabaseQuery = supabaseQuery.eq('email', query.email);
      } else if (query.username) {
        supabaseQuery = supabaseQuery.eq('username', query.username);
      } else if (query._id) {
        supabaseQuery = supabaseQuery.eq('id', query._id);
      } else if (query.$or) {
        // For $or queries, we'll build a filter string
        const orFilters = query.$or.map(condition => {
          if (condition.email) return `email.eq.${condition.email}`;
          if (condition.username) return `username.eq.${condition.username}`;
          return '';
        }).filter(Boolean).join(',');
        
        if (orFilters) {
          supabaseQuery = supabaseQuery.or(orFilters);
        }
      }

      const { data, error } = await supabaseQuery;

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        return new User(data[0]);
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  static async findById(userId) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        return new User(data);
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Compare password method
  async comparePassword(candidatePassword) {
    // Compare hashed passwords
    return await bcrypt.compare(candidatePassword, this.password);
  }

  // Select method to exclude password
  static async findByIdAndSelect(userId, select) {
    try {
      let query = supabase.from('users').select('id, username, email, role, status, deleted_at, last_login_at, failed_login_count, created_at').eq('id', userId);
      
      const { data, error } = await query.single();

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        return {
          _id: data.id,
          username: data.username,
          email: data.email,
          role: data.role,
          status: data.status,
          deletedAt: data.deleted_at,
          lastLoginAt: data.last_login_at,
          failedLoginCount: data.failed_login_count || 0,
          createdAt: data.created_at
        };
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Get all users (admin only)
  static async find(query = {}) {
    try {
      let supabaseQuery = supabase.from('users').select('id, username, email, role, status, created_at');
      
      const { data, error } = await supabaseQuery;

      if (error) {
        throw new Error(error.message);
      }

      return data.map(userData => ({
        _id: userData.id,
        username: userData.username,
        email: userData.email,
        role: userData.role,
        status: userData.status,
        createdAt: userData.created_at
      }));
    } catch (error) {
      throw error;
    }
  }

  // Count total users
  static async countDocuments(query = {}) {
    try {
      const { count, error } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      if (error) {
        throw new Error(error.message);
      }

      return count || 0;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User;