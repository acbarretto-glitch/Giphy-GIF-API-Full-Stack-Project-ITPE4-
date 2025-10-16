const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3007; // Changed from 3006 to 3007

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'build')));

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API Key being used: ${process.env.REACT_APP_GIPHY_API_KEY || 'w2rLouYdGHBGHHZMWvsXePShYeF1Csi5'}`);
});