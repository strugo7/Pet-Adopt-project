const db = require('../db');

exports.getAll = async () => {
  const [rows] = await db.execute('SELECT * FROM users');
  return rows;
};

exports.getById = async (id) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
};

exports.searchByRole = async (role) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE role = ?', [role]);
  return rows;
};

exports.create = async ({ name, email, phone, city, role = 'adopter' }) => {
  const [result] = await db.execute(
    'INSERT INTO users (name, email, phone, city, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, phone, city, role]
  );
  return exports.getById(result.insertId);
};

exports.update = async (id, { name, email, phone, city, role = 'adopter' }) => {
  const [result] = await db.execute(
    'UPDATE users SET name = ?, email = ?, phone = ?, city = ?, role = ? WHERE id = ?',
    [name, email, phone, city, role, id]
  );
  return result.affectedRows ? exports.getById(id) : undefined;
};

exports.remove = async (id) => {
  const [result] = await db.execute('DELETE FROM users WHERE id = ?', [id]);
  return result.affectedRows > 0;
};
