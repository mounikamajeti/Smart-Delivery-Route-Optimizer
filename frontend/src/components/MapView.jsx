import React, { useEffect, useState } from 'react';
import {
  MapContainer, TileLayer, Marker, Popup, Polyline, useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

// ─── Fix Leaflet default icon with Vite ──────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ─── Bearing between two [lat,lng] points ────────────────────────────────────
function getBearing(a, b) {
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

// ─── Haversine distance between two [lat,lng] points (km) ───────────────────
function hDist(a, b) {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) *
    Math.cos((b[0] * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Place one arrow every `everyKm` km along the road geometry.
 * Returns [{ pos:[lat,lng], bearing }]
 */
function sampleArrowsByDistance(geometry, everyKm) {
  if (geometry.length < 2 || everyKm <= 0) return [];
  const arrows = [];
  let accumulated = 0;
  let nextThreshold = everyKm;

  for (let i = 1; i < geometry.length; i++) {
    const segDist = hDist(geometry[i - 1], geometry[i]);
    accumulated += segDist;
    if (accumulated >= nextThreshold) {
      const bearing = getBearing(geometry[i - 1], geometry[i]);
      arrows.push({ pos: geometry[i], bearing });
      nextThreshold += everyKm;
    }
  }
  return arrows;
}

/**
 * Map zoom level → arrow spacing in km.
 * At low zoom (zoomed out) arrows are far apart → clean view.
 * At high zoom (zoomed in) arrows are close → detailed guidance.
 */
function spacingForZoom(zoom) {
  if (zoom >= 15) return 0.8;
  if (zoom >= 13) return 2;
  if (zoom >= 11) return 5;
  if (zoom >= 9)  return 10;
  return 20; // very zoomed out — minimal arrows
}

// ─── Fetch actual road geometry from OSRM public API ─────────────────────────
async function fetchRoadGeometry(orderedRoute) {
  // orderedRoute: array of { lat, lng }
  const coordStr = orderedRoute.map(r => `${r.lng},${r.lat}`).join(';');
  const url =
    `https://router.project-osrm.org/route/v1/driving/${coordStr}` +
    `?overview=full&geometries=geojson&steps=false`;

  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`OSRM ${res.status}`);
  const data = await res.json();
  if (!data.routes?.[0]) throw new Error('No route returned');

  // GeoJSON is [lng, lat] — convert to Leaflet [lat, lng]
  return data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function makeDepotIcon() {
  return new L.DivIcon({
    html: `<div class="mk-depot-wrap">
             <div class="mk-depot-pulse"></div>
             <div class="mk-depot"><span>🏠</span></div>
           </div>`,
    className: '', iconSize: [48, 48], iconAnchor: [24, 48], popupAnchor: [0, -52],
  });
}
function makeStopIcon(num, color) {
  return new L.DivIcon({
    html: `<div class="mk-stop" style="--sc:${color};">
             <div class="mk-stop-num">${num}</div>
             <div class="mk-stop-tail"></div>
           </div>`,
    className: '', iconSize: [40, 48], iconAnchor: [20, 48], popupAnchor: [0, -52],
  });
}
function makeArrowIcon(bearing, color) {
  return new L.DivIcon({
    html: `<div class="mk-arrow" style="transform:rotate(${bearing}deg);--ac:${color};"></div>`,
    className: '', iconSize: [24, 24], iconAnchor: [12, 12],
  });
}

// ─── Zoom-aware arrow layer (lives inside MapContainer) ──────────────────────
function ZoomAwareArrows({ geometry, color }) {
  const map  = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());

  useEffect(() => {
    const onZoom = () => setZoom(map.getZoom());
    map.on('zoomend', onZoom);
    return () => map.off('zoomend', onZoom);
  }, [map]);

  const spacing = spacingForZoom(zoom);
  const arrows  = sampleArrowsByDistance(geometry, spacing);

  return arrows.map(({ pos, bearing }, idx) => (
    <Marker
      key={`za-${idx}-${zoom}`}
      position={pos}
      icon={makeArrowIcon(bearing, color)}
      interactive={false}
    />
  ));
}

// ─── Auto-fit bounds ──────────────────────────────────────────────────────────
function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions?.length > 0) {
      map.fitBounds(L.latLngBounds(positions), { padding: [60, 60], maxZoom: 13 });
    }
  }, [positions, map]);
  return null;
}

// ─── Navigation d-pad + zoom overlay ─────────────────────────────────────────
const PAN_STEP = 150;
function NavigationControls() {
  const map = useMap();
  const pan  = (dx, dy) => map.panBy([dx, dy], { animate: true, duration: 0.4 });
  const zoom = (d)       => d > 0 ? map.zoomIn() : map.zoomOut();
  const stop = (e)       => e.stopPropagation();
  return (
    <div className="map-nav-controls" onMouseDown={stop} onTouchStart={stop}>
      <div className="map-nav-pad">
        <button className="nav-btn nav-up"     onClick={() => pan(0, -PAN_STEP)}>▲</button>
        <button className="nav-btn nav-left"   onClick={() => pan(-PAN_STEP, 0)}>◀</button>
        <div    className="nav-center">✛</div>
        <button className="nav-btn nav-right"  onClick={() => pan(PAN_STEP, 0)}>▶</button>
        <button className="nav-btn nav-down"   onClick={() => pan(0, PAN_STEP)}>▼</button>
      </div>
      <div className="map-nav-zoom">
        <button className="nav-btn zoom-in"  onClick={() => zoom(1)}>＋</button>
        <button className="nav-btn zoom-out" onClick={() => zoom(-1)}>－</button>
      </div>
    </div>
  );
}

// ─── Stop colour palette ──────────────────────────────────────────────────────
const STOP_COLORS = [
  '#ef4444','#f97316','#eab308','#22c55e',
  '#06b6d4','#8b5cf6','#ec4899','#14b8a6',
];

// ═════════════════════════════════════════════════════════════════════════════
// Main Component
// ═════════════════════════════════════════════════════════════════════════════
export default function MapView({ locations, activeRoute, activeAlgo }) {
  const center = locations.length > 0
    ? [locations[0].lat, locations[0].lng]
    : [20.5937, 78.9629];

  const lineColor = activeAlgo === 'greedy' ? '#f59e0b' : '#4f46e5';

  // ── Road geometry state ──────────────────────────────────────────────────
  const [roadGeo,      setRoadGeo]      = useState([]);   // [[lat,lng], ...]
  const [roadLoading,  setRoadLoading]  = useState(false);
  const [roadError,    setRoadError]    = useState('');

  // Fetch road geometry from OSRM whenever the active route changes
  useEffect(() => {
    if (!activeRoute?.route || activeRoute.route.length < 2) {
      setRoadGeo([]);
      setRoadError('');
      return;
    }

    let cancelled = false;
    setRoadLoading(true);
    setRoadError('');

    fetchRoadGeometry(activeRoute.route)
      .then(geo => { if (!cancelled) { setRoadGeo(geo); } })
      .catch(err => {
        if (!cancelled) {
          console.warn('OSRM road routing failed, using straight lines:', err.message);
          setRoadError('Road data unavailable — showing direct paths');
          // Fall back: straight lines between route waypoints
          setRoadGeo(activeRoute.route.map(r => [r.lat, r.lng]));
        }
      })
      .finally(() => { if (!cancelled) setRoadLoading(false); });

    return () => { cancelled = true; };
  }, [activeRoute]);

  // ── Derived display data ─────────────────────────────────────────────────
  // Use road geometry if available, else straight-line waypoints
  const displayLine     = roadGeo.length > 1 ? roadGeo
    : (activeRoute?.route?.map(r => [r.lat, r.lng]) ?? []);

  const fitPositions = displayLine.length > 0
    ? displayLine
    : locations.map(l => [l.lat, l.lng]);
  // Arrow rendering is handled by ZoomAwareArrows inside MapContainer

  return (
    <div className="mapview-card card">
      {/* ── Header ── */}
      <div className="mapview-header">
        <div className="mapview-title">
          <span className="mapview-dot" style={{ background: lineColor }} />
          Route Map
          {activeRoute && (
            <span className="badge" style={{
              background: activeAlgo === 'greedy' ? 'var(--accent-bg)' : 'var(--primary-bg)',
              color:      activeAlgo === 'greedy' ? 'var(--accent)'    : 'var(--primary)',
              marginLeft: 8,
            }}>
              {activeAlgo === 'greedy' ? '⚡ Greedy' : '🧠 DP Optimal'}
            </span>
          )}
          {roadLoading && (
            <span className="road-loading-badge">
              <span className="road-spinner" /> Loading road route…
            </span>
          )}
          {roadError && !roadLoading && (
            <span className="road-error-badge" title={roadError}>⚠ Direct path</span>
          )}
          {!roadLoading && !roadError && roadGeo.length > 1 && (
            <span className="road-ok-badge">🛣 Road route</span>
          )}
        </div>
        {activeRoute && (
          <div className="mapview-stats">
            <span>📍 {activeRoute.route?.length - 1} stops</span>
            <span>📏 {activeRoute.totalDistance} km</span>
            <span>⏱ {activeRoute.timeFormatted}</span>
          </div>
        )}
      </div>

      {/* ── Legend ── */}
      {locations.length > 0 && (
        <div className="mapview-legend">
          <div className="mvl-item">
            <span className="mvl-dot depot-dot">🏠</span>
            <span>Depot</span>
          </div>
          {locations.slice(1).map((loc, i) => (
            <div key={loc.id} className="mvl-item">
              <span className="mvl-dot stop-dot"
                style={{ background: STOP_COLORS[i % STOP_COLORS.length] }}>
                {i + 1}
              </span>
              <span className="mvl-name">{loc.name}</span>
            </div>
          ))}
          {displayLine.length > 1 && (
            <div className="mvl-item">
              <span className="mvl-arrow-icon" style={{ color: lineColor }}>➤</span>
              <span>Direction</span>
            </div>
          )}
          <div className="mvl-hint">🖱 Drag · Scroll zoom · Arrow buttons</div>
        </div>
      )}

      {/* ── Map ── */}
      <div className="mapview-container">
        <MapContainer
          center={center}
          zoom={10}
          style={{ width: '100%', height: '100%' }}
          zoomControl={false}
          dragging={true}
          scrollWheelZoom={true}
          doubleClickZoom={true}
          touchZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitBounds positions={fitPositions} />
          <NavigationControls />

          {/* ── Road polyline ── */}
          {displayLine.length > 1 && <>
            {/* White shadow layer */}
            <Polyline positions={displayLine} color="#ffffff" weight={9} opacity={0.6} />
            {/* Coloured road line */}
            <Polyline
              positions={displayLine}
              color={lineColor}
              weight={5}
              opacity={0.95}
              dashArray={activeAlgo === 'greedy' ? '14,8' : undefined}
            />
          </>}

          {/* ── Direction arrows — zoom-aware, auto-thins when zoomed out ── */}
          {displayLine.length > 1 && (
            <ZoomAwareArrows geometry={displayLine} color={lineColor} />
          )}

          {/* ── Location markers ── */}
          {locations.map((loc, i) => (
            <Marker
              key={loc.id}
              position={[loc.lat, loc.lng]}
              icon={i === 0
                ? makeDepotIcon()
                : makeStopIcon(i, STOP_COLORS[(i - 1) % STOP_COLORS.length])
              }
              zIndexOffset={i === 0 ? 1000 : 0}
            >
              <Popup className="custom-popup">
                <div className="map-popup">
                  <div className="map-popup-header" style={{
                    background: i === 0
                      ? 'linear-gradient(135deg,#4f46e5,#06b6d4)'
                      : STOP_COLORS[(i - 1) % STOP_COLORS.length],
                  }}>
                    <span className="map-popup-icon">{i === 0 ? '🏠' : `#${i}`}</span>
                    <span className="map-popup-title">
                      {i === 0 ? 'Depot (Start & End)' : `Delivery Stop ${i}`}
                    </span>
                  </div>
                  <div className="map-popup-body">
                    <strong>{loc.name}</strong>
                    <small>📍 {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}</small>
                    {activeRoute && i > 0 && (
                      <small className="popup-order">
                        Route order:{' '}
                        {activeRoute.route?.findIndex(
                          r => r.lat === loc.lat && r.lng === loc.lng
                        )}
                      </small>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {locations.length === 0 && (
          <div className="mapview-placeholder">
            <span>🗺️</span>
            <p>Add delivery locations to see them on the map</p>
          </div>
        )}
      </div>
    </div>
  );
}
