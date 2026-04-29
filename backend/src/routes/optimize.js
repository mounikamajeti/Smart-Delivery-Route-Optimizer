const express = require("express");
const router = express.Router();
const { greedyRoute } = require("../algorithms/greedy");
const { dpRoute } = require("../algorithms/dp");

const AVG_SPEED_KMH = 40; // average delivery vehicle speed
const FUEL_CONSUMPTION_L_PER_KM = 0.08; // liters per km

function computeMetrics(totalDistanceKm) {
  const timeHours = totalDistanceKm / AVG_SPEED_KMH;
  const timeMinutes = Math.round(timeHours * 60);
  const fuelLiters = parseFloat((totalDistanceKm * FUEL_CONSUMPTION_L_PER_KM).toFixed(2));
  const fuelCost = parseFloat((fuelLiters * 95).toFixed(2)); // ₹95/litre approx

  return {
    timeMinutes,
    timeFormatted:
      timeMinutes >= 60
        ? `${Math.floor(timeMinutes / 60)}h ${timeMinutes % 60}m`
        : `${timeMinutes}m`,
    fuelLiters,
    fuelCost,
  };
}

/**
 * POST /api/optimize
 * Body: { locations: [{ id, name, lat, lng }], startIndex?: number }
 * Returns both greedy and DP results side by side.
 */
router.post("/optimize", (req, res) => {
  try {
    const { locations, startIndex = 0 } = req.body;

    if (!locations || !Array.isArray(locations) || locations.length < 2) {
      return res.status(400).json({
        error: "Please provide at least 2 locations.",
      });
    }

    if (locations.length > 15) {
      return res.status(400).json({
        error: "Maximum 15 locations supported for DP. Greedy supports unlimited.",
      });
    }

    // Validate location format
    for (const loc of locations) {
      if (
        loc.lat === undefined ||
        loc.lng === undefined ||
        typeof loc.lat !== "number" ||
        typeof loc.lng !== "number"
      ) {
        return res.status(400).json({
          error: `Invalid location format for "${loc.name || "unknown"}". lat/lng must be numbers.`,
        });
      }
    }

    // Run both algorithms
    const greedyResult = greedyRoute(locations, startIndex);
    const dpResult = dpRoute(locations, startIndex);

    const greedyMetrics = computeMetrics(greedyResult.totalDistance);
    const dpMetrics = computeMetrics(dpResult.totalDistance);

    const improvement =
      greedyResult.totalDistance > 0
        ? parseFloat(
            (
              ((greedyResult.totalDistance - dpResult.totalDistance) /
                greedyResult.totalDistance) *
              100
            ).toFixed(1)
          )
        : 0;

    res.json({
      greedy: {
        ...greedyResult,
        ...greedyMetrics,
        algorithm: "Greedy Nearest Neighbor",
        complexity: "O(n²)",
        description:
          "Selects the nearest unvisited location at each step. Fast but not always optimal.",
      },
      dp: {
        ...dpResult,
        ...dpMetrics,
        algorithm: "Dynamic Programming (Held-Karp)",
        complexity: "O(2ⁿ · n²)",
        description:
          "Evaluates all possible sub-routes using bitmask DP to find the globally optimal path.",
      },
      comparison: {
        greedyDistance: greedyResult.totalDistance,
        dpDistance: dpResult.totalDistance,
        distanceSaved: parseFloat(
          (greedyResult.totalDistance - dpResult.totalDistance).toFixed(3)
        ),
        improvementPercent: improvement,
        fuelSaved: parseFloat(
          (greedyMetrics.fuelLiters - dpMetrics.fuelLiters).toFixed(2)
        ),
        timeSaved: greedyMetrics.timeMinutes - dpMetrics.timeMinutes,
        winner: dpResult.totalDistance <= greedyResult.totalDistance ? "dp" : "greedy",
      },
    });
  } catch (err) {
    console.error("Optimization error:", err);
    res.status(500).json({ error: "Internal server error during optimization." });
  }
});

/**
 * GET /api/sample-locations
 * Returns preset delivery locations for demonstration.
 */
router.get("/sample-locations", (req, res) => {
  const samples = {
    delhi: [
      { id: 1, name: "Depot (Connaught Place)", lat: 28.6315, lng: 77.2167 },
      { id: 2, name: "Karol Bagh", lat: 28.6519, lng: 77.1909 },
      { id: 3, name: "Lajpat Nagar", lat: 28.5677, lng: 77.2432 },
      { id: 4, name: "Rohini", lat: 28.7495, lng: 77.0 },
      { id: 5, name: "Dwarka", lat: 28.5921, lng: 77.0460 },
      { id: 6, name: "Saket", lat: 28.5244, lng: 77.2066 },
    ],
    mumbai: [
      { id: 1, name: "Depot (CST)", lat: 18.9402, lng: 72.8355 },
      { id: 2, name: "Bandra", lat: 19.0596, lng: 72.8295 },
      { id: 3, name: "Andheri", lat: 19.1136, lng: 72.8697 },
      { id: 4, name: "Thane", lat: 19.2183, lng: 72.9781 },
      { id: 5, name: "Navi Mumbai", lat: 19.0330, lng: 73.0297 },
      { id: 6, name: "Borivali", lat: 19.2307, lng: 72.8567 },
    ],
    bangalore: [
      { id: 1, name: "Depot (MG Road)", lat: 12.9716, lng: 77.5946 },
      { id: 2, name: "Koramangala", lat: 12.9352, lng: 77.6245 },
      { id: 3, name: "Whitefield", lat: 12.9698, lng: 77.7500 },
      { id: 4, name: "Yelahanka", lat: 13.1007, lng: 77.5963 },
      { id: 5, name: "Electronic City", lat: 12.8399, lng: 77.6770 },
      { id: 6, name: "Hebbal", lat: 13.0358, lng: 77.5970 },
    ],
  };
  res.json(samples);
});

module.exports = router;
