// GifInteraction model for tracking GIF views, searches, and favorites
let gifInteractions = [];
let nextId = 1;

class GifInteraction {
  constructor(interactionData) {
    this._id = interactionData._id || (nextId++).toString();
    this.userId = interactionData.userId;
    this.gifId = interactionData.gifId;
    this.action = interactionData.action; // 'view', 'search', 'favorite', 'download'
    this.searchTerm = interactionData.searchTerm || null; // for search actions
    this.timestamp = interactionData.timestamp || new Date();
  }

  // Save interaction to in-memory array
  async save() {
    gifInteractions.push(this);
    return this;
  }

  // Static method to record a GIF view
  static async recordView(userId, gifId) {
    const interaction = new GifInteraction({
      userId,
      gifId,
      action: 'view'
    });
    return await interaction.save();
  }

  // Static method to record a GIF search
  static async recordSearch(userId, searchTerm) {
    const interaction = new GifInteraction({
      userId,
      gifId: null,
      action: 'search',
      searchTerm
    });
    return await interaction.save();
  }

  // Static method to record a GIF favorite
  static async recordFavorite(userId, gifId) {
    const interaction = new GifInteraction({
      userId,
      gifId,
      action: 'favorite'
    });
    return await interaction.save();
  }

  // Static method to record a GIF download
  static async recordDownload(userId, gifId) {
    const interaction = new GifInteraction({
      userId,
      gifId,
      action: 'download'
    });
    return await interaction.save();
  }

  // Static method to get user's search history
  static async getSearchHistory(userId, limit = 10) {
    return gifInteractions
      .filter(i => i.userId === userId && i.action === 'search' && i.searchTerm)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit)
      .map(i => i.searchTerm);
  }

  // Static method to get popular GIFs
  static async getPopularGifs(limit = 10) {
    // Count interactions for each GIF
    const gifCounts = {};
    gifInteractions
      .filter(i => i.action === 'view' || i.action === 'favorite')
      .forEach(i => {
        if (i.gifId) {
          gifCounts[i.gifId] = (gifCounts[i.gifId] || 0) + 1;
        }
      });

    // Sort by count and return top GIFs
    return Object.entries(gifCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([gifId, count]) => ({ gifId, count }));
  }

  // Static method to get user's most viewed GIFs
  static async getUserTopGifs(userId, limit = 10) {
    const userViews = gifInteractions.filter(
      i => i.userId === userId && i.action === 'view' && i.gifId
    );

    // Count views for each GIF
    const gifCounts = {};
    userViews.forEach(i => {
      gifCounts[i.gifId] = (gifCounts[i.gifId] || 0) + 1;
    });

    // Sort by count and return top GIFs
    return Object.entries(gifCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([gifId, count]) => ({ gifId, count }));
  }

  // Static method to get user's activity summary
  static async getUserActivitySummary(userId) {
    const userInteractions = gifInteractions.filter(i => i.userId === userId);
    
    const summary = {
      totalViews: userInteractions.filter(i => i.action === 'view').length,
      totalSearches: userInteractions.filter(i => i.action === 'search').length,
      totalFavorites: userInteractions.filter(i => i.action === 'favorite').length,
      totalDownloads: userInteractions.filter(i => i.action === 'download').length,
      favoriteSearchTerms: []
    };

    // Get favorite search terms
    const searchTerms = {};
    userInteractions
      .filter(i => i.action === 'search' && i.searchTerm)
      .forEach(i => {
        searchTerms[i.searchTerm] = (searchTerms[i.searchTerm] || 0) + 1;
      });

    summary.favoriteSearchTerms = Object.entries(searchTerms)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([term]) => term);

    return summary;
  }
}

module.exports = GifInteraction;