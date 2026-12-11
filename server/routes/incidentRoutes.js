const express = require("express");
const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addNote,
  getStats,
} = require("../controllers/incidentController");

const router = express.Router();

// Must come BEFORE "/:id", otherwise "stats" is treated as an id
router.get("/stats", getStats);

router.route("/").post(createIncident).get(getIncidents);

router
  .route("/:id")
  .get(getIncidentById)
  .put(updateIncident)
  .delete(deleteIncident);

router.post("/:id/notes", addNote);

module.exports = router;