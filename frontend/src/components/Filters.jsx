import React from 'react';
import { Search, RotateCcw, Filter, Calendar } from 'lucide-react';

export default function Filters({
  filters,
  setFilters,
  metadata,
  onReset
}) {
  const { category, region, startDate, endDate, search } = filters;
  const { categories = [], regions = [] } = metadata;

  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleCheckboxChange = (field, value) => {
    setFilters(prev => {
      const currentList = prev[field] || [];
      const updatedList = currentList.includes(value)
        ? currentList.filter(item => item !== value)
        : [...currentList, value];
      return { ...prev, [field]: updatedList };
    });
  };

  const handleDateChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="glass-card filters-container">
      <div className="filters-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} style={{ color: 'var(--color-primary-light)' }} />
          <h2>Analysis Filters</h2>
        </div>
        <button className="btn btn-secondary" onClick={onReset} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      {/* Product Search */}
      <div className="filter-group">
        <label htmlFor="search">Search Products</label>
        <div style={{ position: 'relative' }}>
          <input
            id="search"
            type="text"
            placeholder="Type product name..."
            value={search}
            onChange={handleSearchChange}
            style={{ paddingLeft: '2.5rem' }}
          />
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '0.9rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-dark)'
            }}
          />
        </div>
      </div>

      {/* Date Range Selection */}
      <div className="filter-group">
        <label><Calendar size={12} style={{ marginRight: '4px', verticalAlign: 'text-bottom' }} /> Date Range</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>From</span>
            <input
              type="date"
              value={startDate || ''}
              onChange={(e) => handleDateChange('startDate', e.target.value)}
              style={{ marginTop: '0.2rem' }}
            />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>To</span>
            <input
              type="date"
              value={endDate || ''}
              onChange={(e) => handleDateChange('endDate', e.target.value)}
              style={{ marginTop: '0.2rem' }}
            />
          </div>
        </div>
      </div>

      {/* Category Checkboxes */}
      <div className="filter-group">
        <label>Categories</label>
        <div className="filter-checkbox-list">
          {categories.length === 0 ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dark)' }}>No categories found</span>
          ) : (
            categories.map(cat => (
              <label key={cat} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={category.includes(cat)}
                  onChange={() => handleCheckboxChange('category', cat)}
                />
                <span>{cat}</span>
              </label>
            ))
          )}
        </div>
      </div>

      {/* Region Checkboxes */}
      <div className="filter-group">
        <label>Regions</label>
        <div className="filter-checkbox-list">
          {regions.length === 0 ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dark)' }}>No regions found</span>
          ) : (
            regions.map(reg => (
              <label key={reg} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={region.includes(reg)}
                  onChange={() => handleCheckboxChange('region', reg)}
                />
                <span>{reg}</span>
              </label>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
