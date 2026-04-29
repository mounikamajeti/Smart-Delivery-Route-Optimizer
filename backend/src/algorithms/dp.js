/**
 * Dynamic Programming (Held-Karp) Algorithm for TSP
 * Finds the globally optimal route using bitmask DP.
 * Time Complexity: O(2^n * n^2)  |  Space: O(2^n * n)
 * Practical limit: ~15 nodes
 */

const { haversineDistance } = require("./greedy");

/**
 * Build a distance matrix for all node pairs.
 */
function buildDistanceMatrix(locations) {
  const n = locations.length;
  const dist = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        dist[i][j] = haversineDistance(locations[i], locations[j]);
      }
    }
  }
  return dist;
}

/**
 * Held-Karp DP TSP solver.
 * @param {Array} locations - Array of { id, name, lat, lng }
 * @param {number} startIndex - Depot index
 * @returns {Object} { route, totalDistance, steps, dpTable }
 */
function dpRoute(locations, startIndex = 0) {
  if (!locations || locations.length === 0) {
    return { route: [], totalDistance: 0, steps: [], dpTable: [] };
  }

  // For very large inputs fall back gracefully
  if (locations.length > 15) {
    return {
      route: [],
      totalDistance: 0,
      steps: [],
      error: "DP solver supports up to 15 locations. Try Greedy for larger sets.",
    };
  }

  const n = locations.length;

  if (n === 1) {
    return {
      route: [locations[0], locations[0]],
      totalDistance: 0,
      steps: [{ from: locations[0].name, to: locations[0].name, distance: 0, reason: "Single location" }],
      dpTable: [],
    };
  }

  const dist = buildDistanceMatrix(locations);
  const FULL_MASK = (1 << n) - 1;

  // dp[mask][i] = min cost to visit all nodes in mask, ending at i, starting from startIndex
  const dp = Array.from({ length: 1 << n }, () => new Array(n).fill(Infinity));
  const parent = Array.from({ length: 1 << n }, () => new Array(n).fill(-1));

  dp[1 << startIndex][startIndex] = 0;

  for (let mask = 0; mask <= FULL_MASK; mask++) {
    // Only process masks that include the start
    if (!(mask & (1 << startIndex))) continue;

    for (let u = 0; u < n; u++) {
      if (!(mask & (1 << u))) continue;
      if (dp[mask][u] === Infinity) continue;

      for (let v = 0; v < n; v++) {
        if (mask & (1 << v)) continue; // already visited
        const newMask = mask | (1 << v);
        const newCost = dp[mask][u] + dist[u][v];
        if (newCost < dp[newMask][v]) {
          dp[newMask][v] = newCost;
          parent[newMask][v] = u;
        }
      }
    }
  }

  // Find best last node before returning to start
  let bestCost = Infinity;
  let lastNode = -1;
  for (let u = 0; u < n; u++) {
    if (u === startIndex) continue;
    const cost = dp[FULL_MASK][u] + dist[u][startIndex];
    if (cost < bestCost) {
      bestCost = cost;
      lastNode = u;
    }
  }

  // Reconstruct path
  const pathNodes = [];
  let mask = FULL_MASK;
  let cur = lastNode;

  while (cur !== -1) {
    pathNodes.unshift(cur);
    const prev = parent[mask][cur];
    mask ^= 1 << cur;
    cur = prev;
  }
  pathNodes.push(startIndex); // return to depot

  // Build route and steps
  const route = pathNodes.map((i) => locations[i]);
  const steps = [];
  for (let s = 0; s < pathNodes.length - 1; s++) {
    const fromIdx = pathNodes[s];
    const toIdx = pathNodes[s + 1];
    steps.push({
      from: locations[fromIdx].name,
      to: locations[toIdx].name,
      distance: parseFloat(dist[fromIdx][toIdx].toFixed(3)),
      reason:
        s === pathNodes.length - 2
          ? "Return to depot (DP optimal)"
          : "DP optimal sub-path",
    });
  }

  // Expose a small portion of dp table for educational display
  const dpTable = [];
  for (let mask = 0; mask <= Math.min(FULL_MASK, 15); mask++) {
    for (let i = 0; i < n; i++) {
      if (dp[mask][i] !== Infinity) {
        dpTable.push({
          mask: mask.toString(2).padStart(n, "0"),
          node: locations[i].name,
          cost: parseFloat(dp[mask][i].toFixed(3)),
        });
      }
    }
  }

  return {
    route,
    totalDistance: parseFloat(bestCost.toFixed(3)),
    steps,
    dpTable,
  };
}

module.exports = { dpRoute, buildDistanceMatrix };
