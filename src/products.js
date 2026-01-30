let products = [];
let categories = [];
let editId = null;

// 🔹 Charger catégories et produits
async function loadCategories() {
  try {
    categories = await window.api.getCategories();
    const select = document.getElementById('productCategory');
    select.innerHTML = `<option value="">-- Sélectionner une catégorie --</option>`;
    categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      select.appendChild(option);
    });
  } catch (err) {
    console.error("Erreur chargement catégories :", err);
  }
}

async function loadProducts() {
  try {
    products = await window.api.getProducts(); // à exposer dans preload/main
    renderProducts();
  } catch (err) {
    console.error("Erreur chargement produits :", err);
  }
}

// 🔹 Affichage
function renderProducts() {
  const tbody = document.getElementById('productsTable');
  tbody.innerHTML = '';

  products.forEach(p => {
    const category = categories.find(c => c.id === p.category_id);
    const categoryName = category ? category.name : '';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="p-3">${p.name}</td>
      <td class="p-3">${p.price}</td>
      <td class="p-3">${p.barcode || ''}</td>
      <td class="p-3">${p.description || ''}</td>
      <td class="p-3">${p.quantite || 0}</td>
      <td class="p-3">${categoryName}</td>
      <td class="p-3 text-right space-x-2">
        <button onclick="openEditModal(${p.id})"
          class="bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500">
          Modifier
        </button>
        <button onclick="deleteProduct(${p.id})"
          class="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
          Supprimer
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// 🔹 Modal
function openCreateModal() {
  editId = null;
  document.getElementById('modalTitle').innerText = "Nouveau produit";
  document.getElementById('productName').value = '';
  document.getElementById('productPrice').value = '';
  document.getElementById('productBarcode').value = '';
  document.getElementById('productDescription').value = '';
  document.getElementById('productQuantity').value = '';
  document.getElementById('productCategory').value = '';
  document.getElementById('productModal').classList.remove('hidden');
}

function openEditModal(id) {
  const p = products.find(pr => pr.id === id);
  editId = id;

  document.getElementById('modalTitle').innerText = "Modifier produit";
  document.getElementById('productName').value = p.name;
  document.getElementById('productPrice').value = p.price;
  document.getElementById('productBarcode').value = p.barcode || '';
  document.getElementById('productDescription').value = p.description || '';
  document.getElementById('productQuantity').value = p.quantite || 0;
  document.getElementById('productCategory').value = p.category_id || '';
  document.getElementById('productModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('productModal').classList.add('hidden');
}

// 🔹 Save
async function saveProduct() {
  const name = document.getElementById('productName').value.trim();
  const price = parseFloat(document.getElementById('productPrice').value);
  const barcode = document.getElementById('productBarcode').value.trim();
  const description = document.getElementById('productDescription').value.trim();
  const quantite = parseInt(document.getElementById('productQuantity').value) || 0;
  const category_id = parseInt(document.getElementById('productCategory').value) || null;

  if (!name || isNaN(price)) return alert("Nom et prix obligatoires");

  try {
    if (editId) {
      await window.api.updateProduct(editId, { name, price, barcode, description, quantite, category_id });
    } else {
      await window.api.createProduct({ name, price, barcode, description, quantite, category_id });
    }

    closeModal();
    await loadProducts();
  } catch (err) {
    console.error("Erreur enregistrement produit :", err);
  }
}

// 🔹 Delete
async function deleteProduct(id) {
  if (!confirm("Supprimer ce produit ?")) return;

  try {
    await window.api.deleteProduct(id);
    await loadProducts();
  } catch (err) {
    console.error("Erreur suppression produit :", err);
  }
}

// 🔹 Nav
function goBack() {
  window.location.href = "index.html";
}

// INIT
(async () => {
  await loadCategories();
  await loadProducts();
})();