// Forum model - adapted for Supabase database
const supabase = require('../config/supabase');

class Forum {
  constructor(forumData) {
    this._id = forumData.id || forumData._id;
    this.title = forumData.title;
    this.content = forumData.content;
    this.gifUrl = forumData.gif_url || forumData.gifUrl;
    this.userId = forumData.user_id || forumData.userId;
    // Remove username from constructor since it's not stored in the forums table
    this.createdAt = forumData.created_at || forumData.createdAt || new Date();
    this.updatedAt = forumData.updated_at || forumData.updatedAt || new Date();
    // Add username as a property that can be populated from JOIN operations
    this.username = forumData.username || forumData.users?.username || 'Unknown User';
  }

  // Save forum post to Supabase
  async save() {
    try {
      const { data, error } = await supabase
        .from('forums')
        .insert([
          {
            user_id: this.userId,
            title: this.title,
            content: this.content,
            gif_url: this.gifUrl,
            // Remove username since it's not stored in the forums table
            created_at: this.createdAt,
            updated_at: this.updatedAt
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
        throw new Error('Failed to create forum post');
      }
    } catch (error) {
      throw error;
    }
  }

  // Static method to find all forum posts with user information
  static async find() {
    try {
      // Join with users table to get username
      const { data, error } = await supabase
        .from('forums')
        .select(`
          *,
          users(username)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        // Map the data to include username from the join
        return data.map(forum => {
          return new Forum({
            ...forum,
            username: forum.users?.username || 'Unknown User'
          });
        });
      }
      return [];
    } catch (error) {
      throw error;
    }
  }

  // Static method to find one forum post by ID with user information
  static async findById(id) {
    try {
      // Join with users table to get username
      const { data, error } = await supabase
        .from('forums')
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
        return new Forum({
          ...data,
          username: data.users?.username || 'Unknown User'
        });
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method to find forum posts by user ID
  static async findByUserId(userId) {
    try {
      // Join with users table to get username
      const { data, error } = await supabase
        .from('forums')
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
        return data.map(forum => {
          return new Forum({
            ...forum,
            username: forum.users?.username || 'Unknown User'
          });
        });
      }
      return [];
    } catch (error) {
      throw error;
    }
  }

  // Static method to delete one forum post by ID
  static async findByIdAndDelete(id) {
    try {
      const { data, error } = await supabase
        .from('forums')
        .delete()
        .eq('id', id)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        return new Forum(data[0]);
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method to update a forum post
  static async findByIdAndUpdate(id, updateData) {
    try {
      // Convert camelCase to snake_case for Supabase
      const supabaseUpdateData = {};
      if (updateData.title !== undefined) supabaseUpdateData.title = updateData.title;
      if (updateData.content !== undefined) supabaseUpdateData.content = updateData.content;
      if (updateData.gifUrl !== undefined) supabaseUpdateData.gif_url = updateData.gifUrl;
      if (updateData.updatedAt !== undefined) supabaseUpdateData.updated_at = updateData.updatedAt;

      const { data, error } = await supabase
        .from('forums')
        .update(supabaseUpdateData)
        .eq('id', id)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        // Join with users table to get username
        const { data: fullData, error: joinError } = await supabase
          .from('forums')
          .select(`
            *,
            users(username)
          `)
          .eq('id', data[0].id)
          .single();

        if (joinError) {
          throw new Error(joinError.message);
        }

        return new Forum({
          ...fullData,
          username: fullData.users?.username || 'Unknown User'
        });
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method to like a forum post
  static async likePost(forumId, userId) {
    try {
      // Check if user already liked this post
      const { data: existingLikes, error: existingError } = await supabase
        .from('likes')
        .select('*')
        .eq('forum_id', forumId)
        .eq('user_id', userId);

      if (existingError) {
        throw new Error(existingError.message);
      }

      if (existingLikes && existingLikes.length > 0) {
        throw new Error('User already liked this post');
      }

      // Add like
      const { data, error } = await supabase
        .from('likes')
        .insert([
          {
            forum_id: forumId,
            user_id: userId,
            created_at: new Date()
          }
        ])
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        return data[0];
      } else {
        throw new Error('Failed to like post');
      }
    } catch (error) {
      throw error;
    }
  }

  // Static method to unlike a forum post
  static async unlikePost(forumId, userId) {
    try {
      const { data, error } = await supabase
        .from('likes')
        .delete()
        .eq('forum_id', forumId)
        .eq('user_id', userId)
        .select();

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        return data[0];
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method to get like count for a post
  static async getLikeCount(forumId) {
    try {
      const { count, error } = await supabase
        .from('likes')
        .select('*', { count: 'exact' })
        .eq('forum_id', forumId);

      if (error) {
        throw new Error(error.message);
      }

      return count || 0;
    } catch (error) {
      throw error;
    }
  }

  // Static method to check if user liked a post
  static async userLikedPost(forumId, userId) {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select('*')
        .eq('forum_id', forumId)
        .eq('user_id', userId);

      if (error) {
        throw new Error(error.message);
      }

      return data && data.length > 0;
    } catch (error) {
      throw error;
    }
  }

  // Static method to get all likes for a post with user information
  static async getLikesForPost(forumId) {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select(`
          *,
          users(username)
        `)
        .eq('forum_id', forumId);

      if (error) {
        throw new Error(error.message);
      }

      // Map the data to include username from the join
      return data.map(like => ({
        ...like,
        username: like.users?.username || 'Unknown User'
      })) || [];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Forum;