(function () {
  "use strict";

  var data = window.EGITSEL_DATA;
  var state = {
    category: "all",
    search: "",
    sort: "popular",
    noMaterial: false,
    cart: loadCart()
  };

  var ICONS = {
    all: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
    geleneksel: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/><line x1="12" y1="15" x2="12" y2="21"/></svg>',
    sinif: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12"/><line x1="8" y1="20" x2="16" y2="20"/><line x1="12" y1="16" x2="12" y2="20"/></svg>',
    bahce: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6L18.4 18.4"/><path d="M18.4 5.6L5.6 18.4"/></svg>',
    yaratici: '<svg viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>'
  };

  var els = {
    todayDate: document.getElementById("todayDate"),
    categoryList: document.getElementById("categoryList"),
    videoGrid: document.getElementById("videoGrid"),
    productGrid: document.getElementById("productGrid"),
    resultCount: document.getElementById("resultCount"),
    emptyState: document.getElementById("emptyState"),
    searchInput: document.getElementById("searchInput"),
    sortSelect: document.getElementById("sortSelect"),
    noMaterialCheck: document.getElementById("noMaterialCheck"),
    rulesModal: document.getElementById("rulesModal"),
    modalMeta: document.getElementById("modalMeta"),
    modalTitle: document.getElementById("modalTitle"),
    modalSummary: document.getElementById("modalSummary"),
    modalSteps: document.getElementById("modalSteps"),
    modalInstagram: document.getElementById("modalInstagram"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    openCartBtn: document.getElementById("openCartBtn"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartBackdrop: document.getElementById("cartBackdrop"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartCount: document.getElementById("cartCount"),
    cartItems: document.getElementById("cartItems"),
    cartTotal: document.getElementById("cartTotal"),
    checkoutForm: document.getElementById("checkoutForm"),
    checkoutMsg: document.getElementById("checkoutMsg")
  };

  function setTurkishDate() {
    if (!els.todayDate) return;
    try {
      var now = new Date();
      var formatted = now.toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        weekday: "long"
      });
      els.todayDate.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
    } catch (e) {
      els.todayDate.textContent = "Eğitsel Oyun Kütüphanesi";
    }
  }

  function normalizeTr(str) {
    return String(str || "")
      .toLocaleLowerCase("tr-TR")
      .replace(/[çğıöşü]/g, function (c) {
        return { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[c] || c;
      });
  }

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem("eo_cart") || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem("eo_cart", JSON.stringify(state.cart));
    } catch (e) {}
  }

  function renderCategories() {
    els.categoryList.innerHTML = "";
    data.categories.forEach(function (cat) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rail-item" + (state.category === cat.id ? " active" : "");
      btn.innerHTML = (ICONS[cat.id] || ICONS.all) + "<span>" + cat.label + "</span>";
      btn.addEventListener("click", function () {
        state.category = cat.id;
        renderCategories();
        renderVideos();
      });
      els.categoryList.appendChild(btn);
    });
  }

  function getFilteredGames() {
    var q = normalizeTr(state.search.trim());
    var list = data.games.filter(function (g) {
      if (state.category !== "all" && g.category !== state.category) return false;
      if (state.noMaterial && g.material !== "malzemesiz") return false;
      if (q) {
        var hay = normalizeTr(g.title + " " + g.summary + " " + g.categoryLabel);
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (state.sort === "newest") return b.date.localeCompare(a.date);
      if (state.sort === "az") return a.title.localeCompare(b.title, "tr");
      return b.likes - a.likes;
    });
    return list;
  }

  function renderVideos() {
    var list = getFilteredGames();
    els.resultCount.textContent = list.length + " video";
    els.emptyState.hidden = list.length > 0;
    els.videoGrid.innerHTML = "";

    list.forEach(function (g) {
      var card = document.createElement("article");
      card.className = "video-card";
      card.innerHTML =
        '<div class="embed-box">' +
          '<iframe src="https://www.instagram.com/reel/' + g.reelCode + '/embed/" loading="lazy" allowtransparency="true" allowfullscreen="true" title="' + g.title + '"></iframe>' +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-meta">' +
            '<span>' + g.categoryLabel + ' · ' + g.duration + '</span>' +
            '<span>' + g.likes.toLocaleString("tr-TR") + ' beğeni</span>' +
          '</div>' +
          '<h3>' + g.title + '</h3>' +
          '<p class="card-summary">' + g.summary + '</p>' +
          '<div class="card-actions">' +
            '<button type="button" class="btn" data-rules="' + g.id + '">Kurallar</button>' +
            '<a class="btn-outline" href="' + g.reelUrl + '" target="_blank" rel="noopener noreferrer">Instagram</a>' +
          '</div>' +
        '</div>';
      els.videoGrid.appendChild(card);
    });
  }

  function openRules(gameId) {
    var g = data.games.find(function (x) { return x.id === gameId; });
    if (!g) return;
    els.modalMeta.textContent = g.categoryLabel + " · " + g.ages + " · " + g.duration;
    els.modalTitle.textContent = g.title;
    els.modalSummary.textContent = g.summary;
    els.modalSteps.innerHTML = g.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("");
    els.modalInstagram.href = g.reelUrl;
    els.rulesModal.showModal();
  }

  function renderProducts() {
    els.productGrid.innerHTML = "";
    data.products.forEach(function (p) {
      var card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML =
        '<span class="product-type">' + p.type + '</span>' +
        '<h3>' + p.title + '</h3>' +
        '<p>' + p.description + '</p>' +
        '<div class="product-foot">' +
          '<span class="price">' + p.price + ' TL</span>' +
          '<button type="button" class="btn" data-add="' + p.id + '">Sepete Ekle</button>' +
        '</div>';
      els.productGrid.appendChild(card);
    });
  }

  function addToCart(productId, btn) {
    var existing = state.cart.find(function (i) { return i.id === productId; });
    if (existing) existing.qty += 1;
    else state.cart.push({ id: productId, qty: 1 });
    saveCart();
    renderCart();
    if (btn) {
      btn.textContent = "Eklendi";
      setTimeout(function () { btn.textContent = "Sepete Ekle"; }, 900);
    }
  }

  function updateQty(productId, delta) {
    var item = state.cart.find(function (i) { return i.id === productId; });
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter(function (i) { return i.id !== productId; });
    }
    saveCart();
    renderCart();
  }

  function renderCart() {
    var count = state.cart.reduce(function (s, i) { return s + i.qty; }, 0);
    els.cartCount.textContent = count;
    els.openCartBtn.classList.toggle("has-items", count > 0);

    var total = 0;
    if (state.cart.length === 0) {
      els.cartItems.innerHTML = '<p class="muted">Sepetiniz boş.</p>';
      els.checkoutForm.hidden = true;
    } else {
      els.cartItems.innerHTML = "";
      state.cart.forEach(function (item) {
        var p = data.products.find(function (x) { return x.id === item.id; });
        if (!p) return;
        total += p.price * item.qty;
        var row = document.createElement("div");
        row.className = "cart-row";
        row.innerHTML =
          '<div><strong>' + p.title + '</strong><div class="muted">' + p.price + ' TL</div></div>' +
          '<div class="qty-controls">' +
            '<button type="button" class="qty-btn" data-dec="' + p.id + '">−</button>' +
            '<span>' + item.qty + '</span>' +
            '<button type="button" class="qty-btn" data-inc="' + p.id + '">+</button>' +
          '</div>';
        els.cartItems.appendChild(row);
      });
      els.checkoutForm.hidden = false;
    }
    els.cartTotal.textContent = total.toLocaleString("tr-TR") + " TL";
  }

  function toggleCart(open) {
    els.cartBackdrop.hidden = !open;
    els.cartDrawer.hidden = !open;
    if (open) els.checkoutMsg.hidden = true;
  }

  els.searchInput.addEventListener("input", function (e) {
    state.search = e.target.value;
    renderVideos();
  });

  els.sortSelect.addEventListener("change", function (e) {
    state.sort = e.target.value;
    renderVideos();
  });

  els.noMaterialCheck.addEventListener("change", function (e) {
    state.noMaterial = e.target.checked;
    renderVideos();
  });

  els.videoGrid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-rules]");
    if (btn) openRules(btn.getAttribute("data-rules"));
  });

  els.productGrid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add]");
    if (btn) addToCart(btn.getAttribute("data-add"), btn);
  });

  els.cartItems.addEventListener("click", function (e) {
    var inc = e.target.closest("[data-inc]");
    var dec = e.target.closest("[data-dec]");
    if (inc) updateQty(inc.getAttribute("data-inc"), 1);
    if (dec) updateQty(dec.getAttribute("data-dec"), -1);
  });

  els.closeModalBtn.addEventListener("click", function () { els.rulesModal.close(); });
  els.rulesModal.addEventListener("click", function (e) {
    if (e.target === els.rulesModal) els.rulesModal.close();
  });

  els.openCartBtn.addEventListener("click", function () { toggleCart(true); });
  els.closeCartBtn.addEventListener("click", function () { toggleCart(false); });
  els.cartBackdrop.addEventListener("click", function () { toggleCart(false); });

  els.checkoutForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("custName").value.trim();
    els.checkoutMsg.textContent = "Teşekkürler " + name + ", sipariş talebiniz kaydedildi.";
    els.checkoutMsg.hidden = false;
    state.cart = [];
    saveCart();
    renderCart();
    els.checkoutForm.reset();
  });

  setTurkishDate();
  renderCategories();
  renderVideos();
  renderProducts();
  renderCart();
})();
