import React, { useState } from 'react';
import { CheckCircle, ChevronDown, ChevronUp, ArrowRight, Fuel, Clock, Map, TrendingDown, Award } from 'lucide-react';
import './ResultsPanel.css';

function MetricBox({ icon, label, value, sub, color }) {
  return (
    <div className="rp-metric" style={{ '--mc': color }}>
      <div className="rp-metric-icon">{icon}</div>
      <div>
        <div className="rp-metric-value">{value}</div>
        <div className="rp-metric-label">{label}</div>
        {sub && <div className="rp-metric-sub">{sub}</div>}
      </div>
    </div>
  );
}

function RouteSteps({ steps, color }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? steps : steps.slice(0, 3);
  return (
    <div className="rp-steps">
      {shown.map((s, i) => (
        <div key={i} className="rp-step slide-in" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="rp-step-num" style={{ background: color + '20', color }}>{i + 1}</div>
          <div className="rp-step-body">
            <div className="rp-step-route">
              <span>{s.from}</span>
              <ArrowRight size={12} className="rp-arrow" />
              <span>{s.to}</span>
            </div>
            <div className="rp-step-meta">
              <span>📏 {s.distance} km</span>
              <span className="rp-step-reason">{s.reason}</span>
            </div>
          </div>
        </div>
      ))}
      {steps.length > 3 && (
        <button className="rp-expand-btn" onClick={() => setExpanded(e => !e)}>
          {expanded ? <><ChevronUp size={14}/> Show less</> : <><ChevronDown size={14}/> Show {steps.length - 3} more steps</>}
        </button>
      )}
    </div>
  );
}

export default function ResultsPanel({ result, activeAlgo, setActiveAlgo }) {
  const { greedy, dp, comparison } = result;
  const current = activeAlgo === 'greedy' ? greedy : dp;
  const color    = activeAlgo === 'greedy' ? '#f59e0b' : '#4f46e5';

  return (
    <div className="rp-root fade-up">
      {/* Algorithm Toggle */}
      <div className="rp-toggle">
        <button
          className={`rp-toggle-btn ${activeAlgo === 'greedy' ? 'active-greedy' : ''}`}
          onClick={() => setActiveAlgo('greedy')}
        >
          <span className="rp-toggle-icon">⚡</span>
          <span>Greedy</span>
          {comparison.winner === 'greedy' && <Award size={12} className="rp-winner-icon"/>}
        </button>
        <button
          className={`rp-toggle-btn ${activeAlgo === 'dp' ? 'active-dp' : ''}`}
          onClick={() => setActiveAlgo('dp')}
        >
          <span className="rp-toggle-icon">🧠</span>
          <span>DP Optimal</span>
          {comparison.winner === 'dp' && <Award size={12} className="rp-winner-icon"/>}
        </button>
      </div>

      {/* Metrics */}
      <div className="rp-metrics-grid">
        <MetricBox
          icon={<Map size={18}/>} label="Total Distance"
          value={`${current.totalDistance} km`} color={color}
        />
        <MetricBox
          icon={<Clock size={18}/>} label="Est. Time"
          value={current.timeFormatted} color={color}
        />
        <MetricBox
          icon={<Fuel size={18}/>} label="Fuel Used"
          value={`${current.fuelLiters} L`} sub={`≈ ₹${current.fuelCost}`} color={color}
        />
        <MetricBox
          icon={<TrendingDown size={18}/>} label="Stops"
          value={current.route?.length - 1 || 0} color={color}
        />
      </div>

      {/* Comparison Banner */}
      {comparison.distanceSaved > 0 && (
        <div className="rp-comparison">
          <CheckCircle size={16} color="var(--success)"/>
          <div>
            <strong>DP saves {comparison.distanceSaved} km</strong>
            <span> ({comparison.improvementPercent}% shorter than Greedy)</span>
            <div className="rp-comparison-sub">
              Fuel saved: {comparison.fuelSaved} L · Time saved: {comparison.timeSaved} min
            </div>
          </div>
        </div>
      )}

      {/* Route steps */}
      <div className="rp-section-title">Route Steps</div>
      <RouteSteps steps={current.steps || []} color={color} />
    </div>
  );
}
