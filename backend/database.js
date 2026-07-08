import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

// In-memory data store with file persistence
let transactions = [];

// Helper function to generate mock data
const generateMockData = (type) => {
  const data = [];
  const start = new Date('2026-01-01');
  const end = new Date('2026-07-01');
  
  if (type === 'ecommerce') {
    const products = {
      'Electronics': [
        { name: 'Quantum Pro Headset', price: 149.99, margin: 0.45 },
        { name: 'Vortex Mechanical Keyboard', price: 99.99, margin: 0.50 },
        { name: 'Horizon 4K Monitor', price: 349.99, margin: 0.35 },
        { name: 'Helix Wireless Mouse', price: 59.99, margin: 0.60 },
        { name: 'Nexus Smart Watch', price: 199.99, margin: 0.40 }
      ],
      'Clothing': [
        { name: 'Aero Running Shoes', price: 120.00, margin: 0.55 },
        { name: 'Thermal Active Jacket', price: 85.00, margin: 0.65 },
        { name: 'Flex Comfort Chinos', price: 55.00, margin: 0.60 },
        { name: 'Sol Merino Wool Tee', price: 45.00, margin: 0.70 }
      ],
      'Home & Kitchen': [
        { name: 'Apex Espresso Machine', price: 499.99, margin: 0.30 },
        { name: 'Nova Air Fryer', price: 129.99, margin: 0.40 },
        { name: 'Ember Ceramic Mug', price: 29.99, margin: 0.50 },
        { name: 'Terra Bamboo Cutting Board', price: 39.99, margin: 0.65 }
      ],
      'Books & Media': [
        { name: 'The AI Revolution', price: 24.99, margin: 0.80 },
        { name: 'Designing Future Spaces', price: 45.00, margin: 0.75 },
        { name: 'Mindfulness & Focus', price: 19.99, margin: 0.80 }
      ]
    };
    
    const regions = ['North America', 'Europe', 'Asia-Pacific', 'Latin America'];
    const categories = Object.keys(products);
    
    // Generate ~150 rows
    for (let i = 0; i < 180; i++) {
      const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
      const dateString = date.toISOString().split('T')[0];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const productList = products[category];
      const prodObj = productList[Math.floor(Math.random() * productList.length)];
      const region = regions[Math.floor(Math.random() * regions.length)];
      const quantity = Math.floor(Math.random() * 5) + 1;
      
      const sales = Math.round(prodObj.price * quantity * 100) / 100;
      const profit = Math.round(sales * prodObj.margin * 100) / 100;
      
      data.push({
        id: `TX-${1000 + i}`,
        date: dateString,
        product: prodObj.name,
        category,
        region,
        sales,
        quantity,
        profit
      });
    }
  } else if (type === 'retail') {
    const products = {
      'Groceries': [
        { name: 'Organic Honey Blend', price: 12.49, margin: 0.35 },
        { name: 'Artisanal Cold Brew Coffee', price: 8.99, margin: 0.45 },
        { name: 'Superfood Granola Pack', price: 6.50, margin: 0.50 }
      ],
      'Apparel': [
        { name: 'Classic Fit Cotton Shirt', price: 40.00, margin: 0.60 },
        { name: 'Denim Comfort Jeans', price: 65.00, margin: 0.55 },
        { name: 'Sport Crew Socks (5-pack)', price: 15.00, margin: 0.70 }
      ],
      'Furniture': [
        { name: 'Ergonomic Desk Chair', price: 220.00, margin: 0.35 },
        { name: 'Minimalist Wooden Desk', price: 180.00, margin: 0.40 },
        { name: 'Adjustable LED Floor Lamp', price: 45.00, margin: 0.50 }
      ],
      'Electronics': [
        { name: 'Wireless Bluetooth Earbuds', price: 49.99, margin: 0.50 },
        { name: 'Portable Power Bank 20k', price: 29.99, margin: 0.55 },
        { name: 'Smart Home Speaker', price: 79.99, margin: 0.45 }
      ]
    };
    
    const regions = ['East Coast', 'West Coast', 'Midwest', 'Southern Region'];
    const categories = Object.keys(products);
    
    // Generate ~150 rows
    for (let i = 0; i < 150; i++) {
      const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
      const dateString = date.toISOString().split('T')[0];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const productList = products[category];
      const prodObj = productList[Math.floor(Math.random() * productList.length)];
      const region = regions[Math.floor(Math.random() * regions.length)];
      const quantity = Math.floor(Math.random() * 10) + 1;
      
      const sales = Math.round(prodObj.price * quantity * 100) / 100;
      const profit = Math.round(sales * prodObj.margin * 100) / 100;
      
      data.push({
        id: `TX-RET-${1000 + i}`,
        date: dateString,
        product: prodObj.name,
        category,
        region,
        sales,
        quantity,
        profit
      });
    }
  } else if (type === 'saas') {
    const plans = [
      { name: 'Starter Subscription', category: 'Starter Plan', price: 29.00, margin: 0.85 },
      { name: 'Professional Subscription', category: 'Pro Plan', price: 99.00, margin: 0.90 },
      { name: 'Enterprise License', category: 'Enterprise Plan', price: 499.00, margin: 0.80 }
    ];
    
    const regions = ['Americas', 'EMEA', 'APAC'];
    
    // Generate ~100 rows
    for (let i = 0; i < 100; i++) {
      const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
      const dateString = date.toISOString().split('T')[0];
      const plan = plans[Math.floor(Math.random() * plans.length)];
      const region = regions[Math.floor(Math.random() * regions.length)];
      const quantity = 1; // Subscriptions are singular keys usually
      
      const sales = plan.price;
      const profit = Math.round(sales * plan.margin * 100) / 100;
      
      data.push({
        id: `SUB-${1000 + i}`,
        date: dateString,
        product: plan.name,
        category: plan.category,
        region,
        sales,
        quantity,
        profit
      });
    }
  }
  
  // Sort chronologically
  return data.sort((a, b) => new Date(a.date) - new Date(b.date));
};

export const db = {
  // Load from disk
  init() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        transactions = JSON.parse(data);
        console.log(`Database loaded with ${transactions.length} rows.`);
      } else {
        // Seed with Ecommerce data by default
        transactions = generateMockData('ecommerce');
        this.save();
        console.log(`Seed database initialized with ${transactions.length} ecommerce rows.`);
      }
    } catch (error) {
      console.error('Error loading database, initializing empty:', error);
      transactions = [];
    }
  },

  // Save to disk
  save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(transactions, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error writing database to disk:', error);
    }
  },

  // Get raw list with optional filters
  getTransactions(filters = {}) {
    let result = [...transactions];
    const { category, region, startDate, endDate, search } = filters;

    if (category && category.length > 0) {
      const cats = Array.isArray(category) ? category : [category];
      result = result.filter(t => cats.includes(t.category));
    }

    if (region && region.length > 0) {
      const regs = Array.isArray(region) ? region : [region];
      result = result.filter(t => regs.includes(t.region));
    }

    if (startDate) {
      result = result.filter(t => new Date(t.date) >= new Date(startDate));
    }

    if (endDate) {
      result = result.filter(t => new Date(t.date) <= new Date(endDate));
    }

    if (search) {
      const query = search.toLowerCase();
      result = result.filter(t => 
        t.product.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query) ||
        t.region.toLowerCase().includes(query)
      );
    }

    return result;
  },

  // Bulk replace (for file uploads or database import)
  importData(dataList) {
    // Validate and clean incoming rows
    const cleaned = dataList.map((item, idx) => {
      // Parse dates
      let dateVal = item.Date || item.date || new Date().toISOString().split('T')[0];
      if (typeof dateVal === 'number') {
        // Excel serial date serial format
        const excelEpoch = new Date(Date.UTC(1899, 11, 30));
        const msPerDay = 24 * 60 * 60 * 1000;
        dateVal = new Date(excelEpoch.getTime() + dateVal * msPerDay).toISOString().split('T')[0];
      } else {
        // Normal string parse
        try {
          const parsed = new Date(dateVal);
          if (!isNaN(parsed.getTime())) {
            dateVal = parsed.toISOString().split('T')[0];
          } else {
            dateVal = new Date().toISOString().split('T')[0];
          }
        } catch {
          dateVal = new Date().toISOString().split('T')[0];
        }
      }

      const product = String(item.Product || item.product || 'Unknown Product').trim();
      const category = String(item.Category || item.category || 'General').trim();
      const region = String(item.Region || item.region || 'Global').trim();
      const sales = Math.max(0, parseFloat(item.Sales || item.sales || item.revenue || item.Revenue || 0));
      const quantity = Math.max(1, parseInt(item.Quantity || item.quantity || item.units || item.Units || 1, 10));
      
      // Compute profit (assume default margin of 40% if not present)
      let profit = parseFloat(item.Profit || item.profit || 0);
      if (profit === 0) {
        profit = Math.round(sales * 0.4 * 100) / 100;
      }

      return {
        id: item.id || item.Id || item.id || `TX-IMP-${Date.now()}-${idx}`,
        date: dateVal,
        product,
        category,
        region,
        sales: Math.round(sales * 100) / 100,
        quantity,
        profit: Math.round(profit * 100) / 100
      };
    });

    transactions = cleaned;
    this.save();
    return transactions.length;
  },

  // Add individual transaction
  addTransaction(t) {
    const dateVal = t.date ? new Date(t.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    const sales = Math.max(0, parseFloat(t.sales || 0));
    const quantity = Math.max(1, parseInt(t.quantity || 1, 10));
    const profit = t.profit !== undefined ? parseFloat(t.profit) : Math.round(sales * 0.4 * 100) / 100;

    const newTx = {
      id: `TX-MAN-${Date.now()}`,
      date: dateVal,
      product: String(t.product || 'Manual Product').trim(),
      category: String(t.category || 'General').trim(),
      region: String(t.region || 'Global').trim(),
      sales: Math.round(sales * 100) / 100,
      quantity,
      profit: Math.round(profit * 100) / 100
    };

    transactions.push(newTx);
    this.save();
    return newTx;
  },

  // Connect and load seed database
  loadMockDatabase(type) {
    transactions = generateMockData(type);
    this.save();
    return transactions.length;
  },

  // Reset database
  clear() {
    transactions = [];
    this.save();
  },

  // Compute stats
  getSummary(filters = {}) {
    const list = this.getTransactions(filters);
    const totalSales = list.reduce((sum, t) => sum + t.sales, 0);
    const totalProfit = list.reduce((sum, t) => sum + t.profit, 0);
    const totalQuantity = list.reduce((sum, t) => sum + t.quantity, 0);
    const transactionCount = list.length;
    
    const avgOrderValue = transactionCount > 0 ? (totalSales / transactionCount) : 0;
    const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;

    return {
      totalSales: Math.round(totalSales * 100) / 100,
      totalProfit: Math.round(totalProfit * 100) / 100,
      totalQuantity,
      transactionCount,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      profitMargin: Math.round(profitMargin * 100) / 100
    };
  },

  // Fetch unique categories and regions for UI filters
  getMetadata() {
    const categories = [...new Set(transactions.map(t => t.category))].sort();
    const regions = [...new Set(transactions.map(t => t.region))].sort();
    return { categories, regions };
  },

  // Fetch aggregated data for charts
  getCharts(filters = {}) {
    const list = this.getTransactions(filters);

    // 1. Sales Trend over time (grouped by date)
    const trendsMap = {};
    list.forEach(t => {
      // Group by Date for detailed chart, or we could group by Month if date range is wide.
      // Let's group by Date but keep sorted.
      const groupKey = t.date; 
      if (!trendsMap[groupKey]) {
        trendsMap[groupKey] = { date: groupKey, sales: 0, profit: 0, quantity: 0 };
      }
      trendsMap[groupKey].sales += t.sales;
      trendsMap[groupKey].profit += t.profit;
      trendsMap[groupKey].quantity += t.quantity;
    });

    const salesTrend = Object.values(trendsMap)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(item => ({
        ...item,
        sales: Math.round(item.sales * 100) / 100,
        profit: Math.round(item.profit * 100) / 100
      }));

    // 2. Sales by Category
    const categoryMap = {};
    list.forEach(t => {
      if (!categoryMap[t.category]) {
        categoryMap[t.category] = { name: t.category, value: 0, profit: 0 };
      }
      categoryMap[t.category].value += t.sales;
      categoryMap[t.category].profit += t.profit;
    });
    const salesByCategory = Object.values(categoryMap).map(item => ({
      ...item,
      value: Math.round(item.value * 100) / 100,
      profit: Math.round(item.profit * 100) / 100
    })).sort((a, b) => b.value - a.value);

    // 3. Sales by Region
    const regionMap = {};
    list.forEach(t => {
      if (!regionMap[t.region]) {
        regionMap[t.region] = { name: t.region, sales: 0, profit: 0 };
      }
      regionMap[t.region].sales += t.sales;
      regionMap[t.region].profit += t.profit;
    });
    const salesByRegion = Object.values(regionMap).map(item => ({
      ...item,
      sales: Math.round(item.sales * 100) / 100,
      profit: Math.round(item.profit * 100) / 100
    })).sort((a, b) => b.sales - a.sales);

    // 4. Top Performing Products
    const productMap = {};
    list.forEach(t => {
      if (!productMap[t.product]) {
        productMap[t.product] = { name: t.product, sales: 0, quantity: 0, category: t.category };
      }
      productMap[t.product].sales += t.sales;
      productMap[t.product].quantity += t.quantity;
    });
    const topProducts = Object.values(productMap).map(item => ({
      ...item,
      sales: Math.round(item.sales * 100) / 100
    }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 10); // top 10

    return {
      salesTrend,
      salesByCategory,
      salesByRegion,
      topProducts
    };
  }
};
