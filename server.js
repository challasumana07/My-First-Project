const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.json());

/* ---------------- MOCK RAW TRAFFIC DATA ---------------- */
let intersections = [
  {
    id: 1,
    name: "Central Junction",
    gps: [12.9716, 77.5946],
    roadLengthKm: 1,
    vehicleCount: 10,
    accident: false,
    roadClosed: false
  },
  {
    id: 2,
    name: "Market Road",
    gps: [12.9750, 77.6050],
    roadLengthKm: 1.2,
    vehicleCount: 28,
    accident: true,
    roadClosed: false
  },
  {
    id: 3,
    name: "Ring Road",
    gps: [12.9650, 77.5800],
    roadLengthKm: 2,
    vehicleCount: 55,
    accident: false,
    roadClosed: false
  }
];

/* ---------------- LOGIC FUNCTIONS ---------------- */
function calculateDensity(vehicleCount, roadLengthKm) {
  return Number((vehicleCount / roadLengthKm).toFixed(2));
}

function classifyTraffic(density) {
  if (density <= 12) return "Low Traffic";
  if (density <= 30) return "Moderate Traffic";
  if (density <= 55) return "High Traffic";
  return "Severe Congestion";
}

function decideSignal(trafficLevel) {
  if (trafficLevel === "Low Traffic") return "red";
  if (trafficLevel === "Moderate Traffic") return "yellow";
  return "green";
}

/* ---------------- ROUTES ---------------- */

/* Health Check */
app.get("/", (req, res) => {
  res.json({ message: "Smart Traffic Backend is Running" });
});

/* 🚦 Live Traffic Signal Map */
app.get("/traffic-map", (req, res) => {
  const response = intersections.map(i => {
    // simulate live data
    i.vehicleCount = Math.floor(Math.random() * 70) + 5;

    const density = calculateDensity(i.vehicleCount, i.roadLengthKm);
    const trafficLevel = classifyTraffic(density);
    const signal = decideSignal(trafficLevel);

    return {
      id: i.id,
      name: i.name,
      gps: i.gps,
      vehicleCount: i.vehicleCount,
      vehicleDensityPerKm: density,
      trafficLevel,
      signal,
      accident: i.accident,
      roadClosed: i.roadClosed
    };
  });

  res.json(response);
});

/* 🛣️ Route Suggestion (FROM → TO) */
app.get("/route", (req, res) => {
  const { from, to } = req.query;

  if (!from || !to) {
    return res.status(400).json({
      error: "Please provide both from and to addresses"
    });
  }

  let alerts = [];

  intersections.forEach(i => {
    const density = calculateDensity(i.vehicleCount, i.roadLengthKm);
    const trafficLevel = classifyTraffic(density);

    if (trafficLevel === "High Traffic" || trafficLevel === "Severe Congestion") {
      alerts.push(`Avoid ${i.name} (${trafficLevel})`);
    }
    if (i.accident) alerts.push(`Accident reported at ${i.name}`);
    if (i.roadClosed) alerts.push(`Road closed at ${i.name}`);
  });

  if (alerts.length === 0) {
    alerts.push("Route is clear with low traffic");
  }

  res.json({
    from,
    to,
    recommendations: alerts,
    estimatedTime: "20 minutes"
  });
});

/* ---------------- SERVER START ---------------- */
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
