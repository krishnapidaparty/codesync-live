# ✅ CodeSync Live Deployment Checklist

## Before Deploying to Replit

### 1. Environment Variables Ready
- [ ] `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- [ ] `OPENAI_API_KEY` - Your OpenAI API key

### 2. Database Setup Complete
- [ ] Supabase project created
- [ ] Sessions table created with SQL
- [ ] Row Level Security enabled
- [ ] Realtime enabled for sessions table

### 3. Code Files Ready
- [ ] All files uploaded to Replit
- [ ] `package.json` present
- [ ] `next.config.js` present
- [ ] `tailwind.config.js` present
- [ ] `tsconfig.json` present
- [ ] All `app/` directory files present
- [ ] All `lib/` directory files present

## Deployment Steps

### 1. Create Replit Project
- [ ] Go to [replit.com](https://replit.com)
- [ ] Click "Create Repl"
- [ ] Choose "Node.js" or "Import from GitHub"
- [ ] Name project "codesync-live"

### 2. Upload Code
- [ ] Upload all project files
- [ ] Verify file structure is correct

### 3. Set Environment Variables
- [ ] Go to "Tools" → "Secrets"
- [ ] Add `NEXT_PUBLIC_SUPABASE_URL`
- [ ] Add `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Add `OPENAI_API_KEY`

### 4. Install Dependencies
- [ ] Open Shell in Replit
- [ ] Run `npm install`
- [ ] Wait for installation to complete

### 5. Run Application
- [ ] Click "Run" button
- [ ] Wait for build to complete
- [ ] Check for any errors in console

### 6. Test Application
- [ ] Open Replit URL in browser
- [ ] Test sign up/login
- [ ] Test session creation
- [ ] Test AI assistant
- [ ] Test real-time collaboration

## Quick Commands for Replit Shell

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Check if all files are present
ls -la

# Check package.json
cat package.json
```

## Troubleshooting Commands

```bash
# Clear npm cache if needed
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version

# Check npm version
npm --version
```

## Success Indicators

✅ **Application loads** without errors  
✅ **Sign up/login** works  
✅ **Session creation** works  
✅ **AI assistant** responds  
✅ **Real-time collaboration** works  
✅ **User presence** shows active users  

## Your Replit URL

Once deployed, your app will be available at:
`https://your-repl-name.your-username.repl.co`

🎉 **Congratulations! Your CodeSync Live is now live!**
