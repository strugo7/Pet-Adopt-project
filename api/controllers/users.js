const users = require('../models/users');
const { parseId, missingFields } = require('../utils/validate');

const ROLES = ['adopter', 'admin'];
const REQUIRED = ['name', 'email', 'phone', 'city'];

// GET /api/users
exports.getUsers = async (req, res) => {
  res.json(await users.getAll());
};

// GET /api/users/search?role=admin
exports.searchUsers = async (req, res) => {
  const role = req.query.role;
  if (!role) {
    return res.json(await users.getAll());
  }
  res.json(await users.searchByRole(role));
};

// GET /api/users/:id
exports.getById = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const user = await users.getById(id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json(user);
};

// POST /api/users
exports.createUser = async (req, res) => {
  const missing = missingFields(req.body, REQUIRED);
  if (missing.length) {
    return res.status(400).json({ message: 'Missing fields: ' + missing.join(', ') });
  }
  if (req.body.role !== undefined && !ROLES.includes(req.body.role)) {
    return res.status(400).json({ message: 'role must be one of: ' + ROLES.join(', ') });
  }
  res.status(201).json(await users.create(req.body));
};

// PUT /api/users/:id
exports.updateUser = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const missing = missingFields(req.body, REQUIRED);
  if (missing.length) {
    return res.status(400).json({ message: 'Missing fields: ' + missing.join(', ') });
  }
  if (req.body.role !== undefined && !ROLES.includes(req.body.role)) {
    return res.status(400).json({ message: 'role must be one of: ' + ROLES.join(', ') });
  }
  const updated = await users.update(id, req.body);
  if (!updated) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json(updated);
};

// DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const deleted = await users.remove(id);
  if (!deleted) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({ message: 'User deleted' });
};
