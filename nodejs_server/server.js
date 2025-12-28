// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './db.js';

dotenv.config();

const app = express();
const PORT = 3002;

// ---------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------
app.use(cors());                                   // allow SPA
app.use(express.json());                           // parse JSON bodies

app.get('/api/constellations', async (req, res) => {

  //console.log("Got a GET: /api/constellations");

  try {
    const constellations = db.prepare('SELECT Id, Name, ImageLink FROM Constellations').all();

    res.json(constellations);  // Forward query results to the front-end
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/objects', async (req, res) => {

  const constellationId = req.query.constellationId;
  //console.log("Got a GET: /api/objects with constellationId: ", constellationId);
  if (!constellationId) {
    console.error("constellationId missing in query params.");
    return res.status(400).json({ error: 'constellationId is required' });
  }
  
  try {
    const objectDetail = db.prepare(`SELECT Id, ConstellationId, Name, ImageLink, Description, Distance FROM Objects WHERE ConstellationId = ${constellationId}`).all();

    //console.log("Object Detail: ", objectDetail);

    res.json(objectDetail);  // Forward query results to the front-end
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/constellations', async (req, res) => {

  //console.log("Got a POST: /api/constellations");

  const { constellationName, constellationImageLink } = req.body;
  if (!constellationName) {
    console.error("constellationName missing in req body.");
  }
  if (!constellationImageLink) {
    console.error("constellationImageLink missing in req body.");
  }

  // Basic validation
  if (!constellationName) {
    return res
      .status(400)
      .json({ error: 'Missing required field: constellationName' });
  }
  if (!constellationImageLink) {
    return res
      .status(400)
      .json({ error: 'Missing required field: constellationImageLink' });
  }

  const name = constellationName.trim();

  try {
    const row = db.prepare('SELECT MAX(ID) AS maxId FROM Constellations').get();
    const maxId = row?.maxId ?? 0;
    const newId = maxId + 1;

    // Insert new constellation
    db.prepare('INSERT INTO Constellations (Id, Name, ImageLink) VALUES (?, ?, ?)').run(newId, name, constellationImageLink);

    //console.log(`Added constellation: Id=${newId}, Name="${name}"`);

    res.status(201).json({
      success: true,
      customer: { Id: newId, Name: name }
    });

  } catch (err) {
    console.error('Database error while adding constellation:', err);
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Constellation name already exists' });
    }
    res.status(500).json({ error: 'Failed to add constellation' });
  }
});

app.delete('/api/constellations/:id', async (req, res) => {

  //console.log("Got a DELETE: /api/constellations/:id");

  const constellationId = req.params.id;

  if (!constellationId || isNaN(constellationId)) {
    return res.status(400).json({ error: 'Valid constellation ID is required' });
  }

  const id = parseInt(constellationId, 10);

  try {
    // Check if constellation exists first
    const constellation = db.prepare('SELECT ID, Name FROM Constellations WHERE ID = ?').get(id);
    if (!constellation) {
      return res.status(404).json({ error: 'Constellation not found' });
    }

    // Delete the constellation
    const result = db.prepare('DELETE FROM Constellations WHERE ID = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Constellation not found' });
    }

    //console.log(`Deleted constellation: ID=${id}, Name="${constellation.Name}"`);

    res.status(200).json({
      success: true,
      message: 'Constellation deleted',
      deletedId: id
    });

  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Failed to delete constellation' });
  }
});

app.post('/api/objects', async (req, res) => {

  //console.log("Got a POST: /api/objects");

  const { constellationId, objectName, objectDescription, distance, objectImageLink } = req.body;

  // Basic validation
  if (!constellationId) {
    console.error('Missing required field: constellationId');
    return res
      .status(400)
      .json({ error: 'Missing required field: constellationId' });
  }
  if (!objectName) {
    console.error('Missing required field: objectName');
    return res
      .status(400)
      .json({ error: 'Missing required field: objectName' });
  }
  if (!objectDescription) {
    console.error('Missing required field: objectDescription');
    return res
      .status(400)
      .json({ error: 'Missing required field: objectDescription' });
  }

  try {
    const row = db.prepare('SELECT MAX(ID) AS maxId FROM Objects').get();
    const maxId = row?.maxId ?? 0;
    const newId = maxId + 1;

    // Insert new product
    db.prepare('INSERT INTO Objects (Id, ConstellationID, Name, Description, Distance, ImageLink) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId, constellationId, objectName, objectDescription, distance, objectImageLink);

    //console.log(`Added object with ID=${newId}, Name="${objectName}"`);

    res.status(201).json({
      success: true,
      ID: newId
    });
  } catch (err) {
    console.error('Database error while adding object:', err);
    res.status(500).json({ error: 'Failed to add object' });
  }   
});

app.delete('/api/objects/:id', async (req, res) => {

  //console.log("Got a DELETE: /api/objects/:id");

  const objectId = req.params.id;

  if (!objectId || isNaN(objectId)) {
    return res.status(400).json({ error: 'Valid object ID is required' });
  }

  const objectId_number = parseInt(objectId, 10);

  try {
    // Check if customer exists first
    const customer = db.prepare('SELECT ID FROM Objects WHERE ID = ?').get(objectId_number);
    if (!customer) {
      console.error('Object not found at id:', id);
      return res.status(404).json({ error: 'Object not found' });
    }

    // Delete the customer
    const result = db.prepare('DELETE FROM Objects WHERE ID = ?').run(objectId_number);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Object not found' });
    }

    //console.log(`Deleted object: ID=${objectId_number}`);

    res.status(200).json({
      success: true,
      message: 'Object deleted',
      deletedId: objectId_number
    });

  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Failed to delete Object' });
  }
});

app.put('/api/constellations/:id', async (req, res) => {

  //console.log("Got a PUT: /api/constellations/:id");

  const constellationId = req.params.id;
  const { constellationName, constellationImageLink } = req.body;

  // Basic validation
  if (!constellationName) {
    console.error("constellationName missing in req body.");
    return res
      .status(400)
      .json({ error: 'Missing required field: constellationName' });
  }
  if (!constellationImageLink) {
    console.error("constellationImageLink missing in req body.");
    return res
      .status(400)
      .json({ error: 'Missing required field: constellationImageLink' });
  }

  const trimmedName = constellationName.trim();

  try {

    db.prepare('UPDATE Constellations SET Name = ?, ImageLink = ? WHERE Id = ?').run(trimmedName, constellationImageLink, constellationId);
    //console.log(`Updated constellation: Id=${constellationId}, Name="${trimmedName}"`);

    res.status(201).json({
      success: true,
      customer: { Id: constellationId, Name: trimmedName }
    });
  } catch (err) {
    console.error('Database error while executing UPDATE constellation:', err);
    res.status(500).json({ error: 'Failed to UPDATE constellation' });
  }
});

app.put('/api/objects/:id', async (req, res) => {
  
  //console.log("Got a PUT: /api/objects:/id");

  const { constellationId, objectId, objectDescription, objectImageLink, objectName, distance } = req.body;

  // Basic validation
  if (!constellationId) {
    console.error("constellationId missing in req body.");
    return res
      .status(400)
      .json({ error: 'Missing required field: constellationId' });
  }
  if (!objectId) {
    console.error("objectId missing in req body.");
    return res
      .status(400)
      .json({ error: 'Missing required field: objectId' });
  }
  if (!objectDescription) {
    console.error("objectDescription missing in req body.");
    return res
      .status(400)
      .json({ error: 'Missing required field: objectDescription' });
  }
  if (!objectName) {
    console.error("objectName missing in req body.");
    return res
      .status(400)
      .json({ error: 'Missing required field: objectName' });
  }
  let distanceNumber = distance;
  if (!distance) {
    distanceNumber = 0;
  }
  const trimmedName = objectName.trim();

  try {
    db.prepare('UPDATE Objects SET Id = ?, ConstellationId = ?, Name = ?, Description = ?, Distance = ?, ImageLink = ? WHERE ID = ?').
    run(objectId, constellationId, trimmedName, objectDescription, distanceNumber, objectImageLink, objectId);
    //console.log(`Updated object: ID=${objectId}, Name="${trimmedName}"`);

    res.status(201).json({
      success: true,
      customer: { Id: objectId, Name: trimmedName }
    });
  } catch (err) {
    console.error('Database error while executing UPDATE object:', err);
    res.status(500).json({ error: 'Failed to UPDATE object' });
  }
});

// ---------------------------------------------------------------------
// 404 for everything else
// ---------------------------------------------------------------------
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ---------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Backend listening at localhost:${PORT} for queries`);
});