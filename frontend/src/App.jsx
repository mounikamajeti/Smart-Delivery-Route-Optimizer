import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import LocationPanel from './components/LocationPanel';
import MapView from './components/MapView';
import ResultsPanel from './components/ResultsPanel';
import AlgorithmInfo from './components/AlgorithmInfo';
import axios from 'axios';
import './App.css';

const API = 'http://localhost:5000/api';

export default function App() {
  const [locations, setLocations] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeAlgo, setActiveAlgo] = useState('dp'); // 'greedy' | 'dp'
  const [activeTab, setActiveTab] = useState('setup'); // 'setup' | 'results'

  const handleOptimize = useCallback(async () => {
    if (locations.length < 2) {
      setError('Please add at least 2 delivery locations.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/optimize`, { locations, startIndex: 0 });
      setResult(data);
      setActiveTab('results');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to connect to server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [locations]);

  const handleReset = () => {
    setResult(null);
    setLocations([]);
    setError('');
    setActiveTab('setup');
  };

  const activeRoute = result
    ? (activeAlgo === 'greedy' ? result.greedy : result.dp)
    : null;

  return (
    <div className="app-layout">
      <Header onReset={handleReset} hasResult={!!result} />

      <main className="app-main">
        {/* Left sidebar */}
        <aside className="app-sidebar">
          <LocationPanel
            locations={locations}
            setLocations={setLocations}
            onOptimize={handleOptimize}
            loading={loading}
            error={error}
            hasResult={!!result}
            onReset={handleReset}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
          {result && (
            <ResultsPanel
              result={result}
              activeAlgo={activeAlgo}
              setActiveAlgo={setActiveAlgo}
              activeTab={activeTab}
            />
          )}
        </aside>

        {/* Map + info */}
        <section className="app-content">
          <MapView
            locations={locations}
            activeRoute={activeRoute}
            activeAlgo={activeAlgo}
          />
          <AlgorithmInfo />
        </section>
      </main>
    </div>
  );
}
