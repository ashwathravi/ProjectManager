// server.ts - Next.js Standalone + Socket.IO
import { setupSocket } from './src/lib/socket';
import { createServer } from 'http';
import { Server } from 'socket.io';
import next from 'next';

const dev = process.env.NODE_ENV !== 'production';
const currentPort = 5000;
const hostname = '0.0.0.0';

console.log('[Server] Starting server setup...');
console.log('[Server] Environment:', { dev, currentPort, hostname });

// Custom server with Socket.IO integration
async function createCustomServer() {
  try {
    console.log('[Server] Creating Next.js app...');
    // Create Next.js app
    let nextApp;
    try {
      nextApp = next({ 
        dev,
        dir: process.cwd(),
        // In production, use the current directory where .next is located
        conf: dev ? undefined : { distDir: './.next' }
      });
      console.log('[Server] Next.js app instance created');
    } catch (nextErr) {
      console.error('[Server] Error creating Next.js app:', nextErr);
      throw nextErr;
    }

    console.log('[Server] Preparing Next.js app...');
    await nextApp.prepare();
    console.log('[Server] Next.js app prepared successfully');
    
    const handle = nextApp.getRequestHandler();
    console.log('[Server] Request handler obtained');

    // Create HTTP server that will handle both Next.js and Socket.IO
    const server = createServer((req, res) => {
      // Skip socket.io requests from Next.js handler
      if (req.url?.startsWith('/api/socketio')) {
        return;
      }
      handle(req, res);
    });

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
