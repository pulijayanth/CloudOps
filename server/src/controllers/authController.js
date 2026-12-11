const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');

const register = asyncHandler(async (request, response) => {
  const result = await authService.registerDeveloper(request.body);
  response.status(201).json({ data: { user: authService.publicUser(result.user), token: result.token } });
});

const login = asyncHandler(async (request, response) => {
  const result = await authService.login(request.body);
  response.json({ data: { user: authService.publicUser(result.user), token: result.token } });
});

const me = asyncHandler(async (request, response) => {
  response.json({ data: { user: authService.publicUser(request.user) } });
});

module.exports = { register, login, me };
