// =============================
// STATE GLOBAL
// =============================
let productsDB = [];
let cart = [];

// =============================
// INIT APP
// =============================
document.addEventListener("DOMContentLoaded", async () => {
  await loadProducts();
  initBarcodeScanner();
  updateDateTime();
  setInterval(updateDateTime, 1000);
});

// =============================
// LOAD PRODUITS DEPUIS DB
// =============================
async function loadProducts() {
  try {
    productsDB = await window.api.getProducts();
    console.log("Produits chargés :", productsDB);
  } catch (error) {
    console.error("Erreur chargement produits :", error);
    alert("Impossible de charger les produits");
  }
}

// =============================
// SCANNER CODE BARRE
// =============================
function initBarcodeScanner() {
  const input = document.getElementById("barcodeInput");

  if (!input) return;

  input.addEventListener("keypress", e => {
    if (e.key === "Enter") {
      const code = e.target.value.trim();
      addProductByBarcode(code);
      e.target.value = "";
    }
  });
}

// =============================
// AJOUT PAR CODE BARRE
// =============================
function addProductByBarcode(barcode) {
  const product = productsDB.find(p => p.barcode === barcode);

  if (!product) {
    alert("Produit introuvable");
    return;
  }

  addToCart(product, 1);
}

// =============================
// AJOUT MANUEL
// =============================
function manualAdd() {
  const nameInput = document.getElementById("manualInput");

  if (!nameInput) return;

  const name = nameInput.value.toLowerCase();

  const product = productsDB.find(p =>
    p.name.toLowerCase().includes(name)
  );

  if (!product) {
    alert("Produit introuvable");
    return;
  }

  openQuantityPad(product);
  nameInput.value = "";
}

// =============================
// AJOUT PANIER
// =============================
function addToCart(product, quantity = 1) {
  const existing = cart.find(i => i.id === product.id);

  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({
      ...product,
      qty: quantity
    });
  }

  renderCart();
}

// =============================
// RENDER PANIER
// =============================
function renderCart() {
  const tbody = document.getElementById("cartTable");

  if (!tbody) return;

  tbody.innerHTML = "";

  cart.forEach(item => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td class="p-3">${item.name}</td>
      <td class="p-3 text-center">${item.price}</td>
      <td class="p-3 text-center">${item.qty}</td>
      <td class="p-3 text-center">${item.price * item.qty}</td>
      <td class="p-3 text-center">
        <button onclick="removeItem(${item.id})"
          class="bg-red-500 text-white px-2 py-1 rounded">
          X
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });

  calculateTotal();
}

// =============================
// TOTAL
// =============================
function calculateTotal() {
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const totalEl = document.getElementById("totalAmount");
  if (totalEl) totalEl.innerText = total;
}

// =============================
// SUPPRIMER ITEM
// =============================
function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  renderCart();
}

// =============================
// RESET PANIER
// =============================
function resetCart() {
  if (!confirm("Nouveau ticket ?")) return;
  cart = [];
  renderCart();
}

// =============================
// DATE + HEURE + SECONDES
// =============================
function updateDateTime() {
  const el = document.getElementById("dateTime");

  if (!el) return;

  const now = new Date();

  el.innerText = now.toLocaleString();
}

// =============================
// PAVE NUMERIQUE QUANTITE
// =============================
let currentProductForPad = null;
let quantityBuffer = "";

function openQuantityPad(product) {
  currentProductForPad = product;
  quantityBuffer = "";

  document.getElementById("quantityPad").classList.remove("hidden");
  updatePadDisplay();
}

function padPress(value) {
  quantityBuffer += value;
  updatePadDisplay();
}

function padClear() {
  quantityBuffer = "";
  updatePadDisplay();
}

function padValidate() {
  if (!currentProductForPad) return;

  const qty = parseInt(quantityBuffer || "1");

  addToCart(currentProductForPad, qty);

  closePad();
}

function closePad() {
  document.getElementById("quantityPad").classList.add("hidden");
  currentProductForPad = null;
}

function updatePadDisplay() {
  const el = document.getElementById("padDisplay");
  if (el) el.innerText = quantityBuffer || "0";
}

// =============================
// BOUTON RETOUR
// =============================
function goBack() {
  window.history.back();
}

// =============================
// IMPRIMER / GÉNÉRER PDF TICKET
// =============================
async function printTicket() {
  try {
    if (!window.api || !window.api.printTicket) {
      // Fallback à print natif si l'API n'est pas disponible
      console.warn('API printTicket non disponible, fallback window.print()');
      window.print();
      return;
    }

    const res = await window.api.printTicket();

    if (res && res.canceled) {
      console.log('Génération PDF annulée par l\'utilisateur');
      return;
    }

    console.log('Ticket PDF enregistré:', res.filePath);
    alert('Ticket enregistré: ' + res.filePath);
  } catch (err) {
    console.error('Erreur lors de la génération du PDF :', err);
    alert('Erreur lors de la génération du PDF. Voir console pour détails.');
  }
}