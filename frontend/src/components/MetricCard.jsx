import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function MetricCard({ title, value, change, isPositive, icon: Icon, subtext, theme = 'primary' }) {
  const hasChange = change !== undefined;
  
  return (
    <div className={`glass-card metric-card ${theme}`}>
      <div className="metric-info">
        <h3>{title}</h3>
        <div className="value">{value}</div>
        {hasChange ? (
          <div className={`subtext ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            <span>{isPositive ? '+' : ''}{change}%</span>
            <span style={{ color: 'var(--text-dark)' }}>{subtext}</span>
          </div>
        ) : (
          <div className="subtext">
            <span>{subtext}</span>
          </div>
        )}
      </div>
      <div className="metric-icon-box">
        {Icon && <Icon size={24} />}
      </div>
    </div>
  );
}
