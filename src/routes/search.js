const express = require('express');
const router = express.Router();

// Placeholder for search controller
router.get('/', (req, res) => {
  res.json({ message: 'Search endpoint' });
});

module.exports = router;
