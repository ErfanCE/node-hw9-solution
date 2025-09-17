const { readFile } = require('node:fs/promises');
const { join } = require('node:path');

const getAllProducts = async () => {
  const productsAsJson = await readFile(
    join(__dirname, '../products-data.json'),
    'utf-8'
  );

  const products = JSON.parse(productsAsJson);

  return products;
};

module.exports = { getAllProducts };
