const express = require('express');
const router = express.Router();

const { writeFile } = require('node:fs/promises');
const { join } = require('node:path');

const { getAllProducts } = require('../modules/product-crud');

// Add new Product
router.post('/create-product', async (req, res) => {
  try {
    const {
      id = null,
      title = null,
      price = null,
      rating = null,
      stock = null,
      brand = null,
      category = null
    } = req.body;

    const products = await getAllProducts();

    const duplicatedProduct = products.find((product) => product.id === id);
    if (duplicatedProduct) {
      return res.status(409).json({
        status: 'fail',
        data: {
          message: `product id: ${id} is duplicated.`
        }
      });
    }

    products.push({
      id,
      title,
      price,
      rating,
      stock,
      brand,
      category
    });

    await writeFile(
      join(__dirname, '../products-data.json'),
      JSON.stringify(products)
    );

    res.status(201).json({
      status: 'success',
      data: {
        product: {
          id,
          title,
          price,
          rating,
          stock,
          brand,
          category
        }
      }
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'internal server error, not your fault :)'
    });
  }
});

// Get all Products
router.get('/get-all-products', async (req, res) => {
  try {
    const products = await getAllProducts();

    res.status(200).json({
      status: 'success',
      data: { total: products.length, products }
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'internal server error, not your fault :)'
    });
  }
});

// Get Product by Id
router.get('/get-product/:id', async (req, res) => {
  try {
    const { id: productId } = req.params;

    const products = await getAllProducts();

    const product = products.find(
      (product) => product.id === Number(productId)
    );

    if (!product) {
      return res.status(404).json({
        status: 'fail',
        data: {
          message: `product id: ${productId} not found`
        }
      });
    }

    res.status(200).json({
      status: 'success',
      data: { product }
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      status: 'error',
      message: 'internal server error, not your fault :)'
    });
  }
});

// Edit Product by Id
router.patch('/update-product/:id', async (req, res) => {
  try {
    const { id: productId } = req.params;

    const {
      id = null,
      title = null,
      price = null,
      rating = null,
      stock = null,
      brand = null,
      category = null
    } = req.body;

    const products = await getAllProducts();

    const duplicatedProductId = products.find((product) => product.id === id);
    if (Number(productId) !== id && duplicatedProductId) {
      return res.status(409).json({
        status: 'fail',
        data: { message: `product id: ${id} is already exists.` }
      });
    }

    const updatedProducts = products.map((product) => {
      if (product.id === Number(productId)) {
        product.id = id ?? product.id;
        product.title = title ?? product.title;
        product.price = price ?? product.price;
        product.rating = rating ?? product.rating;
        product.stock = stock ?? product.stock;
        product.brand = brand ?? product.brand;
        product.category = category ?? product.category;
      }
      return product;
    });

    await writeFile(
      join(__dirname, '../products-data.json'),
      JSON.stringify(updatedProducts)
    );

    const modifiedProduct = products.find(
      (product) => product.id === Number(id)
    );

    res.status(200).json({
      status: 'success',
      data: { modifiedProduct }
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: 'internal server error, not your fault :)'
    });
  }
});

// Remove Product by Id
router.delete('/remove-product/:id', async (req, res) => {
  try {
    const { id: productId } = req.params;

    const products = await getAllProducts();

    const productIndex = products.findIndex(
      (product) => product.id === Number(productId)
    );
    if (productIndex === -1) {
      return res.status(404).json({
        status: 'fail',
        data: {
          message: `product id: ${productId} not Found`
        }
      });
    }

    products.splice(productIndex, 1);

    await writeFile(
      join(__dirname, '../products-data.json'),
      JSON.stringify(products)
    );

    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      status: 'error',
      message: 'internal server error, not your fault :)'
    });
  }
});

// Remove all Products
router.delete('/remove-all-products', async (req, res) => {
  try {
    await writeFile(
      join(__dirname, '../products-data.json'),
      JSON.stringify([])
    );

    res.status(204).json({
      status: 'success',
      data: null
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      status: 'error',
      message: 'internal server error, not your fault :)'
    });
  }
});

module.exports = router;
