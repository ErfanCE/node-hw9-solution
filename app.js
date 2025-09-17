const { join } = require('node:path');

const productRoute = require('./routes/product-route');
const viewRoute = require('./routes/view-route');

const express = require('express');

const app = express();
const host = '127.0.0.1';
const port = 8000;

// serve static public dir
app.use(express.static(join(__dirname, './public')));

// body parser
app.use(express.json());

// Root Route
app.get('/', (req, res) => {
  res.status(200).redirect('/products-page');
});

// Product Router
app.use('/product', productRoute);

// Rendering(view) Router
app.use('/', viewRoute);

// Handle not Found Routes
app.all('{*splat}', (req, res) => {
  res.status(404).json({
    status: 'fail',
    data: {
      message: 'not found'
    }
  });
});

app.listen(port, host, () => {
  console.info(`Listening on http://${host}:${port}...`);
});
