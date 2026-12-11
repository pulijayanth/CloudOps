const User = require('../models/User');

async function listAssignableDevelopers() {
  return User.find({ role: 'developer' }).select('name email').sort({ name: 1 }).limit(200);
}

module.exports = { listAssignableDevelopers };
