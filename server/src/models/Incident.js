const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, enum: ['created', 'updated', 'status_changed'], required: true },
  fromStatus: { type: String },
  toStatus: { type: String },
}, { timestamps: { createdAt: true, updatedAt: false } });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  service: { type: String, required: true, trim: true, maxlength: 120 },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium', required: true },
  status: { type: String, enum: ['open', 'in_progress', 'resolved', 'closed'], default: 'open', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activities: { type: [activitySchema], default: [] },
}, { timestamps: true });

incidentSchema.index({ createdBy: 1, createdAt: -1 });
incidentSchema.index({ assignedTo: 1, createdAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
