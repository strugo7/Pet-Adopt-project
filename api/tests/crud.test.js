// End-to-end test against the real MySQL database.
// For every entity: POST -> GET by id -> PUT -> GET -> DELETE -> GET (404),
// and after each write the row is checked directly in MySQL with SELECT.
// Usage: start the server (npm start), then in another terminal: npm test
// All test rows are deleted at the end.

const db = require('../db');
const config = require('../config');

const BASE = process.env.API_URL || `http://localhost:${config.port}`;
let passed = 0;
let failed = 0;

const check = (name, ok, detail = '') => {
  if (ok) passed++;
  else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : '  -> ' + detail}`);
};

const api = async (method, path, body, rawBody) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};

const row = async (table, id) => {
  const [rows] = await db.execute(`SELECT * FROM ${table} WHERE id = ?`, [id]);
  return rows[0];
};

// Lecture 7 lifecycle for one entity
const lifecycle = async ({ label, path, table, create, update, field, search }) => {
  console.log(`\n--- ${label} (${path}) ---`);

  const created = await api('POST', path, create);
  check(`POST ${path} -> 201`, created.status === 201, `got ${created.status} ${JSON.stringify(created.data)}`);
  const id = created.data && created.data.id;
  check('POST returns the new id', Number.isInteger(id));
  const dbAfterInsert = await row(table, id);
  check(`MySQL: row ${id} exists in ${table} after INSERT`, dbAfterInsert && dbAfterInsert[field] === create[field]);

  const all = await api('GET', path);
  check(`GET ${path} -> 200, list contains the new row`, all.status === 200 && all.data.some((r) => r.id === id));

  const one = await api('GET', `${path}/${id}`);
  check(`GET ${path}/${id} -> 200`, one.status === 200 && one.data[field] === create[field]);

  const found = await api('GET', `${path}/search?${search.param}=${encodeURIComponent(search.value)}`);
  check(`GET ${path}/search?${search.param}= -> 200, finds the row`, found.status === 200 && found.data.some((r) => r.id === id));

  const updated = await api('PUT', `${path}/${id}`, update);
  check(`PUT ${path}/${id} -> 200`, updated.status === 200 && updated.data[field] === update[field], `got ${updated.status} ${JSON.stringify(updated.data)}`);
  const dbAfterUpdate = await row(table, id);
  check(`MySQL: ${field} changed to "${update[field]}" after UPDATE`, dbAfterUpdate && dbAfterUpdate[field] === update[field]);

  const again = await api('GET', `${path}/${id}`);
  check(`GET ${path}/${id} after PUT shows the new value`, again.status === 200 && again.data[field] === update[field]);

  return id;
};

const remove = async (path, table, id) => {
  const del = await api('DELETE', `${path}/${id}`);
  check(`DELETE ${path}/${id} -> 200`, del.status === 200, `got ${del.status}`);
  check(`MySQL: row ${id} is gone from ${table} after DELETE`, (await row(table, id)) === undefined);
  const gone = await api('GET', `${path}/${id}`);
  check(`GET ${path}/${id} after DELETE -> 404`, gone.status === 404, `got ${gone.status}`);
};

const main = async () => {
  const health = await api('GET', '/').catch(() => null);
  if (!health) {
    console.error(`Server is not running at ${BASE}. Run "npm start" first.`);
    process.exit(1);
  }
  check('GET / -> 200', health.status === 200);

  const ids = {};
  const stamp = Date.now();
  try {
    ids.shelter = await lifecycle({
      label: 'shelters', path: '/api/shelters', table: 'shelters', field: 'city',
      create: { name: 'מקלט בדיקה', city: 'עיר-בדיקה', phone: '03-0000000', email: `shelter${stamp}@test.local` },
      update: { name: 'מקלט בדיקה', city: 'עיר-מעודכנת', phone: '03-0000000', email: `shelter${stamp}@test.local` },
      search: { param: 'city', value: 'עיר-בדיקה' },
    });

    ids.animal = await lifecycle({
      label: 'animals', path: '/api/animals', table: 'animals', field: 'name',
      create: { name: 'בדיקון', species: 'זיקית-בדיקה', breed: 'מעורב', ageYears: 2, gender: 'זכר', size: 'קטן', shelterId: ids.shelter },
      update: { name: 'בדיקון מעודכן', species: 'זיקית-בדיקה', breed: 'מעורב', ageYears: 3, gender: 'זכר', size: 'קטן', shelterId: ids.shelter, status: 'adopted' },
      search: { param: 'species', value: 'זיקית-בדיקה' },
    });

    ids.user = await lifecycle({
      label: 'users', path: '/api/users', table: 'users', field: 'city',
      create: { name: 'משתמש בדיקה', email: `user${stamp}@test.local`, phone: '050-0000000', city: 'עיר-בדיקה', role: 'admin' },
      update: { name: 'משתמש בדיקה', email: `user${stamp}@test.local`, phone: '050-0000000', city: 'עיר-מעודכנת', role: 'admin' },
      search: { param: 'role', value: 'admin' },
    });

    ids.request = await lifecycle({
      label: 'adoption-requests', path: '/api/adoption-requests', table: 'adoptionRequests', field: 'status',
      create: { userId: ids.user, animalId: ids.animal, status: 'pending', message: 'בקשת בדיקה' },
      update: { userId: ids.user, animalId: ids.animal, status: 'approved', requestDate: '2026-12-14', message: 'בקשת בדיקה' },
      search: { param: 'status', value: 'pending' },
    });

    console.log('\n--- error cases ---');
    let r = await api('GET', '/api/animals/abc');
    check('GET /api/animals/abc (invalid id) -> 400', r.status === 400, `got ${r.status}`);
    r = await api('GET', '/api/animals/999999');
    check('GET /api/animals/999999 (missing) -> 404', r.status === 404, `got ${r.status}`);
    r = await api('PUT', '/api/shelters/999999', { name: 'x', city: 'x', phone: 'x', email: 'x@x' });
    check('PUT /api/shelters/999999 (affectedRows = 0) -> 404', r.status === 404, `got ${r.status}`);
    r = await api('DELETE', '/api/users/999999');
    check('DELETE /api/users/999999 (missing) -> 404', r.status === 404, `got ${r.status}`);
    r = await api('POST', '/api/shelters', { name: 'חסר שדות' });
    check('POST /api/shelters with missing fields -> 400', r.status === 400, `got ${r.status}`);
    r = await api('POST', '/api/animals', undefined, '{"name": ');
    check('POST with invalid JSON -> 400', r.status === 400, `got ${r.status}`);
    r = await api('POST', '/api/users', { name: 'כפול', email: `user${stamp}@test.local`, phone: '1', city: 'x' });
    check('POST /api/users with duplicate email -> 409', r.status === 409, `got ${r.status}`);
    r = await api('POST', '/api/animals', { name: 'x', species: 'x', breed: 'x', ageYears: 1, gender: 'x', size: 'x', shelterId: 999999 });
    check('POST /api/animals with unknown shelterId (FK) -> 400', r.status === 400, `got ${r.status}`);
    r = await api('DELETE', `/api/shelters/${ids.shelter}`);
    check('DELETE a shelter that still has animals -> 409', r.status === 409, `got ${r.status}`);
    r = await api('GET', '/api/nope');
    check('Unknown route -> 404', r.status === 404, `got ${r.status}`);
    r = await api('GET', `/api/animals/search?species=${encodeURIComponent("' OR '1'='1")}`);
    check("SQL injection in search returns no rows (parameterised query)", r.status === 200 && r.data.length === 0, `got ${r.status} ${r.data && r.data.length} rows`);

    console.log('\n--- DELETE (children first, because of foreign keys) ---');
    await remove('/api/adoption-requests', 'adoptionRequests', ids.request);
    await remove('/api/animals', 'animals', ids.animal);
    await remove('/api/users', 'users', ids.user);
    await remove('/api/shelters', 'shelters', ids.shelter);
  } finally {
    // Clean up anything left behind if a step failed
    if (ids.request) await db.execute('DELETE FROM adoptionRequests WHERE id = ?', [ids.request]);
    if (ids.animal) await db.execute('DELETE FROM animals WHERE id = ?', [ids.animal]);
    if (ids.user) await db.execute('DELETE FROM users WHERE id = ?', [ids.user]);
    if (ids.shelter) await db.execute('DELETE FROM shelters WHERE id = ?', [ids.shelter]);
    await db.end();
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
