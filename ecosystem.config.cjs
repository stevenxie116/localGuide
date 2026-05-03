const path = require("path");

const root = __dirname;

const apps = [
  "gateway",
  "user-service",
  "escort-service",
  "service-booking-service",
  "order-service",
  "payment-service",
  "emergency-service",
  "evaluation-service",
  "data-analysis-service",
  "common-service",
];

module.exports = {
  apps: apps.map((name) => ({
    name: `helpplay-${name}`,
    cwd: root,
    script: path.join("apps", name, "dist", "main.js"),
    instances: 1,
    exec_mode: "fork",
    autorestart: true,
    watch: false,
    max_restarts: 10,
    env: {
      NODE_ENV: "production",
    },
  })),
};