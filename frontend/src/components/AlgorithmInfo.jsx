import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import './AlgorithmInfo.css';

const algorithms = [
  {
    id: 'greedy',
    name: 'Greedy Algorithm',
    icon: '⚡',
    color: '#f59e0b',
    bg: '#fffbeb',
    badge: 'O(n²)',
    tagline: 'Nearest Neighbor Heuristic',
    description:
      'The Greedy algorithm starts at the depot and always travels to the nearest unvisited delivery stop. It makes the locally optimal choice at each step without considering the global consequence.',
    steps: [
      'Start at the depot (index 0)',
      'Find the nearest unvisited location',
      'Mark it as visited and move there',
      'Repeat until all stops are visited',
      'Return to depot to complete the tour',
    ],
    pros: ['Very fast execution — O(n²)', 'Simple to implement and understand', 'Works well for large datasets'],
    cons: ['Not globally optimal', 'Can miss shorter routes', 'Quality degrades with complex layouts'],
  },
  {
    id: 'dp',
    name: 'Dynamic Programming',
    icon: '🧠',
    color: '#4f46e5',
    bg: '#eef2ff',
    badge: 'O(2ⁿ·n²)',
    tagline: 'Held-Karp Exact Algorithm',
    description:
      'The Held-Karp DP algorithm uses bitmask states to represent visited subsets. It guarantees the globally optimal route by evaluating all possible partial-route combinations and choosing the best.',
    steps: [
      'Build a distance matrix for all location pairs',
      'Initialize dp[{start}][start] = 0',
      'For each visited subset (bitmask), extend to unvisited nodes',
      'Store minimum cost + parent pointer for path reconstruction',
      'Recover the optimal tour by backtracking parents',
    ],
    pros: ['Guarantees the optimal solution', 'Systematic exploration of all sub-routes', 'Uses memoization for efficiency'],
    cons: ['Exponential space & time (2ⁿ)', 'Practical limit ~15 nodes', 'Slower for large inputs'],
  },
];

function AlgoCard({ algo }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ai-card" style={{ '--ac': algo.color, '--ab': algo.bg }}>
      <div className="ai-card-header" onClick={() => setOpen(o => !o)}>
        <div className="ai-card-left">
          <span className="ai-card-emoji">{algo.icon}</span>
          <div>
            <div className="ai-card-name">{algo.name}</div>
            <div className="ai-card-tagline">{algo.tagline}</div>
          </div>
        </div>
        <div className="ai-card-right">
          <span className="badge" style={{ background: algo.bg, color: algo.color }}>{algo.badge}</span>
          <button className="ai-expand">{open ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}</button>
        </div>
      </div>

      {open && (
        <div className="ai-card-body fade-up">
          <p className="ai-desc">{algo.description}</p>

          <div className="ai-steps">
            <div className="ai-steps-title">How It Works</div>
            {algo.steps.map((s, i) => (
              <div key={i} className="ai-step">
                <span className="ai-step-num" style={{ background: algo.color + '20', color: algo.color }}>{i+1}</span>
                {s}
              </div>
            ))}
          </div>

          <div className="ai-proscons">
            <div className="ai-pros">
              <div className="ai-pc-title">✅ Advantages</div>
              {algo.pros.map((p, i) => <div key={i} className="ai-pc-item">{p}</div>)}
            </div>
            <div className="ai-cons">
              <div className="ai-pc-title">⚠️ Limitations</div>
              {algo.cons.map((c, i) => <div key={i} className="ai-pc-item">{c}</div>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AlgorithmInfo() {
  return (
    <div className="ai-root">
      <div className="ai-header">
        <BookOpen size={16} color="var(--primary)"/>
        <span>Algorithm Reference</span>
      </div>
      {algorithms.map(a => <AlgoCard key={a.id} algo={a}/>)}

      <div className="ai-footer">
        <span>💡</span>
        <p>
          DP always finds the shortest route but is computationally expensive for large inputs.
          Greedy is a practical trade-off — fast and usually close to optimal.
        </p>
      </div>
    </div>
  );
}
