const db = require('../db');

exports.getAll = async () => {
  const [rows] = await db.execute('SELECT * FROM shelters');
  return rows;
};

exports.getById = async (id) => {
  const [rows] = await db.execute('SELECT * FROM shelters WHERE id = ?', [id]);
  return rows[0];
};

exports.searchByCity = async (city) => {
  const [rows] = await db.execute('SELECT * FROM shelters WHERE city = ?', [city]);
  return rows;
};

exports.create = async ({ name, city, phone, email }) => {
  const [result] = await db.execute(
    'INSERT INTO shelters (name, city, phone, email) VALUES (?, ?, ?, ?)',
    [name, city, phone, email]
  );
  return exports.getById(result.insertId);
};

exports.update = async (id, { name, city, phone, email }) => {
  const [result] = await db.execute(
    'UPDATE shelters SET name = ?, city = ?, phone = ?, email = ? WHERE id = ?',
    [name, city, phone, email, id]
  );
  return result.affectedRows ? exports.getById(id) : undefined;
};

// returns true if a row was deleted
exports.remove = async (id) => {
  const [result] = await db.execute('DELETE FROM shelters WHERE id = ?', [id]);
  return result.affectedRows > 0;
};
