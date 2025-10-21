// Comment model - adapted for Supabase database
const supabase = require('../config/supabase');

class Comment {
  constructor(commentData) {
    this._id = commentData.id || commentData._id;
    this.forumId = commentData.forum_id || commentData.forumId;
    this.userId = commentData.user_id || commentData.userId;
    // Remove username from constructor since it's not stored in the comments table
    this.content = commentData.content;
    this.createdAt = commentData.created_at || commentData.createdAt || new Date();
    // Add username as a property that can be populated from JOIN operations
    this.username = commentData.username || commentData.users?.username || 'Unknown User';
  }

  // Save comment to Supabase
  async save() {
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert([
          {
            forum_id: this.forumId,
            user_id: this.userId,
            // Remove username since it's not stored in the comments table
            content: this.content,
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
        throw new Error('Failed to create comment');
      }
    } catch (error) {
      throw error;
    }
  }

  // Static method to find all comments for a forum post with user information
  static async findByForumId(forumId) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users(username)
        `)
        .eq('forum_id', forumId)
        .order('created_at', { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        // Map the data to include username from the join
        return data.map(comment => new Comment({
          ...comment,
          username: comment.users?.username || 'Unknown User'
        }));
      }
      return [];
    } catch (error) {
      throw error;
    }
  }

  // Static method to find all comments by user
  static async findByUserId(userId) {
    try {
      // Join with users table to get username
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users(username)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        // Map the data to include username from the join
        return data.map(comment => new Comment({
          ...comment,
          username: comment.users?.username || 'Unknown User'
        }));
      }
      return [];
    } catch (error) {
      throw error;
    }
  }

  // Static method to delete a comment
  static async deleteById(id) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .delete()
        .eq('id', id)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        return new Comment(data[0]);
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method to update a comment
  static async updateById(id, updateData) {
    try {
      // Convert camelCase to snake_case for Supabase
      const supabaseUpdateData = {};
      if (updateData.content !== undefined) supabaseUpdateData.content = updateData.content;

      const { data, error } = await supabase
        .from('comments')
        .update(supabaseUpdateData)
        .eq('id', id)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        // Join with users table to get username
        const { data: fullData, error: joinError } = await supabase
          .from('comments')
          .select(`
            *,
            users(username)
          `)
          .eq('id', data[0].id)
          .single();

        if (joinError) {
          throw new Error(joinError.message);
        }

        return new Comment({
          ...fullData,
          username: fullData.users?.username || 'Unknown User'
        });
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method to find a comment by ID with user information
  static async findById(id) {
    try {
      // Join with users table to get username
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users(username)
        `)
        .eq('id', id)
        .single();

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        // Include username from the join
        return new Comment({
          ...data,
          username: data.users?.username || 'Unknown User'
        });
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method for update (alias for updateById)
  static async update(id, updateData) {
    return Comment.updateById(id, updateData);
  }

  // Static method for delete (alias for deleteById)
  static async delete(id) {
    return Comment.deleteById(id);
  }
}

module.exports = Comment;