document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("featured-products");
  if (!container) return;

  try {
    const res = await fetch(`${API_BASE}/products/`);
    if (!res.ok) throw new Error("Failed to fetch products");
    const products = await res.json();

    // Show only the first 3 as featured
    const featured = products.slice(0, 3);
    if (featured.length === 0) return;

    container.innerHTML = featured.map((p) => {
      const image = p.image_url || "images/product-1.png";
      const price = parseFloat(p.price).toFixed(2);
      const productData = JSON.stringify(p).replace(/"/g, "&quot;");

      return `
        <div class="col-12 col-md-4 col-lg-3 mb-5 mb-md-0"
             data-product="${productData}">
          <a class="product-item" href="shop.html">
            <img src="${image}" class="img-fluid product-thumbnail" alt="${p.name}"
                 onerror="this.src='images/product-1.png'">
            <h3 class="product-title">${p.name}</h3>
            <strong class="product-price">$${price}</strong>
            <span class="icon-cross btn-add-to-cart">
              <img src="images/cross.svg" class="img-fluid">
            </span>
          </a>
        </div>`;
    }).join("");

    container.querySelectorAll(".btn-add-to-cart").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const card = btn.closest("[data-product]");
        const product = JSON.parse(card.dataset.product);
        addToCart(product);
      });
    });
  } catch (err) {
    console.error("Could not load featured products:", err);
  }
});