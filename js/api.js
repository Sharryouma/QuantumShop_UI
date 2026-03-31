const API_BASE = "http://localhost:8002";

// ── Cart helpers (localStorage) ──────────────────────────────────────────────

function getCart() {
  return JSON.parse(localStorage.getItem("furni_cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("furni_cart", JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((i) => i.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  saveCart(cart);
  showToast(`"${product.name}" added to cart`);
}

function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce((sum, i) => sum + i.quantity, 0);
  const badge = document.getElementById("cart-badge");
  if (badge) {
    badge.textContent = total;
    badge.style.display = total > 0 ? "inline-block" : "none";
  }
}

// ── Toast notification ───────────────────────────────────────────────────────

function showToast(message) {
  let toast = document.getElementById("furni-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "furni-toast";
    toast.style.cssText = `
      position: fixed; bottom: 30px; right: 30px; z-index: 9999;
      background: #2f2f2f; color: #fff; padding: 12px 20px;
      border-radius: 6px; font-size: 14px; opacity: 0;
      transition: opacity .3s ease; pointer-events: none;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = "1";
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => (toast.style.opacity = "0"), 2500);
}

// Run badge update on every page load
document.addEventListener("DOMContentLoaded", updateCartBadge);