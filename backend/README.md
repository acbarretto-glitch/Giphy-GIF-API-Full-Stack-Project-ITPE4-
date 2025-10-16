# Giphy Backend API

This is the backend API for the Giphy application.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Set up your database:
   - For MongoDB: Make sure MongoDB is running on your system
   - For PostgreSQL: Update the POSTGRES_URI in the .env file
   - For MySQL: Update the MYSQL_* variables in the .env file

3. Start the development server:
   ```
   npm run dev
   ```

4. Or start the production server:
   ```
   npm start
   ```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login as an existing user
- `GET /api/auth/profile` - Get authenticated user's profile (requires token)

### Favorites

- `GET /api/favorites` - Get all favorite GIFs (requires authentication)
- `GET /api/favorites/:id` - Get a specific favorite GIF (requires authentication)
- `POST /api/favorites` - Add a new favorite GIF (requires authentication)
- `DELETE /api/favorites/:id` - Remove a favorite GIF (requires authentication)

## Environment Variables

Create a `.env` file in the root of the backend directory with the following variables:

```
PORT=5003
DB_TYPE=mongodb  # or postgres or mysql
MONGODB_URI=mongodb://localhost:27017/giphydb
POSTGRES_URI=postgresql://user:password@localhost:5432/giphydb
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=password
MYSQL_DATABASE=giphydb
JWT_SECRET=giphy_jwt_secret_key_change_this_in_production
```