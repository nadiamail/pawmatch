const express = require('express');
const { runQuery } = require('./db');
const { authenticateToken } = require('./auth');

const router = express.Router();

// Get all dogs for the current user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const dogs = await runQuery(`SELECT * FROM dogs WHERE user_id = ${req.user.id}`);
    res.json(dogs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get a specific dog by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const dogs = await runQuery(`SELECT * FROM dogs WHERE id = ${req.params.id}`);
    if (dogs.length === 0) {
      return res.status(404).json({ message: 'Dog not found' });
    }
    res.json(dogs[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create a new dog profile
router.post('/', authenticateToken, async (req, res) => {
  const { name, breed, age, size, temperament, energy_level, play_style, bio, photos } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  try {
    // Simple sanitization for string fields to avoid SQL errors with single quotes
    const sanitize = (val) => val ? val.replace(/'/g, "''") : '';
    
    const query = `INSERT INTO dogs (user_id, name, breed, age, size, temperament, energy_level, play_style, bio, photos) 
                   VALUES (
                     ${req.user.id}, 
                     '${sanitize(name)}', 
                     '${sanitize(breed)}', 
                     ${age || 'NULL'}, 
                     '${sanitize(size)}', 
                     '${sanitize(temperament)}', 
                     '${sanitize(energy_level)}', 
                     '${sanitize(play_style)}', 
                     '${sanitize(bio)}', 
                     '${sanitize(photos)}'
                   )`;
    
    await runQuery(query);
    res.status(201).json({ message: 'Dog profile created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update a dog profile
router.put('/:id', authenticateToken, async (req, res) => {
  const { name, breed, age, size, temperament, energy_level, play_style, bio, photos } = req.body;

  try {
    // Check if dog exists and belongs to user
    const dogs = await runQuery(`SELECT * FROM dogs WHERE id = ${req.params.id} AND user_id = ${req.user.id}`);
    if (dogs.length === 0) {
      return res.status(404).json({ message: 'Dog not found or unauthorized' });
    }

    const sanitize = (val) => val ? val.replace(/'/g, "''") : '';

    const query = `UPDATE dogs SET 
                   name = '${sanitize(name)}', 
                   breed = '${sanitize(breed)}', 
                   age = ${age || 'NULL'}, 
                   size = '${sanitize(size)}', 
                   temperament = '${sanitize(temperament)}', 
                   energy_level = '${sanitize(energy_level)}', 
                   play_style = '${sanitize(play_style)}', 
                   bio = '${sanitize(bio)}', 
                   photos = '${sanitize(photos)}'
                   WHERE id = ${req.params.id}`;
    
    await runQuery(query);
    res.json({ message: 'Dog profile updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete a dog profile
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    // Check if dog exists and belongs to user
    const dogs = await runQuery(`SELECT * FROM dogs WHERE id = ${req.params.id} AND user_id = ${req.user.id}`);
    if (dogs.length === 0) {
      return res.status(404).json({ message: 'Dog not found or unauthorized' });
    }

    await runQuery(`DELETE FROM dogs WHERE id = ${req.params.id}`);
    res.json({ message: 'Dog profile deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
