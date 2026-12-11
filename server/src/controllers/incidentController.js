const asyncHandler = require('../middleware/asyncHandler');
const HttpError = require('../middleware/HttpError');
const incidentService = require('../services/incidentService');
const { normalizeIncidentInput } = require('../validators/incidentValidators');

const priorities = new Set(['low', 'medium', 'high', 'critical']);
const statuses = new Set(['open', 'in_progress', 'resolved', 'closed']);

const list = asyncHandler(async (request, response) => {
  const { status, priority } = request.query;
  if (status && !statuses.has(status)) throw new HttpError('Status filter is invalid.', 400);
  if (priority && !priorities.has(priority)) throw new HttpError('Priority filter is invalid.', 400);
  const incidents = await incidentService.listIncidents(request.user, { status, priority });
  response.json({ data: { incidents } });
});

const get = asyncHandler(async (request, response) => {
  const incident = await incidentService.getIncident(request.params.id, request.user);
  response.json({ data: { incident } });
});

const create = asyncHandler(async (request, response) => {
  const input = normalizeIncidentInput(request.body);
  if (input.assignedTo && request.user.role !== 'admin') {
    throw new HttpError('Only admins can assign incidents.', 403);
  }
  const incident = await incidentService.createIncident(input, request.user);
  response.status(201).json({ data: { incident } });
});

const update = asyncHandler(async (request, response) => {
  const input = normalizeIncidentInput(request.body, { partial: true });
  const incident = await incidentService.updateIncident(request.params.id, input, request.user);
  response.json({ data: { incident } });
});

const remove = asyncHandler(async (request, response) => {
  await incidentService.deleteIncident(request.params.id);
  response.status(204).end();
});

module.exports = { list, get, create, update, remove };
