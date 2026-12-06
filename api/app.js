require('dotenv').config({ quiet: true });
const express = require('express');
const app = express();

const homeRoutes = require('./routes/home');
const animalRoutes = require('./routes/animals');
const shelterRoutes = require('./routes/shelters');
const userRoutes = require('./routes/users');
const adoptionRequestRoutes = require('./routes/adoptionRequests');

// parses JSON request bodies into req.body
app.use(express.json());

app.use('/', homeRoutes);
app.use('/api/animals', animalRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/users', userRoutes);
app.use('/api/adoption-requests', adoptionRequestRoutes);

// must be after all routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// error handler, must be last. Express 5 passes errors from async handlers here.
app.use((err, req, res, next) => {
  // invalid JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  // MySQL: duplicate value in a UNIQUE column (e.g. user email)
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'Value already exists' });
  }
  // MySQL: foreign key points to a row that does not exist
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'Referenced shelter, user or animal does not exist' });
  }
  // MySQL: row is still referenced by another table
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ message: 'Cannot delete: other records still reference this one' });
  }
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on port ${port}`));
