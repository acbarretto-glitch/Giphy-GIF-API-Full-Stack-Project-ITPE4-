// Favorite model - adapted for Supabase database
const supabase = require('../config/supabase');

class Favorite {
  constructor(favData) {
    this._id = favData.id || favData._id;
    this.gifId = favData.gif_id || favData.gifId;
    this.title = favData.title;
    this.url = favData.url;
    this.imageUrl = favData.image_url || favData.imageUrl;
    this.userId = favData.user_id || favData.user;
    this.createdAt = favData.created_at || favData.createdAt || new Date();
  }

  // Save favorite to Supabase
  async save() {
    try {
      // Check if favorite already exists
      const { data: existingFavorites, error: existingError } = await supabase
        .from('favorites')
        .select('*')
        .eq('gif_id', this.gifId)
        .eq('user_id', this.userId);

      if (existingError) {
        throw new Error(existingError.message);
      }

      if (existingFavorites && existingFavorites.length > 0) {
        throw new Error('GIF already favorited');
      }

      // Insert new favorite
      const { data, error } = await supabase
        .from('favorites')
        .insert([
          {
            gif_id: this.gifId,
            title: this.title,
            url: this.url,
            image_url: this.imageUrl,
            user_id: this.userId,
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
        throw new Error('Failed to create favorite');
      }
    } catch (error) {
      throw error;
    }
  }

  // Static method to find all favorites for a user
  static async find(query = {}) {
    try {
      let supabaseQuery = supabase.from('favorites').select('*');
      
      if (query.user_id || query.user) {
        const userId = query.user_id || query.user;
        supabaseQuery = supabaseQuery.eq('user_id', userId);
      }

      const { data, error } = await supabaseQuery
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      if (data) {
        return data.map(fav => new Favorite(fav));
      }
      return [];
    } catch (error) {
      throw error;
    }
  }

  // Static method to find one favorite
  static async findOne(query) {
    try {
      let supabaseQuery = supabase.from('favorites').select('*');
      
      if (query.gifId || query.gif_id) {
        const gifId = query.gifId || query.gif_id;
        supabaseQuery = supabaseQuery.eq('gif_id', gifId);
      }
      
      if (query.user_id || query.user) {
        const userId = query.user_id || query.user;
        supabaseQuery = supabaseQuery.eq('user_id', userId);
      }

      const { data, error } = await supabaseQuery.limit(1);

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        return new Favorite(data[0]);
      }
      return null;
    } catch (error) {
      throw error;
    }
  }

  // Static method to delete one favorite
  static async deleteOne(query) {
    try {
      let supabaseQuery = supabase.from('favorites');
      
      if (query.gifId || query.gif_id) {
        const gifId = query.gifId || query.gif_id;
        supabaseQuery = supabaseQuery.eq('gif_id', gifId);
      }
      
      if (query.user_id || query.user) {
        const userId = query.user_id || query.user;
        supabaseQuery = supabaseQuery.eq('user_id', userId);
      }

      const { data, error } = await supabaseQuery.delete();

      if (error) {
        throw new Error(error.message);
      }

      return { deletedCount: data ? data.length : 0 };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Favorite;