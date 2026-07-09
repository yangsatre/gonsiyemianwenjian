(function () {
  const data = window.siteData;
  const app = document.querySelector("#app");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const menuToggle = document.querySelector(".menu-toggle");
  let currentProductFilter = "全部产品";

  const routes = {
    home: {
      title: "首页",
      action: "进入首页",
      text: "了解企业实力、技术服务与合作价值。"
    },
    products: {
      title: "产品中心",
      action: "进入了解产品",
      text: "覆盖工业油、润滑油、车用油等核心应用场景。"
    },
    about: {
      title: "关于我们",
      action: "了解我们",
      text: "看见企业发展故事、服务能力、资格证书与长期承诺。"
    },
    contact: {
      title: "联系方式",
      action: "联系我们",
      text: "获取电话、邮箱、合作微信、地址与工作时间。"
    }
  };

  function setHeroImageStyle() {
    document.documentElement.style.setProperty("--hero-image", `url("${data.company.heroImage}")`);
  }

  function createRipple(event) {
    const host = event.currentTarget;
    const rect = host.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    host.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  }

  function bindRipples() {
    document.querySelectorAll("[data-ripple]").forEach((item) => {
      item.addEventListener("click", createRipple);
    });
  }

  function renderLanding() {
    app.innerHTML = `
      <section class="landing shell">
        <img class="hero-bg" src="${data.company.heroImage}" alt="" decoding="async" fetchpriority="high">
        <div class="landing-inner">
          <div class="showcase-frame business-frame">
            <section class="stack-stage business-stage" aria-label="业务入口图片滑动选择">
              <div class="hero-copy compact">
                <p class="eyebrow">${data.company.tagline}</p>
                <h1>${data.company.name}</h1>
                <p>${data.company.summary}</p>
              </div>
              <div class="business-slider" data-business-slider>
                <div class="business-track">
                ${Object.entries(routes).map(([key, route], index) => `
                  <a class="business-card ${index === 0 ? "active" : ""}" href="#${key}" data-business-card="${key}" data-index="${index}" draggable="false" data-ripple>
                    <img src="${data.company.pageImages[key]}" alt="${route.title}" draggable="false" decoding="async">
                    <span class="business-number">${String(index + 1).padStart(2, "0")}</span>
                    <span class="business-title">${route.title}</span>
                    <small>${route.text}</small>
                  </a>
                `).join("")}
                </div>
                <div class="drag-hint" aria-hidden="true">
                  <span>←</span>
                  <strong>左右拖动图片选择业务，点击图片进入</strong>
                  <span>→</span>
                </div>
              </div>
            </section>
            <footer class="showcase-footer">
              <span>${data.company.shortName}</span>
              <span>Industrial Lubrication Solutions</span>
            </footer>
          </div>
        </div>
      </section>
    `;
    bindRipples();
    bindBusinessSlider();
  }

  function bindBusinessSlider() {
    const slider = document.querySelector("[data-business-slider]");
    if (!slider) return;

    const track = slider.querySelector(".business-track");
    const cards = Array.from(slider.querySelectorAll("[data-business-card]"));
    let activeIndex = 0;
    let startX = 0;
    let dragOffset = 0;
    let isDragging = false;
    let didDrag = false;
    let suppressClick = false;
    let pointerDownCard = null;

    function setActive(index, dragOffset = 0) {
      activeIndex = (index + cards.length) % cards.length;
      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = 26;
      const sliderWidth = slider.getBoundingClientRect().width;
      const centerOffset = (sliderWidth - cardWidth) / 2;
      track.style.transform = `translateX(${centerOffset - activeIndex * (cardWidth + gap) + dragOffset}px)`;
      cards.forEach((card, cardIndex) => {
        card.classList.toggle("active", cardIndex === activeIndex);
      });
    }

    function moveTrack(offset = 0) {
      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = 26;
      const sliderWidth = slider.getBoundingClientRect().width;
      const centerOffset = (sliderWidth - cardWidth) / 2;
      track.style.transform = `translateX(${centerOffset - activeIndex * (cardWidth + gap) + offset}px)`;
    }

    slider.addEventListener("pointerdown", (event) => {
      isDragging = true;
      didDrag = false;
      suppressClick = false;
      dragOffset = 0;
      startX = event.clientX;
      pointerDownCard = event.target.closest("[data-business-card]");
      slider.setPointerCapture(event.pointerId);
      slider.classList.add("dragging");
    });

    slider.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      dragOffset = event.clientX - startX;
      didDrag = Math.abs(dragOffset) > 24;
      moveTrack(dragOffset * 0.52);
    });

    slider.addEventListener("pointerup", (event) => {
      if (!isDragging) return;
      const delta = event.clientX - startX;
      const cardWidth = cards[0].getBoundingClientRect().width;
      const stepSize = Math.max(220, cardWidth * 0.62);
      const steps = Math.max(1, Math.round(Math.abs(delta) / stepSize));
      isDragging = false;
      slider.classList.remove("dragging");
      slider.releasePointerCapture(event.pointerId);

      if (Math.abs(delta) > 135) {
        suppressClick = true;
        setActive(activeIndex + (delta < 0 ? steps : -steps));
        window.setTimeout(() => {
          suppressClick = false;
          didDrag = false;
        }, 120);
      } else {
        setActive(activeIndex);
        if (Math.abs(delta) > 24) {
          suppressClick = true;
          window.setTimeout(() => {
            suppressClick = false;
            didDrag = false;
          }, 120);
        } else {
          didDrag = false;
        }
        if (pointerDownCard && Math.abs(delta) < 12) {
          window.location.hash = pointerDownCard.getAttribute("href");
        }
      }
      pointerDownCard = null;
    });

    slider.addEventListener("pointercancel", () => {
      isDragging = false;
      didDrag = false;
      suppressClick = false;
      pointerDownCard = null;
      slider.classList.remove("dragging");
      setActive(activeIndex);
    });

    slider.addEventListener("click", (event) => {
      if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    cards.forEach((card) => {
      card.addEventListener("click", (event) => {
        if (suppressClick) return;
        event.preventDefault();
        window.location.hash = card.getAttribute("href");
      });
    });

    window.addEventListener("resize", () => setActive(activeIndex));
    setActive(0);
  }

  function pageHero(routeKey, subtitle) {
    return `
      <section class="page-hero" data-ripple>
        <img class="hero-bg" src="${data.company.pageImages[routeKey]}" alt="" decoding="async" fetchpriority="high">
        <div>
          <p class="eyebrow">${data.company.shortName}</p>
          <h1>${routes[routeKey].title}</h1>
          <p>${subtitle}</p>
        </div>
      </section>
    `;
  }

  function carouselMarkup(idPrefix) {
    const galleryItems = data.galleries[idPrefix] || data.galleries.home;
    return `
      <div class="carousel" data-carousel="${idPrefix}">
        <div class="carousel-track">
          ${galleryItems.map((item) => `
            <article class="slide">
              <img src="${item.image}" alt="${item.title}" loading="lazy" decoding="async">
              <div class="slide-copy">
                <h3>${item.title}</h3>
                <p>${item.text}</p>
              </div>
            </article>
          `).join("")}
        </div>
        <button class="carousel-button prev" type="button" aria-label="上一张" data-dir="-1">&#8249;</button>
        <button class="carousel-button next" type="button" aria-label="下一张" data-dir="1">&#8250;</button>
      </div>
    `;
  }

  function bindCarousels() {
    document.querySelectorAll("[data-carousel]").forEach((carousel) => {
      const track = carousel.querySelector(".carousel-track");
      const slides = Array.from(carousel.querySelectorAll(".slide"));
      let index = 0;

      function update() {
        track.style.transform = `translateX(-${index * 100}%)`;
      }

      carousel.querySelectorAll("[data-dir]").forEach((button) => {
        button.addEventListener("click", () => {
          const step = Number(button.dataset.dir);
          index = (index + step + slides.length) % slides.length;
          update();
        });
      });
    });
  }

  function renderHome() {
    app.innerHTML = `
      <article class="content-page shell">
        ${pageHero("home", "欢迎来到华擎润滑科技。这里展示企业形象、生产服务能力和面向客户的长期价值。")}
        <section class="content-section">
          <div class="section-title">
            <h2>${data.company.name}</h2>
            <p>以下图片为企业形象占位素材，你后续可以直接替换为工厂、仓储、实验室或团队照片。</p>
          </div>
          ${carouselMarkup("home")}
        </section>
        <section class="content-section">
          <div class="article-body">
            <h3>企业介绍</h3>
            <p>${data.company.summary}</p>
            <p>我们以稳定产品、可靠供应和现场技术支持为核心，帮助客户减少设备非计划停机，优化用油成本，并建立更清晰的润滑维护标准。</p>
          </div>
        </section>
      </article>
    `;
    bindRipples();
    bindCarousels();
  }

  function productFilters() {
    const categories = ["全部产品", ...new Set(data.products.map((item) => item.category))];
    return categories.map((category) => `
      <button class="filter-button ${category === currentProductFilter ? "active" : ""}" type="button" data-filter="${category}">
        ${category}
      </button>
    `).join("");
  }

  function productCards() {
    const products = currentProductFilter === "全部产品"
      ? data.products
      : data.products.filter((item) => item.category === currentProductFilter);

    return products.map((product) => `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}" loading="lazy" decoding="async">
        <div class="product-card-content">
          <strong>${product.category}</strong>
          <h3>${product.name}</h3>
          <p>${product.description}</p>
        </div>
      </article>
    `).join("");
  }

  function renderProducts() {
    app.innerHTML = `
      <article class="content-page shell">
        ${pageHero("products", "从设备工况出发，为工业制造、商用运输和日常养护提供清晰可靠的产品矩阵。")}
        <section class="content-section">
          <div class="section-title">
            <h2>${data.company.name}</h2>
            <p>产品中心轮播展示不同油品矩阵与典型应用场景，图片不会与首页业务入口图重复。</p>
          </div>
          ${carouselMarkup("products")}
        </section>
        <section class="content-section">
          <div class="split-layout">
            <aside class="product-sidebar" aria-label="产品分类">
              ${productFilters()}
            </aside>
            <div class="product-grid">
              ${productCards()}
            </div>
          </div>
        </section>
      </article>
    `;
    bindRipples();
    bindCarousels();
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        currentProductFilter = button.dataset.filter;
        renderProducts();
      });
    });
  }

  function renderAbout() {
    app.innerHTML = `
      <article class="content-page shell">
        ${pageHero("about", "从发展故事到服务承诺，了解一家面向长期合作的润滑科技企业。")}
        <section class="content-section">
          <div class="section-title">
            <h2>${data.company.name}</h2>
            <p>关于我们轮播展示研发检测、质量体系、调和生产等企业能力，突出资质与服务承诺。</p>
          </div>
          ${carouselMarkup("about")}
        </section>
        <section class="content-section">
          <div class="article-body">
            <h3>我们的企业发展故事</h3>
            <p>${data.about.story}</p>
            <h3>我们提供什么</h3>
            <p>${data.about.offer}</p>
            <h3>我们的资格证书</h3>
            <ul class="certificate-list">
              ${data.about.certificates.map((item) => `
                <li>
                  <img src="${item.image}" alt="${item.name}" loading="lazy" decoding="async">
                  <span>${item.name}</span>
                </li>
              `).join("")}
            </ul>
            <h3>我们的承诺</h3>
            <p>${data.about.promise}</p>
          </div>
        </section>
      </article>
    `;
    bindRipples();
    bindCarousels();
  }

  function renderContact() {
    const contactItems = [
      ["联系电话", data.contact.phone],
      ["企业邮箱", data.contact.email],
      ["合作电话", data.contact.partnerPhone],
      ["公司地址", data.contact.address],
      ["工作时间", data.contact.hours]
    ];

    app.innerHTML = `
      <article class="content-page shell">
        ${pageHero("contact", "欢迎通过电话、邮箱或合作微信与我们建立联系，我们会根据应用场景提供对应支持。")}
        <section class="content-section">
          <div class="section-title">
            <h2>联系方式</h2>
            <p>以下信息均为占位内容，后续可在数据文件中替换为真实电话、邮箱和地址。</p>
          </div>
          <div class="contact-grid">
            ${contactItems.map(([label, value]) => `
              <div class="contact-item">
                <span>${label}</span>
                <strong>${value}</strong>
              </div>
            `).join("")}
          </div>
        </section>
      </article>
    `;
    bindRipples();
  }

  function activeRoute() {
    const route = window.location.hash.replace("#", "") || "landing";
    return routes[route] ? route : "landing";
  }

  function updateNav(route) {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${route}`);
    });
  }

  function render() {
    const route = activeRoute();
    document.body.classList.remove("menu-open");
    document.body.classList.toggle("is-landing", route === "landing");
    menuToggle.setAttribute("aria-expanded", "false");

    if (route === "landing") {
      renderLanding();
    }

    if (route === "home") {
      renderHome();
    }

    if (route === "products") {
      renderProducts();
    }

    if (route === "about") {
      renderAbout();
    }

    if (route === "contact") {
      renderContact();
    }

    updateNav(route);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  menuToggle.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  window.addEventListener("hashchange", render);
  setHeroImageStyle();
  render();
})();
