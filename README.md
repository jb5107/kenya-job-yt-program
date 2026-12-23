# KenyaJobs Portal

Kenya's Premier Job Opportunity Portal - Connect with top employers across all 47 counties in Kenya.

## Project Structure

This is a static HTML/CSS/JavaScript website located in the `KenyaJobs-Portal/` directory.

## Deploying to Vercel

### Option 1: Deploy via Vercel CLI

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy from the project root**:
   ```bash
   cd "c:/Users/Administrator/Desktop/new job/Kenya-Job-Hub - Copy/Kenya-Job-Hub - Copy"
   vercel
   ```

4. **Follow the prompts**:
   - Set up and deploy? → **Yes**
   - Link to existing project? → **No** (or select existing if you have one)
   - Project name → Enter your preferred name
   - Directory → Press Enter (default to current directory)
   - Override settings? → **No**

### Option 2: Deploy via Vercel Dashboard

1. **Push your code to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Go to [vercel.com](https://vercel.com)** and sign in

3. **Click "Add New Project"**

4. **Import your GitHub repository**

5. **Configure the project**:
   - Framework Preset: **Other**
   - Root Directory: Leave as `./` or set to `Kenya-Job-Hub - Copy`
   - Build Command: Leave empty (static site)
   - Output Directory: `KenyaJobs-Portal`

6. **Click "Deploy"**

### Option 3: Deploy via Git Integration (Recommended)

1. Push your code to a GitHub repository
2. Import the repository in Vercel
3. Vercel will automatically detect the `vercel.json` configuration
4. Deploy with one click

## Configuration

The `vercel.json` file in the project root configures Vercel to:
- Serve the static files from `KenyaJobs-Portal/` directory
- Route all requests to the correct directory structure

## Environment Variables

If your project requires environment variables:
1. Go to your project settings in Vercel Dashboard
2. Navigate to **Environment Variables**
3. Add your variables (e.g., API keys, database URLs)

## Custom Domain

To add a custom domain:
1. Go to your project in Vercel Dashboard
2. Navigate to **Settings → Domains**
3. Add your domain and follow the DNS instructions

## Support

For issues with deployment, check:
- Vercel Dashboard for build logs
- Ensure all files are committed to Git
- Verify `vercel.json` is in the project root
