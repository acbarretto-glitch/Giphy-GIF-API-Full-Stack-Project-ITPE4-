# Database Setup Instructions

Since we can't directly create tables through the Supabase client in this environment, you'll need to manually create the tables through the Supabase dashboard.

## Steps to Set Up Database Tables:

1. **Access Supabase Dashboard:**
   - Go to https://app.supabase.com/
   - Log in to your account
   - Select your project (or create a new one)

2. **Navigate to SQL Editor:**
   - In the left sidebar, click on "SQL Editor"
   - Click on "New Query"

3. **Create Tables:**
   - Copy and paste the SQL commands from the `CREATE_TABLES_SQL.md` file
   - Run each command separately (one table at a time)

4. **Create Indexes:**
   - After creating all tables, run the index creation commands

## Alternative: Using Supabase Table Editor

You can also create tables using the Table Editor:

1. **Go to Table Editor:**
   - In the left sidebar, click on "Table Editor"

2. **Create Each Table:**
   - Click "New Table"
   - Enter the table name and column details
   - Repeat for each table

## Table Structure Reference:

### Users Table
- id (UUID, Primary Key, Default: gen_random_uuid())
- username (VARCHAR(255), Unique, Not Null)
- email (VARCHAR(255), Unique, Not Null)
- password (VARCHAR(255), Not Null)
- created_at (TIMESTAMP WITH TIME ZONE, Default: NOW())
- updated_at (TIMESTAMP WITH TIME ZONE, Default: NOW())

### Other Tables
Refer to the `CREATE_TABLES_SQL.md` file for complete SQL commands for all tables.

## Testing the Connection

After creating the tables, you can test the connection by:

1. Restarting the backend server
2. Making a request to `/test-db` endpoint
3. Checking the server logs for database connection messages

## Troubleshooting

If you continue to have connection issues:

1. Verify your Supabase URL and Anon Key in the `.env` file
2. Check that your Supabase project is properly configured
3. Ensure your network connection allows access to Supabase