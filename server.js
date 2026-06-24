const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Default team data to initialize data.json
const defaultTeam = [
  {
    "id": "1",
    "name": "רוני לוי",
    "role": "מנכ\"לית ומייסדת שותפה",
    "bio": "מובילה את החזון האסטרטגי והחדשנות ב-Sample-Proj. בעלת ניסיון של מעל עשור בהובלת סטארטאפים טכנולוגיים וניהול מוצר. חובבת קפה מושבעת ורכיבה על אופניים בסופי שבוע.",
    "email": "roni@sample-proj.co.il",
    "phone": "054-1234567",
    "color": "yellow",
    "image": "assets/roni.png"
  },
  {
    "id": "2",
    "name": "דניאל כהן",
    "role": "מפתח תוכנה ראשי",
    "bio": "ארכיטקט מערכת ומפתח Full-Stack שמדבר קוד בשלוש שפות שונות (ולא רק תכנות). אחראי על בניית התשתיות העמידות והמהירות של המוצרים שלנו. מנגן בגיטרה בס בזמנו הפנוי.",
    "email": "daniel@sample-proj.co.il",
    "phone": "052-7654321",
    "color": "cyan",
    "image": "assets/daniel.png"
  },
  {
    "id": "3",
    "name": "מיכל אברהם",
    "role": "מעצבת מוצר ראשית",
    "bio": "יוצרת חוויות משתמש מרהיבות ואינטואיטיביות. מתמחה בעיצוב ממשקים (UI/UX), בניית מיתוג ואינטגרציות של מערכות עיצוב מורכבות. מאמינה שאין דבר כזה \"יותר מדי צבע\".",
    "email": "michal@sample-proj.co.il",
    "phone": "050-9876543",
    "color": "green",
    "image": "assets/michal.png"
  },
  {
    "id": "4",
    "name": "איתי מזרחי",
    "role": "מנהל שיווק וקהילה",
    "bio": "אחראי על הקשר החי של החברה עם הלקוחות ועל הפצת הבשורה. מומחה בקמפיינים יצירתיים ברשתות, כתיבת תוכן מרתק וניהול קהילות טכנולוגיות תוססות. תמיד מעודכן בטרנדים הכי חמים ברשת.",
    "email": "itai@sample-proj.co.il",
    "phone": "053-1112223",
    "color": "pink",
    "image": "assets/itai.png"
  }
];

// Initialize data.json if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(defaultTeam, null, 2), 'utf8');
}

const server = http.createServer((req, res) => {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  let pathname = parsedUrl.pathname;

  // Intercept and mock the api.php database calls locally
  if (pathname === '/api.php' || pathname === '/api.php/') {
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      const content = fs.readFileSync(DATA_FILE, 'utf8');
      res.end(content);
    } else if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (Array.isArray(parsed)) {
            fs.writeFileSync(DATA_FILE, JSON.stringify(parsed, null, 2), 'utf8');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'success', message: 'Data saved successfully' }));
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'error', message: 'Invalid JSON array' }));
          }
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'Malformed JSON' }));
        }
      });
    }
    return;
  }

  // Serve static files
  if (pathname === '/') {
    pathname = '/index.html';
  }

  const filePath = path.join(__dirname, pathname);
  
  // Guard against directory traversal
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.webp': 'image/webp',
      '.json': 'application/json; charset=utf-8'
    };

    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    
    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`Server is running locally at http://localhost:${PORT}`);
});
