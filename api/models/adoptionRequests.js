const db = require('../db');

// show requestDate as YYYY-MM-DD
const SELECT = `SELECT id, userId, animalId, status,
  DATE_FORMAT(requestDate, '%Y-%m-%d') AS requestDate, message FROM adoptionRequests`;

exports.getAll = async () => {
  const [rows] = await db.execute(SELECT);
  return rows;
};

exports.getById = async (id) => {
  const [rows] = await db.execute(`${SELECT} WHERE id = ?`, [id]);
  return rows[0];
};

exports.searchByStatus = async (status) => {
  const [rows] = await db.execute(`${SELECT} WHERE status = ?`, [status]);
  return rows;
};

const today = () => new Date().toISOString().slice(0, 10);

exports.create = async ({ userId, animalId, status = 'pending', requestDate, message = '' }) => {
  const [result] = await db.execute(
    'INSERT INTO adoptionRequests (userId, animalId, status, requestDate, message) VALUES (?, ?, ?, ?, ?)',
    [userId, animalId, status, requestDate || today(), message]
  );
  return exports.getById(result.insertId);
};

exports.update = async (id, { userId, animalId, status = 'pending', requestDate, message = '' }) => {
  const [result] = await db.execute(
    'UPDATE adoptionRequests SET userId = ?, animalId = ?, status = ?, requestDate = ?, message = ? WHERE id = ?',
    [userId, animalId, status, requestDate || today(), message, id]
  );
  return result.affectedRows ? exports.getById(id) : undefined;
};

exports.remove = async (id) => {
  const [result] = await db.execute('DELETE FROM adoptionRequests WHERE id = ?', [id]);
  return result.affectedRows > 0;
};
