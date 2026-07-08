import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpDown, Plus, X, Calendar, DollarSign, Package } from 'lucide-react';

export default function TableView({
  transactions,
  total,
  page,
  limit,
  sortBy,
  sortOrder,
  onParamsChange,
  onAddSuccess,
  addToast,
  metadata
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Manual transaction form state
  const [formData, setFormData] = useState({
    product: '',
    category: '',
    region: '',
    sales: '',
    quantity: '1',
    date: new Date().toISOString().split('T')[0]
  });

  const { categories = [], regions = [] } = metadata;

  const handleSort = (column) => {
    const nextOrder = sortBy === column && sortOrder === 'desc' ? 'asc' : 'desc';
    onParamsChange({ sortBy: column, sortOrder: nextOrder });
  };

  const handlePageChange = (newPage) => {
    onParamsChange({ page: newPage });
  };

  const handleLimitChange = (e) => {
    onParamsChange({ limit: parseInt(e.target.value, 10), page: 1 });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.product || !formData.sales) {
      addToast('Please enter product name and sales value.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('http://localhost:5000/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          sales: parseFloat(formData.sales),
          quantity: parseInt(formData.quantity, 10)
        })
      });

      const data = await response.json();
      if (response.ok) {
        addToast(data.message, 'success');
        setIsDrawerOpen(false);
        // Reset form
        setFormData({
          product: '',
          category: categories[0] || 'General',
          region: regions[0] || 'Global',
          sales: '',
          quantity: '1',
          date: new Date().toISOString().split('T')[0]
        });
        onAddSuccess();
      } else {
        addToast(data.error || 'Failed to create transaction', 'error');
      }
    } catch (error) {
      console.error('Submit transaction error:', error);
      addToast('Network error while saving transaction.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDrawer = () => {
    setIsDrawerOpen(true);
    // Autofill selects if metadata is loaded
    setFormData(prev => ({
      ...prev,
      category: prev.category || categories[0] || 'General',
      region: prev.region || regions[0] || 'Global'
    }));
  };

  const totalPages = Math.ceil(total / limit);
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  const getSortIcon = (column) => {
    if (sortBy === column) {
      return <ArrowUpDown size={12} style={{ marginLeft: '4px', color: 'var(--color-primary-light)' }} />;
    }
    return <ArrowUpDown size={12} style={{ marginLeft: '4px', opacity: 0.3 }} />;
  };

  return (
    <div className="glass-card">
      <div className="table-header-area">
        <h3>Transaction Ledger</h3>
        <div className="table-controls">
          <select value={limit} onChange={handleLimitChange} style={{ width: 'auto', padding: '0.4rem 0.8rem' }}>
            <option value={10}>10 rows</option>
            <option value={25}>25 rows</option>
            <option value={50}>50 rows</option>
          </select>
          <button className="btn btn-primary" onClick={openDrawer}>
            <Plus size={16} />
            Record Sale
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        {transactions.length === 0 ? (
          <div className="no-data-card">
            <p style={{ fontWeight: 600 }}>No transaction logs match current filters.</p>
            <p style={{ fontSize: '0.85rem' }}>Upload a sales sheet or connect database seed files to populate.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th onClick={() => handleSort('date')}>Date {getSortIcon('date')}</th>
                <th onClick={() => handleSort('product')}>Product {getSortIcon('product')}</th>
                <th onClick={() => handleSort('category')}>Category {getSortIcon('category')}</th>
                <th onClick={() => handleSort('region')}>Region {getSortIcon('region')}</th>
                <th onClick={() => handleSort('sales')} style={{ textAlign: 'right' }}>Sales {getSortIcon('sales')}</th>
                <th onClick={() => handleSort('quantity')} style={{ textAlign: 'center' }}>Units {getSortIcon('quantity')}</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td style={{ fontFamily: 'monospace' }}>{tx.date}</td>
                  <td style={{ fontWeight: 600 }}>{tx.product}</td>
                  <td>
                    <span className="badge badge-purple">{tx.category}</span>
                  </td>
                  <td>
                    <span className="badge badge-cyan">{tx.region}</span>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'monospace' }}>
                    {formatCurrency(tx.sales)}
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: 'monospace' }}>{tx.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {transactions.length > 0 && (
        <div className="pagination-area">
          <span>
            Showing <strong>{(page - 1) * limit + 1}</strong> to{' '}
            <strong>{Math.min(page * limit, total)}</strong> of <strong>{total}</strong> entries
          </span>
          <div className="pagination-buttons">
            <button
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              style={{ padding: '0.4rem 0.8rem' }}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className="btn btn-secondary"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              style={{ padding: '0.4rem 0.8rem' }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Manual Entry Drawer Panel */}
      {isDrawerOpen && (
        <div className="drawer-backdrop" onClick={() => setIsDrawerOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h3>Add Sale Entry</h3>
              <button className="drawer-close" onClick={() => setIsDrawerOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="form-grid">
              <div>
                <label>Product Name</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    name="product"
                    placeholder="e.g. Premium Soundbar 5.1"
                    value={formData.product}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label>Category</label>
                <select name="category" value={formData.category} onChange={handleFormChange}>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  {categories.length === 0 && <option value="General">General</option>}
                </select>
              </div>

              <div>
                <label>Region</label>
                <select name="region" value={formData.region} onChange={handleFormChange}>
                  {regions.map(reg => (
                    <option key={reg} value={reg}>{reg}</option>
                  ))}
                  {regions.length === 0 && <option value="Global">Global</option>}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label>Revenue ($ USD)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="number"
                      step="0.01"
                      name="sales"
                      placeholder="0.00"
                      value={formData.sales}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleFormChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label>Order Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsDrawerOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Add Sale'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
