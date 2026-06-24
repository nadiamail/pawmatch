const express = require('express');
const cors = require('cors');
require('dotenv').config();
const authRouter = require('./auth');
const dogsRouter = require('./dogs');
const { runQuery } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/dogs', dogsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PawMatch API is running' });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const result = await runQuery("SELECT 1 + 1 AS result");
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on port ${PORT}`);
});
