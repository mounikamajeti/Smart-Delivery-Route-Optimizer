# 🚚 Smart Delivery Route Optimizer

> A full-stack web application that finds the most efficient delivery route using **Greedy** and **Dynamic Programming** algorithms, with real-road visualization powered by OpenStreetMap + OSRM.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Algorithms](#algorithms)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)
- [How It Works](#how-it-works)
- [Limitations](#limitations)

---

## Overview

The **Smart Delivery Route Optimizer** solves the **Travelling Salesman Problem (TSP)** for real-world delivery scenarios (e-commerce, food delivery, logistics). It accepts multiple delivery locations and computes the optimal order to visit all stops while minimizing:

- 📏 Total travel distance (km)
- ⏱ Estimated delivery time
- ⛽ Fuel consumption & cost (₹)

Two algorithms run in parallel and their results are compared side-by-side so users can understand the trade-off between **speed** and **optimality**.

---

## Features

- ⚡ **Greedy Algorithm** — Nearest Neighbor heuristic, O(n²) time
- 🧠 **Dynamic Programming** — Held-Karp exact solver, O(2ⁿ·n²) time
- 🗺 **Real Road Routing** — Routes follow actual roads via OSRM public API
- 🏙 **Demo Cities** — One-click load for Delhi, Mumbai, Bangalore
- 📍 **Custom Locations** — Add your own stops by name + lat/lng
- 🔀 **Algorithm Comparison** — Toggle between Greedy/DP routes on the same map
- 📊 **Metrics Panel** — Distance, time, fuel usage, cost, stops count
- 🟢 **Savings Banner** — Shows how much DP improves over Greedy
- 🧭 **Zoom-Aware Arrows** — Direction arrows thin out when zoomed out, densify when zoomed in
- 🕹 **Map D-Pad Controls** — Arrow buttons to pan the map in any direction
- 🎨 **Light Theme UI** — Clean, modern design with glassmorphism and smooth animations
- 📖 **Algorithm Reference** — Expandable cards explaining how each algorithm works

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite |
| **Map** | Leaflet + react-leaflet |
| **Road Routing** | OSRM Public API (free, no key needed) |
| **Charts / Icons** | lucide-react, recharts |
| **HTTP Client** | Axios |
| **Backend** | Node.js + Express |
| **Styling** | Vanilla CSS (custom design system) |
| **Fonts** | Inter + Space Grotesk (Google Fonts) |

---

## Algorithms

### ⚡ Greedy — Nearest Neighbor

```
Start at depot
Repeat until all stops visited:
  → Move to the nearest unvisited stop
Return to depot
```

- **Time Complexity:** O(n²)
- **Space Complexity:** O(n)
- **Pros:** Very fast, works for any number of stops
- **Cons:** Not globally optimal — can miss shorter routes

---

### 🧠 Dynamic Programming — Held-Karp

```
Build distance matrix for all pairs
dp[mask][i] = min cost to visit all nodes in 'mask', ending at i
For each bitmask state, extend to unvisited nodes
Backtrack parent pointers to reconstruct the optimal path
```

- **Time Complexity:** O(2ⁿ · n²)
- **Space Complexity:** O(2ⁿ · n)
- **Pros:** Guaranteed globally optimal solution
- **Cons:** Exponential — practical limit ~15 locations

Both use the **Haversine formula** for accurate great-circle distances between lat/lng coordinates.

---

## Project Structure

```
Project/
├── backend/                          # Node.js + Express API
│   ├── src/
│   │   ├── algorithms/
│   │   │   ├── greedy.js             # Nearest Neighbor TSP
│   │   │   └── dp.js                 # Held-Karp DP TSP
│   │   └── routes/
│   │       └── optimize.js           # REST endpoints + metrics
│   ├── server.js                     # Express server entry
│   └── package.json
│
└── frontend/                         # React + Vite app
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Header.jsx / .css      # Top navigation bar
    │   │   ├── LocationPanel.jsx/.css # Add/manage delivery stops
    │   │   ├── MapView.jsx / .css     # Interactive Leaflet map
    │   │   ├── ResultsPanel.jsx/.css  # Metrics + route steps
    │   │   └── AlgorithmInfo.jsx/.css # Expandable algorithm cards
    │   ├── App.jsx / App.css          # Root layout + state
    │   ├── main.jsx                   # React entry point
    │   └── index.css                  # Global design system
    ├── index.html
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18 or later
- npm v9 or later

---

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/smart-route-optimizer.git
cd smart-route-optimizer
```

---

### 2. Start the Backend

```bash
cd backend
npm install
npm start
```

Backend runs at **http://localhost:5000**

---

### 3. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

### 4. Open the App

Visit **http://localhost:5173** in your browser.

---

## API Reference

Base URL: `http://localhost:5000/api`

---

### `POST /optimize`

Runs both Greedy and DP algorithms and returns comparison results.

**Request Body:**
```json
{
  "locations": [
    { "id": 1, "name": "Depot (MG Road)", "lat": 12.9716, "lng": 77.5946 },
    { "id": 2, "name": "Koramangala",     "lat": 12.9352, "lng": 77.6245 },
    { "id": 3, "name": "Whitefield",      "lat": 12.9698, "lng": 77.7500 }
  ],
  "startIndex": 0
}
```

**Response:**
```json
{
  "greedy": {
    "algorithm": "Greedy Nearest Neighbor",
    "route": [...],
    "totalDistance": 79.715,
    "timeFormatted": "2h 0m",
    "fuelLiters": 6.38,
    "fuelCost": 605.86,
    "steps": [...]
  },
  "dp": {
    "algorithm": "Dynamic Programming (Held-Karp)",
    "route": [...],
    "totalDistance": 70.158,
    "timeFormatted": "1h 45m",
    "fuelLiters": 5.61,
    "fuelCost": 532.95,
    "steps": [...]
  },
  "comparison": {
    "distanceSaved": 9.557,
    "improvementPercent": 12.0,
    "fuelSaved": 0.77,
    "timeSaved": 15,
    "winner": "dp"
  }
}
```

---

### `GET /sample-locations`

Returns preset delivery stops for Delhi, Mumbai, and Bangalore.

**Response:**
```json
{
  "delhi": [...],
  "mumbai": [...],
  "bangalore": [...]
}
```

---

## How It Works

```
User adds locations
        ↓
POST /api/optimize (backend)
        ↓
┌───────────────────────┐
│  Greedy Algorithm     │  → nearest neighbor, O(n²)
│  DP Algorithm         │  → Held-Karp bitmask, O(2ⁿ·n²)
└───────────────────────┘
        ↓
Metrics computed (distance, time, fuel, cost)
        ↓
Frontend receives both results
        ↓
OSRM API called → real road geometry fetched
        ↓
Map renders road-following polyline
        ↓
ZoomAwareArrows renders direction arrows
(sparse when zoomed out, dense when zoomed in)
```

---

## Limitations

| Constraint | Detail |
|---|---|
| DP location limit | Max **15 locations** (exponential complexity) |
| Greedy | Unlimited locations but not always optimal |
| OSRM | Uses free public server — may be slow or unavailable |
| Distance metric | Haversine (straight-line km), not road km for algorithm |
| No persistence | Locations are not saved between sessions |

---

## License

MIT License — free to use, modify, and distribute.

---

## Author

Developed as a **Semester 4 — Coding Skills** project demonstrating algorithm design applied to real-world logistics optimization.

> **Algorithms used:** Greedy Nearest Neighbor · Held-Karp Dynamic Programming  
> **Data:** OpenStreetMap · OSRM Routing Engine
