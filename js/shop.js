document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  grid.innerHTML = `
    <div class="col-12 text-center py-5">
      <div class="spinner-border text-secondary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-muted">Loading products...</p>
    </div>`;

  try {
    const res = await fetch(`${API_BASE}/products/`);
    if (!res.ok) throw new Error("Failed to fetch products");
    const products = await res.json();

    if (products.length === 0) {
      grid.innerHTML = `
        <div class="col-12 text-center py-5">
          <p class="text-muted">No products available yet.</p>
        </div>`;
      return;
    }

    grid.innerHTML = products.map((p) => buildProductCard(p)).join("");

    // Attach add-to-cart listeners
    grid.querySelectorAll(".btn-add-to-cart").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const card = btn.closest("[data-product]");
        const product = JSON.parse(card.dataset.product);
        addToCart(product);
      });
    });
  } catch (err) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5">
        <p class="text-danger">Could not load products. Make sure the API server is running.</p>
      </div>`;
    console.error(err);
  }
});

function buildProductCard(p) {
  const image = p.image_url || "images/product-1.png";
  const price = parseFloat(p.price).toFixed(2);
  const productData = JSON.stringify(p).replace(/"/g, "&quot;");

  return `
    <div class="col-12 col-md-4 col-lg-3 mb-5"
         data-product="${productData}">
      <a class="product-item" href="#">
        <img src="${image}" class="img-fluid product-thumbnail" alt="${p.name}"
             onerror="this.src='images/product-1.png'">
        <h3 class="product-title">${p.name}</h3>
        <strong class="product-price">$${price}</strong>
        <span class="icon-cross btn-add-to-cart">
          <img src="images/cross.svg" class="img-fluid">
        </span>
      </a>
    </div>`;
}