/**
 * Greedy Nearest Neighbor Algorithm for TSP
 * Always picks the closest unvisited location next.
 * Time Complexity: O(n^2)  |  Space: O(n)
 */

/**
 * Calculate Euclidean distance between two points using lat/lng.
 * Uses Haversine formula for real-world accuracy (km).
 */
function haversineDistance(a, b) {
  const R = 6371; // Earth radius in km
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Run the greedy nearest-neighbor heuristic.
 * @param {Array} locations - Array of { id, name, lat, lng }
 * @param {number} startIndex - Index of the depot/start point (default 0)
 * @returns {Object} { route, totalDistance, steps }
 */
function greedyRoute(locations, startIndex = 0) {
  if (!locations || locations.length === 0) {
    return { route: [], totalDistance: 0, steps: [] };
  }

  const n = locations.length;
  const visited = new Array(n).fill(false);
  const route = [];
  const steps = [];
  let totalDistance = 0;

  let currentIdx = startIndex;
  visited[currentIdx] = true;
  route.push(locations[currentIdx]);

  for (let step = 1; step < n; step++) {
    let nearestIdx = -1;
    let nearestDist = Infinity;

    for (let j = 0; j < n; j++) {
      if (!visited[j]) {
        const dist = haversineDistance(locations[currentIdx], locations[j]);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestIdx = j;
        }
      }
    }

    steps.push({
      from: locations[currentIdx].name,
      to: locations[nearestIdx].name,
      distance: parseFloat(nearestDist.toFixed(3)),
      reason: `Nearest unvisited node (greedy choice)`,
    });

    visited[nearestIdx] = true;
    totalDistance += nearestDist;
    currentIdx = nearestIdx;
    route.push(locations[currentIdx]);
  }

  // Return to start (closed tour)
  const returnDist = haversineDistance(locations[currentIdx], locations[startIndex]);
  steps.push({
    from: locations[currentIdx].name,
    to: locations[startIndex].name,
    distance: parseFloat(returnDist.toFixed(3)),
    reason: "Return to depot",
  });
  totalDistance += returnDist;
  route.push(locations[startIndex]);

  return {
    route,
    totalDistance: parseFloat(totalDistance.toFixed(3)),
    steps,
  };
}

module.exports = { greedyRoute, haversineDistance };
