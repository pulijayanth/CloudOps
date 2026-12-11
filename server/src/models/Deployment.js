const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema({
  service: { type: String, required: true, trim: true, maxlength: 120 },
  version: { type: String, required: true, trim: true, maxlength: 80 },
  environment: { type: String, enum: ['development', 'staging', 'production'], required: true },
  status: { type: String, enum: ['in_progress', 'successful', 'failed'], required: true },
  commitHash: { type: String, trim: true, maxlength: 64, default: '' },
  notes: { type: String, trim: true, maxlength: 2000, default: '' },
  failureReason: { type: String, trim: true, maxlength: 2000, default: '' },
  deployedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

deploymentSchema.index({ environment: 1, createdAt: -1 });
deploymentSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Deployment', deploymentSchema);
