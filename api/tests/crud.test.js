// Tests for the API with the real database.
// First run the server (npm start), then in another terminal: npm test

const db = require('../db');

const URL = 'http://localhost:3000';
let passed = 0;
let failed = 0;

function check(name, ok) {
  if (ok) {
    passed++;
    console.log('PASS  ' + name);
  } else {
    failed++;
    console.log('FAIL  ' + name);
  }
}

// sends a request to the server and returns the status and the JSON
async function sendRequest(method, path, body) {
  const options = { method: method, headers: { 'Content-Type': 'application/json' } };
  if (body) {
    options.body = JSON.stringify(body);
  }
  const res = await fetch(URL + path, options);
  const text = await res.text();
  let data = null;
  if (text) {
    data = JSON.parse(text);
  }
  return { status: res.status, data: data };
}

// reads a row straight from MySQL
async function getRow(table, id) {
  const [rows] = await db.execute('SELECT * FROM ' + table + ' WHERE id = ?', [id]);
  return rows[0];
}

async function testShelters() {
  console.log('\n--- shelters ---');
  const shelter = { name: 'מקלט בדיקה', city: 'עיר-בדיקה', phone: '03-0000000', email: 'test-shelter@test.com' };

  let res = await sendRequest('POST', '/api/shelters', shelter);
  check('POST /api/shelters returns 201', res.status === 201);
  const id = res.data.id;
  let row = await getRow('shelters', id);
  check('new shelter is saved in MySQL', row && row.city === 'עיר-בדיקה');

  res = await sendRequest('GET', '/api/shelters');
  check('GET /api/shelters returns 200', res.status === 200);

  res = await sendRequest('GET', '/api/shelters/' + id);
  check('GET /api/shelters/' + id + ' returns the shelter', res.status === 200 && res.data.name === 'מקלט בדיקה');

  res = await sendRequest('GET', '/api/shelters/search?city=' + encodeURIComponent('עיר-בדיקה'));
  check('search by city finds the shelter', res.status === 200 && res.data.length === 1);

  shelter.city = 'עיר-מעודכנת';
  res = await sendRequest('PUT', '/api/shelters/' + id, shelter);
  check('PUT /api/shelters/' + id + ' returns 200', res.status === 200);
  row = await getRow('shelters', id);
  check('city was updated in MySQL', row.city === 'עיר-מעודכנת');

  return id;
}

async function testAnimals(shelterId) {
  console.log('\n--- animals ---');
  const animal = { name: 'בדיקון', species: 'כלב', breed: 'מעורב', ageYears: 2, gender: 'זכר', size: 'קטן', shelterId: shelterId };

  let res = await sendRequest('POST', '/api/animals', animal);
  check('POST /api/animals returns 201', res.status === 201);
  const id = res.data.id;
  let row = await getRow('animals', id);
  check('new animal is saved in MySQL', row && row.name === 'בדיקון');

  res = await sendRequest('GET', '/api/animals/' + id);
  check('GET /api/animals/' + id + ' returns the animal', res.status === 200 && res.data.name === 'בדיקון');

  res = await sendRequest('GET', '/api/animals/search?species=' + encodeURIComponent('כלב'));
  check('search by species returns 200', res.status === 200);

  animal.name = 'בדיקון מעודכן';
  animal.status = 'adopted';
  res = await sendRequest('PUT', '/api/animals/' + id, animal);
  check('PUT /api/animals/' + id + ' returns 200', res.status === 200);
  row = await getRow('animals', id);
  check('animal was updated in MySQL', row.name === 'בדיקון מעודכן' && row.status === 'adopted');

  return id;
}

async function testUsers() {
  console.log('\n--- users ---');
  const user = { name: 'משתמש בדיקה', email: 'test-user@test.com', phone: '050-0000000', city: 'חיפה' };

  let res = await sendRequest('POST', '/api/users', user);
  check('POST /api/users returns 201', res.status === 201);
  const id = res.data.id;
  let row = await getRow('users', id);
  check('new user is saved in MySQL', row && row.email === 'test-user@test.com');

  res = await sendRequest('GET', '/api/users/' + id);
  check('GET /api/users/' + id + ' returns the user', res.status === 200);

  res = await sendRequest('GET', '/api/users/search?role=adopter');
  check('search by role returns 200', res.status === 200);

  user.city = 'תל אביב';
  res = await sendRequest('PUT', '/api/users/' + id, user);
  check('PUT /api/users/' + id + ' returns 200', res.status === 200);
  row = await getRow('users', id);
  check('user was updated in MySQL', row.city === 'תל אביב');

  return id;
}

async function testRequests(userId, animalId) {
  console.log('\n--- adoption requests ---');
  const request = { userId: userId, animalId: animalId, message: 'בקשת בדיקה' };

  let res = await sendRequest('POST', '/api/adoption-requests', request);
  check('POST /api/adoption-requests returns 201', res.status === 201);
  const id = res.data.id;
  let row = await getRow('adoptionRequests', id);
  check('new request is saved in MySQL with status pending', row && row.status === 'pending');

  res = await sendRequest('GET', '/api/adoption-requests/' + id);
  check('GET /api/adoption-requests/' + id + ' returns the request', res.status === 200);

  res = await sendRequest('GET', '/api/adoption-requests/search?status=pending');
  check('search by status returns 200', res.status === 200);

  request.status = 'approved';
  res = await sendRequest('PUT', '/api/adoption-requests/' + id, request);
  check('PUT /api/adoption-requests/' + id + ' returns 200', res.status === 200);
  row = await getRow('adoptionRequests', id);
  check('request was updated in MySQL', row.status === 'approved');

  return id;
}

async function testErrors(shelterId) {
  console.log('\n--- errors ---');
  let res = await sendRequest('GET', '/api/animals/abc');
  check('invalid id returns 400', res.status === 400);

  res = await sendRequest('GET', '/api/animals/999999');
  check('id that does not exist returns 404', res.status === 404);

  res = await sendRequest('PUT', '/api/shelters/999999', { name: 'x', city: 'x', phone: 'x', email: 'x' });
  check('PUT on id that does not exist returns 404', res.status === 404);

  res = await sendRequest('POST', '/api/shelters', { name: 'בלי עיר' });
  check('missing fields returns 400', res.status === 400);

  res = await fetch(URL + '/api/shelters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"name": ' });
  check('broken JSON returns 400', res.status === 400);

  res = await sendRequest('POST', '/api/users', { name: 'כפול', email: 'test-user@test.com', phone: '1', city: 'x' });
  check('same email twice returns 409', res.status === 409);

  res = await sendRequest('POST', '/api/animals', { name: 'x', species: 'x', breed: 'x', ageYears: 1, gender: 'x', size: 'x', shelterId: 999999 });
  check('shelterId that does not exist returns 400', res.status === 400);

  res = await sendRequest('DELETE', '/api/shelters/' + shelterId);
  check('deleting a shelter that has animals returns 409', res.status === 409);

  res = await sendRequest('GET', '/api/nope');
  check('unknown route returns 404', res.status === 404);
}

async function testDelete(path, table, id) {
  let res = await sendRequest('DELETE', path + '/' + id);
  check('DELETE ' + path + '/' + id + ' returns 200', res.status === 200);
  const row = await getRow(table, id);
  check('row was deleted from MySQL', row === undefined);
  res = await sendRequest('GET', path + '/' + id);
  check('GET after delete returns 404', res.status === 404);
}

async function main() {
  const shelterId = await testShelters();
  const animalId = await testAnimals(shelterId);
  const userId = await testUsers();
  const requestId = await testRequests(userId, animalId);
  await testErrors(shelterId);

  // delete in this order because of the foreign keys
  console.log('\n--- delete ---');
  await testDelete('/api/adoption-requests', 'adoptionRequests', requestId);
  await testDelete('/api/animals', 'animals', animalId);
  await testDelete('/api/users', 'users', userId);
  await testDelete('/api/shelters', 'shelters', shelterId);

  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  await db.end();
}

main().catch((err) => {
  console.log('Error: ' + err.message);
  console.log('Is the server running? (npm start)');
  db.end();
});
