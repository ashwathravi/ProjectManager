// server.ts - Next.js + Express + Socket.IO + Authentication
import { setupSocket } from './src/lib/socket';
import { createServer } from 'http';
import { Server } from 'socket.io';
import next from 'next';
import express from 'express';
import { setupAuth, isAuthenticated } from './server/replitAuth.js';

const dev = process.env.NODE_ENV !== 'production';
const currentPort = 5000;
const hostname = '0.0.0.0';

console.log('[Server] Starting server setup...');
console.log('[Server] Environment:', { dev, currentPort, hostname });

// Custom server with Express, Socket.IO, and Authentication
async function createCustomServer() {
  try {
    console.log('[Server] Creating Next.js app...');
    const nextApp = next({ 
      dev,
      dir: process.cwd(),
      conf: dev ? undefined : { distDir: './.next' }
    });
    console.log('[Server] Next.js app instance created');

    console.log('[Server] Preparing Next.js app...');
    await nextApp.prepare();
    console.log('[Server] Next.js app prepared successfully');
    
    const handle = nextApp.getRequestHandler();
    console.log('[Server] Request handler obtained');

    // Create Express app
    const app = express();
    
    // Parse JSON bodies
    app.use(express.json());
    
    // Setup authentication (from Replit Auth blueprint)
    console.log('[Server] Setting up authentication...');
    await setupAuth(app);
    console.log('[Server] Authentication setup complete');

    // Auth status endpoint
    app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
      try {
        const { storage } = await import('./server/storage.js');
        const userId = req.user.claims.sub;
        const user = await storage.getUser(userId);
        res.json(user);
      } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ message: "Failed to fetch user" });
      }
    });

    // Protected API routes - only authenticated users can access
    app.use('/api/projects', isAuthenticated);
    app.use('/api/tasks', isAuthenticated);
    app.use('/api/documents', isAuthenticated);

    // Let Next.js handle all other requests (including other API routes and pages)
    app.use((req, res) => {
      // Skip socket.io requests from Next.js handler
      if (req.url?.startsWith('/api/socketio')) {
        return;
      }
      return handle(req, res);
    });

    // Create HTTP server
    const server = createServer(app);

    // Setup Socket.IO
    const io = new Server(server, {
      path: '/api/socketio',
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    setupSocket(io);

    // Start the server
    server.listen(currentPort, hostname, () => {
      console.log(`> Ready on http://${hostname}:${currentPort}`);
      console.log(`> Socket.IO server running at ws://${hostname}:${currentPort}/api/socketio`);
      console.log(`> Authentication enabled - login at http://${hostname}:${currentPort}/api/login`);
    });

  } catch (err) {
    console.error('[Server] Startup error:', err);
    process.exit(1);
  }
}

// Start the server
console.log('[Server] Calling createCustomServer...');
createCustomServer().catch(err => {
  console.error('[Server] Fatal error:', err);
  process.exit(1);
});
