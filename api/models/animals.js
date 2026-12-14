const db = require('../db');

// MySQL returns featured as 0/1, change it to true/false
const toAnimal = (row) => (row ? { ...row, featured: Boolean(row.featured) } : undefined);

exports.getAll = async () => {
  const [rows] = await db.execute('SELECT * FROM animals');
  return rows.map(toAnimal);
};

exports.getFeatured = async () => {
  const [rows] = await db.execute('SELECT * FROM animals WHERE featured = TRUE');
  return rows.map(toAnimal);
};

exports.getById = async (id) => {
  const [rows] = await db.execute('SELECT * FROM animals WHERE id = ?', [id]);
  return toAnimal(rows[0]);
};

exports.searchBySpecies = async (species) => {
  const [rows] = await db.execute('SELECT * FROM animals WHERE species = ?', [species]);
  return rows.map(toAnimal);
};

exports.create = async (a) => {
  const [result] = await db.execute(
    `INSERT INTO animals (name, species, breed, ageYears, gender, size, status, shelterId, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [a.name, a.species, a.breed, a.ageYears, a.gender, a.size, a.status || 'available', a.shelterId, Boolean(a.featured)]
  );
  return exports.getById(result.insertId);
};

exports.update = async (id, a) => {
  const [result] = await db.execute(
    `UPDATE animals SET name = ?, species = ?, breed = ?, ageYears = ?, gender = ?, size = ?,
     status = ?, shelterId = ?, featured = ? WHERE id = ?`,
    [a.name, a.species, a.breed, a.ageYears, a.gender, a.size, a.status || 'available', a.shelterId, Boolean(a.featured), id]
  );
  return result.affectedRows ? exports.getById(id) : undefined;
};

exports.remove = async (id) => {
  const [result] = await db.execute('DELETE FROM animals WHERE id = ?', [id]);
  return result.affectedRows > 0;
};
