const state = {
  products: [],
  query: "",
  category: "All"
};

const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const productGrid = document.getElementById("productGrid");
const resultSummary = document.getElementById("resultSummary");
const template = document.getElementById("productCardTemplate");
const modalOverlay = document.getElementById("productModalOverlay");
const modalCloseButton = document.getElementById("modalCloseButton");
const modalImage = document.getElementById("modalImage");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalPrice = document.getElementById("modalPrice");
const modalMeta = document.getElementById("modalMeta");
const modalDescription = document.getElementById("modalDescription");
const modalMessageLink = document.getElementById("modalMessageLink");
const modalPhotoLink = document.getElementById("modalPhotoLink");
const fallbackProductsElement = document.getElementById("fallbackProducts");

function formatPrice(price) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  }).format(Number(price));
}

function getCategories(products) {
  return ["All", ...new Set(products.map((product) => product.category).filter(Boolean))];
}

function getFilteredProducts() {
  const query = state.query.trim().toLowerCase();

  return state.products.filter((product) => {
    const matchesCategory = state.category === "All" || product.category === state.category;
    const matchesQuery = [product.title, product.category, product.location, product.description]
      .join(" ")
      .toLowerCase()
      .includes(query);
    return matchesCategory && matchesQuery;
  });
}

function buildMessageLink(product) {
  const subject = encodeURIComponent(`Inquiry: ${product.title}`);
  const body = encodeURIComponent(
    `Hi, I am interested in this item:\n\n${product.title}\nPrice: ${formatPrice(product.price)}\nLocation: ${product.location}\n\nPlease let me know if it is still available.`
  );
  return `mailto:ajmalinao03@gmail.com?subject=${subject}&body=${body}`;
}

function getFallbackProducts() {
  try {
    return JSON.parse(fallbackProductsElement?.textContent || "[]");
  } catch {
    return [];
  }
}

function openModal(product) {
  modalImage.src = product.image;
  modalImage.alt = product.title;
  modalCategory.textContent = product.category;
  modalTitle.textContent = product.title;
  modalPrice.textContent = formatPrice(product.price);
  modalMeta.textContent = `${product.condition} • ${product.location} • ${product.statusLabel}`;
  modalDescription.textContent = product.description;
  modalMessageLink.href = buildMessageLink(product);
  modalPhotoLink.href = product.image;
  modalOverlay.classList.remove("hidden");
  modalOverlay.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  modalOverlay.setAttribute("aria-hidden", "true");
}

function renderFilters() {
  const categories = getCategories(state.products);
  categoryFilters.innerHTML = "";

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter-chip${state.category === category ? " active" : ""}`;
    button.textContent = category;
    button.addEventListener("click", () => {
      state.category = category;
      renderFilters();
      renderProducts();
    });
    categoryFilters.appendChild(button);
  });
}

function renderProducts() {
  const products = getFilteredProducts();
  resultSummary.textContent = `${products.length} item${products.length === 1 ? "" : "s"} shown`;
  productGrid.innerHTML = "";

  if (!products.length) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.innerHTML = "<strong>No matching products.</strong><p>Try another keyword or pick a different category.</p>";
    productGrid.appendChild(emptyState);
    return;
  }

  products.forEach((product) => {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector(".product-card");
    const image = fragment.querySelector(".product-image");
    const title = fragment.querySelector(".product-title");
    const messageLink = fragment.querySelector(".product-message");
    const photoLink = fragment.querySelector(".product-photo");

    image.src = product.image;
    image.alt = product.title;
    fragment.querySelector(".product-category").textContent = product.category;
    title.textContent = product.title;
    fragment.querySelector(".product-condition").textContent = product.condition;
    fragment.querySelector(".product-price").textContent = formatPrice(product.price);
    fragment.querySelector(".product-location").textContent = `${product.location} • ${product.statusLabel}`;
    fragment.querySelector(".product-description").textContent = product.description;
    messageLink.href = buildMessageLink(product);
    photoLink.href = product.image;

    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View details for ${product.title}`);
    card.addEventListener("click", () => openModal(product));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal(product);
      }
    });
    messageLink.addEventListener("click", (event) => event.stopPropagation());
    photoLink.addEventListener("click", (event) => event.stopPropagation());

    productGrid.appendChild(fragment);
  });
}

async function loadProducts() {
  try {
    if (window.location.protocol === "file:") {
      state.products = getFallbackProducts();
      renderFilters();
      renderProducts();
      resultSummary.textContent = `${state.products.length} items shown · local file preview mode`;
      return;
    }

    const response = await fetch("./data/products.json");
    if (!response.ok) {
      throw new Error("Could not load product data.");
    }

    state.products = await response.json();
    renderFilters();
    renderProducts();
  } catch (error) {
    resultSummary.textContent = error.message;
    productGrid.innerHTML = '<div class="empty-state"><strong>Catalog unavailable.</strong><p>Serve this folder with static hosting so the JSON file can load correctly.</p></div>';
  }
}

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderProducts();
});

modalCloseButton.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalOverlay.classList.contains("hidden")) {
    closeModal();
  }
});

loadProducts();
