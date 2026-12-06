const adoptionRequests = require('../models/adoptionRequests');
const { parseId, missingFields, isValidDate } = require('../utils/validate');

const REQUIRED = ['userId', 'animalId'];
const STATUSES = ['pending', 'approved', 'rejected'];

// Returns an error message if the body is not valid, otherwise null
const validate = (body) => {
  const missing = missingFields(body, REQUIRED);
  if (missing.length) return 'Missing fields: ' + missing.join(', ');
  if (!Number.isInteger(body.userId) || !Number.isInteger(body.animalId)) {
    return 'userId and animalId must be integers';
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    return 'status must be one of: ' + STATUSES.join(', ');
  }
  if (body.requestDate !== undefined && !isValidDate(body.requestDate)) {
    return 'requestDate must be a valid date in the format YYYY-MM-DD';
  }
  return null;
};

// GET /api/adoption-requests
exports.getRequests = async (req, res) => {
  res.json(await adoptionRequests.getAll());
};

// GET /api/adoption-requests/search?status=pending
exports.searchRequests = async (req, res) => {
  const status = req.query.status;
  if (!status) {
    return res.json(await adoptionRequests.getAll());
  }
  res.json(await adoptionRequests.searchByStatus(status));
};

// GET /api/adoption-requests/:id
exports.getById = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const request = await adoptionRequests.getById(id);
  if (!request) {
    return res.status(404).json({ message: 'Adoption request not found' });
  }
  res.json(request);
};

// POST /api/adoption-requests
exports.createRequest = async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  res.status(201).json(await adoptionRequests.create(req.body));
};

// PUT /api/adoption-requests/:id
exports.updateRequest = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  const updated = await adoptionRequests.update(id, req.body);
  if (!updated) {
    return res.status(404).json({ message: 'Adoption request not found' });
  }
  res.json(updated);
};

// DELETE /api/adoption-requests/:id
exports.deleteRequest = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const deleted = await adoptionRequests.remove(id);
  if (!deleted) {
    return res.status(404).json({ message: 'Adoption request not found' });
  }
  res.json({ message: 'Adoption request deleted' });
};
