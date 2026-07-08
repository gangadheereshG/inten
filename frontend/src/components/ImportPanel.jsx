import React, { useState, useRef } from 'react';
import { UploadCloud, Database, RefreshCw, Trash2, CheckCircle2, AlertTriangle, FileSpreadsheet } from 'lucide-react';

export default function ImportPanel({ 
  onImportSuccess, 
  activeDb, 
  setActiveDb, 
  addToast 
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const fileInputRef = useRef(null);

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file) => {
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['csv', 'xls', 'xlsx'].includes(ext)) {
      addToast('Invalid file format. Please upload a CSV or Excel file.', 'error');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:5000/api/import/file', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (response.ok) {
        addToast(data.message, 'success');
        setActiveDb(null); // Clear DB active state since we imported a file
        onImportSuccess();
      } else {
        addToast(data.error || 'Failed to parse file', 'error');
      }
    } catch (error) {
      console.error('File upload error:', error);
      addToast('Network error while uploading file.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const connectDatabase = async (type) => {
    setIsConnecting(true);
    try {
      const response = await fetch('http://localhost:5000/api/import/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });

      const data = await response.json();
      if (response.ok) {
        setActiveDb(type);
        addToast(data.message, 'success');
        onImportSuccess();
      } else {
        addToast(data.error || 'Failed to connect database', 'error');
      }
    } catch (error) {
      console.error('Database connection error:', error);
      addToast('Network error while connecting database.', 'error');
    } finally {
      setIsConnecting(false);
    }
  };

  const clearData = async () => {
    if (!window.confirm('Are you sure you want to clear all dashboard data?')) return;
    
    try {
      const response = await fetch('http://localhost:5000/api/transactions/clear', {
        method: 'POST'
      });
      const data = await response.json();
      if (response.ok) {
        setActiveDb(null);
        addToast('Dashboard data cleared.', 'warning');
        onImportSuccess();
      } else {
        addToast(data.error || 'Failed to clear data', 'error');
      }
    } catch (error) {
      console.error('Clear data error:', error);
      addToast('Network error while clearing data.', 'error');
    }
  };

  return (
    <div className="import-section">
      {/* File Upload card */}
      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <UploadCloud size={20} style={{ color: 'var(--color-primary-light)' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Import CSV or Excel</h3>
        </div>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          accept=".csv,.xls,.xlsx" 
          onChange={handleFileChange} 
        />
        
        <div 
          className={`upload-zone ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
        >
          {isUploading ? (
            <>
              <RefreshCw className="upload-icon spinner" size={40} style={{ animation: 'spin 2s linear infinite' }} />
              <p>Parsing dataset...</p>
              <span>Checking columns and rows</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="upload-icon" size={40} />
              <p>Drag & drop sales file, or <strong>browse</strong></p>
              <span>Supports .csv, .xls, .xlsx</span>
            </>
          )}
        </div>
      </div>

      {/* Database connection mock card */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Database size={20} style={{ color: 'var(--color-secondary)' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Database Integrations</h3>
          </div>
          <button className="btn btn-danger" onClick={clearData} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
            <Trash2 size={12} />
            Wipe DB
          </button>
        </div>
        
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Connect to a mock analytical database and ingest multi-region transactional tables.
        </p>

        <div className="db-connector-grid">
          <div 
            className={`db-card ${activeDb === 'ecommerce' ? 'active' : ''}`}
            onClick={() => !isConnecting && connectDatabase('ecommerce')}
          >
            <Database className="db-icon" size={24} />
            <h4>E-Commerce</h4>
            <p>180 orders</p>
          </div>
          <div 
            className={`db-card ${activeDb === 'retail' ? 'active' : ''}`}
            onClick={() => !isConnecting && connectDatabase('retail')}
          >
            <Database className="db-icon" size={24} style={{ color: '#ec4899' }} />
            <h4>Retail Store</h4>
            <p>150 items</p>
          </div>
          <div 
            className={`db-card ${activeDb === 'saas' ? 'active' : ''}`}
            onClick={() => !isConnecting && connectDatabase('saas')}
          >
            <Database className="db-icon" size={24} style={{ color: '#10b981' }} />
            <h4>SaaS Sales</h4>
            <p>100 accounts</p>
          </div>
        </div>
      </div>
    </div>
  );
}
