const mongoose = require("mongoose");

const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Open", "Investigating", "Resolved"];

const noteSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: [true, "Note message is required"],
      trim: true,
      maxlength: [500, "Note cannot exceed 500 characters"],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    service: {
      type: String,
      required: [true, "Service is required"],
      trim: true,
    },
    severity: {
      type: String,
      required: [true, "Severity is required"],
      enum: { values: SEVERITIES, message: "Severity must be Low, Medium, High or Critical" },
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: "Status must be Open, Investigating or Resolved" },
      default: "Open",
    },
    owner: { type: String, trim: true, default: "" },
    timeline: [noteSchema],
    postMortem: { type: String, trim: true, default: "" },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Business rules that depend on status
incidentSchema.pre("validate", function () {
  if (this.status === "Resolved") {
    if (!this.postMortem) {
      this.invalidate("postMortem", "Post-mortem is required to resolve an incident");
    }
    if (!this.resolvedAt) {
      this.resolvedAt = new Date();
    }
  } else {
    this.resolvedAt = null;
  }
});

module.exports = mongoose.model("Incident", incidentSchema);
module.exports.SEVERITIES = SEVERITIES;
module.exports.STATUSES = STATUSES;