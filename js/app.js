(function () {
  const app = document.getElementById("app");
  const navLinks = document.getElementById("navLinks");
  const favCount = document.getElementById("favCount");
  const compareCount = document.getElementById("compareCount");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalContent = document.getElementById("modalContent");
  const toastEl = document.getElementById("toast");

  const CFG = window.SKP_CONFIG || {
    brandName: "Solomon Keys Properties",
    tagline: "Your Dream. Our Priority.",
    whatsappNumber: "2349063875553",
    displayPhone: "+234 906 387 5553",
    email: "info@solomonkeysproperties.com",
    currencySymbol: "₦"
  };

  const AGENTS = window.SKP_AGENTS || [];
  const REVIEWS = window.SKP_REVIEWS || [];
  const FAQS = window.SKP_FAQS || [];

  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function hideLoader() {
    const loader = document.getElementById("loader");
    if (loader) loader.classList.add("done");
  }

  function refreshIcons() {
    if (!window.lucide || typeof window.lucide.createIcons !== "function") return;
    try {
      window.lucide.createIcons();
    } catch (_) {}
  }

  function formatNaira(num) {
    return CFG.currencySymbol + Number(num || 0).toLocaleString("en-NG");
  }

  function waLink(message) {
    return `https://wa.me/${CFG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(window._skpToast);
    window._skpToast = setTimeout(() => toastEl.classList.add("hidden"), 2600);
  }

  function openModal(html) {
    if (!modalBackdrop || !modalContent) return;
    modalContent.innerHTML = html;
    modalBackdrop.classList.remove("hidden");
    refreshIcons();
  }

  function closeModal() {
    if (!modalBackdrop || !modalContent) return;
    modalBackdrop.classList.add("hidden");
    modalContent.innerHTML = "";
  }

  function syncBadges() {
    if (!window.SKP_SERVICE) return;
    if (favCount) favCount.textContent = String(SKP_SERVICE.getFavs().length);
    if (compareCount) compareCount.textContent = String(SKP_SERVICE.getCompare().length);
  }

  function renderPropertyCard(p) {
    const favs = window.SKP_SERVICE ? SKP_SERVICE.getFavs() : [];
    const cmps = window.SKP_SERVICE ? SKP_SERVICE.getCompare() : [];
    const isFav = favs.includes(p.id);
    const isCmp = cmps.includes(p.id);
    return `
      <article class="prop-card">
        <div class="prop-media">
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
          <span class="prop-badge ${p.badgeClass}">${p.badge}</span>
          <span class="demo-tag">Demo Listing</span>
          <div class="prop-actions-top">
            <button type="button" class="prop-action-btn ${isCmp ? "active" : ""}" data-cmp="${p.id}" title="Compare"><i data-lucide="scale"></i></button>
            <button type="button" class="prop-action-btn ${isFav ? "active" : ""}" data-fav="${p.id}" title="Save"><i data-lucide="heart"></i></button>
          </div>
        </div>
        <div class="prop-body">
          <h3 class="prop-title">${p.title}</h3>
          <div class="prop-loc"><i data-lucide="map-pin"></i> ${p.location}</div>
          <div class="prop-price">${formatNaira(p.price)} <small>${p.priceLabel || ""}</small></div>
          <div class="prop-specs">
            ${p.bedrooms ? `<span><i data-lucide="bed-double"></i> ${p.bedrooms} Beds</span>` : ""}
            ${p.bathrooms ? `<span><i data-lucide="bath"></i> ${p.bathrooms} Baths</span>` : ""}
            <span><i data-lucide="maximize"></i> ${p.landSize}</span>
          </div>
          <div class="prop-footer">
            <a href="#property/${p.id}" class="btn btn-gold btn-sm" style="flex:1">View Details</a>
            <a href="${waLink(`Hello Solomon Keys Properties, I'm interested in: ${p.title} (${p.location}) - ${formatNaira(p.price)}`)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" title="WhatsApp"><i data-lucide="message-circle"></i></a>
          </div>
        </div>
      </article>
    `;
  }

  function bindCardEvents() {
    if (!window.SKP_SERVICE) return;
    document.querySelectorAll("[data-fav]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.fav;
        const next = SKP_SERVICE.toggleFav(id);
        btn.classList.toggle("active", next.includes(id));
        syncBadges();
        showToast(next.includes(id) ? "Saved to favourites" : "Removed from favourites");
      };
    });
    document.querySelectorAll("[data-cmp]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.cmp;
        const prevLen = SKP_SERVICE.getCompare().length;
        const next = SKP_SERVICE.toggleCompare(id);
        if (next.length === prevLen && !next.includes(id)) {
          showToast("Compare up to 3 properties");
          return;
        }
        btn.classList.toggle("active", next.includes(id));
        syncBadges();
        showToast(next.includes(id) ? "Added to compare" : "Removed from compare");
      };
    });
  }

  function renderPitchExtras(props) {
    const cities = ["All", "Lagos", "Enugu", "Abuja"];
    const categories = [
      { label: "Houses for Sale", hash: "#buy", img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=75" },
      { label: "For Rent", hash: "#rent", img: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=75" },
      { label: "Prime Land", hash: "#land", img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=75" },
      { label: "Commercial", hash: "#commercial", img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=75" }
    ];

    const host = document.createElement("div");
    host.innerHTML = `
      <section class="section" style="padding-top:8px;">
        <div class="container">
          <div class="section-head">
            <div class="section-title">
              <h2>Browse by Category</h2>
              <p>Fast pitch shortcuts for buyers, tenants, and land investors</p>
            </div>
          </div>
          <div class="cat-grid">
            ${categories.map(c => `<a href="${c.hash}" class="cat-card"><img src="${c.img}" alt="${c.label}" loading="lazy" /><span>${c.label}</span></a>`).join("")}
          </div>

          <div class="pitch-split">
            <div>
              <div class="section-head">
                <div class="section-title">
                  <h2>Explore by Corridor</h2>
                  <p>Tap a city to preview live-style inventory</p>
                </div>
              </div>
              <div class="city-strip" id="cityChips">
                ${cities.map((ct, idx) => `<button type="button" class="city-chip ${idx === 0 ? "active" : ""}" data-city="${ct}">${ct}</button>`).join("")}
              </div>
              <div class="props-grid" id="cityPropsGrid">${props.slice(0, 4).map(renderPropertyCard).join("")}</div>
            </div>

            <aside class="sell-banner">
              <span class="status-pill status-pending">Client Pitch Highlight</span>
              <h3 style="margin:12px 0 8px;font-size:1.35rem;">Sell or Mandate Your Property with Ease</h3>
              <p class="muted" style="font-size:0.9rem;margin-bottom:14px;">
                Direct WhatsApp lead routing, verified inspection scheduling, and agent/admin approval workflows built in.
              </p>
              <ul style="list-style:none;padding:0;margin:0 0 18px;display:grid;gap:8px;font-size:0.88rem;color:#e5ecf7;">
                <li>• Instant buyer capture to ${CFG.displayPhone}</li>
                <li>• Built-in ROI, mortgage &amp; side-by-side compare</li>
                <li>• Ready for custom domain &amp; CRM hookup</li>
              </ul>
              <div style="display:grid;gap:10px;">
                <a href="#list-property" class="btn btn-gold">List a Property Demo</a>
                <a href="${waLink("Hello Solomon Keys Properties, I'm reviewing your website demo and want to discuss a mandate.")}" target="_blank" rel="noopener" class="btn btn-outline">Pitch / Book Call on WhatsApp</a>
              </div>
            </aside>
          </div>

          <div class="panel-card" style="margin-top:28px;">
            <div class="section-head" style="margin-bottom:12px;">
              <div class="section-title">
                <h2>Investor ROI &amp; Rental Yield Estimator</h2>
                <p>Interactive demo projection for client presentations</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-dark btn-sm" data-preset="lagos">Lekki ₦250M</button>
                <button type="button" class="btn btn-dark btn-sm" data-preset="enugu">Enugu Plot ₦45M</button>
                <button type="button" class="btn btn-dark btn-sm" data-preset="abuja">Abuja ₦120M</button>
              </div>
            </div>
            <div class="form-grid">
              <div class="field"><label>Property Value (₦)</label><input type="number" id="roiPrice" value="250000000" min="1000000" step="1000000" /></div>
              <div class="field"><label>Expected Annual Rent (₦)</label><input type="number" id="roiRent" value="16000000" min="0" step="500000" /></div>
              <div class="field"><label>Annual Appreciation (%)</label><input type="number" id="roiApp" value="12" min="0" max="60" /></div>
              <div class="field"><label>Holding Period (Years)</label><input type="number" id="roiYears" value="5" min="1" max="25" /></div>
            </div>
            <div id="roiOutput" class="gold-text" style="margin-top:14px;font-weight:700;font-size:1rem;"></div>
          </div>
        </div>
      </section>

      <div class="mobile-wa-bar">
        <a href="#buy" class="btn btn-dark btn-sm">Listings</a>
        <a href="${waLink("Hello Solomon Keys Properties, I'd like to inspect a property.")}" target="_blank" rel="noopener" class="btn btn-gold btn-sm">WhatsApp Desk</a>
      </div>
    `;

    app.appendChild(host);
    refreshIcons();
    bindCardEvents();

    host.querySelectorAll("#cityChips .city-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        host.querySelectorAll("#cityChips .city-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        const city = chip.dataset.city;
        const filtered = city === "All"
          ? props
          : props.filter(p => `${p.state} ${p.city} ${p.location}`.toLowerCase().includes(city.toLowerCase()));
        const grid = host.querySelector("#cityPropsGrid");
        if (grid) {
          grid.innerHTML = (filtered.length ? filtered : props).slice(0, 4).map(renderPropertyCard).join("");
          refreshIcons();
          bindCardEvents();
        }
      });
    });

    function calcRoi() {
      const price = Number(document.getElementById("roiPrice")?.value || 0);
      const rent = Number(document.getElementById("roiRent")?.value || 0);
      const appRate = Number(document.getElementById("roiApp")?.value || 0) / 100;
      const years = Math.max(1, Number(document.getElementById("roiYears")?.value || 1));
      const yieldPct = price > 0 ? ((rent / price) * 100).toFixed(1) : "0.0";
      const futureVal = Math.round(price * Math.pow(1 + appRate, years));
      const totalRent = Math.round(rent * years);
      const out = document.getElementById("roiOutput");
      if (out) {
        out.textContent = `Gross Rental Yield: ${yieldPct}%/yr · Est. Value in ${years} yrs: ${formatNaira(futureVal)} · Cumulative Rent: ${formatNaira(totalRent)} (Demo estimate)`;
      }
    }

    host.querySelectorAll("[data-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const map = {
          lagos: [250000000, 16000000, 14, 5],
          enugu: [45000000, 2500000, 18, 5],
          abuja: [120000000, 8500000, 12, 5]
        };
        const [pr, rn, ap, yr] = map[btn.dataset.preset] || map.lagos;
        document.getElementById("roiPrice").value = pr;
        document.getElementById("roiRent").value = rn;
        document.getElementById("roiApp").value = ap;
        document.getElementById("roiYears").value = yr;
        calcRoi();
      });
    });

    ["roiPrice", "roiRent", "roiApp", "roiYears"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", calcRoi);
    });
    calcRoi();
  }

  function pageHome() {
    const props = (window.SKP_SERVICE ? SKP_SERVICE.getProperties() : (window.SKP_DEMO_PROPERTIES || []))
      .filter(p => p.status === "approved");
    const featured = props.filter(p => p.featured).slice(0, 4);

    app.innerHTML = `
      <section class="hero">
        <div class="container">
          <div class="hero-content">
            <span class="hero-eyebrow">${CFG.tagline}</span>
            <h1>Find the Perfect Property with <span class="gold-text">Solomon Keys</span> Properties</h1>
            <p class="lead">Buy, rent, or invest in verified homes, residential land, and commercial properties across Nigeria with direct WhatsApp support.</p>
            <div class="hero-stats">
              <div class="hero-stat"><i data-lucide="building-2"></i><div><strong>10K+</strong><span>Properties (Demo)</span></div></div>
              <div class="hero-stat"><i data-lucide="users"></i><div><strong>5K+</strong><span>Happy Clients (Demo)</span></div></div>
              <div class="hero-stat"><i data-lucide="shield-check"></i><div><strong>100%</strong><span>Verified Workflow</span></div></div>
            </div>
            <div class="hero-ctas">
              <a href="#buy" class="btn btn-gold">Explore Properties <i data-lucide="arrow-right"></i></a>
              <button type="button" class="btn btn-outline" id="watchVideoBtn"><i data-lucide="play-circle"></i> Watch Our Video</button>
            </div>
          </div>
          <div class="hero-tagline">More Than a Property...<br />A Better Lifestyle</div>
        </div>
      </section>

      <div class="container search-panel-wrap">
        <div class="search-panel">
          <div class="search-tabs" id="heroTabs">
            <button type="button" class="search-tab active" data-intent="buy"><i data-lucide="home"></i> Buy</button>
            <button type="button" class="search-tab" data-intent="rent"><i data-lucide="key"></i> Rent</button>
            <button type="button" class="search-tab" data-intent="land"><i data-lucide="map-pin"></i> Land</button>
            <button type="button" class="search-tab" data-intent="commercial"><i data-lucide="building"></i> Commercial</button>
          </div>
          <form class="search-grid" id="heroSearchForm">
            <div class="field">
              <label>Location / Neighbourhood</label>
              <input type="text" id="hsLoc" placeholder="e.g. Enugu, Lekki, Abuja" />
            </div>
            <div class="field">
              <label>Max Price (₦)</label>
              <select id="hsPrice">
                <option value="">Any Price</option>
                <option value="5000000">Up to ₦5M</option>
                <option value="50000000">Up to ₦50M</option>
                <option value="150000000">Up to ₦150M</option>
                <option value="300000000">Up to ₦300M</option>
              </select>
            </div>
            <div class="field">
              <label>Bedrooms</label>
              <select id="hsBeds">
                <option value="">Any</option>
                <option value="1">1+</option>
                <option value="2">2+</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
              </select>
            </div>
            <div class="field">
              <label>Sort By</label>
              <select id="hsSort">
                <option value="default">Featured</option>
                <option value="low">Price: Low–High</option>
                <option value="high">Price: High–Low</option>
              </select>
            </div>
            <button type="submit" class="btn btn-gold"><i data-lucide="search"></i> Search</button>
          </form>
        </div>

        <div class="feature-pills">
          <a href="#buy" class="pill-card"><i data-lucide="sliders-horizontal"></i> Advanced Search</a>
          <button type="button" class="pill-card" id="pillTour"><i data-lucide="video"></i> Video Tours</button>
          <a href="#land" class="pill-card"><i data-lucide="map"></i> Prime Land</a>
          <a href="#about" class="pill-card"><i data-lucide="badge-check"></i> Verified Listings</a>
          <a href="#customer-dashboard" class="pill-card"><i data-lucide="heart"></i> Saved Properties</a>
          <a href="#agents" class="pill-card"><i data-lucide="users"></i> Expert Agents</a>
          <a href="${waLink("Hello Solomon Keys Properties, I need instant support.")}" target="_blank" rel="noopener" class="pill-card"><i data-lucide="headphones"></i> Instant Support</a>
          <a href="#terms" class="pill-card"><i data-lucide="lock"></i> Secure Process</a>
        </div>
      </div>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <div class="section-title">
              <h2>Featured Properties</h2>
              <p>Handpicked demonstration listings across Lagos, Enugu, and Abuja</p>
            </div>
            <a href="#buy" class="btn btn-dark btn-sm">View All Properties <i data-lucide="arrow-right"></i></a>
          </div>
          <div class="props-grid">${featured.map(renderPropertyCard).join("")}</div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-head">
            <div class="section-title">
              <h2>Client Trust &amp; Reviews</h2>
              <p>Sample testimonials illustrating the brand experience</p>
            </div>
          </div>
          <div class="reviews-grid">
            ${REVIEWS.map(r => `
              <div class="panel-card">
                <p style="color:#dbe3f0;font-style:italic;margin-bottom:12px;">"${r.text}"</p>
                <strong>${r.name}</strong> <span class="muted">— ${r.city}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-title" style="margin-bottom:18px;">
            <h2>Frequently Asked Questions</h2>
          </div>
          ${FAQS.map((f, i) => `
            <div class="faq-item ${i === 0 ? "open" : ""}">
              <button type="button" class="faq-q">${f.q} <i data-lucide="chevron-down"></i></button>
              <div class="faq-a">${f.a}</div>
            </div>
          `).join("")}
        </div>
      </section>
    `;

    let selectedIntent = "buy";
    document.querySelectorAll("#heroTabs .search-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("#heroTabs .search-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        selectedIntent = tab.dataset.intent;
      });
    });

    const searchForm = document.getElementById("heroSearchForm");
    if (searchForm) {
      searchForm.addEventListener("submit", e => {
        e.preventDefault();
        window._skpSearch = {
          intent: selectedIntent,
          loc: document.getElementById("hsLoc")?.value?.trim() || "",
          maxPrice: document.getElementById("hsPrice")?.value || "",
          beds: document.getElementById("hsBeds")?.value || "",
          sort: document.getElementById("hsSort")?.value || "default"
        };
        location.hash = `#${selectedIntent}`;
      });
    }

    const openVideo = () => openModal(`
      <h3 style="margin-bottom:12px;">Solomon Keys Properties — Virtual Tour Preview</h3>
      <p class="muted" style="margin-bottom:16px;">Connect your real YouTube or MP4 property showcase URL inside <code>js/data.js</code>.</p>
      <div style="aspect-ratio:16/9;background:#070b14;border-radius:12px;display:grid;place-items:center;border:1px solid var(--border);">
        <div style="text-align:center;padding:20px;">
          <i data-lucide="play-circle" style="width:48px;height:48px;color:var(--gold);margin-bottom:8px;"></i>
          <p>Demo video player placeholder</p>
        </div>
      </div>
    `);
    document.getElementById("watchVideoBtn")?.addEventListener("click", openVideo);
    document.getElementById("pillTour")?.addEventListener("click", openVideo);

    document.querySelectorAll(".faq-q").forEach(btn => {
      btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
    });
    bindCardEvents();
    renderPitchExtras(props);
  }

  function pageListings(intentFilter, title, subtitle) {
    const preset = window._skpSearch || {};
    window._skpSearch = null;
    const all = (window.SKP_SERVICE ? SKP_SERVICE.getProperties() : (window.SKP_DEMO_PROPERTIES || []))
      .filter(p => p.status === "approved");

    function renderList() {
      const q = (document.getElementById("fLoc")?.value || "").toLowerCase();
      const maxP = Number(document.getElementById("fMax")?.value || 0);
      const beds = Number(document.getElementById("fBeds")?.value || 0);
      const sort = document.getElementById("fSort")?.value || "default";

      const items = all.filter(p => {
        if (intentFilter !== "all" && p.intent !== intentFilter) return false;
        if (q && !`${p.title} ${p.location} ${p.state} ${p.city} ${p.neighbourhood}`.toLowerCase().includes(q)) return false;
        if (maxP && p.price > maxP) return false;
        if (beds && p.bedrooms < beds) return false;
        return true;
      });
      if (sort === "low") items.sort((a, b) => a.price - b.price);
      if (sort === "high") items.sort((a, b) => b.price - a.price);

      const grid = document.getElementById("listingGrid");
      if (!grid) return;
      grid.innerHTML = items.length ? items.map(renderPropertyCard).join("") : `<p class="muted">No matching demonstration properties found. Try clearing filters.</p>`;
      refreshIcons();
      bindCardEvents();
    }

    app.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div class="section-title"><h2>${title}</h2><p>${subtitle}</p></div>
            <span class="status-pill status-pending">Demonstration Data</span>
          </div>
          <div class="filter-bar">
            <div class="field"><label>Search Location</label><input id="fLoc" value="${preset.loc || ""}" placeholder="City, state or area" /></div>
            <div class="field"><label>Max Price (₦)</label><input id="fMax" type="number" value="${preset.maxPrice || ""}" placeholder="e.g. 50000000" /></div>
            <div class="field"><label>Min Bedrooms</label><select id="fBeds"><option value="">Any</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option></select></div>
            <div class="field"><label>Sort</label><select id="fSort"><option value="default">Featured</option><option value="low">Price Low–High</option><option value="high">Price High–Low</option></select></div>
          </div>
          <div class="props-grid" id="listingGrid"></div>
        </div>
      </section>
    `;
    if (preset.beds) document.getElementById("fBeds").value = preset.beds;
    if (preset.sort) document.getElementById("fSort").value = preset.sort;
    ["fLoc", "fMax", "fBeds", "fSort"].forEach(id => {
      document.getElementById(id)?.addEventListener("input", renderList);
      document.getElementById(id)?.addEventListener("change", renderList);
    });
    renderList();
  }

  function pagePropertyDetails(id) {
    const list = window.SKP_SERVICE ? SKP_SERVICE.getProperties() : (window.SKP_DEMO_PROPERTIES || []);
    const p = list.find(x => x.id === id);
    if (!p) {
      app.innerHTML = `<section class="section"><div class="container"><h2>Property not found</h2><a href="#home" class="btn btn-gold" style="margin-top:12px;">Back Home</a></div></section>`;
      return;
    }
    if (window.SKP_SERVICE) SKP_SERVICE.addRecent(p.id);
    const agent = AGENTS.find(a => a.id === p.agentId) || AGENTS[0] || {
      name: "Solomon Keys Desk",
      role: "Property Advisor",
      photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80"
    };
    const similar = list.filter(x => x.id !== p.id && x.status === "approved").slice(0, 3);
    const gallery = Array.isArray(p.gallery) && p.gallery.length ? p.gallery : [p.image];

    app.innerHTML = `
      <section class="section">
        <div class="container">
          <a href="#buy" class="muted" style="display:inline-flex;align-items:center;gap:6px;margin-bottom:16px;"><i data-lucide="arrow-left"></i> Back to listings</a>
          <div class="details-grid">
            <div>
              <div class="gallery-main"><img id="mainGalleryImg" src="${gallery[0]}" alt="${p.title}" /></div>
              <div class="gallery-thumbs">
                ${gallery.map((g, i) => `<img src="${g}" class="${i === 0 ? "active" : ""}" data-thumb="${g}" alt="View ${i + 1}" />`).join("")}
              </div>
              <div class="panel-card">
                <span class="prop-badge ${p.badgeClass}" style="position:static;display:inline-block;margin-bottom:10px;">${p.badge}</span>
                <span class="status-pill status-pending" style="margin-left:6px;">Demo Listing</span>
                <h1 style="font-size:1.8rem;margin:8px 0;">${p.title}</h1>
                <div class="prop-loc" style="margin-bottom:12px;"><i data-lucide="map-pin"></i> ${p.location}</div>
                <div class="prop-price" style="font-size:1.6rem;margin-bottom:16px;">${formatNaira(p.price)} <small>${p.priceLabel || ""}</small></div>
                <p style="color:#d5dce8;">${p.description}</p>
                <h3 style="margin-top:22px;">Facilities &amp; Features</h3>
                <div class="facilities-list">
                  ${(p.facilities || []).map(f => `<div class="facility-item"><i data-lucide="check-circle-2"></i> ${f}</div>`).join("")}
                </div>
              </div>

              <div class="panel-card">
                <h3>Mortgage Estimator (₦)</h3>
                <div class="form-grid" style="margin-top:12px;">
                  <div class="field"><label>Down Payment (%)</label><input type="number" id="mDown" value="30" min="10" max="90" /></div>
                  <div class="field"><label>Years</label><input type="number" id="mYears" value="15" min="1" max="30" /></div>
                </div>
                <button type="button" class="btn btn-outline btn-sm" id="calcMortgage" style="margin-top:12px;">Calculate Monthly Estimate</button>
                <p id="mortgageOut" class="gold-text" style="margin-top:10px;font-weight:700;"></p>
              </div>
            </div>

            <div>
              <div class="panel-card">
                <h3>Contact &amp; Inspection</h3>
                <div style="display:flex;align-items:center;gap:12px;margin:14px 0;">
                  <img src="${agent.photo}" alt="${agent.name}" style="width:54px;height:54px;border-radius:50%;object-fit:cover;border:2px solid var(--gold);" />
                  <div><strong>${agent.name}</strong><div class="muted" style="font-size:0.82rem;">${agent.role}</div></div>
                </div>
                <div style="display:grid;gap:10px;">
                  <a href="${waLink(`Hello Solomon Keys Properties, I want to book an inspection for: ${p.title} (${p.location}) - ${formatNaira(p.price)}.`)}" target="_blank" rel="noopener" class="btn btn-gold"><i data-lucide="message-circle"></i> Book Inspection on WhatsApp</a>
                  <a href="tel:+${CFG.whatsappNumber}" class="btn btn-outline"><i data-lucide="phone"></i> Call ${CFG.displayPhone}</a>
                </div>
              </div>

              <div class="panel-card">
                <h3>Schedule Inspection Request</h3>
                <form id="enqForm" style="display:grid;gap:12px;margin-top:12px;">
                  <div class="field"><label>Full Name</label><input required id="eqName" placeholder="Your name" /></div>
                  <div class="field"><label>Phone / WhatsApp</label><input required id="eqPhone" placeholder="+234..." /></div>
                  <div class="field"><label>Preferred Date</label><input type="date" id="eqDate" /></div>
                  <button type="submit" class="btn btn-gold">Submit Enquiry</button>
                </form>
              </div>
            </div>
          </div>

          <div style="margin-top:40px;">
            <div class="section-title" style="margin-bottom:18px;"><h2>Similar Properties</h2></div>
            <div class="props-grid">${similar.map(renderPropertyCard).join("")}</div>
          </div>
        </div>
      </section>
    `;

    document.querySelectorAll("[data-thumb]").forEach(img => {
      img.addEventListener("click", () => {
        const mainImg = document.getElementById("mainGalleryImg");
        if (mainImg) mainImg.src = img.dataset.thumb;
        document.querySelectorAll("[data-thumb]").forEach(t => t.classList.remove("active"));
        img.classList.add("active");
      });
    });

    document.getElementById("calcMortgage")?.addEventListener("click", () => {
      const down = Number(document.getElementById("mDown")?.value || 30) / 100;
      const years = Number(document.getElementById("mYears")?.value || 15);
      const loan = p.price * (1 - down);
      const r = 0.14 / 12;
      const n = years * 12;
      const monthly = (loan * r) / (1 - Math.pow(1 + r, -n));
      const out = document.getElementById("mortgageOut");
      if (out) out.textContent = `Est. Monthly Payment: ${formatNaira(Math.round(monthly))} (at 14% demo rate)`;
    });

    document.getElementById("enqForm")?.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("eqName")?.value || "";
      const phone = document.getElementById("eqPhone")?.value || "";
      const date = document.getElementById("eqDate")?.value || "Flexible";
      if (window.SKP_SERVICE) {
        SKP_SERVICE.addEnquiry({ propertyTitle: p.title, name, phone, preferredDate: date });
      }
      showToast("Enquiry saved! Opening WhatsApp...");
      window.open(waLink(`Hello, my name is ${name}. I submitted an inspection enquiry for ${p.title}.`), "_blank");
      e.target.reset();
    });
    bindCardEvents();
  }

  function pageListProperty() {
    app.innerHTML = `
      <section class="section">
        <div class="container" style="max-width:780px;">
          <div class="section-title" style="margin-bottom:20px;">
            <h2>List Your Property</h2>
            <p>Submit your property to enter the admin verification queue (demo workflow)</p>
          </div>
          <form class="panel-card form-grid" id="listPropForm">
            <div class="field form-full"><label>Property Title</label><input required id="lpTitle" placeholder="e.g. 4 Bedroom Duplex in Enugu" /></div>
            <div class="field"><label>Category</label><select id="lpIntent"><option value="buy">Houses for Sale</option><option value="rent">Houses for Rent</option><option value="land">Land for Sale</option><option value="commercial">Commercial</option></select></div>
            <div class="field"><label>Price (₦)</label><input required type="number" id="lpPrice" placeholder="e.g. 85000000" /></div>
            <div class="field"><label>City / Area</label><input required id="lpLoc" placeholder="e.g. Independence Layout, Enugu" /></div>
            <div class="field"><label>Land Size</label><input required id="lpSize" placeholder="e.g. 600 sqm" /></div>
            <div class="field"><label>Bedrooms</label><input type="number" id="lpBeds" value="3" min="0" /></div>
            <div class="field"><label>Bathrooms</label><input type="number" id="lpBaths" value="3" min="0" /></div>
            <div class="field form-full"><label>Description</label><textarea id="lpDesc" rows="3" placeholder="Key selling points, title documents, features..."></textarea></div>
            <div class="form-full"><button type="submit" class="btn btn-gold">Submit for Verification</button></div>
          </form>
        </div>
      </section>
    `;
    document.getElementById("listPropForm")?.addEventListener("submit", e => {
      e.preventDefault();
      const intent = document.getElementById("lpIntent").value;
      const prop = {
        id: "skp-" + Date.now(),
        title: document.getElementById("lpTitle").value,
        category: intent.toUpperCase(),
        intent,
        price: Number(document.getElementById("lpPrice").value),
        priceLabel: intent === "rent" ? "/year" : "",
        state: "Nigeria", city: "", neighbourhood: "",
        location: document.getElementById("lpLoc").value,
        bedrooms: Number(document.getElementById("lpBeds").value),
        bathrooms: Number(document.getElementById("lpBaths").value),
        landSize: document.getElementById("lpSize").value,
        status: "pending",
        featured: false,
        verified: false,
        badge: "Pending Review",
        badgeClass: "badge-shortlet",
        image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80",
        gallery: ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80"],
        description: document.getElementById("lpDesc").value || "Submitted demonstration property.",
        facilities: ["Pending Verification"],
        agentId: "ag-1", views: 0, enquiries: 0
      };
      if (window.SKP_SERVICE) SKP_SERVICE.addProperty(prop);
      showToast("Submitted! Visible in Admin Dashboard for approval.");
      location.hash = "#admin-dashboard";
    });
  }

  function pageDashboard(activeTab) {
    const props = window.SKP_SERVICE ? SKP_SERVICE.getProperties() : [];
    const favs = window.SKP_SERVICE ? SKP_SERVICE.getFavs() : [];
    const enqs = window.SKP_SERVICE ? SKP_SERVICE.getEnquiries() : [];
    const savedProps = props.filter(p => favs.includes(p.id));

    app.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="section-head">
            <div class="section-title"><h2>Solomon Keys Portals</h2><p>Demonstration workspace — connect backend authentication for live production use</p></div>
          </div>
          <div class="dash-tabs">
            <a href="#customer-dashboard" class="search-tab ${activeTab === "customer" ? "active" : ""}">Customer Dashboard</a>
            <a href="#agent-dashboard" class="search-tab ${activeTab === "agent" ? "active" : ""}">Agent Dashboard</a>
            <a href="#admin-dashboard" class="search-tab ${activeTab === "admin" ? "active" : ""}">Admin Dashboard</a>
          </div>
          <div class="kpi-grid">
            <div class="kpi-card"><span>Total Listings</span><strong>${props.length}</strong></div>
            <div class="kpi-card"><span>Pending Approval</span><strong>${props.filter(p => p.status === "pending").length}</strong></div>
            <div class="kpi-card"><span>Saved Favourites</span><strong>${favs.length}</strong></div>
            <div class="kpi-card"><span>Enquiries Logged</span><strong>${enqs.length}</strong></div>
          </div>

          ${activeTab === "customer" ? `
            <div class="panel-card">
              <h3>Saved Properties (${savedProps.length})</h3>
              <div class="props-grid" style="margin-top:16px;">
                ${savedProps.length ? savedProps.map(renderPropertyCard).join("") : `<p class="muted">No saved properties yet. Tap the heart icon on any listing.</p>`}
              </div>
            </div>
            <div class="panel-card">
              <h3>Enquiry History</h3>
              <div class="table-wrap"><table><thead><tr><th>Property</th><th>Name</th><th>Phone</th><th>Date</th></tr></thead><tbody>
                ${enqs.length ? enqs.map(q => `<tr><td>${q.propertyTitle}</td><td>${q.name}</td><td>${q.phone}</td><td>${q.date}</td></tr>`).join("") : `<tr><td colspan="4" class="muted">No enquiries submitted yet.</td></tr>`}
              </tbody></table></div>
            </div>
          ` : `
            <div class="panel-card">
              <div class="section-head">
                <h3>${activeTab === "admin" ? "Admin Verification Queue" : "Agent Listings Manager"}</h3>
                <a href="#list-property" class="btn btn-gold btn-sm">+ Submit Property</a>
              </div>
              <div class="table-wrap"><table><thead><tr><th>Title</th><th>Location</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                ${props.map(p => `
                  <tr>
                    <td><a href="#property/${p.id}" class="gold-text">${p.title}</a></td>
                    <td>${p.location}</td>
                    <td>${formatNaira(p.price)}</td>
                    <td><span class="status-pill status-${p.status}">${p.status}</span></td>
                    <td style="display:flex;gap:6px;">
                      ${activeTab === "admin" && p.status !== "approved" ? `<button type="button" class="btn btn-success btn-sm" data-approve="${p.id}">Approve</button>` : ""}
                      ${activeTab === "admin" && p.status !== "rejected" ? `<button type="button" class="btn btn-outline btn-sm" data-reject="${p.id}">Reject</button>` : ""}
                      <button type="button" class="btn btn-danger btn-sm" data-del="${p.id}">Delete</button>
                    </td>
                  </tr>
                `).join("")}
              </tbody></table></div>
            </div>
          `}
        </div>
      </section>
    `;

    document.querySelectorAll("[data-approve]").forEach(b => b.addEventListener("click", () => { SKP_SERVICE.updatePropertyStatus(b.dataset.approve, "approved"); showToast("Listing approved"); router(); }));
    document.querySelectorAll("[data-reject]").forEach(b => b.addEventListener("click", () => { SKP_SERVICE.updatePropertyStatus(b.dataset.reject, "rejected"); showToast("Listing rejected"); router(); }));
    document.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { SKP_SERVICE.deleteProperty(b.dataset.del); showToast("Listing deleted"); router(); }));
    bindCardEvents();
  }

  function pageAgents() {
    app.innerHTML = `
      <section class="section"><div class="container">
        <div class="section-title" style="margin-bottom:24px;"><h2>Our Property Advisors</h2><p>Demonstration team profiles</p></div>
        <div class="props-grid">
          ${AGENTS.map(a => `
            <div class="panel-card" style="text-align:center;">
              <img src="${a.photo}" alt="${a.name}" style="width:92px;height:92px;border-radius:50%;object-fit:cover;margin:0 auto 12px;border:2px solid var(--gold);" />
              <h3>${a.name}</h3>
              <p class="gold-text" style="font-size:0.86rem;">${a.role}</p>
              <p class="muted" style="font-size:0.82rem;margin:6px 0 14px;">${a.location} · ${a.listings} listings</p>
              <a href="${waLink(`Hello ${a.name}, I found you on Solomon Keys Properties.`)}" target="_blank" rel="noopener" class="btn btn-gold btn-sm">Chat on WhatsApp</a>
            </div>
          `).join("")}
        </div>
      </div></section>
    `;
  }

  function pageAbout() {
    app.innerHTML = `
      <section class="section"><div class="container" style="max-width:860px;">
        <div class="section-title" style="margin-bottom:18px;"><h2>About Solomon Keys Properties</h2><p>${CFG.tagline}</p></div>
        <div class="panel-card">
          <p style="color:#dbe3f0;margin-bottom:14px;">Solomon Keys Properties connects discerning buyers, renters, landlords, and investors with verified residential, land, and commercial real estate across Nigeria.</p>
          <p class="muted">This frontend application is designed with a backend-ready architecture so live authentication, database storage, and cloud media uploads can be integrated seamlessly without exposing credentials in the browser.</p>
        </div>
      </div></section>
    `;
  }

  function pageContact() {
    app.innerHTML = `
      <section class="section"><div class="container" style="max-width:760px;">
        <div class="section-title" style="margin-bottom:20px;"><h2>Contact Us</h2><p>Reach us directly on WhatsApp or send an enquiry</p></div>
        <div class="panel-card">
          <p style="margin-bottom:14px;"><strong>WhatsApp / Call:</strong> <a href="tel:+${CFG.whatsappNumber}" class="gold-text">${CFG.displayPhone}</a></p>
          <form id="contactForm" style="display:grid;gap:12px;">
            <div class="field"><label>Name</label><input required id="cName" /></div>
            <div class="field"><label>Email or Phone</label><input required id="cInfo" /></div>
            <div class="field"><label>Message</label><textarea required id="cMsg" rows="4"></textarea></div>
            <button type="submit" class="btn btn-gold">Send via WhatsApp</button>
          </form>
        </div>
      </div></section>
    `;
    document.getElementById("contactForm")?.addEventListener("submit", e => {
      e.preventDefault();
      window.open(waLink(`Hello Solomon Keys Properties, I'm ${document.getElementById("cName").value} (${document.getElementById("cInfo").value}). ${document.getElementById("cMsg").value}`), "_blank");
    });
  }

  function pageAuth(mode) {
    app.innerHTML = `
      <section class="section"><div class="container">
        <div class="auth-box">
          <h2 style="margin-bottom:6px;">${mode === "register" ? "Create Account" : "Welcome Back"}</h2>
          <p class="muted" style="font-size:0.84rem;margin-bottom:18px;">Demo UI only — no fake authentication is active. Connect a real backend auth provider before production.</p>
          <form id="authForm" style="display:grid;gap:12px;">
            ${mode === "register" ? `<div class="field"><label>Full Name</label><input required /></div>` : ""}
            <div class="field"><label>Email Address</label><input type="email" required /></div>
            <div class="field"><label>Password</label><input type="password" required /></div>
            <button type="submit" class="btn btn-gold">${mode === "register" ? "Register (Preview)" : "Enter Demo Dashboard"}</button>
          </form>
          <p style="margin-top:14px;font-size:0.84rem;" class="muted">
            ${mode === "register" ? `Already have an account? <a href="#login" class="gold-text">Login</a>` : `New here? <a href="#register" class="gold-text">Create account</a>`}
          </p>
        </div>
      </div></section>
    `;
    document.getElementById("authForm")?.addEventListener("submit", e => {
      e.preventDefault();
      showToast("Preview mode: redirecting to Customer Dashboard");
      location.hash = "#customer-dashboard";
    });
  }

  function pageLegal(title, body) {
    app.innerHTML = `<section class="section"><div class="container" style="max-width:820px;"><div class="section-title" style="margin-bottom:18px;"><h2>${title}</h2></div><div class="panel-card"><p style="color:#d5dce8;">${body}</p></div></div></section>`;
  }

  function router() {
    if (!app) return;
    const hash = (location.hash || "#home").replace(/^#/, "");
    if (navLinks) navLinks.classList.remove("open");
    document.querySelectorAll(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.route === hash));

    try {
      if (hash === "home" || hash === "") pageHome();
      else if (hash === "buy") pageListings("buy", "Properties for Sale", "Verified homes & investments (Demo data)");
      else if (hash === "rent") pageListings("rent", "Properties for Rent", "Apartments, houses & short-lets (Demo data)");
      else if (hash === "land") pageListings("land", "Land for Sale & Lease", "Prime plots across Nigeria (Demo data)");
      else if (hash === "commercial") pageListings("commercial", "Commercial Properties", "Offices & business spaces (Demo data)");
      else if (hash.startsWith("property/")) pagePropertyDetails(hash.split("/")[1]);
      else if (hash === "agents") pageAgents();
      else if (hash === "about") pageAbout();
      else if (hash === "contact") pageContact();
      else if (hash === "list-property") pageListProperty();
      else if (hash === "customer-dashboard") pageDashboard("customer");
      else if (hash === "agent-dashboard") pageDashboard("agent");
      else if (hash === "admin-dashboard") pageDashboard("admin");
      else if (hash === "login") pageAuth("login");
      else if (hash === "register") pageAuth("register");
      else if (hash === "privacy") pageLegal("Privacy Policy", "Solomon Keys Properties respects your privacy. Enquiries submitted via this preview stay in local browser storage until a live backend is connected.");
      else if (hash === "terms") pageLegal("Terms & Conditions", "All listings in this demonstration preview are sample data for evaluation purposes. Live transactions require formal verification and documentation.");
      else pageHome();
    } catch (err) {
      app.innerHTML = `<section class="section"><div class="container"><div class="panel-card"><h2>Display fallback</h2><p class="muted">${String(err && err.message ? err.message : err)}</p></div></div></section>`;
    }

    syncBadges();
    refreshIcons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("mobileToggle")?.addEventListener("click", () => navLinks?.classList.toggle("open"));
  document.getElementById("favNavBtn")?.addEventListener("click", () => { location.hash = "#customer-dashboard"; });
  document.getElementById("userNavBtn")?.addEventListener("click", () => { location.hash = "#login"; });
  document.getElementById("modalClose")?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", e => { if (e.target === modalBackdrop) closeModal(); });

  document.getElementById("compareBtn")?.addEventListener("click", () => {
    const ids = window.SKP_SERVICE ? SKP_SERVICE.getCompare() : [];
    const items = (window.SKP_SERVICE ? SKP_SERVICE.getProperties() : []).filter(p => ids.includes(p.id));
    if (!items.length) {
      openModal(`<h3>Compare Properties</h3><p class="muted" style="margin-top:8px;">Click the scale icon on up to 3 listings to compare them side by side.</p>`);
      return;
    }
    openModal(`
      <h3 style="margin-bottom:14px;">Property Comparison (${items.length}/3)</h3>
      <div class="table-wrap"><table><thead><tr><th>Property</th><th>Location</th><th>Price</th><th>Beds/Baths</th><th>Size</th></tr></thead><tbody>
        ${items.map(p => `<tr><td>${p.title}</td><td>${p.location}</td><td>${formatNaira(p.price)}</td><td>${p.bedrooms || "-"} / ${p.bathrooms || "-"}</td><td>${p.landSize}</td></tr>`).join("")}
      </tbody></table></div>
    `);
  });

  let hasBooted = false;
  function boot() {
    if (hasBooted) return;
    hasBooted = true;
    router();
    setTimeout(hideLoader, 450);
  }

  window.addEventListener("hashchange", router);
  window.addEventListener("DOMContentLoaded", boot);
  window.addEventListener("load", boot);
  setTimeout(hideLoader, 2000);
})();
