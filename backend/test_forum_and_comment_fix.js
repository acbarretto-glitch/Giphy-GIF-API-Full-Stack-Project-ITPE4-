const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Import models
const Forum = require('./models/Forum');
const Comment = require('./models/Comment');

async function testForumAndCommentFix() {
  try {
    console.log('Testing forum and comment fixes...');
    
    // 1. Get a valid user ID from the database
    console.log('\n1. Getting valid user ID...');
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (usersError) {
      console.error('Failed to get users:', usersError.message);
      return;
    }
    
    if (!users || users.length === 0) {
      console.error('No users found in database');
      return;
    }
    
    const userId = users[0].id;
    console.log('Using user ID:', userId);
    
    // 2. Create a forum post with the correct structure
    console.log('\n2. Creating forum post with correct structure...');
    const forum = new Forum({
      title: 'Test Post After Fix',
      content: 'This is a test post after fixing the forum model',
      userId: userId
    });
    
    const createdForum = await forum.save();
    console.log('Forum post creation succeeded!');
    console.log('Created post:', {
      id: createdForum._id,
      user_id: createdForum.userId,
      title: createdForum.title,
      content: createdForum.content,
      gif_url: createdForum.gifUrl,
      created_at: createdForum.createdAt,
      updated_at: createdForum.updatedAt
    });
    
    // 3. Retrieve forum post with user information
    console.log('\n3. Retrieving forum post with user information...');
    const retrievedForum = await Forum.findById(createdForum._id);
    console.log('Successfully retrieved post with user info:');
    console.log('Title:', retrievedForum.title);
    console.log('Username:', retrievedForum.username);
    
    // 4. Create a comment with the correct structure
    console.log('\n4. Creating comment with correct structure...');
    const comment = new Comment({
      forumId: createdForum._id,
      userId: userId,
      content: 'This is a test comment after fixing the comment model'
    });
    
    const createdComment = await comment.save();
    console.log('Comment creation succeeded!');
    console.log('Created comment:', {
      id: createdComment._id,
      forum_id: createdComment.forumId,
      user_id: createdComment.userId,
      content: createdComment.content,
      created_at: createdComment.createdAt
    });
    
    // 5. Retrieve comment with user information
    console.log('\n5. Retrieving comment with user information...');
    const retrievedComment = await Comment.findById(createdComment._id);
    console.log('Successfully retrieved comment with user info:');
    console.log('Content:', retrievedComment.content);
    console.log('Username:', retrievedComment.username);
    
    // 6. Get comments for the forum post
    console.log('\n6. Retrieving comments for forum post...');
    const comments = await Comment.findByForumId(createdForum._id);
    console.log('Successfully retrieved comments:');
    comments.forEach((comment, index) => {
      console.log(`${index + 1}. Content: ${comment.content}, Username: ${comment.username}`);
    });
    
    // Clean up - delete the test comment and forum post
    console.log('\n7. Cleaning up test data...');
    await Comment.deleteById(createdComment._id);
    await supabase.from('forums').delete().eq('id', createdForum._id);
    
    console.log('Test completed successfully!');
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

// Run the test
testForumAndCommentFix();