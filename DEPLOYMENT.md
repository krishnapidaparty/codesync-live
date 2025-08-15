# 🚀 Deploy CodeSync Live to Replit

This guide will walk you through deploying your CodeSync Live application to Replit.

## Prerequisites

- A [Replit account](https://replit.com)
- A [Supabase account](https://supabase.com)
- An [OpenAI API key](https://platform.openai.com/)

## Step 1: Create a New Replit Project

1. **Go to [Replit](https://replit.com)** and sign in
2. **Click "Create Repl"**
3. **Choose "Import from GitHub"** (if you have the code on GitHub)
   - Or choose "Node.js" template and upload the files manually
4. **Name your project** (e.g., "codesync-live")
5. **Click "Create Repl"**

## Step 2: Upload Your Code

### Option A: If importing from GitHub
- Enter your repository URL
- Replit will automatically import all files

### Option B: If using Node.js template
1. **Delete the default files** in the workspace
2. **Upload all files** from your local `codesync-live` folder
3. **Make sure these files are present:**
   - `package.json`
   - `next.config.js`
   - `tailwind.config.js`
   - `tsconfig.json`
   - All files in the `app/` directory
   - All files in the `lib/` directory

## Step 3: Set Up Environment Variables

1. **In your Replit workspace**, go to **"Tools"** → **"Secrets"**
2. **Add these secrets:**

```
NEXT_PUBLIC_SUPABASE_URL = your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-supabase-anon-key
OPENAI_API_KEY = your-openai-api-key
```

### How to get these values:

#### Supabase Credentials:
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** → **API**
4. Copy the **Project URL** and **anon public** key

#### OpenAI API Key:
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign in to your account
3. Go to **API Keys**
4. Create a new API key
5. Copy the key (starts with `sk-`)

## Step 4: Install Dependencies

1. **Open the Shell** in Replit (bottom panel)
2. **Run these commands:**

```bash
npm install
```

## Step 5: Set Up Database

1. **Go to your Supabase project**
2. **Open the SQL Editor**
3. **Run this SQL:**

```sql
-- Create sessions table
CREATE TABLE sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'Untitled Session',
  language TEXT NOT NULL DEFAULT 'javascript',
  content TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for demo purposes)
CREATE POLICY "Allow all operations" ON sessions FOR ALL USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE sessions;
```

## Step 6: Run Your Application

1. **Click the "Run" button** in Replit
2. **Wait for the build to complete**
3. **Your app will be live** at your Replit URL!

## Step 7: Test Your Deployment

1. **Open your Replit URL** in a new tab
2. **Sign up** with an email and password
3. **Create a new session**
4. **Test the AI assistant**
5. **Share the session URL** with others to test collaboration

## Troubleshooting

### Common Issues:

#### 1. "Module not found" errors
- Make sure all dependencies are installed: `npm install`
- Check that `package.json` is in the root directory

#### 2. Environment variables not working
- Verify secrets are added in **Tools** → **Secrets**
- Make sure the secret names match exactly (case-sensitive)
- Restart the application after adding secrets

#### 3. Database connection errors
- Check your Supabase URL and anon key
- Ensure the database table is created
- Verify Row Level Security policies are set up

#### 4. AI assistant not working
- Verify your OpenAI API key is correct
- Check that the API key has sufficient credits
- Look at the browser console for error messages

### Getting Help:

- **Check the browser console** for JavaScript errors
- **Check the Replit console** for server errors
- **Verify all environment variables** are set correctly
- **Test your Supabase connection** in the Supabase dashboard

## Next Steps

Once deployed, you can:

1. **Customize the UI** by modifying the Tailwind classes
2. **Add more features** like file uploads or code execution
3. **Set up a custom domain** (Replit Pro feature)
4. **Monitor usage** in your Supabase and OpenAI dashboards

## Cost Considerations

- **Replit**: Free tier available, Pro for custom domains
- **Supabase**: Free tier includes 500MB database, 50MB file storage
- **OpenAI**: Pay-per-use, typically very low cost for development

Your CodeSync Live application is now live and ready for collaboration! 🎉
