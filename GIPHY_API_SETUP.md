# Giphy API Setup Guide

This guide will help you set up the actual Giphy API to replace the sample data and fix the error you're experiencing.

## Step 1: Get Your Giphy API Key

1. Go to [Giphy Developers](https://developers.giphy.com/)
2. Click "Create an App" or "Log In" if you already have an account
3. Create a new app (you can name it anything, like "GiphLoopify")
4. Copy your API Key

## Step 2: Update Your Environment Variables

Replace the placeholder API key in your `.env` file:

```env
# Giphy API Configuration
# Get your API key from: https://developers.giphy.com/
# Replace 'your_api_key_here' with your actual Giphy API key
REACT_APP_GIPHY_API_KEY=your_actual_api_key_here

PORT=3006
```

## Step 3: Restart Your Development Servers

1. Stop both frontend and backend servers (Ctrl+C)
2. Start the backend server:
   ```bash
   cd backend
   node server.js
   ```
3. Start the frontend server:
   ```bash
   cd frontend
   npm start
   ```

## Step 4: Verify the Setup

1. Open your browser and navigate to `http://localhost:3006`
2. Try searching for GIFs, viewing trending GIFs, or getting random GIFs
3. You should now see real GIFs from Giphy instead of sample data

## Troubleshooting

If you still encounter issues:

1. **Check the API Key**: Make sure you've replaced `your_api_key_here` with your actual API key
2. **Check the Console**: Open browser developer tools (F12) and check the console for any error messages
3. **Verify Network Requests**: In the Network tab, check if requests to `api.giphy.com` are successful
4. **Restart Servers**: Make sure to restart both frontend and backend servers after updating the `.env` file

## Benefits of Using the Real API

1. **Access to Millions of GIFs**: Real Giphy API gives you access to Giphy's entire library
2. **Better Search Results**: More accurate and relevant search results
3. **Trending Content**: Real-time trending GIFs
4. **Random GIFs**: Truly random GIFs from the entire collection

## Fallback to Sample Data

If you ever want to go back to using sample data:
1. Change the API key back to `your_api_key_here` in the `.env` file
2. Restart your servers

The application will automatically fall back to sample data when the API key is not set or invalid.