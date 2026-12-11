const asyncHandler = require('../middleware/asyncHandler');
const HttpError = require('../middleware/HttpError');
const deploymentService = require('../services/deploymentService');
const { normalizeDeploymentInput, environments, statuses } = require('../validators/deploymentValidators');

const list = asyncHandler(async (request, response) => {
  const { status, environment } = request.query;
  if (status && !statuses.has(status)) throw new HttpError('Status filter is invalid.', 400);
  if (environment && !environments.has(environment)) throw new HttpError('Environment filter is invalid.', 400);
  const deployments = await deploymentService.listDeployments({ status, environment });
  response.json({ data: { deployments } });
});

const get = asyncHandler(async (request, response) => {
  const deployment = await deploymentService.getDeployment(request.params.id);
  response.json({ data: { deployment } });
});

const create = asyncHandler(async (request, response) => {
  const input = normalizeDeploymentInput(request.body);
  const deployment = await deploymentService.createDeployment(input, request.user);
  response.status(201).json({ data: { deployment } });
});

const update = asyncHandler(async (request, response) => {
  const input = normalizeDeploymentInput(request.body, { partial: true });
  const deployment = await deploymentService.updateDeployment(request.params.id, input, request.user);
  response.json({ data: { deployment } });
});

const remove = asyncHandler(async (request, response) => {
  await deploymentService.deleteDeployment(request.params.id);
  response.status(204).end();
});

module.exports = { list, get, create, update, remove };
