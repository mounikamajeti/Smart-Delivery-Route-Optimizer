import React from 'react';
import { Truck, RotateCcw } from 'lucide-react';
import './Header.css';

export default function Header({ onReset, hasResult }) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="header-icon">
          <Truck size={22} color="#fff" strokeWidth={2.2} />
        </div>
        <div>
          <h1 className="header-title">Smart Route Optimizer</h1>
          <p className="header-subtitle">Greedy &amp; Dynamic Programming · TSP Solver</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="header-badges">
          <span className="badge badge-primary">Greedy O(n²)</span>
          <span className="badge badge-cyan">DP O(2ⁿ·n²)</span>
        </div>
        {hasResult && (
          <button className="btn btn-ghost btn-sm" onClick={onReset} title="Start over">
            <RotateCcw size={15} /> Reset
          </button>
        )}
      </div>
    </header>
  );
}
