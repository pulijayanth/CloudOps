const asyncHandler = require('../middleware/asyncHandler');
const userService = require('../services/userService');

const listAssignableDevelopers = asyncHandler(async (_request, response) => {
  const developers = await userService.listAssignableDevelopers();
  response.json({ data: { developers } });
});

module.exports = { listAssignableDevelopers };
