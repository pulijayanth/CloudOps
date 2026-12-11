const mongoose = require('mongoose');
const Deployment = require('../models/Deployment');
const HttpError = require('../middleware/HttpError');

async function listDeployments(filters) {
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.environment) query.environment = filters.environment;
  return Deployment.find(query)
    .populate('deployedBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(100);
}

async function getDeployment(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError('Deployment identifier is invalid.', 400);
  const deployment = await Deployment.findById(id).populate('deployedBy', 'name email');
  if (!deployment) throw new HttpError('Deployment not found.', 404);
  return deployment;
}

async function createDeployment(data, user) {
  return Deployment.create({ ...data, deployedBy: user._id });
}

async function updateDeployment(id, data, user) {
  const deployment = await getDeployment(id);
  const isOwner = deployment.deployedBy._id
    ? deployment.deployedBy._id.equals(user._id)
    : deployment.deployedBy.equals(user._id);
  if (user.role !== 'admin' && !isOwner) {
    throw new HttpError('You can only edit deployments you recorded.', 403);
  }
  if (data.status && data.status !== deployment.status && deployment.status !== 'in_progress') {
    throw new HttpError('A completed deployment cannot change status.', 400);
  }
  Object.assign(deployment, data);
  await deployment.save();
  return deployment;
}

async function deleteDeployment(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError('Deployment identifier is invalid.', 400);
  const deployment = await Deployment.findByIdAndDelete(id);
  if (!deployment) throw new HttpError('Deployment not found.', 404);
}

module.exports = { listDeployments, getDeployment, createDeployment, updateDeployment, deleteDeployment };

