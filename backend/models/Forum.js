// In-memory forum storage for testing purposes
let forums = [];
let nextId = 1;

// Simple Forum class to mimic Mongoose model
class Forum {
  constructor(forumData) {
    this._id = forumData._id || (nextId++).toString();
    this.title = forumData.title;
    this.content = forumData.content;
    this.gifUrl = forumData.gifUrl;
    this.userId = forumData.userId;
    this.username = forumData.username;
    this.createdAt = forumData.createdAt || new Date();
    this.updatedAt = forumData.updatedAt || new Date();
  }

  // Save forum post to in-memory array
  async save() {
    forums.push(this);
    return this;
  }

  // Static method to find all forum posts
  static async find() {
    // Return posts sorted by creation date (newest first)
    return forums.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Static method to find one forum post by ID
  static async findById(id) {
    return forums.find(f => f._id === id) || null;
  }

  // Static method to find forum posts by user ID
  static async findByUserId(userId) {
    return forums.filter(f => f.userId === userId);
  }

  // Static method to delete one forum post by ID
  static async findByIdAndDelete(id) {
    const index = forums.findIndex(f => f._id === id);
    if (index !== -1) {
      const deletedPost = forums[index];
      forums.splice(index, 1);
      return deletedPost;
    }
    return null;
  }

  // Static method to update a forum post
  static async findByIdAndUpdate(id, updateData) {
    const index = forums.findIndex(f => f._id === id);
    if (index !== -1) {
      forums[index] = { ...forums[index], ...updateData, updatedAt: new Date() };
      return forums[index];
    }
    return null;
  }
}

module.exports = Forum;