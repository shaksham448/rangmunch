document.addEventListener("DOMContentLoaded", () => {
  // ═══════════════════════════════════════════════
  //                 LOADER FADE OUT
  // ═══════════════════════════════════════════════
  const loader = document.getElementById("loader");
  window.addEventListener("load", () => {
    gsap.to(loader, {
      opacity: 0,
      duration: 0.8,
      delay: 0.5,
      onComplete: () => {
        loader.style.display = "none";
        loader.setAttribute("aria-hidden", "true");
        initializeHeroScrollAnimations();
      }
    });
  });

  // Fallback loader removal if window load event has already fired
  if (document.readyState === "complete") {
    setTimeout(() => {
      loader.style.display = "none";
      loader.setAttribute("aria-hidden", "true");
    }, 1500);
  }



  // ═══════════════════════════════════════════════
  //             THEME TOGGLE
  // ═══════════════════════════════════════════════
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");

  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    let nextTheme = "light";

    if (currentTheme === "light") {
      nextTheme = "dark";
      themeIcon.className = "fas fa-sun";
      themeToggle.setAttribute("aria-pressed", "true");
    } else {
      themeIcon.className = "fas fa-moon";
      themeToggle.setAttribute("aria-pressed", "false");
    }

    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("theme", nextTheme);
  });

  // Hydrate saved theme
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) {
    document.documentElement.setAttribute("data-theme", savedTheme);
    if (savedTheme === "dark") {
      themeIcon.className = "fas fa-sun";
      themeToggle.setAttribute("aria-pressed", "true");
    }
  }

  // ═══════════════════════════════════════════════
  //             HAMBURGER MENU
  // ═══════════════════════════════════════════════
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");

  hamburger.addEventListener("click", () => {
    const active = navLinks.classList.toggle("active");
    hamburger.setAttribute("aria-expanded", active ? "true" : "false");
  });

  // Close nav on click
  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });

  // ═══════════════════════════════════════════════
  //             HERO PAINT SPLASH CANVAS
  // ═══════════════════════════════════════════════
  const heroCanvas = document.getElementById("hero-canvas");
  const hCtx = heroCanvas.getContext("2d");

  let splashes = [];

  function resizeHeroCanvas() {
    heroCanvas.width = heroCanvas.parentElement.clientWidth;
    heroCanvas.height = heroCanvas.parentElement.clientHeight;
  }
  resizeHeroCanvas();
  window.addEventListener("resize", resizeHeroCanvas);

  class PaintSplash {
    constructor(x, y, radius, color) {
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.color = color;
      this.blobs = [];
      this.age = 0;
      this.maxAge = 40 + Math.random() * 20;

      // Spawn sub-drops
      for (let i = 0; i < 12; i++) {
        let angle = Math.random() * Math.PI * 2;
        let dist = Math.random() * radius * 1.5;
        this.blobs.push({
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          r: Math.random() * (radius * 0.3) + 2,
          vx: Math.cos(angle) * (Math.random() * 2 + 1),
          vy: Math.sin(angle) * (Math.random() * 2 + 1)
        });
      }
    }

    draw() {
      hCtx.save();
      hCtx.globalAlpha = Math.max(0, 1 - this.age / this.maxAge) * 0.15;
      hCtx.fillStyle = this.color;

      // Draw central body
      hCtx.beginPath();
      hCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      hCtx.fill();

      // Draw sub splatters
      this.blobs.forEach(b => {
        hCtx.beginPath();
        hCtx.arc(this.x + b.x, this.y + b.y, b.r, 0, Math.PI * 2);
        hCtx.fill();
        b.x += b.vx;
        b.y += b.vy;
        b.r *= 0.98;
      });

      hCtx.restore();
      this.age++;
    }
  }

  // Periodic automatic splash engine
  function autoSplasher() {
    if (splashes.length < 5) {
      const colors = ["#C85C40", "#D46A43", "#A0785A", "#FCDAD1"];
      const randColor = colors[Math.floor(Math.random() * colors.length)];
      const x = Math.random() * heroCanvas.width;
      const y = Math.random() * heroCanvas.height;
      const radius = Math.random() * 35 + 15;
      splashes.push(new PaintSplash(x, y, radius, randColor));
    }
  }

  // Click handler to draw on Hero Canvas
  heroCanvas.parentElement.addEventListener("click", (e) => {
    const rect = heroCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const colors = ["#C85C40", "#D46A43", "#A0785A"];
    const randColor = colors[Math.floor(Math.random() * colors.length)];
    splashes.push(new PaintSplash(x, y, 40, randColor));
  });

  function splashLoop() {
    hCtx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    splashes = splashes.filter(s => s.age < s.maxAge);
    splashes.forEach(s => s.draw());
    requestAnimationFrame(splashLoop);
  }
  splashLoop();
  setInterval(autoSplasher, 4000);

  // ═══════════════════════════════════════════════
  //             GSAP SCROLL ANIMATIONS
  // ═══════════════════════════════════════════════
  function initializeHeroScrollAnimations() {
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);

      // Hero Elements entrance
      gsap.from(".hero-title .title-line-1", { opacity: 0, x: -50, duration: 1, delay: 0.2 });
      gsap.from(".hero-title .title-accent", { opacity: 0, scale: 0.8, rotation: -10, duration: 1.2, delay: 0.4 });
      gsap.from(".hero-title .title-line-2", { opacity: 0, x: 50, duration: 1, delay: 0.6 });
      gsap.from(".hero-tagline", { opacity: 0, y: 30, duration: 0.8, delay: 0.8 });
      gsap.from(".hero-sub", { opacity: 0, y: 30, duration: 0.8, delay: 1.0 });
      gsap.from(".hero-cta-group", { opacity: 0, scale: 0.9, duration: 0.8, delay: 1.2 });
      
      // Floating Hero Cards Animation
      gsap.from(".art-card-front", { rotation: -15, scale: 0.7, opacity: 0, duration: 1.2, delay: 0.8 });
      gsap.from(".art-card-mid", { rotation: 15, scale: 0.7, opacity: 0, duration: 1.2, delay: 1.0 });
      gsap.from(".art-card-back", { rotation: -25, scale: 0.7, opacity: 0, duration: 1.2, delay: 1.2 });

      // Animate floating canvas items in Hero Section
      const floatItems = document.querySelectorAll(".float-item");
      floatItems.forEach(item => {
        const speed = parseFloat(item.getAttribute("data-speed") || "2");
        gsap.to(item, {
          y: "random(-20, 20)",
          x: "random(-15, 15)",
          rotation: "random(-15, 15)",
          duration: 3 + speed,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut"
        });
      });

      // Section animations using ScrollTrigger
      gsap.utils.toArray("section").forEach(section => {
        if (section.id === "hero") return;
        
        const header = section.querySelector(".section-header");
        if (header) {
          gsap.from(header, {
            scrollTrigger: {
              trigger: section,
              start: "top 80%"
            },
            opacity: 0,
            y: 50,
            duration: 0.8
          });
        }
      });
    }
  }

  // ═══════════════════════════════════════════════
  //             ARTIST VIEW / LEADERBOARD SWITCH
  // ═══════════════════════════════════════════════
  const btnArtists = document.getElementById("btn-artists");
  const btnLeaderboard = document.getElementById("btn-leaderboard");
  const artistsView = document.getElementById("artists-view");
  const leaderboardView = document.getElementById("leaderboard-view");

  btnArtists.addEventListener("click", () => {
    btnArtists.classList.add("active");
    btnArtists.setAttribute("aria-pressed", "true");
    btnLeaderboard.classList.remove("active");
    btnLeaderboard.setAttribute("aria-pressed", "false");
    artistsView.style.display = "grid";
    leaderboardView.style.display = "none";
  });

  btnLeaderboard.addEventListener("click", () => {
    btnLeaderboard.classList.add("active");
    btnLeaderboard.setAttribute("aria-pressed", "true");
    btnArtists.classList.remove("active");
    btnArtists.setAttribute("aria-pressed", "false");
    artistsView.style.display = "none";
    leaderboardView.style.display = "block";
  });

  // Follow functionality micro-interaction
  document.querySelectorAll(".follow-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const isFollowing = btn.classList.contains("btn-primary");
      if (isFollowing) {
        btn.classList.remove("btn-primary");
        btn.classList.add("btn-outline");
        btn.textContent = "Follow";
        showToast("Unfollowed artist");
      } else {
        btn.classList.add("btn-primary");
        btn.classList.remove("btn-outline");
        btn.textContent = "Following";
        showToast("Following artist! 🎨");
      }
    });
  });

  // ═══════════════════════════════════════════════
  //             MARKETPLACE & CART
  // ═══════════════════════════════════════════════
  const cartBtn = document.getElementById("cart-btn");
  const cartSidebar = document.getElementById("cart-sidebar");
  const cartClose = document.getElementById("cart-close");
  const overlay = document.getElementById("overlay");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");
  const cartFooter = document.getElementById("cart-footer");

  let cart = [];

  // Toggle Cart Sidebar
  function openCart() {
    cartSidebar.classList.add("active");
    cartSidebar.setAttribute("aria-hidden", "false");
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    cartSidebar.classList.remove("active");
    cartSidebar.setAttribute("aria-hidden", "true");
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
  }

  cartBtn.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  // Cart operations
  function updateCartUI() {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <span>🎨</span>
          <p>Your canvas is empty</p>
          <small>Add some artworks to get started!</small>
        </div>
      `;
      cartFooter.style.display = "none";
      cartCount.textContent = "0";
    } else {
      cartItemsContainer.innerHTML = "";
      let total = 0;
      cart.forEach((item, index) => {
        total += item.price;
        const itemEl = document.createElement("div");
        itemEl.className = "cart-item";
        itemEl.innerHTML = `
          <div class="cart-item-info">
            <p class="cart-item-title">${item.name}</p>
            <p class="cart-item-price">₹${item.price.toLocaleString("en-IN")}</p>
          </div>
          <button class="cart-item-remove" data-index="${index}" aria-label="Remove ${item.name} from cart">
            <i class="fas fa-trash"></i>
          </button>
        `;
        cartItemsContainer.appendChild(itemEl);
      });

      cartTotal.textContent = `₹${total.toLocaleString("en-IN")}`;
      cartFooter.style.display = "block";
      cartCount.textContent = cart.length.toString();
    }
  }

  cartItemsContainer.addEventListener("click", (e) => {
    const removeBtn = e.target.closest(".cart-item-remove");
    if (removeBtn) {
      const index = parseInt(removeBtn.getAttribute("data-index"));
      const removedName = cart[index].name;
      cart.splice(index, 1);
      updateCartUI();
      showToast(`Removed "${removedName}"`);
    }
  });

  document.querySelectorAll(".add-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-name");
      const price = parseInt(btn.getAttribute("data-price"));
      cart.push({ name, price });
      updateCartUI();
      showToast(`Added "${name}" to cart! 🛍️`);
      openCart();
    });
  });

  // Wishlist feature toggle
  document.querySelectorAll(".wishlist-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const pressed = btn.classList.toggle("active");
      btn.setAttribute("aria-pressed", pressed ? "true" : "false");
      if (pressed) {
        showToast("Added to wishlist! ❤️");
      } else {
        showToast("Removed from wishlist");
      }
    });
  });

  // Marketplace filter bar
  const filterBtns = document.querySelectorAll(".filter-btn");
  const productCards = document.querySelectorAll(".product-card");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      const filter = btn.getAttribute("data-filter");
      productCards.forEach(card => {
        const filters = card.getAttribute("data-filter").split(" ");
        if (filter === "all" || filters.includes(filter)) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // ═══════════════════════════════════════════════
  //             QUICK PREVIEW MODAL
  // ═══════════════════════════════════════════════
  const modal = document.getElementById("quick-view-modal");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const modalBackdrop = document.getElementById("modal-backdrop");

  const productData = {
    "1": {
      name: "Terracotta Sunrise",
      category: "Painting",
      artist: "Priya Sharma",
      price: 1200,
      rating: "⭐ 4.9 (12 reviews)",
      desc: "An organic abstract sunset study capturing the deep warm layers of clay earth meeting a fiery morning sky. Hand-painted using pigments sourced from local terracotta soils.",
      img: "linear-gradient(135deg, #f4a56a 0%, #c85c40 60%, #8b4513 100%)"
    },
    "2": {
      name: "Clay Moon Vase",
      category: "Pottery",
      artist: "Arjun Mehta",
      price: 850,
      rating: "⭐ 4.8 (24 reviews)",
      desc: "Individually thrown stoneware vase inspired by celestial textures. Finished with a raw textured lava slip on the outside and a beautiful cream glaze inside.",
      img: "linear-gradient(135deg, #a0785a 0%, #5c4033 60%, #3d2b1f 100%)"
    },
    "3": {
      name: "Charcoal Dreams",
      category: "Sketch",
      artist: "Rohan Das",
      price: 450,
      rating: "⭐ 4.7 (9 reviews)",
      desc: "Delicate charcoal sketching portraying the quiet mist of early morning campus life. Sealed with high-quality fixative to prevent smudging.",
      img: "linear-gradient(135deg, #f5f0e8 0%, #c8b89a 50%, #8b7355 100%)"
    },
    "4": {
      name: "Boho Terracotta Earrings",
      category: "Jewelry",
      artist: "Kavya Nair",
      price: 650,
      rating: "⭐ 4.9 (42 reviews)",
      desc: "Extremely lightweight hand-sculpted clay earrings painted with subtle pastel ochre. Mounted on hypoallergenic sterling silver pins.",
      img: "linear-gradient(135deg, #e8c4a0 0%, #d4af7a 50%, #a0785a 100%)"
    },
    "5": {
      name: "Macrame Wall Hanging",
      category: "Craft",
      artist: "Sneha Gupta",
      price: 380,
      rating: "⭐ 4.6 (16 reviews)",
      desc: "Intricately hand-knotted cotton rope tapestry suspended from a polished tree branch gathered from the university botanical gardens.",
      img: "linear-gradient(135deg, #d4af7a 0%, #c85c40 60%, #8b4513 100%)"
    },
    "6": {
      name: "Golden Hour",
      category: "Painting",
      artist: "Priya Sharma",
      price: 2200,
      rating: "⭐ 5.0 (5 reviews)",
      desc: "Limited edition expressionist painting depicting the dramatic sunset shades over the historic university bell tower. Comes signed and numbered by the artist.",
      img: "linear-gradient(135deg, #3d2b1f 0%, #8b4513 40%, #d46a43 80%, #f4a56a 100%)"
    }
  };

  function openModal(productId) {
    const data = productData[productId];
    if (!data) return;

    modalBody.innerHTML = `
      <div class="quick-view-layout">
        <div class="qv-img-wrap">
          <div class="qv-img" style="background: ${data.img};" role="img" aria-label="${data.name}"></div>
        </div>
        <div class="qv-info">
          <span class="qv-category">${data.category}</span>
          <h2 class="qv-title">${data.name}</h2>
          <p class="qv-artist">Created by <strong>${data.artist}</strong></p>
          <div class="qv-rating">${data.rating}</div>
          <p class="qv-desc">${data.desc}</p>
          <div class="qv-price">₹${data.price.toLocaleString("en-IN")}</div>
          <div class="qv-actions">
            <button class="btn btn-primary qv-add-cart" data-name="${data.name}" data-price="${data.price}">
              <i class="fas fa-shopping-bag"></i> Add to Cart
            </button>
            <button class="btn btn-outline" id="qv-close-btn">Close</button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // Setup nested modal buttons
    modalBody.querySelector(".qv-add-cart").addEventListener("click", (e) => {
      cart.push({ name: data.name, price: data.price });
      updateCartUI();
      closeModal();
      showToast(`Added "${data.name}" to cart! 🛍️`);
      openCart();
    });

    modalBody.querySelector("#qv-close-btn").addEventListener("click", closeModal);
  }

  function closeModal() {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".quick-view-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const pid = btn.getAttribute("data-product");
      openModal(pid);
    });
  });

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);

  // ═══════════════════════════════════════════════
  //             AI VIBE MATCHING SYSTEM
  // ═══════════════════════════════════════════════
  const quizOptions = document.querySelectorAll(".quiz-option");
  const quizResult = document.getElementById("quiz-result");

  const vibeRecommendations = {
    calm: {
      name: "Macrame Wall Hanging",
      artist: "Sneha Gupta",
      price: "₹380",
      desc: "Perfect for bringing a cozy, earthy, peaceful vibe into your hostel room.",
      img: "linear-gradient(135deg, #d4af7a 0%, #c85c40 60%, #8b4513 100%)"
    },
    energetic: {
      name: "Golden Hour Art",
      artist: "Priya Sharma",
      price: "₹2,200",
      desc: "Vibrant brushstrokes to ignite creative energy and focus at your study desk.",
      img: "linear-gradient(135deg, #3d2b1f 0%, #8b4513 40%, #d46a43 80%, #f4a56a 100%)"
    },
    romantic: {
      name: "Boho Terracotta Earrings",
      artist: "Kavya Nair",
      price: "₹650",
      desc: "Expressive handmade clay jewelry to complement warm, nostalgic outfits.",
      img: "linear-gradient(135deg, #e8c4a0 0%, #d4af7a 50%, #a0785a 100%)"
    },
    bold: {
      name: "Clay Moon Vase",
      artist: "Arjun Mehta",
      price: "₹850",
      desc: "Make a striking statement with this volcanic stoneware organic sculpt.",
      img: "linear-gradient(135deg, #a0785a 0%, #5c4033 60%, #3d2b1f 100%)"
    },
    nostalgic: {
      name: "Charcoal Dreams",
      artist: "Rohan Das",
      price: "₹450",
      desc: "A beautiful, misty sketch capturing memorable architecture of the campus.",
      img: "linear-gradient(135deg, #f5f0e8 0%, #c8b89a 50%, #8b7355 100%)"
    }
  };

  quizOptions.forEach(opt => {
    opt.addEventListener("click", () => {
      const mood = opt.getAttribute("data-value");
      const data = vibeRecommendations[mood];

      if (data) {
        quizResult.innerHTML = `
          <div class="reco-result-card">
            <div class="reco-img" style="background: ${data.img};"></div>
            <div class="reco-info">
              <h4>${data.name}</h4>
              <p>by ${data.artist}</p>
              <small>${data.desc}</small>
              <span class="reco-price">${data.price}</span>
            </div>
          </div>
        `;
        showToast(`Matched your vibe! Mood: ${mood.toUpperCase()} ✨`);
      }
    });
  });

  // ═══════════════════════════════════════════════
  //             CUSTOM ORDERS PRICE ESTIMATOR
  // ═══════════════════════════════════════════════
  const orderType = document.getElementById("order-type");
  const priceRange = document.getElementById("price-range");
  const estimatorFill = document.getElementById("estimator-fill");

  const priceEstimates = {
    portrait: { text: "₹1,500 - ₹3,500", pct: 75 },
    landscape: { text: "₹2,000 - ₹5,000", pct: 90 },
    sketch: { text: "₹600 - ₹1,500", pct: 40 },
    watercolor: { text: "₹1,000 - ₹2,500", pct: 60 },
    pottery: { text: "₹800 - ₹2,000", pct: 55 },
    jewelry: { text: "₹400 - ₹1,200", pct: 30 },
    gift: { text: "₹1,200 - ₹3,000", pct: 70 },
    tote: { text: "₹500 - ₹1,000", pct: 35 }
  };

  orderType.addEventListener("change", () => {
    const val = orderType.value;
    if (priceEstimates[val]) {
      priceRange.textContent = priceEstimates[val].text;
      estimatorFill.style.width = priceEstimates[val].pct + "%";
    } else {
      priceRange.textContent = "Select artwork type to see estimate";
      estimatorFill.style.width = "0%";
    }
  });

  // Reference Upload Area Mocking
  const uploadArea = document.getElementById("upload-area");
  const fileUpload = document.getElementById("file-upload");
  const uploadPreview = document.getElementById("upload-preview");

  uploadArea.addEventListener("click", () => fileUpload.click());

  // Prevent default events on drag
  ["dragenter", "dragover", "dragleave", "drop"].forEach(eventName => {
    uploadArea.addEventListener(eventName, e => e.preventDefault());
  });

  uploadArea.addEventListener("drop", (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
  });

  fileUpload.addEventListener("change", () => {
    handleFiles(fileUpload.files);
  });

  function handleFiles(files) {
    if (files.length === 0) return;
    const file = files[0];
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        uploadPreview.innerHTML = `
          <div class="preview-thumb">
            <img src="${e.target.result}" alt="Preview" />
            <button class="remove-thumb" type="button" aria-label="Remove file">
              <i class="fas fa-times"></i>
            </button>
          </div>
        `;
        uploadPreview.querySelector(".remove-thumb").addEventListener("click", (evt) => {
          evt.stopPropagation();
          uploadPreview.innerHTML = "";
          fileUpload.value = "";
        });
      };
      reader.readAsDataURL(file);
    }
  }

  // Submit custom orders form
  const customForm = document.getElementById("custom-form");
  customForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("order-name").value.trim();
    const email = document.getElementById("order-email").value.trim();
    const type = orderType.value;

    if (!name || !email || !type) {
      showToast("❌ Please fill in name, email, and choose type");
      return;
    }

    showToast("🎉 Custom order request submitted to student creators!");
    customForm.reset();
    uploadPreview.innerHTML = "";
    estimatorFill.style.width = "0%";
    priceRange.textContent = "Select artwork type to see estimate";
  });

  // ═══════════════════════════════════════════════
  //             INTERACTIVE DRAWING WALL
  // ═══════════════════════════════════════════════
  const artWallCanvas = document.getElementById("art-wall-canvas");
  const aCtx = artWallCanvas.getContext("2d");
  const clearBtn = document.getElementById("clear-canvas-btn");
  const saveBtn = document.getElementById("save-canvas-btn");
  const brushSizeInput = document.getElementById("brush-size-input");
  const brushSizeDisplay = document.getElementById("brush-size-display");
  const colorBtns = document.querySelectorAll(".color-btn");

  let drawing = false;
  let drawColor = "#C85C40";
  let brushSize = 6;

  // Initialize Canvas layout resolution size
  function setArtWallSize() {
    artWallCanvas.width = artWallCanvas.parentElement.clientWidth;
    // Set fixed height according to stylesheet representation
    artWallCanvas.height = 450;
    aCtx.lineCap = "round";
    aCtx.lineJoin = "round";
  }
  setArtWallSize();
  window.addEventListener("resize", setArtWallSize);

  // Brush sizing update
  brushSizeInput.addEventListener("input", () => {
    brushSize = brushSizeInput.value;
    brushSizeDisplay.textContent = brushSize + "px";
  });

  // Color choosing
  colorBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      colorBtns.forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      drawColor = btn.getAttribute("data-color");
    });
  });

  // Drawing mouse handlers
  artWallCanvas.addEventListener("mousedown", (e) => {
    drawing = true;
    const rect = artWallCanvas.getBoundingClientRect();
    aCtx.beginPath();
    aCtx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  });

  artWallCanvas.addEventListener("mousemove", (e) => {
    if (!drawing) return;
    const rect = artWallCanvas.getBoundingClientRect();
    aCtx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    aCtx.strokeStyle = drawColor;
    aCtx.lineWidth = brushSize;
    aCtx.stroke();
  });

  window.addEventListener("mouseup", () => {
    drawing = false;
  });

  // Touch triggers for smartphones
  artWallCanvas.addEventListener("touchstart", (e) => {
    drawing = true;
    const rect = artWallCanvas.getBoundingClientRect();
    const touch = e.touches[0];
    aCtx.beginPath();
    aCtx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
    e.preventDefault();
  });

  artWallCanvas.addEventListener("touchmove", (e) => {
    if (!drawing) return;
    const rect = artWallCanvas.getBoundingClientRect();
    const touch = e.touches[0];
    aCtx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    aCtx.strokeStyle = drawColor;
    aCtx.lineWidth = brushSize;
    aCtx.stroke();
    e.preventDefault();
  });

  artWallCanvas.addEventListener("touchend", () => {
    drawing = false;
  });

  // Toolbar Actions (Clear & Save)
  clearBtn.addEventListener("click", () => {
    aCtx.clearRect(0, 0, artWallCanvas.width, artWallCanvas.height);
    showToast("Community canvas cleared");
  });

  saveBtn.addEventListener("click", () => {
    const dataURL = artWallCanvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = "rangmanch-doodle.png";
    link.href = dataURL;
    link.click();
    showToast("Masterpiece saved! 🎨");
  });

  // ═══════════════════════════════════════════════
  //             VIRTUAL EXHIBITION ROOM
  // ═══════════════════════════════════════════════
  const wallFrames = document.querySelectorAll(".wall-frame");
  const spotlightBeam = document.getElementById("spotlight-beam");
  const exhibitionInfo = document.getElementById("exhibition-info");

  const exhibitionDescriptions = {
    "1": { title: "Terracotta Bloom", artist: "Priya Sharma", info: "Terracotta Bloom showcases organic abstract shapes using mud and soil textures on coarse handwoven canvas." },
    "2": { title: "Earth & Sky", artist: "Arjun Mehta", info: "An expression of stoneware glazing techniques depicting celestial and terrestrial collisions." },
    "3": { title: "Monsoon Memories", artist: "Kavya Nair", info: "A study on watercolours and ink lines capturing the university under heavy monsoon showers." },
    "4": { title: "Urban Textures", artist: "Rohan Das", info: "High-contrast urban illustration on recycled posterboard using fine point drawing pens." },
    "5": { title: "Handwoven Dreams", artist: "Sneha Gupta", info: "A warm macrame tapestry celebrating traditional weaving methods blended with minimalist shapes." }
  };

  wallFrames.forEach(frame => {
    frame.addEventListener("click", () => {
      // Toggle active states
      const isActive = frame.classList.contains("active");
      
      wallFrames.forEach(f => f.classList.remove("active"));

      if (!isActive) {
        frame.classList.add("active");
        const artId = frame.getAttribute("data-artwork");
        const data = exhibitionDescriptions[artId];
        
        if (data) {
          exhibitionInfo.innerHTML = `
            <div style="animation: fadeIn 0.4s ease;">
              <h3 style="font-family: var(--font-serif); font-size: 1.8rem; color: var(--color-terracotta);">${data.title}</h3>
              <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 8px;">by ${data.artist}</p>
              <p style="font-size: 0.95rem; max-width: 600px; margin: 0 auto;">${data.info}</p>
            </div>
          `;
          showToast(`Illuminating: ${data.title}`);
        }
      } else {
        exhibitionInfo.innerHTML = `<p class="exhibition-hint">🎨 Click on any artwork frame to illuminate it</p>`;
      }
    });
  });

  // ═══════════════════════════════════════════════
  //             TESTIMONIALS SLIDER
  // ═══════════════════════════════════════════════
  const testimonialsSlider = document.getElementById("testimonials-slider");
  const testimonialCards = document.querySelectorAll(".testimonial-card");
  const prevBtn = document.getElementById("prev-testimonial");
  const nextBtn = document.getElementById("next-testimonial");
  const dotsContainer = document.getElementById("slider-dots");

  let currentSlide = 0;
  const slideCount = testimonialCards.length;

  // Generate indicator dots
  for (let i = 0; i < slideCount; i++) {
    const dot = document.createElement("button");
    dot.className = `slider-dot ${i === 0 ? "active" : ""}`;
    dot.setAttribute("aria-label", `Go to testimonial slide ${i + 1}`);
    dot.addEventListener("click", () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  const dots = dotsContainer.querySelectorAll(".slider-dot");

  function updateSlider() {
    testimonialsSlider.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, index) => {
      if (index === currentSlide) {
        dot.classList.add("active");
      } else {
        dot.classList.remove("active");
      }
    });
  }

  function goToSlide(index) {
    currentSlide = index;
    updateSlider();
  }

  function nextSlide() {
    currentSlide = (currentSlide + 1) % slideCount;
    updateSlider();
  }

  function prevSlide() {
    currentSlide = (currentSlide - 1 + slideCount) % slideCount;
    updateSlider();
  }

  nextBtn.addEventListener("click", nextSlide);
  prevBtn.addEventListener("click", prevSlide);

  // Auto slide testimonials
  setInterval(nextSlide, 7000);

  // ═══════════════════════════════════════════════
  //             ARTISTIC SEARCH CONTROLLER
  // ═══════════════════════════════════════════════
  const searchToggle = document.getElementById("search-toggle");
  const searchDropdown = document.getElementById("search-dropdown");
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");

  // Toggle Search Dropdown
  searchToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const active = searchDropdown.classList.toggle("active");
    searchToggle.setAttribute("aria-expanded", active ? "true" : "false");
    searchDropdown.setAttribute("aria-hidden", active ? "false" : "true");
    if (active) searchInput.focus();
  });

  document.addEventListener("click", (e) => {
    if (!searchDropdown.contains(e.target) && e.target !== searchToggle) {
      searchDropdown.classList.remove("active");
      searchToggle.setAttribute("aria-expanded", "false");
      searchDropdown.setAttribute("aria-hidden", "true");
    }
  });

  // Search Logic
  const itemsToSearch = [
    { name: "Terracotta Sunrise", type: "painting", link: "#marketplace" },
    { name: "Clay Moon Vase", type: "pottery", link: "#marketplace" },
    { name: "Charcoal Dreams", type: "sketch", link: "#marketplace" },
    { name: "Boho Terracotta Earrings", type: "jewelry", link: "#marketplace" },
    { name: "Macrame Wall Hanging", type: "craft", link: "#marketplace" },
    { name: "Golden Hour", type: "painting", link: "#marketplace" },
    { name: "Priya Sharma", type: "artist", link: "#artists" },
    { name: "Arjun Mehta", type: "artist", link: "#artists" },
    { name: "Kavya Nair", type: "artist", link: "#artists" },
    { name: "Rohan Das", type: "artist", link: "#artists" }
  ];

  searchInput.addEventListener("input", () => {
    const val = searchInput.value.toLowerCase().trim();
    if (!val) {
      searchResults.innerHTML = "";
      return;
    }

    const matches = itemsToSearch.filter(item => item.name.toLowerCase().includes(val));

    if (matches.length === 0) {
      searchResults.innerHTML = `<p style="padding: 10px; color: var(--text-muted); font-size: 0.9rem;">No art matches found</p>`;
    } else {
      searchResults.innerHTML = "";
      matches.forEach(item => {
        const a = document.createElement("a");
        a.className = "search-result-item";
        a.href = item.link;
        let icon = "🎨";
        if (item.type === "pottery") icon = "🏺";
        if (item.type === "sketch") icon = "✏️";
        if (item.type === "jewelry") icon = "💎";
        if (item.type === "artist") icon = "👤";

        a.innerHTML = `<span>${icon}</span> <span>${item.name} (${item.type})</span>`;
        a.addEventListener("click", () => {
          searchDropdown.classList.remove("active");
          searchToggle.setAttribute("aria-expanded", "false");
        });
        searchResults.appendChild(a);
      });
    }
  });

  // ═══════════════════════════════════════════════
  //             NEWSLETTER FORM SUBMIT
  // ═══════════════════════════════════════════════
  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterSuccess = document.getElementById("newsletter-success");

  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletter-email").value.trim();
    if (!email) return;

    newsletterSuccess.textContent = "Thank you! You've joined the mailing list. 🎨";
    newsletterForm.reset();

    setTimeout(() => {
      newsletterSuccess.textContent = "";
    }, 4000);
  });

  // ═══════════════════════════════════════════════
  //             TOAST POPUP MANAGER
  // ═══════════════════════════════════════════════
  const toast = document.getElementById("toast");
  let toastTimeout;

  function showToast(message) {
    toast.innerHTML = `<i class="fas fa-palette"></i> <span>${message}</span>`;
    toast.classList.add("show");
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 3500);
  }
});
