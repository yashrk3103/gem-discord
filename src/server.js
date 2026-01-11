import express from "express";
import { Url } from "./models/url.js";
import { logger } from "./utils/logger.js";
import { BASE_URL, PORT } from "./config/constants.js";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home page
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>URL Shortener</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 50px auto;
          padding: 20px;
          background: #f5f5f5;
        }
        .container {
          background: white;
          padding: 30px;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 { color: #5865F2; }
        .info { color: #666; margin-top: 20px; }
        code {
          background: #f0f0f0;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: monospace;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🔗 Discord URL Shortener</h1>
        <p>Create short URLs using our Discord bot!</p>
        <div class="info">
          <h3>How to use:</h3>
          <ol>
            <li>Join our Discord server</li>
            <li>Use <code>!create https://example.com</code> to create a short URL</li>
            <li>Get your short ID (e.g., <code>abc123</code>)</li>
            <li>Access it at <code>${BASE_URL}/abc123</code></li>
          </ol>
          <h3>Features:</h3>
          <ul>
            <li>✅ Click tracking</li>
            <li>✅ Analytics</li>
            <li>✅ Easy to use</li>
          </ul>
        </div>
      </div>
    </body>
    </html>
  `);
});

// Redirect route - This is the main feature!
app.get("/:shortId", async (req, res) => {
  const { shortId } = req.params;

  try {
    const urlDoc = await Url.findOne({ shortId });

    if (!urlDoc) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>404 - Not Found</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              text-align: center;
              padding: 50px;
              background: #f5f5f5;
            }
            .error {
              background: white;
              padding: 40px;
              border-radius: 10px;
              display: inline-block;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            h1 { color: #e74c3c; }
          </style>
        </head>
        <body>
          <div class="error">
            <h1>❌ Short URL Not Found</h1>
            <p>The short ID <strong>${shortId}</strong> doesn't exist.</p>
            <a href="/">← Go back home</a>
          </div>
        </body>
        </html>
      `);
    }

    // Increment click count
    urlDoc.clicks += 1;
    urlDoc.lastAccessed = new Date();
    await urlDoc.save();

    logger.info(`Redirect: ${shortId} → ${urlDoc.originalUrl} (${urlDoc.clicks} clicks)`);

    // Redirect to original URL
    res.redirect(urlDoc.originalUrl);
  } catch (error) {
    logger.error("Redirect error:", error);
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>500 - Error</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            text-align: center;
            padding: 50px;
            background: #f5f5f5;
          }
          .error {
            background: white;
            padding: 40px;
            border-radius: 10px;
            display: inline-block;
          }
        </style>
      </head>
      <body>
        <div class="error">
          <h1>⚠️ Server Error</h1>
          <p>Something went wrong. Please try again later.</p>
        </div>
      </body>
      </html>
    `);
  }
});

// API endpoint to get URL info (optional)
app.get("/api/url/:shortId", async (req, res) => {
  const { shortId } = req.params;

  try {
    const urlDoc = await Url.findOne({ shortId });

    if (!urlDoc) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    res.json({
      shortId: urlDoc.shortId,
      originalUrl: urlDoc.originalUrl,
      clicks: urlDoc.clicks,
      createdAt: urlDoc.createdAt,
      lastAccessed: urlDoc.lastAccessed,
    });
  } catch (error) {
    logger.error("API error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Start server
export function startServer() {
  // Bind to 0.0.0.0 for deployment platforms (Render, Railway, etc.)
  app.listen(PORT, "0.0.0.0", () => {
    logger.success(`🌐 Web server running on ${BASE_URL}`);
    logger.info(`Access short URLs at: ${BASE_URL}/<shortId>`);
  });
}

export { app };