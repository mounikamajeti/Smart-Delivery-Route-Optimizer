import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Zap, Map, ChevronDown, Package } from 'lucide-react';
import axios from 'axios';
import './LocationPanel.css';

const API = 'http://localhost:5000/api';

const CITY_LABELS = { delhi: '🏛 Delhi', mumbai: '🌊 Mumbai', bangalore: '🌿 Bangalore' };

export default function LocationPanel({
  locations, setLocations, onOptimize, loading, error,
  hasResult, onReset, activeTab, setActiveTab,
}) {
  const [name, setName]   = useState('');
  const [lat,  setLat]    = useState('');
  const [lng,  setLng]    = useState('');
  const [loadingDemo, setLoadingDemo] = useState(false);

  const addLocation = () => {
    const trimName = name.trim();
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);
    if (!trimName || isNaN(parsedLat) || isNaN(parsedLng)) return;
    if (parsedLat < -90 || parsedLat > 90 || parsedLng < -180 || parsedLng > 180) return;

    setLocations(prev => [...prev, {
      id: Date.now(),
      name: trimName,
      lat: parsedLat,
      lng: parsedLng,
    }]);
    setName(''); setLat(''); setLng('');
  };

  const removeLocation = (id) => setLocations(prev => prev.filter(l => l.id !== id));

  const loadDemo = async (city) => {
    setLoadingDemo(true);
    try {
      const { data } = await axios.get(`${API}/sample-locations`);
      setLocations(data[city]);
    } catch {
      // fallback hardcoded
    } finally { setLoadingDemo(false); }
  };

  const clearAll = () => { setLocations([]); };

  return (
    <div className="lp-root fade-up">
      {/* Tab bar */}
      <div className="lp-tabs">
        <button
          className={`lp-tab ${activeTab === 'setup' ? 'active' : ''}`}
          onClick={() => setActiveTab('setup')}
        ><Map size={14}/> Setup</button>
        {hasResult && (
          <button
            className={`lp-tab ${activeTab === 'results' ? 'active' : ''}`}
            onClick={() => setActiveTab('results')}
          ><Zap size={14}/> Results</button>
        )}
      </div>

      {activeTab === 'setup' && (
        <>
          {/* Demo city loader */}
          <div className="lp-section">
            <p className="lp-label">Quick Demo Cities</p>
            <div className="lp-demo-grid">
              {Object.entries(CITY_LABELS).map(([key, label]) => (
                <button
                  key={key}
                  className="btn btn-ghost btn-sm lp-demo-btn"
                  onClick={() => loadDemo(key)}
                  disabled={loadingDemo}
                >{label}</button>
              ))}
            </div>
          </div>

          <div className="divider" />

          {/* Manual add form */}
          <div className="lp-section">
            <p className="lp-label">Add Location</p>
            <div className="lp-form">
              <input
                className="input"
                placeholder="Location name (e.g. Koramangala)"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addLocation()}
              />
              <div className="lp-coords">
                <input className="input" placeholder="Latitude" value={lat}
                  onChange={e => setLat(e.target.value)} type="number" step="any" />
                <input className="input" placeholder="Longitude" value={lng}
                  onChange={e => setLng(e.target.value)} type="number" step="any" />
              </div>
              <button
                className="btn btn-secondary"
                onClick={addLocation}
                disabled={!name.trim() || !lat || !lng}
              ><Plus size={16}/> Add Location</button>
            </div>
          </div>

          <div className="divider" />

          {/* Location list */}
          <div className="lp-section lp-list-section">
            <div className="lp-list-header">
              <p className="lp-label">
                <Package size={14}/> Delivery Stops
                <span className="badge badge-primary" style={{marginLeft:8}}>{locations.length}</span>
              </p>
              {locations.length > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={clearAll}>
                  <Trash2 size={13}/> Clear
                </button>
              )}
            </div>

            {locations.length === 0 ? (
              <div className="lp-empty">
                <MapPin size={32} className="lp-empty-icon" />
                <p>No locations added yet.</p>
                <p>Use a demo city or add locations manually.</p>
              </div>
            ) : (
              <ul className="lp-list">
                {locations.map((loc, i) => (
                  <li key={loc.id} className="lp-item slide-in">
                    <div className={`lp-item-dot ${i === 0 ? 'depot' : ''}`}>
                      {i === 0 ? '🏠' : i}
                    </div>
                    <div className="lp-item-info">
                      <span className="lp-item-name">{loc.name}</span>
                      <span className="lp-item-coords">{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}</span>
                    </div>
                    <button className="lp-remove" onClick={() => removeLocation(loc.id)} title="Remove">
                      <Trash2 size={14}/>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Error */}
          {error && <div className="lp-error"><span>⚠️</span> {error}</div>}

          {/* Optimize button */}
          <button
            className="btn btn-primary btn-lg lp-optimize-btn"
            onClick={onOptimize}
            disabled={loading || locations.length < 2}
          >
            {loading
              ? <><div className="spinner" style={{width:18,height:18}}/> Optimizing...</>
              : <><Zap size={18}/> Optimize Route</>
            }
          </button>
          {locations.length < 2 && (
            <p className="lp-hint">Add at least 2 locations to optimize</p>
          )}
        </>
      )}
    </div>
  );
}
