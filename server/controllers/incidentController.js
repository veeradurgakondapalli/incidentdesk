const Incident = require("../models/Incident");

// Only these fields can be set from outside. Blocks sneaky fields like "timeline" or "resolvedAt".
const ALLOWED_FIELDS = [
  "title",
  "description",
  "service",
  "severity",
  "status",
  "owner",
  "postMortem",
];

const pickAllowed = (body) =>
  ALLOWED_FIELDS.reduce((result, field) => {
    if (body[field] !== undefined) result[field] = body[field];
    return result;
  }, {});

// POST /api/incidents
const createIncident = async (req, res, next) => {
  try {
    const incident = await Incident.create(pickAllowed(req.body));
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents?status=Open&severity=High
const getIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.service) filter.service = req.query.service;

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/:id
const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }
    res.json(incident);
  } catch (error) {
    next(error);
  }
};

// PUT /api/incidents/:id
const updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }
    Object.assign(incident, pickAllowed(req.body));
    await incident.save(); // save() runs our validation rules
    res.json(incident);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/incidents/:id
const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }
    res.json({ message: "Incident deleted" });
  } catch (error) {
    next(error);
  }
};
// POST /api/incidents/:id/notes
const addNote = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }
    incident.timeline.push({ message: req.body.message });
    await incident.save(); // validates the note (required, max length)
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/stats
const getStats = async (req, res, next) => {
  try {
    const [result] = await Incident.aggregate([
      {
        $facet: {
          total: [{ $count: "count" }],
          byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
          activeBySeverity: [
            { $match: { status: { $ne: "Resolved" } } },
            { $group: { _id: "$severity", count: { $sum: 1 } } },
          ],
        },
      },
    ]);

    const stats = {
      total: result.total[0] ? result.total[0].count : 0,
      byStatus: { Open: 0, Investigating: 0, Resolved: 0 },
      activeBySeverity: { Low: 0, Medium: 0, High: 0, Critical: 0 },
    };
    result.byStatus.forEach((item) => {
      stats.byStatus[item._id] = item.count;
    });
    result.activeBySeverity.forEach((item) => {
      stats.activeBySeverity[item._id] = item.count;
    });

    res.json(stats);
  } catch (error) {
    next(error);
  }
};
module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addNote,
  getStats,
};