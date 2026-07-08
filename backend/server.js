import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import csvParser from 'csv-parser';
import xlsx from 'xlsx';
import { db } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.join(__dirname, 'uploads');

// Create upload directory if it doesn't exist
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Initialize database
db.init();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Landing page for port 5000 redirect
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Sales API Server</title>
        <style>
          body { font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #0f172a; color: #f8fafc; margin: 0; }
          h1 { color: #8b5cf6; font-size: 2.5rem; margin-bottom: 0.5rem; }
          p { color: #94a3b8; font-size: 1.1rem; margin-bottom: 1.5rem; }
          a { color: #38bdf8; font-weight: bold; text-decoration: none; border: 2px solid #38bdf8; padding: 0.75rem 1.5rem; border-radius: 8px; font-size: 1rem; transition: all 0.2s; box-shadow: 0 0 15px rgba(56, 189, 248, 0.2); }
          a:hover { background: #38bdf8; color: #0f172a; box-shadow: 0 0 25px rgba(56, 189, 248, 0.4); transform: translateY(-2px); }
        </style>
      </head>
      <body>
        <h1>Sales API Server is Running</h1>
        <p>Access the visual dashboard at the frontend port:</p>
        <a href="http://localhost:5173">Open Dashboard (Port 5173)</a>
      </body>
    </html>
  `);
});

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// API Endpoints

// 1. Get unique categories and regions for filtering
app.get('/api/metadata', (req, res) => {
  try {
    const metadata = db.getMetadata();
    res.json(metadata);
  } catch (error) {
    console.error('Error fetching metadata:', error);
    res.status(500).json({ error: 'Failed to fetch filter metadata' });
  }
});

// Helper to extract query filters
const extractFilters = (req) => {
  const { category, region, startDate, endDate, search } = req.query;
  
  // Clean filter parameters
  let categories = [];
  if (category) {
    categories = Array.isArray(category) ? category : String(category).split(',');
    categories = categories.filter(Boolean);
  }
  
  let regions = [];
  if (region) {
    regions = Array.isArray(region) ? region : String(region).split(',');
    regions = regions.filter(Boolean);
  }

  return {
    category: categories,
    region: regions,
    startDate: startDate || null,
    endDate: endDate || null,
    search: search || ''
  };
};

// 2. Fetch dashboard summaries
app.get('/api/dashboard/summary', (req, res) => {
  try {
    const filters = extractFilters(req);
    const summary = db.getSummary(filters);
    res.json(summary);
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: 'Failed to fetch summary statistics' });
  }
});

// 3. Fetch dashboard charts
app.get('/api/dashboard/charts', (req, res) => {
  try {
    const filters = extractFilters(req);
    const charts = db.getCharts(filters);
    res.json(charts);
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({ error: 'Failed to fetch charts data' });
  }
});

// 4. Fetch list of transactions (paginated, sorted, filtered)
app.get('/api/transactions', (req, res) => {
  try {
    const filters = extractFilters(req);
    const page = parseInt(req.query.page || 1, 10);
    const limit = parseInt(req.query.limit || 10, 10);
    const sortBy = req.query.sortBy || 'date';
    const sortOrder = req.query.sortOrder || 'desc';

    let list = db.getTransactions(filters);

    // Sorting
    list.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    const total = list.length;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedList = list.slice(startIndex, endIndex);

    res.json({
      transactions: paginatedList,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching transactions list:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// 5. Add a transaction manually
app.post('/api/transactions', (req, res) => {
  try {
    const { date, product, category, region, sales, quantity, profit } = req.body;
    
    if (!product || !sales) {
      return res.status(400).json({ error: 'Product name and sales revenue are required' });
    }

    const newTx = db.addTransaction({
      date, product, category, region, sales, quantity, profit
    });

    res.status(201).json({ message: 'Transaction created successfully', transaction: newTx });
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// 6. Clear all transactions
app.post('/api/transactions/clear', (req, res) => {
  try {
    db.clear();
    res.json({ message: 'All transactions cleared successfully', count: 0 });
  } catch (error) {
    console.error('Error clearing database:', error);
    res.status(500).json({ error: 'Failed to clear dashboard data' });
  }
});

// 7. Import simulated database dataset
app.post('/api/import/database', (req, res) => {
  try {
    const { type } = req.body;
    if (!['ecommerce', 'retail', 'saas'].includes(type)) {
      return res.status(400).json({ error: 'Invalid database type. Must be ecommerce, retail, or saas' });
    }

    const count = db.loadMockDatabase(type);
    res.json({ 
      message: `Successfully connected and imported data from ${type} database`, 
      count 
    });
  } catch (error) {
    console.error('Error loading mock database:', error);
    res.status(500).json({ error: 'Failed to import simulated database' });
  }
});

// 8. Upload CSV or Excel file
app.post('/api/import/file', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileExtension = path.extname(req.file.originalname).toLowerCase();
    const rows = [];

    if (fileExtension === '.csv') {
      // Parse CSV
      fs.createReadStream(filePath)
        .pipe(csvParser())
        .on('data', (data) => rows.push(data))
        .on('end', () => {
          try {
            const count = db.importData(rows);
            // Clean up file
            fs.unlinkSync(filePath);
            res.json({ message: `Successfully imported ${count} rows from CSV file`, count });
          } catch (err) {
            console.error('Error ingesting CSV records:', err);
            // Clean up file
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            res.status(500).json({ error: 'Failed to ingest CSV records into database' });
          }
        })
        .on('error', (err) => {
          console.error('Error reading CSV stream:', err);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
          res.status(500).json({ error: 'Failed to parse CSV file upload' });
        });
    } else if (['.xls', '.xlsx'].includes(fileExtension)) {
      // Parse Excel
      try {
        const workbook = xlsx.readFile(filePath);
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const excelRows = xlsx.utils.sheet_to_json(worksheet);

        const count = db.importData(excelRows);
        fs.unlinkSync(filePath);
        res.json({ message: `Successfully imported ${count} rows from Excel sheet`, count });
      } catch (err) {
        console.error('Error parsing Excel file:', err);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).json({ error: 'Failed to process Excel workbook' });
      }
    } else {
      fs.unlinkSync(filePath);
      res.status(400).json({ error: 'Unsupported file type. Only CSV and Excel (.xls, .xlsx) files are supported' });
    }
  } catch (error) {
    console.error('Error handling file upload:', error);
    res.status(500).json({ error: 'Internal server error during file processing' });
  }
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
