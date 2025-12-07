const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");
const { createProxyMiddleware } = require("http-proxy-middleware");
const { verifyToken, roleAccess } = require("./middlewares/auth");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// IMPORTANT: Only parse JSON for non-proxy routes
app.use((req, res, next) => {
  // Skip body parsing for proxy routes
  if (req.path.startsWith('/api/')) {
    return next();
  }
  express.json()(req, res, next);
});

// ----------- HEALTH CHECK --------------
app.get("/", (req, res) => {
  res.json({ 
    status: "API Gateway Running",
    timestamp: new Date().toISOString()
  });
});

// Proxy configuration helper
const createProxy = (target) => {
  return createProxyMiddleware({
    target: target,
    changeOrigin: true,
    timeout: 30000,
    proxyTimeout: 30000,
    // CRITICAL: Don't parse body, let it stream through
    onProxyReq: (proxyReq, req, res) => {
      console.log(`[Proxy] ${req.method} ${req.url} -> ${target}${req.url}`);
      
      // Forward user info from auth middleware
      if (req.user) {
        proxyReq.setHeader('x-user-id', req.user.id);
        proxyReq.setHeader('x-user-role', req.user.role);
      }
      
      // Fix for body handling
      if (req.body) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader('Content-Type', 'application/json');
        proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    },
    onError: (err, req, res) => {
      console.error(`[Proxy Error] ${req.url}:`, err.message);
      if (!res.headersSent) {
        res.status(502).json({
          error: 'Bad Gateway',
          message: `Service unavailable: ${target}`,
          details: err.message
        });
      }
    }
  });
};

// ----------- USER SERVICE --------------
app.use(
  "/api/auth",
  express.json(), // Parse body only for this route
  createProxy(process.env.USER_SERVICE)
);

// ----------- PHARMACY SERVICE ----------
app.use(
  "/api/pharmacy",
  express.json(), // Parse body for auth middleware
  verifyToken,
  roleAccess(["pharmacist", "admin"]),
  createProxy(process.env.PHARMACY_SERVICE)
);

// ----------- WHOLESALER SERVICE -------
app.use(
  "/api/wholesaler",
  express.json(), // Parse body for auth middleware
  verifyToken,
  roleAccess(["wholesaler", "admin"]),
  createProxy(process.env.WHOLESALER_SERVICE)
);

// ----------- ORDER SERVICE ------------
app.use(
  "/api/orders",
  express.json(), // Parse body for auth middleware
  verifyToken,
  createProxy(process.env.ORDER_SERVICE)
);

// ----------- AI PRESCRIPTION SERVICE --
app.use(
  "/api/ai",
  express.json(), // Parse body for auth middleware
  verifyToken,
  createProxy(process.env.AI_SERVICE)
);

// ----------- NOTIFICATION SERVICE -----
app.use(
  "/api/notify",
  createProxy(process.env.NOTIFY_SERVICE)
);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.url} not found`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on port ${PORT}`);
  console.log(`Services configured:`);
  console.log(`  USER:       ${process.env.USER_SERVICE}`);
  console.log(`  PHARMACY:   ${process.env.PHARMACY_SERVICE}`);
  console.log(`  WHOLESALER: ${process.env.WHOLESALER_SERVICE}`);
  console.log(`  ORDER:      ${process.env.ORDER_SERVICE}`);
  console.log(`  AI:         ${process.env.AI_SERVICE}`);
  console.log(`  NOTIFY:     ${process.env.NOTIFY_SERVICE}`);
});