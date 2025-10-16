// In-memory favorite storage for testing purposes
let favorites = [];

// Simple Favorite class to mimic Mongoose model
class Favorite {
  constructor(favData) {
    this._id = favData._id || Date.now().toString();
    this.gifId = favData.gifId;
    this.title = favData.title;
    this.url = favData.url;
    this.imageUrl = favData.imageUrl;
    this.user = favData.user;
    this.createdAt = favData.createdAt || new Date();
  }

  // Save favorite to in-memory array
  async save() {
    // Check if favorite already exists
    const existingFavorite = favorites.find(f => f.gifId === this.gifId && f.user === this.user);
    if (existingFavorite) {
      throw new Error('GIF already favorited');
    }
    
    favorites.push(this);
    return this;
  }

  // Static method to find all favorites
  static async find() {
    return favorites;
  }

  // Static method to find one favorite
  static async findOne(query) {
    if (query.gifId) {
      return favorites.find(f => f.gifId === query.gifId) || null;
    }
    return null;
  }

  // Static method to delete one favorite
  static async deleteOne(query) {
    if (query.gifId) {
      const index = favorites.findIndex(f => f.gifId === query.gifId);
      if (index !== -1) {
        favorites.splice(index, 1);
        return { deletedCount: 1 };
      }
    }
    return { deletedCount: 0 };
  }
}

module.exports = Favorite;