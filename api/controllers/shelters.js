const shelters = require('../models/shelters');
const { parseId, missingFields } = require('../utils/validate');

const REQUIRED = ['name', 'city', 'phone', 'email'];

// GET /api/shelters
exports.getShelters = async (req, res) => {
  res.json(await shelters.getAll());
};

// GET /api/shelters/search?city=חיפה
exports.searchShelters = async (req, res) => {
  const city = req.query.city;
  if (!city) {
    return res.json(await shelters.getAll());
  }
  res.json(await shelters.searchByCity(city));
};

// GET /api/shelters/:id
exports.getById = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const shelter = await shelters.getById(id);
  if (!shelter) {
    return res.status(404).json({ message: 'Shelter not found' });
  }
  res.json(shelter);
};

// POST /api/shelters
exports.createShelter = async (req, res) => {
  const missing = missingFields(req.body, REQUIRED);
  if (missing.length) {
    return res.status(400).json({ message: 'Missing fields: ' + missing.join(', ') });
  }
  res.status(201).json(await shelters.create(req.body));
};

// PUT /api/shelters/:id
exports.updateShelter = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const missing = missingFields(req.body, REQUIRED);
  if (missing.length) {
    return res.status(400).json({ message: 'Missing fields: ' + missing.join(', ') });
  }
  const updated = await shelters.update(id, req.body);
  if (!updated) {
    return res.status(404).json({ message: 'Shelter not found' });
  }
  res.json(updated);
};

// DELETE /api/shelters/:id
exports.deleteShelter = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const deleted = await shelters.remove(id);
  if (!deleted) {
    return res.status(404).json({ message: 'Shelter not found' });
  }
  res.json({ message: 'Shelter deleted' });
};
