/* =========================================
   CHOPTRAY — STOREFRONT & OWNER OS
========================================= */

const VENDOR_WHATSAPP = "2348140987265";
const VALID_OWNER_PINS = ["1234", "1233"];
const STORAGE_KEY = "choptray_kitchen_v1";

const DEFAULT_DATA = {
  menu: [
    {
      id: 1,
      name: "Smoky Party Jollof & Grilled Chicken",
      category: "Rice & Mains",
      price: 4500,
      desc: "Firewood-style Nigerian jollof rice served with spiced grilled chicken and sweet fried plantain.",
      image: "https://cdn.grandranker.com/articles/jollof-rice-and-grilled-chicken-a-complete-guide-1792734957.jpg"
    },
    {
      id: 2,
      name: "Beef Suya, Jollof & Plantain Tray",
      category: "Grills & Sides",
      price: 5500,
      desc: "Spicy suya skewers paired with party jollof rice and caramelized plantain slices.",
      image: "https://www.tilda.com/wp-content/uploads/2024/08/jollof-suya-platter-high-res-min-scaled.jpg"
    },
    {
      id: 3,
      name: "Seafood Okra & Poundo Yam",
      category: "Rice & Mains",
      price: 6500,
      desc: "Rich coastal okra soup loaded with prawns, calamari, and fresh croaker fish.",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80"
    },
    {
      id: 4,
      name: "Chilled Tiger Nut & Zobo Duo",
      category: "Drinks",
      price: 2000,
      desc: "Freshly pressed creamy tiger nut milk paired with spiced hibiscus zobo.",
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=80"
    }
  ],
  orders: [
    {
      id: "ORD-104",
      customer: "Amaka Eze",
      zone: "Lekki / VI / Ikoyi (₦2,000)",
      itemsSummary: "Smoky Party Jollof & Grilled Chicken (x2)",
      categoryBreakdown: { "Rice & Mains": 9000 },
      total: 11000,
      status: "Delivered",
      time: "Today, 1:15 PM"
    },
    {
      id: "ORD-105",
      customer: "Ibrahim Musa (Abuja)",
      zone: "Far-Away / Interstate Cold-Pack Shipping (₦7,500)",
      itemsSummary: "Beef Suya, Jollof & Plantain Tray (x3)",
      categoryBreakdown: { "Grills & Sides": 16500 },
      total: 24000,
      status: "Preparing",
      time: "Today, 3:40 PM"
    }
  ]
};

let appState = (() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(DEFAULT_DATA);
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
})();

let cart = [];
let activeCategory = "All";
let isOwnerUnlocked = false;
let uploadedCompressedImage = "";

const saveState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {
    alert("Storage limit reached. Try using a smaller photo or an image URL.");
  }
};

const formatNaira = n => "₦" + Number(n).toLocaleString("en-NG");

/* =========================================
   1. CUSTOMER MENU RENDERING
========================================= */
function renderMenu() {
  const grid = document.getElementById("menuGrid");
  const items = activeCategory === "All"
    ? appState.menu
    : appState.menu.filter(item => item.category === activeCategory);

  grid.innerHTML = items.map(item => `
    <article class="food-card">
      <img src="${item.image}" alt="${item.name}" class="food-img" />
      <div class="food-body">
        <span class="food-cat">${item.category}</span>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="food-foot">
          <strong class="food-price">${formatNaira(item.price)}</strong>
          <button type="button" class="add-btn" data-add="${item.id}">+ Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");
}

document.getElementById("categoryTabs").addEventListener("click", e => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.cat;
  renderMenu();
});

/* =========================================
   2. ADD TO CART / REMOVE FROM CART
========================================= */
function renderCart() {
  const container = document.getElementById("cartItemsContainer");
  const countEl = document.getElementById("cartCount");
  countEl.textContent = cart.reduce((sum, item) => sum + item.qty, 0);

  if (cart.length === 0) {
    container.innerHTML = `<p style="color:#78716c;text-align:center;padding:2rem 0;">Your ChopTray is empty. Add a meal from the menu!</p>`;
  } else {
    container.innerHTML = cart.map(item => `
      <div class="cart-row">
        <div>
          <strong>${item.name}</strong>
          <div style="font-size:0.8rem;color:#57534e">${formatNaira(item.price)} each</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-dec="${item.id}">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-inc="${item.id}">+</button>
          <button type="button" class="remove-item" data-rem="${item.id}">Remove</button>
        </div>
      </div>
    `).join("");
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = Number(document.getElementById("deliveryZoneSelect").value || 0);
  document.getElementById("cartSubtotal").textContent = formatNaira(subtotal);
  document.getElementById("cartDeliveryFee").textContent = formatNaira(deliveryFee);
  document.getElementById("cartGrandTotal").textContent = formatNaira(subtotal + deliveryFee);
}

document.getElementById("menuGrid").addEventListener("click", e => {
  const id = Number(e.target.dataset.add);
  if (!id) return;
  const dish = appState.menu.find(m => m.id === id);
  if (!dish) return;

  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...dish, qty: 1 });

  renderCart();
  document.getElementById("cartDrawer").hidden = false;
});

document.getElementById("cartItemsContainer").addEventListener("click", e => {
  const inc = Number(e.target.dataset.inc);
  const dec = Number(e.target.dataset.dec);
  const rem = Number(e.target.dataset.rem);

  if (inc) {
    const item = cart.find(c => c.id === inc);
    if (item) item.qty += 1;
  } else if (dec) {
    const item = cart.find(c => c.id === dec);
    if (item) {
      item.qty -= 1;
      if (item.qty <= 0) cart = cart.filter(c => c.id !== dec);
    }
  } else if (rem) {
    cart = cart.filter(c => c.id !== rem);
  }
  renderCart();
});

document.getElementById("deliveryZoneSelect").addEventListener("change", renderCart);
document.getElementById("openCartBtn").onclick = () => (document.getElementById("cartDrawer").hidden = false);
document.getElementById("closeCartBtn").onclick = () => (document.getElementById("cartDrawer").hidden = true);

/* =========================================
   3. CHECKOUT -> LOG SALE + WHATSAPP ORDER
========================================= */
document.getElementById("checkoutForm").addEventListener("submit", e => {
  e.preventDefault();
  if (cart.length === 0) {
    alert("Please add at least one item to your ChopTray first.");
    return;
  }

  const name = document.getElementById("orderCustomerName").value.trim();
  const address = document.getElementById("orderAddress").value.trim();
  const zoneSelect = document.getElementById("deliveryZoneSelect");
  const deliveryFee = Number(zoneSelect.value);
  const zoneLabel = zoneSelect.options[zoneSelect.selectedIndex].dataset.label;

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const grandTotal = subtotal + deliveryFee;

  const categoryBreakdown = {};
  cart.forEach(item => {
    categoryBreakdown[item.category] = (categoryBreakdown[item.category] || 0) + item.price * item.qty;
  });

  const itemsSummary = cart.map(i => `${i.name} (x${i.qty})`).join(", ");

  appState.orders.unshift({
    id: "ORD-" + Math.floor(106 + Math.random() * 890),
    customer: name,
    zone: zoneLabel,
    itemsSummary,
    categoryBreakdown,
    total: grandTotal,
    status: "New Order",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  saveState();

  const waText =
`Hello ChopTray, I would like to place an order:

Name: ${name}
Items: ${itemsSummary}
Delivery Zone: ${zoneLabel}
Address: ${address}
Total Amount: ${formatNaira(grandTotal)}`;

  cart = [];
  renderCart();
  e.target.reset();
  document.getElementById("cartDrawer").hidden = true;

  window.open(`https://wa.me/${VENDOR_WHATSAPP}?text=${encodeURIComponent(waText)}`, "_blank", "noopener");
});

/* =========================================
   4. OWNER-ONLY PORTAL (AUTO-LOCKING)
========================================= */
const ownerModal = document.getElementById("ownerModal");
const loginGate = document.getElementById("ownerLoginGate");
const workspace = document.getElementById("ownerWorkspace");

function lockAndCloseOwnerModal() {
  isOwnerUnlocked = false;
  workspace.hidden = true;
  loginGate.hidden = false;
  document.getElementById("pinError").textContent = "";
  document.getElementById("ownerPinInput").value = "";
  ownerModal.hidden = true;
}

document.getElementById("openOwnerModalBtn").onclick = () => {
  isOwnerUnlocked = false;
  loginGate.hidden = false;
  workspace.hidden = true;
  document.getElementById("pinError").textContent = "";
  document.getElementById("ownerPinInput").value = "";
  ownerModal.hidden = false;
};

document.getElementById("closeOwnerBtn").onclick = lockAndCloseOwnerModal;

ownerModal.addEventListener("click", e => {
  if (e.target === ownerModal) {
    lockAndCloseOwnerModal();
  }
});

document.getElementById("ownerPinForm").addEventListener("submit", e => {
  e.preventDefault();
  const entered = document.getElementById("ownerPinInput").value.trim();
  if (VALID_OWNER_PINS.includes(entered)) {
    isOwnerUnlocked = true;
    document.getElementById("pinError").textContent = "";
    e.target.reset();
    loginGate.hidden = true;
    workspace.hidden = false;
    renderOwnerDashboard();
  } else {
    document.getElementById("pinError").textContent = "Wrong PIN";
  }
});

document.getElementById("lockOwnerBtn").onclick = () => {
  isOwnerUnlocked = false;
  workspace.hidden = true;
  loginGate.hidden = false;
  document.getElementById("pinError").textContent = "";
};

document.getElementById("resetChopTrayBtn").onclick = () => {
  localStorage.removeItem(STORAGE_KEY);
  appState = structuredClone(DEFAULT_DATA);
  activeCategory = "All";
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.cat === "All"));
  renderMenu();
  renderOwnerDashboard();
};

document.querySelectorAll(".owner-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".owner-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".owner-panel").forEach(p => (p.hidden = true));
    document.getElementById(`panel-${tab.dataset.otab}`).hidden = false;
  });
});

function renderOwnerDashboard() {
  if (!isOwnerUnlocked) return;

  const totalRev = appState.orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = appState.orders.length;
  const avgOrder = totalOrders ? Math.round(totalRev / totalOrders) : 0;

  document.getElementById("statRevenue").textContent = formatNaira(totalRev);
  document.getElementById("statOrders").textContent = totalOrders;
  document.getElementById("statAvg").textContent = formatNaira(avgOrder);

  const catTotals = { "Rice & Mains": 0, "Grills & Sides": 0, "Drinks": 0 };
  appState.orders.forEach(o => {
    if (o.categoryBreakdown) {
      Object.entries(o.categoryBreakdown).forEach(([cat, amt]) => {
        catTotals[cat] = (catTotals[cat] || 0) + amt;
      });
    }
  });

  const maxCat = Math.max(...Object.values(catTotals), 1);
  document.getElementById("categoryBars").innerHTML = Object.entries(catTotals).map(([cat, amt]) => `
    <div class="bar-row">
      <div style="display:flex;justify-content:space-between">
        <span>${cat}</span><strong>${formatNaira(amt)}</strong>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${(amt / maxCat) * 100}%"></div></div>
    </div>
  `).join("");

  document.getElementById("statTopDish").textContent = appState.menu[0]?.name.split("&")[0] || "Jollof Rice";

  const statuses = ["New Order", "Preparing", "Out for Delivery", "Delivered"];
  document.getElementById("ownerOrdersList").innerHTML = appState.orders.map((o, idx) => `
    <div class="order-row">
      <div>
        <strong>${o.id} · ${o.customer}</strong>
        <div style="color:#57534e;font-size:0.8rem">${o.itemsSummary}</div>
        <div style="color:#78716c;font-size:0.76rem">${o.zone} · ${o.time}</div>
      </div>
      <div class="order-controls">
        <strong>${formatNaira(o.total)}</strong>
        <select class="status-select" data-order-idx="${idx}">
          ${statuses.map(st => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </div>
    </div>
  `).join("");

  document.getElementById("ownerMenuList").innerHTML = appState.menu.map(item => `
    <div class="manage-row">
      <div style="display:flex;align-items:center;gap:0.75rem">
        <img src="${item.image}" alt="" style="width:48px;height:48px;border-radius:8px;object-fit:cover" />
        <div>
          <strong>${item.name}</strong>
          <div style="font-size:0.8rem;color:#57534e">${item.category} · ${formatNaira(item.price)}</div>
        </div>
      </div>
      <div style="display:flex;gap:0.4rem">
        <button type="button" class="btn-secondary" style="padding:0.35rem 0.7rem;font-size:0.78rem" data-edit-dish="${item.id}">Edit</button>
        <button type="button" class="remove-item" data-del-dish="${item.id}">Delete</button>
      </div>
    </div>
  `).join("");
}

document.getElementById("ownerOrdersList").addEventListener("change", e => {
  const select = e.target.closest(".status-select");
  if (!select) return;
  const idx = Number(select.dataset.orderIdx);
  if (appState.orders[idx]) {
    appState.orders[idx].status = select.value;
    saveState();
  }
});

/* =========================================
   5. OWNER ADD / EDIT FOOD & COMPRESS PHOTO
========================================= */
function compressImageFile(file, maxWidth = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

document.getElementById("dishImageFile").addEventListener("change", async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  uploadedCompressedImage = await compressImageFile(file);
});

document.getElementById("addDishForm").addEventListener("submit", e => {
  e.preventDefault();
  const editId = Number(document.getElementById("editDishId").value);
  const name = document.getElementById("dishName").value.trim();
  const price = Number(document.getElementById("dishPrice").value);
  const category = document.getElementById("dishCategory").value;
  const desc = document.getElementById("dishDesc").value.trim();
  const urlInput = document.getElementById("dishImageUrl").value.trim();

  const existing = editId ? appState.menu.find(m => m.id === editId) : null;
  const finalImage =
    uploadedCompressedImage ||
    urlInput ||
    existing?.image ||
    "https://cdn.grandranker.com/articles/jollof-rice-and-grilled-chicken-a-complete-guide-1792734957.jpg";

  if (existing) {
    existing.name = name;
    existing.price = price;
    existing.category = category;
    existing.desc = desc;
    existing.image = finalImage;
  } else {
    appState.menu.unshift({
      id: Date.now(),
      name,
      category,
      price,
      desc,
      image: finalImage
    });
  }

  uploadedCompressedImage = "";
  document.getElementById("editDishId").value = "";
  document.getElementById("dishFormTitle").textContent = "Add New Dish to Menu";
  document.getElementById("cancelEditBtn").hidden = true;
  e.target.reset();

  saveState();
  renderMenu();
  renderOwnerDashboard();
});

document.getElementById("ownerMenuList").addEventListener("click", e => {
  const editId = Number(e.target.dataset.editDish);
  const delId = Number(e.target.dataset.delDish);

  if (editId) {
    const dish = appState.menu.find(m => m.id === editId);
    if (!dish) return;
    document.getElementById("editDishId").value = dish.id;
    document.getElementById("dishName").value = dish.name;
    document.getElementById("dishPrice").value = dish.price;
    document.getElementById("dishCategory").value = dish.category;
    document.getElementById("dishDesc").value = dish.desc;
    document.getElementById("dishImageUrl").value = dish.image.startsWith("http") ? dish.image : "";
    document.getElementById("dishFormTitle").textContent = `Editing: ${dish.name}`;
    document.getElementById("cancelEditBtn").hidden = false;
  } else if (delId) {
    appState.menu = appState.menu.filter(m => m.id !== delId);
    saveState();
    renderMenu();
    renderOwnerDashboard();
  }
});

document.getElementById("cancelEditBtn").onclick = () => {
  document.getElementById("addDishForm").reset();
  document.getElementById("editDishId").value = "";
  document.getElementById("dishFormTitle").textContent = "Add New Dish to Menu";
  document.getElementById("cancelEditBtn").hidden = true;
  uploadedCompressedImage = "";
};

// Initialize
renderMenu();
renderCart();
