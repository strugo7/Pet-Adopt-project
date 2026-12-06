const animals = require('../models/animals');
const { parseId, missingFields } = require('../utils/validate');

const REQUIRED = ['name', 'species', 'breed', 'ageYears', 'gender', 'size', 'shelterId'];
const STATUSES = ['available', 'adopted'];

// Returns an error message if the body is not valid, otherwise null
const validate = (body) => {
  const missing = missingFields(body, REQUIRED);
  if (missing.length) return 'Missing fields: ' + missing.join(', ');
  if (!Number.isInteger(body.ageYears) || body.ageYears < 0) return 'ageYears must be a non-negative integer';
  if (!Number.isInteger(body.shelterId)) return 'shelterId must be an integer';
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    return 'status must be one of: ' + STATUSES.join(', ');
  }
  return null;
};

// GET /api/animals
exports.getAnimals = async (req, res) => {
  res.json(await animals.getAll());
};

// GET /api/animals/featured
exports.getFeatured = async (req, res) => {
  res.json(await animals.getFeatured());
};

// GET /api/animals/search?species=כלב
exports.searchAnimals = async (req, res) => {
  const species = req.query.species;
  if (!species) {
    return res.json(await animals.getAll());
  }
  res.json(await animals.searchBySpecies(species));
};

// GET /api/animals/:id
exports.getById = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const animal = await animals.getById(id);
  if (!animal) {
    return res.status(404).json({ message: 'Animal not found' });
  }
  res.json(animal);
};

// POST /api/animals
exports.createAnimal = async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  res.status(201).json(await animals.create(req.body));
};

// PUT /api/animals/:id
exports.updateAnimal = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });
  const updated = await animals.update(id, req.body);
  if (!updated) {
    return res.status(404).json({ message: 'Animal not found' });
  }
  res.json(updated);
};

// DELETE /api/animals/:id
exports.deleteAnimal = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  const deleted = await animals.remove(id);
  if (!deleted) {
    return res.status(404).json({ message: 'Animal not found' });
  }
  res.json({ message: 'Animal deleted' });
};
