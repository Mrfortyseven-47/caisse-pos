let categories = [];
let editId = null;

// 🔹 Charger les catégories depuis SQLite
async function loadCategories() {
  try {
    categories = await window.api.getCategories(); // IPC → main → db
    renderCategories();
  } catch (err) {
    console.error("Erreur lors du chargement des catégories :", err);
  }
}

// 🔹 Affichage
function renderCategories() {
  const tbody = document.getElementById('categoriesTable');
  tbody.innerHTML = '';

  categories.forEach(cat => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td class="p-3">${cat.name}</td>
      <td class="p-3 text-right space-x-2">
        <button
          onclick="openEditModal(${cat.id})"
          class="bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500">
          Modifier
        </button>

        <button
          onclick="deleteCategory(${cat.id})"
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
  document.getElementById('modalTitle').innerText = "Nouvelle catégorie";
  document.getElementById('categoryName').value = "";
  document.getElementById('categoryModal').classList.remove('hidden');
}

function openEditModal(id) {
  const cat = categories.find(c => c.id === id);
  editId = id;

  document.getElementById('modalTitle').innerText = "Modifier catégorie";
  document.getElementById('categoryName').value = cat.name;
  document.getElementById('categoryModal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('categoryModal').classList.add('hidden');
}

// 🔹 Save
async function saveCategory() {
  const name = document.getElementById('categoryName').value.trim();
  if (!name) return;

  try {
    if (editId) {
      await window.api.updateCategory(editId, name);
    } else {
      await window.api.createCategory(name);
    }

    closeModal();
    await loadCategories();
  } catch (err) {
    console.error("Erreur lors de l'enregistrement :", err);
  }
}

// 🔹 Delete
async function deleteCategory(id) {
  if (!confirm("Supprimer cette catégorie ?")) return;

  try {
    await window.api.deleteCategory(id);
    await loadCategories();
  } catch (err) {
    console.error("Erreur lors de la suppression :", err);
  }
}

// 🔹 Nav
function goBack() {
  window.location.href = "index.html";
}

// INIT
loadCategories();