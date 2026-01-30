document.getElementById('status').innerText =
  window.api.ping();

function navigate(module) {
  if (module === 'categories') {
    window.location.href = "categories.html";
  }
  if (module === 'products') {
    window.location.href = "products.html";
  }
  if (module === 'caisse') {
    window.location.href = "caisse.html";
  }
}