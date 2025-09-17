renderTable();

// Rendering Functions
async function renderTable(sortBy = null) {
  try {
    const response = await fetch(
      'http://localhost:8000/product/get-all-products'
    );

    if (!response.ok) {
      throw new Error('user error');
    }

    const { data } = await response.json();
    const products = data.products;

    thead.innerHTML = '';
    tbody.innerHTML = '';

    if (!!sortBy) {
      products.sort((a, b) => {
        const current = a[sortBy].toString();
        const next = b[sortBy].toString();

        return next.localeCompare(current, undefined, {
          numeric: true,
          sensitivity: 'base'
        });
      });
    }

    const tableColumns = ['row', ...tablePattern]
      .map((column) => {
        if (column === 'row') return `<th>${column}</th>`;
        return `<th onclick="renderTable('${column}')">${column}</th>`;
      })
      .join('');

    thead.innerHTML = `<tr>${tableColumns}</tr>`;

    for (const [index, product] of products.entries()) {
      tbody.innerHTML += `
    <tr onclick="renderReadProduct(${product.id})">
      <td>${index + 1}</td>
      <td>${product.id}</td>
      <td>${product.title}</td>
      <td>${product.price}</td>
      <td>${product.rating}</td>
      <td>${product.stock}</td>
      <td>${product.brand}</td>
      <td>${product.category}</td>
    </tr>`;
    }
  } catch (err) {
    console.log(err);
  }
}

async function renderReadProduct(id) {
  try {
    const response = await fetch(
      `http://localhost:8000/product/get-product/${id}`
    );

    if (!response.ok) {
      const { error } = await response.json();

      throw new Error(error.message);
    }

    const { data } = await response.json();
    const product = data.product;

    modalHeader.textContent = 'Product Info';

    modalBody.innerHTML = Object.keys(product)
      .map(
        (property) =>
          `<p><strong>${property}:</strong> ${product[property]}</p>`
      )
      .join('');

    modalFooter.innerHTML = `
    <button class="button" onclick="renderUpdateProduct(${id})">Update</button>
    <button class="button" onclick="deleteProduct(${id})">delete</button>`;

    openModal();
  } catch (err) {
    console.log(err);
  }
}

function renderCreateProduct() {
  modalHeader.textContent = 'Add new Product';

  modalBody.innerHTML = tablePattern
    .map((property) => {
      if (property === 'id') {
        return `<input type="number" min="0" id="${property}"  class="create-inputs" value="1" placeholder="${property}" />`;
      }

      return `<input type="text" id="${property}"  class="create-inputs" value="e" placeholder="${property}" />`;
    })
    .join('');

  modalFooter.innerHTML = `
    <button class="button" onclick="createProduct()">Save</button>
    <button class="button" onclick="modalClose()">Cancel</button>`;

  openModal();
}

async function renderUpdateProduct(id) {
  try {
    const response = await fetch(
      `http://localhost:8000/product/get-product/${id}`
    );

    if (!response.ok) {
      const { error } = await response.json();

      throw new Error(error.message);
    }

    const { data } = await response.json();
    const product = data.product;

    modalHeader.textContent = 'Edit Product Info';

    modalBody.innerHTML = Object.keys(product)
      .map((property) => {
        if (property === 'id') {
          return `<input type="text" id="${property}"  class="update-inputs" value="${product[property]}" placeholder="${property}" disabled />`;
        }
        return `<input type="text" id="${property}"  class="update-inputs" value="${product[property]}" placeholder="${property}" />`;
      })
      .join('');

    modalFooter.innerHTML = `
    <button class="button" onclick="updateProduct(${id})">Save</button>
    <button class="button" onclick="renderReadProduct(${id})">Cancel</button>`;
  } catch (err) {
    console.log(err);
  }
}

// Operational Functions
async function createProduct() {
  try {
    const createInputs = document.querySelectorAll('.create-inputs');

    const newProduct = {};

    for (const input of createInputs) {
      // if (input.value.trim() === '') return alert('invalid input');

      // if (
      //   input.id === 'uid' &&
      //   !!users.find((user) => user.uid === Number(input.value))
      // ) {
      //   return alert('duplicated uid!');
      // }

      if (input.id === 'id') {
        newProduct[input.id] = Number(input.value);
        continue;
      }

      newProduct[input.id] = input.value;
    }

    const createProductResponse = await fetch(
      'http://localhost:8000/product/create-product',
      {
        method: 'POST',
        body: JSON.stringify(newProduct),
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    if (!createProductResponse.ok) {
      const { error } = await createProductResponse.json();
      throw new Error(error.message);
    }

    await createProductResponse.json();

    closeModal();
    renderTable();
  } catch (err) {
    console.log(err);
  }
}

async function updateProduct(id) {
  try {
    const response = await fetch(
      `http://localhost:8000/product/get-product/${id}`
    );

    if (!response.ok) {
      const { error } = await response.json();

      throw new Error(error.message);
    }

    const { data } = await response.json();
    const product = data.product;

    const updateInputs = document.querySelectorAll('.update-inputs');

    for (const input of updateInputs) {
      if (input.value.trim() === '') return alert('invalid input');

      if (input.id === 'id') {
        product[input.id] = Number(input.value);
        continue;
      }

      product[input.id] = input.value;
    }

    const editProductResponse = await fetch(
      `http://localhost:8000/product/update-product/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(product),
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    if (!editProductResponse.ok) {
      const { error } = await editProductResponse.json();

      throw new Error(error.message);
    }

    const { data: modifiedProduct } = await editProductResponse.json();
    console.log(modifiedProduct);

    closeModal();
    renderTable();
  } catch (err) {
    console.log(err);
  }
}

async function deleteProduct(id) {
  try {
    const response = await fetch(
      `http://localhost:8000/product/remove-product/${id}`,
      {
        method: 'DELETE'
      }
    );

    if (!response.ok) {
      const { error } = await createUserResponse.json();
      throw new Error(error.message);
    }

    renderTable();
    closeModal();
  } catch (error) {}
}

async function deleteAllProducts() {
  try {
    const response = await fetch(
      `http://localhost:8000/product/remove-all-products`,
      {
        method: 'DELETE'
      }
    );

    if (!response.ok) {
      const { error } = await createUserResponse.json();
      throw new Error(error.message);
    }

    renderTable();
  } catch (error) {}
}
