document.addEventListener("DOMContentLoaded", () => {
  renderCart();
});

function renderCart() {
  const tbody = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");
  const emptyMsg = document.getElementById("cart-empty");
  const cartTable = document.getElementById("cart-table");

  if (!tbody) return;

  const cart = getCart();

  if (cart.length === 0) {
    if (cartTable) cartTable.style.display = "none";
    if (emptyMsg) emptyMsg.style.display = "block";
    if (subtotalEl) subtotalEl.textContent = "$0.00";
    if (totalEl) totalEl.textContent = "$0.00";
    return;
  }

  if (cartTable) cartTable.style.display = "";
  if (emptyMsg) emptyMsg.style.display = "none";

  tbody.innerHTML = cart.map((item) => {
    const image = item.image_url || "images/product-1.png";
    const lineTotal = (parseFloat(item.price) * item.quantity).toFixed(2);
    return `
      <tr data-id="${item.id}">
        <td class="product-thumbnail">
          <img src="${image}" alt="${item.name}" class="img-fluid"
               onerror="this.src='images/product-1.png'" style="max-width:80px;">
        </td>
        <td class="product-name">
          <h2 class="h5 text-black">${item.name}</h2>
          <small class="text-muted">$${parseFloat(item.price).toFixed(2)} each</small>
        </td>
        <td>$${parseFloat(item.price).toFixed(2)}</td>
        <td>
          <div class="input-group mb-3 d-flex align-items-center quantity-container" style="max-width:120px;">
            <div class="input-group-prepend">
              <button class="btn btn-outline-black decrease" type="button">&minus;</button>
            </div>
            <input type="text" class="form-control text-center quantity-amount"
                   value="${item.quantity}" readonly>
            <div class="input-group-append">
              <button class="btn btn-outline-black increase" type="button">&plus;</button>
            </div>
          </div>
        </td>
        <td class="line-total">$${lineTotal}</td>
        <td>
          <a href="#" class="btn btn-black btn-sm btn-remove">X</a>
        </td>
      </tr>`;
  }).join("");

  updateTotals();

  // Quantity increase
  tbody.querySelectorAll(".increase").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = parseInt(btn.closest("tr").dataset.id);
      changeQty(id, 1);
    });
  });

  // Quantity decrease
  tbody.querySelectorAll(".decrease").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = parseInt(btn.closest("tr").dataset.id);
      changeQty(id, -1);
    });
  });

  // Remove item
  tbody.querySelectorAll(".btn-remove").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = parseInt(btn.closest("tr").dataset.id);
      removeFromCart(id);
    });
  });
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart(cart);
  renderCart();
}

function removeFromCart(id) {
  const cart = getCart().filter((i) => i.id !== id);
  saveCart(cart);
  renderCart();
}

function updateTotals() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, i) => sum + parseFloat(i.price) * i.quantity, 0);
  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${subtotal.toFixed(2)}`;
}