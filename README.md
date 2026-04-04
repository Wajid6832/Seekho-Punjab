# seekhopunjab

## Backend Deployment

Use these steps to deploy the Node backend (for example on Render or Railway).

### 1. Service settings
- Root directory: server
- Install command: npm install
- Start command: npm start

### 2. Environment variables
Create variables from server/.env.production.example.

Required minimum:
- NODE_ENV=production
- PORT=5000
- MONGODB_URI=<your managed mongodb connection string>
- JWT_SECRET=<strong random secret>
- SESSION_SECRET=<strong random secret>
- FRONTEND_URL=<your frontend domain>
- CORS_ORIGINS=<your frontend domain>

Optional but common:
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET

### 3. Health check
Use this endpoint to verify backend is live:
- /api/health

### 4. Frontend API URL
Set your frontend variable to the deployed backend URL:
- VITE_API_URL=https://your-backend-domain.com/api

### Notes
- Production now requires MONGODB_URI. In-memory MongoDB is local-development only.
- CORS in production allows origins defined in CORS_ORIGINS (comma-separated if multiple domains).