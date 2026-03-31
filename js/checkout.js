document.addEventListener("DOMContentLoaded", () => {
  renderOrderSummary();

  const form = document.getElementById("checkout-form");
  if (form) {
    form.addEventListener("submit", handleCheckout);
  }
});

function renderOrderSummary() {
  const tbody = document.getElementById("order-summary-body");
  const subtotalEl = document.getElementById("order-subtotal");
  const totalEl = document.getElementById("order-total");
  const cart = getCart();

  if (!tbody) return;

  if (cart.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="2" class="text-center text-muted py-3">
          Your cart is empty. <a href="shop.html">Continue shopping</a>
        </td>
      </tr>`;
    if (subtotalEl) subtotalEl.textContent = "$0.00";
    if (totalEl) totalEl.textContent = "$0.00";
    return;
  }

  let subtotal = 0;
  tbody.innerHTML = cart.map((item) => {
    const lineTotal = parseFloat(item.price) * item.quantity;
    subtotal += lineTotal;
    return `
      <tr>
        <td>${item.name} <strong class="mx-2">x</strong> ${item.quantity}</td>
        <td>$${lineTotal.toFixed(2)}</td>
      </tr>`;
  }).join("");

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${subtotal.toFixed(2)}`;
}

async function handleCheckout(e) {
  e.preventDefault();

  const cart = getCart();
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const firstName = document.getElementById("c_fname")?.value?.trim();
  const lastName = document.getElementById("c_lname")?.value?.trim();
  const email = document.getElementById("c_email")?.value?.trim();

  if (!firstName || !lastName || !email) {
    alert("Please fill in your first name, last name, and email.");
    return;
  }

  const submitBtn = document.getElementById("place-order-btn");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Placing order...";
  }

  const payload = {
    customer_name: `${firstName} ${lastName}`,
    customer_email: email,
    items: cart.map((i) => ({
      product_id: i.id,
      quantity: i.quantity,
    })),
  };

  try {
    const res = await fetch(`${API_BASE}/orders/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Order failed");
    }

    const order = await res.json();

    // Clear cart
    localStorage.removeItem("furni_cart");
    updateCartBadge();

    // Show success message
    const formSection = document.getElementById("checkout-section");
    if (formSection) {
      formSection.innerHTML = `
        <div class="container py-5 text-center">
          <div class="mb-4">
            <span style="font-size:60px;">✓</span>
          </div>
          <h2 class="text-black mb-3">Order Placed!</h2>
          <p class="text-muted mb-1">Thank you, <strong>${firstName}</strong>. Your order has been received.</p>
          <p class="text-muted mb-4">Order ID: <strong>#${order.id}</strong> &mdash; Total: <strong>$${parseFloat(order.total_amount).toFixed(2)}</strong></p>
          <a href="shop.html" class="btn btn-primary">Continue Shopping</a>
        </div>`;
    }
  } catch (err) {
    alert(`Order failed: ${err.message}`);
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Place Order";
    }
  }
}