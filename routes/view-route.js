const express = require('express');
const router = express.Router();

const { join } = require('node:path');

router.get('/products-page', (req, res) => {
  res.status(200).sendFile(join(__dirname, '../views/products.html'));
});

module.exports = router;
