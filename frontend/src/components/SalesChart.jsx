import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { TrendingUp, PieChart as PieIcon, Globe, Award } from 'lucide-react';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

// Custom Tooltip component for consistent glassmorphism style
const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15, 23, 42, 0.95)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: '8px',
        padding: '0.75rem 1rem',
        boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
        backdropFilter: 'blur(8px)'
      }}>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{label}</p>
        {payload.map((entry, idx) => (
          <p key={idx} style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: entry.color || entry.fill }}>
            {entry.name}: {formatter ? formatter(entry.value) : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function SalesChart({ data }) {
  const { salesTrend = [], salesByCategory = [], salesByRegion = [], topProducts = [] } = data;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatShortCurrency = (val) => {
    if (val >= 1000) {
      return `$${(val / 1000).toFixed(1)}k`;
    }
    return `$${val}`;
  };

  return (
    <div className="charts-grid">
      {/* 1. Sales Trend Area Chart */}
      <div className="glass-card">
        <div className="chart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={18} style={{ color: 'var(--color-primary-light)' }} />
            <h3>Sales & Revenue Trend</h3>
          </div>
        </div>
        <div className="chart-container">
          {salesTrend.length === 0 ? (
            <div className="no-data-card" style={{ padding: '4rem 0' }}>
              <TrendingUp size={32} style={{ color: 'var(--text-dark)' }} />
              <p>No transaction data available for trend lines</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis 
                  dataKey="date" 
                  stroke="var(--text-dark)" 
                  fontSize={10}
                  tickLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="var(--text-dark)" 
                  fontSize={10} 
                  tickLine={false}
                  tickFormatter={formatShortCurrency}
                  dx={-5}
                />
                <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="sales" 
                  name="Total Sales" 
                  stroke="#6366f1" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSales)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="profit" 
                  name="Gross Profit" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorProfit)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. Sales by Category Donut Chart */}
      <div className="glass-card">
        <div className="chart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <PieIcon size={18} style={{ color: '#ec4899' }} />
            <h3>Sales by Category</h3>
          </div>
        </div>
        <div className="chart-container">
          {salesByCategory.length === 0 ? (
            <div className="no-data-card" style={{ padding: '4rem 0' }}>
              <PieIcon size={32} style={{ color: 'var(--text-dark)' }} />
              <p>No category breakdowns found</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={salesByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                  style={{ fontSize: '0.75rem', fill: 'var(--text-muted)', fontFamily: 'var(--font-primary)' }}
                >
                  {salesByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 3. Regional Sales Bar Chart */}
      <div className="glass-card">
        <div className="chart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Globe size={18} style={{ color: 'var(--color-secondary)' }} />
            <h3>Sales by Region</h3>
          </div>
        </div>
        <div className="chart-container">
          {salesByRegion.length === 0 ? (
            <div className="no-data-card" style={{ padding: '4rem 0' }}>
              <Globe size={32} style={{ color: 'var(--text-dark)' }} />
              <p>No regional sales records available</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByRegion} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis 
                  dataKey="name" 
                  stroke="var(--text-dark)" 
                  fontSize={10} 
                  tickLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="var(--text-dark)" 
                  fontSize={10} 
                  tickLine={false}
                  tickFormatter={formatShortCurrency}
                  dx={-5}
                />
                <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
                <Bar dataKey="sales" name="Sales" fill="url(#gradCyanBar)" radius={[6, 6, 0, 0]}>
                  {salesByRegion.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#06b6d4" />
                  ))}
                </Bar>
                <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 4. Top Products Horizontal Bar Chart */}
      <div className="glass-card">
        <div className="chart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={18} style={{ color: 'var(--color-warning)' }} />
            <h3>Top 5 Performing Products</h3>
          </div>
        </div>
        <div className="chart-container">
          {topProducts.length === 0 ? (
            <div className="no-data-card" style={{ padding: '4rem 0' }}>
              <Award size={32} style={{ color: 'var(--text-dark)' }} />
              <p>No products dataset available</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={topProducts.slice(0, 5)} 
                layout="vertical"
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                <XAxis 
                  type="number" 
                  stroke="var(--text-dark)" 
                  fontSize={10} 
                  tickLine={false} 
                  tickFormatter={formatShortCurrency}
                  dy={5}
                />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="var(--text-muted)" 
                  fontSize={9} 
                  tickLine={false}
                  width={110}
                  dx={-5}
                />
                <Tooltip content={<CustomTooltip formatter={formatCurrency} />} />
                <Bar dataKey="sales" name="Revenue" fill="#8b5cf6" radius={[0, 6, 6, 0]} barSize={16}>
                  {topProducts.slice(0, 5).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#a855f7" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
