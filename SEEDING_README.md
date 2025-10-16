# Forum Content Seeding

This document explains how to seed the forum with stylish placeholder content for development and testing purposes.

## Seeding Scripts

There are two seeding scripts available:

1. `seed-forum.js` - Basic seeding script with 10 stylish posts
2. `seed-forum-enhanced.js` - Enhanced seeding script with 15 posts and duplicate checking

## How to Use

### Prerequisites

1. Make sure the backend server is running on port 5003
2. Ensure the test user exists (email: test@example.com, password: password123)

### Running the Basic Seed Script

```bash
cd backend
node seed-forum.js
```

### Running the Enhanced Seed Script

```bash
cd backend
node seed-forum-enhanced.js
```

## What the Scripts Do

The seeding scripts will:

1. Log in as the test user to obtain an authentication token
2. Create forum posts with:
   - Stylish, engaging titles
   - Well-written, interesting content with emojis
   - Relevant GIF URLs from Giphy
   - Proper formatting and structure

## Content Features

The placeholder content includes:

- **Diverse Topics**: Covers various interests from tech to travel, food to fashion
- **Engaging Writing**: Each post includes thoughtfully crafted content that invites interaction
- **Visual Appeal**: High-quality, relevant GIFs that enhance the posts
- **Emojis**: Appropriate use of emojis to add personality and visual interest
- **Call-to-Action**: Questions that encourage community engagement

## Example Post Structure

```
Title: "The Art of Perfect GIF Reactions"
Content: "Just discovered this amazing collection of reaction GIFs that perfectly capture every emotion. What's your go-to reaction GIF for awkward moments? 🤭

These little animations have become the universal language of the internet..."
GIF URL: https://media.giphy.com/media/3o7TKsQ8UQX6jN9r6M/giphy.gif
```

## Best Practices

1. **Avoid Duplicates**: The enhanced script checks for existing posts with the same title
2. **Natural Timing**: Posts are created with small delays to simulate real user behavior
3. **Error Handling**: Scripts include proper error handling for failed post creation
4. **Clear Feedback**: Console output shows the progress and results of the seeding process

## Customization

To add your own placeholder content:

1. Edit the `placeholderPosts` array in either seeding script
2. Follow the existing structure:
   ```javascript
   {
     title: "Your Post Title",
     content: "Your engaging content with emojis 🎉",
     gifUrl: "https://media.giphy.com/media/your-gif-id/giphy.gif"
   }
   ```
3. Run the script to seed your custom content

## Troubleshooting

### Authentication Errors

If you encounter authentication errors:
1. Verify the backend server is running
2. Confirm the test user credentials are correct
3. Check that the JWT_SECRET is properly configured in the backend .env file

### Network Errors

If you encounter network errors:
1. Ensure the API_BASE_URL in the script matches your backend URL
2. Check your internet connection
3. Verify that the backend server is accessible

### Duplicate Posts

If you want to re-seed the forum:
1. Use the enhanced script which checks for duplicates
2. Or manually delete existing posts through the forum interface
3. Or clear the in-memory storage by restarting the backend server