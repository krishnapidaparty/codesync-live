# CodeSync Live - Real-time Collaborative Coding Platform

A real-time collaborative coding application built with Next.js, Supabase, and OpenAI AI assistance.

## Features

- 🔐 **User Authentication** - Secure sign up/sign in with Supabase Auth
- 🚀 **Real-time Collaboration** - Live code editing with multiple users
- 👥 **User Presence** - See who's currently active in your session
- 🎨 **Syntax Highlighting** - Support for multiple programming languages
- 📥 **Download Code** - Export your code as files
- 🤖 **AI-Powered Assistant** - Get code explanations and refactoring help
- 📝 **Editable Session Names** - Name and organize your coding sessions
- 🌐 **Unique Session URLs** - Share sessions with unique links

## Quick Start

### Option 1: Deploy on Replit (Recommended)

1. **Fork this repository** or create a new Replit project
2. **Upload the code** to your Replit workspace
3. **Set up environment variables** in Replit:
   - Go to "Tools" → "Secrets"
   - Add these secrets:
     - `NEXT_PUBLIC_SUPABASE_URL` = your-supabase-project-url
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your-supabase-anon-key
     - `OPENAI_API_KEY` = your-openai-api-key
4. **Click "Run"** - Your app will be live at your Replit URL!

### Option 2: Local Development

#### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- OpenAI API key

#### 1. Clone and Install
```bash
git clone <repository-url>
cd codesync-live
npm install
```

#### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
OPENAI_API_KEY=your-openai-api-key
```

**To get your OpenAI API key:**
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Go to "API Keys" in your dashboard
4. Create a new API key
5. Copy the key and paste it in your `.env.local` file

#### 3. Install Dependencies
```bash
npm install
```

#### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Setup

### Supabase Configuration

1. Create a new Supabase project
2. Run this SQL in your Supabase SQL editor:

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

3. Get your project URL and anon key from Settings → API
4. Add them to your environment variables

## Usage

### Creating a Session
1. Sign in to your account
2. Click "Create New Session"
3. Enter a session name and select a programming language
4. Click "Create Session"

### Collaborating
1. Share the session URL with others
2. Multiple users can edit simultaneously
3. See who's currently active in the session
4. Use the AI assistant for code help

### AI Assistant Features
- **Explain Code**: Select code and get detailed explanations
- **Refactor Code**: Get improved versions of your code
- **General Q&A**: Ask any programming questions
- **Context Awareness**: AI sees your full code context

## Real-time Features

- **Live Code Editing**: Changes sync in real-time across all users
- **User Presence**: See who's currently active in the session
- **Debounced Updates**: Efficient database writes during typing
- **Cursor Stability**: Smooth typing experience without cursor jumping

## Tech Stack

- **Frontend**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **Code Editor**: react-simple-code-editor + Prism.js
- **AI**: OpenAI GPT-3.5-turbo
- **Deployment**: Replit

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your own applications!
