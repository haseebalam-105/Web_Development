/* config.js - where the API lives.
   - Opened from the Express server (http://localhost:3000): the API is on the same address, so API_BASE is empty.
   - Opened with VS Code Live Server (port 5500) or from a file: the API is on http://localhost:3000. */
const API_BASE = window.location.protocol === "file:" || window.location.port === "5500" ? "http://localhost:3000" : "";
