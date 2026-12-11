const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const User = require('../models/User');
const HttpError = require('../middleware/HttpError');
const { assertStatusTransition } = require('../validators/incidentValidators');

function visibleTo(user) {
  return user.role === 'admin' ? {} : { $or: [{ createdBy: user._id }, { assignedTo: user._id }] };
}

async function listIncidents(user, filters) {
  const query = { ...visibleTo(user) };
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  return Incident.find(query)
    .populate('createdBy', 'name email')
    .populate('assignedTo', 'name email')
    .sort({ createdAt: -1 })
    .limit(100);
}

async function getIncident(id, user) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError('Incident identifier is invalid.', 400);
  const incident = await Incident.findOne({ _id: id, ...visibleTo(user) })
    .populate('createdBy', 'name email')
    .populate('assignedTo', 'name email')
    .populate('activities.actor', 'name email');
  if (!incident) throw new HttpError('Incident not found.', 404);
  return incident;
}

async function createIncident(data, user) {
  if (data.assignedTo && !(await User.exists({ _id: data.assignedTo, role: 'developer' }))) {
    throw new HttpError('Assigned user was not found.', 404);
  }
  return Incident.create({
    ...data,
    createdBy: user._id,
    activities: [{ actor: user._id, action: 'created', toStatus: data.status || 'open' }],
  });
}

async function updateIncident(id, data, user) {
  const incident = await getIncident(id, user);
  if (data.assignedTo !== undefined && user.role !== 'admin') {
    throw new HttpError('Only admins can change incident assignment.', 403);
  }
  if (data.assignedTo && !(await User.exists({ _id: data.assignedTo, role: 'developer' }))) {
    throw new HttpError('Assigned user was not found.', 404);
  }
  const fromStatus = incident.status;
  if (data.status) assertStatusTransition(fromStatus, data.status, user.role);
  Object.assign(incident, data);
  const changedStatus = data.status && fromStatus !== data.status;
  incident.activities.push({
    actor: user._id,
    action: changedStatus ? 'status_changed' : 'updated',
    ...(changedStatus ? { fromStatus, toStatus: data.status } : {}),
  });
  await incident.save();
  return incident;
}

async function deleteIncident(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError('Incident identifier is invalid.', 400);
  const incident = await Incident.findByIdAndDelete(id);
  if (!incident) throw new HttpError('Incident not found.', 404);
}

module.exports = { listIncidents, getIncident, createIncident, updateIncident, deleteIncident };
