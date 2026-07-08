import React, { useState, useEffect } from 'react';
import { DollarSign, Package, ShoppingBag, Percent, Database, RefreshCw, BarChart2 } from 'lucide-react';
import MetricCard from './components/MetricCard';
import Filters from './components/Filters';
import ImportPanel from './components/ImportPanel';
import SalesChart from './components/SalesChart';
import TableView from './components/TableView';

export default function App() {
  const [activeDb, setActiveDb] = useState('ecommerce'); // Default active db seed on load
  const [toasts, setToasts] = useState([]);
  const [metadata, setMetadata] = useState({ categories: [], regions: [] });
  const [summary, setSummary] = useState({
    totalSales: 0,
    totalProfit: 0,
    totalQuantity: 0,
    transactionCount: 0,
    avgOrderValue: 0,
    profitMargin: 0
  });
  const [chartsData, setChartsData] = useState({
    salesTrend: [],
    salesByCategory: [],
    salesByRegion: [],
    topProducts: []
  });

  // Table & transactions state
  const [transactions, setTransactions] = useState([]);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [tableParams, setTableParams] = useState({
    page: 1,
    limit: 10,
    sortBy: 'date',
    sortOrder: 'desc'
  });

  // Global filters
  const [filters, setFilters] = useState({
    category: [],
    region: [],
    startDate: '',
    endDate: '',
    search: ''
  });

  const [isLoading, setIsLoading] = useState(true);

  // Toast system helper
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Helper to build API query string
  const buildQueryString = (extraParams = {}) => {
    const params = new URLSearchParams();
    
    // Add filters
    if (filters.category.length > 0) {
      params.append('category', filters.category.join(','));
    }
    if (filters.region.length > 0) {
      params.append('region', filters.region.join(','));
    }
    if (filters.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters.endDate) {
      params.append('endDate', filters.endDate);
    }
    if (filters.search) {
      params.append('search', filters.search);
    }

    // Add extra params (e.g. paging, sorting)
    Object.keys(extraParams).forEach(key => {
      if (extraParams[key] !== undefined && extraParams[key] !== null) {
        params.append(key, extraParams[key]);
      }
    });

    const query = params.toString();
    return query ? `?${query}` : '';
  };

  // Fetch filter metadata (categories, regions)
  const fetchMetadata = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/metadata');
      if (response.ok) {
        const data = await response.json();
        setMetadata(data);
      }
    } catch (error) {
      console.error('Error fetching metadata:', error);
    }
  };

  // Fetch KPI Summaries and Chart Datasets
  const fetchDashboardData = async () => {
    const query = buildQueryString();
    try {
      const [summaryRes, chartsRes] = await Promise.all([
        fetch(`http://localhost:5000/api/dashboard/summary${query}`),
        fetch(`http://localhost:5000/api/dashboard/charts${query}`)
      ]);

      if (summaryRes.ok && chartsRes.ok) {
        const summaryData = await summaryRes.json();
        const chartsData = await chartsRes.json();
        setSummary(summaryData);
        setChartsData(chartsData);
      }
    } catch (error) {
      console.error('Error fetching dashboard aggregations:', error);
      addToast('Error loading dashboard analytics.', 'error');
    }
  };

  // Fetch transaction records list
  const fetchTransactions = async () => {
    const query = buildQueryString(tableParams);
    try {
      const response = await fetch(`http://localhost:5000/api/transactions${query}`);
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
        setTotalTransactions(data.total);
      }
    } catch (error) {
      console.error('Error fetching transactions list:', error);
    }
  };

  // Run full refresh of dashboard data
  const handleDataRefresh = async () => {
    setIsLoading(true);
    await Promise.all([
      fetchMetadata(),
      fetchDashboardData(),
      fetchTransactions()
    ]);
    setIsLoading(false);
  };

  // Initial load
  useEffect(() => {
    handleDataRefresh();
  }, []);

  // Refresh summaries/charts when global filters update (debounce search or just standard run)
  useEffect(() => {
    fetchDashboardData();
    // Reset table back to page 1 on filter update
    setTableParams(prev => ({ ...prev, page: 1 }));
  }, [filters]);

  // Refresh transactions when filters or table pagination/sort configs update
  useEffect(() => {
    fetchTransactions();
  }, [filters, tableParams]);

  const handleResetFilters = () => {
    setFilters({
      category: [],
      region: [],
      startDate: '',
      endDate: '',
      search: ''
    });
    addToast('All filters have been reset.', 'info');
  };

  const handleTableParamsChange = (newParams) => {
    setTableParams(prev => ({ ...prev, ...newParams }));
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  return (
    <div className="app-container">
      {/* Header Area */}
      <header className="app-header">
        <div className="header-title-area">
          <h1>
            <BarChart2 size={32} style={{ color: 'var(--color-primary-light)' }} />
            Sales & Revenue Analytics
          </h1>
          <p>Import transactional files, map KPIs, and audit commercial performance metrics</p>
        </div>
        <div className="header-actions">
          {activeDb && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border-card)' }}>
              <Database size={14} style={{ color: 'var(--color-secondary)' }} />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Active Seed: <strong style={{ color: '#fff', textTransform: 'capitalize' }}>{activeDb}</strong>
              </span>
            </div>
          )}
          <button className="btn btn-secondary" onClick={handleDataRefresh} disabled={isLoading}>
            <RefreshCw size={16} className={isLoading ? 'spinner' : ''} style={{ animation: isLoading ? 'spin 1.5s linear infinite' : 'none' }} />
            Refresh
          </button>
        </div>
      </header>

      {/* Uploads and Database integrations box */}
      <div style={{ marginBottom: '2rem' }}>
        <ImportPanel 
          onImportSuccess={handleDataRefresh} 
          activeDb={activeDb} 
          setActiveDb={setActiveDb}
          addToast={addToast} 
        />
      </div>

      {/* KPI summaries layout */}
      <section className="metrics-grid">
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(summary.totalSales)}
          change={12.4}
          isPositive={true}
          icon={DollarSign}
          subtext="vs last month"
          theme="primary"
        />
        <MetricCard
          title="Gross Profit"
          value={formatCurrency(summary.totalProfit)}
          change={8.2}
          isPositive={true}
          icon={Percent}
          subtext="vs last month"
          theme="success"
        />
        <MetricCard
          title="Volume Sold"
          value={summary.totalQuantity.toLocaleString()}
          change={15.1}
          isPositive={true}
          icon={Package}
          subtext="units in period"
          theme="secondary"
        />
        <MetricCard
          title="Avg Order Value"
          value={formatCurrency(summary.avgOrderValue)}
          change={2.3}
          isPositive={false}
          icon={ShoppingBag}
          subtext="vs last quarter"
          theme="warning"
        />
      </section>

      {/* Main Analysis grid */}
      <section className="dashboard-layout">
        {/* Sidebar Filters */}
        <aside>
          <Filters
            filters={filters}
            setFilters={setFilters}
            metadata={metadata}
            onReset={handleResetFilters}
          />
        </aside>

        {/* Dashboard Visualizations and Lists */}
        <main className="main-content-area">
          <SalesChart data={chartsData} />
          
          <TableView
            transactions={transactions}
            total={totalTransactions}
            page={tableParams.page}
            limit={tableParams.limit}
            sortBy={tableParams.sortBy}
            sortOrder={tableParams.sortOrder}
            onParamsChange={handleTableParamsChange}
            onAddSuccess={handleDataRefresh}
            addToast={addToast}
            metadata={metadata}
          />
        </main>
      </section>

      {/* Toast Alert Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
