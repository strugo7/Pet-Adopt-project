require('dotenv').config({ path: __dirname + '/../.env' });
const express = require('express');
const app = express();

const homeRoutes = require('./routes/home');
const animalRoutes = require('./routes/animals');
const shelterRoutes = require('./routes/shelters');
const userRoutes = require('./routes/users');
const adoptionRequestRoutes = require('./routes/adoptionRequests');

// read JSON from the request body
app.use(express.json());

app.use('/', homeRoutes);
app.use('/api/animals', animalRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/users', userRoutes);
app.use('/api/adoption-requests', adoptionRequestRoutes);

// 404 for any other route
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// error handler (must be last)
app.use((err, req, res, next) => {
  // bad JSON in the body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  // duplicate email
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Value already exists' });
  }
  // shelterId / userId / animalId that does not exist
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'Referenced shelter, user or animal does not exist' });
  }
  // trying to delete a row that other tables still use
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ message: 'Cannot delete: other records still reference this one' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server listening on port ' + PORT);
});
