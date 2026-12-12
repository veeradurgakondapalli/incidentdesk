const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();
const mongoose = require("mongoose");
const Incident = require("./models/Incident");

const samples = [
  {
    title: "Login API returning 500 errors",
    service: "Auth",
    severity: "Critical",
    status: "Investigating",
    owner: "Priya",
    description: "Users cannot log in since 10:05 AM",
  },
  {
    title: "Checkout page loading slowly",
    service: "Payments",
    severity: "High",
    status: "Open",
    owner: "",
    description: "Checkout takes over 8 seconds",
  },
  {
    title: "Email notifications delayed",
    service: "Notifications",
    severity: "Medium",
    status: "Open",
    owner: "Ravi",
    description: "Queue backlog growing",
  },
  {
    title: "Dashboard chart colors wrong",
    service: "Frontend",
    severity: "Low",
    status: "Open",
    owner: "",
    description: "Minor visual issue",
  },
  {
    title: "Database connection pool exhausted",
    service: "Database",
    severity: "Critical",
    status: "Resolved",
    owner: "Priya",
    description: "API timeouts across services",
    postMortem:
      "Connection pool was too small for peak traffic. Increased the limit and added an alert for pool usage.",
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    for (const data of samples) {
      await Incident.create(data);
    }
    console.log(`Added ${samples.length} sample incidents`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seed();