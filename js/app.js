(function () {
  const app = document.getElementById("app");
  const navLinks = document.getElementById("navLinks");
  const favCount = document.getElementById("favCount");
  const compareCount = document.getElementById("compareCount");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalContent = document.getElementById("modalContent");
  const toastEl = document.getElementById("toast");

  document.getElementById("yearNow").textContent = new Date().getFullYear();

  function formatNaira(num) {
    return window.SKP_CONFIG.currencySymbol + Number(num || 0).toLocaleString("en-NG");
  }

  function waLink(message) {
    return `https://wa.me/${window.SKP_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(window._skpToast);
    window._skpToast = setTimeout(() => toastEl.classList.add("hidden"), 2600);
  }

  function openModal(html) {
    modalContent.innerHTML = html;
    modalBackdrop.classList.remove("hidden");
    if (window.lucide) lucide.createIcons();
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalContent.innerHTML = "";
  }

  function syncBadges() {
    favCount.textContent = SKP_SERVICE.getFavs().length;
    compareCount.textContent = SKP_SERVICE.getCompare().length;
  }

  function renderPropertyCard(p) {
    const isFav = SKP_SERVICE.getFavs().includes(p.id);
    const isCmp = SKP_SERVICE.getCompare().includes(p.id);
    return `
      <article class="prop-card">
        <div class="prop-media">
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
          <span class="prop-badge ${p.badgeClass}">${p.badge}</span>
          <span class="demo-tag">Demo Listing</span>
          <div class="prop-actions-top">
            <button class="prop-action-btn ${isCmp ? "active" : ""}" data-cmp="${p.id}" title="Compare"><i data-lucide="scale"></i></button>
            <button class="prop-action-btn ${isFav ? "active" : ""}" data-fav="${p.id}" title="Save"><i data-lucide="heart"></i></button>
          </div>
        </div>
        <div class="prop-body">
          <h3 class="prop-title">${p.title}</h3>
          <div class="prop-loc"><i data-lucide="map-pin"></i> ${p.location}</div>
          <div class="prop-price">${formatNaira(p.price)} <small>${p.priceLabel}</small></div>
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
    document.querySelectorAll("[data-fav]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.fav;
        const next = SKP_SERVICE.toggleFav(id);
        btn.classList.toggle("active", next.includes(id));
        syncBadges();
        showToast(next.includes(id) ? "Saved to favourites" : "Removed from favourites");
      });
    });
    document.querySelectorAll("[data-cmp]").forEach(btn => {
      btn.addEventListener("click", () => {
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
      });
    });
  }

  /* ==================== PAGES ==================== */
  function pageHome() {
    const props = SKP_SERVICE.getProperties().filter(p => p.status === "approved");
    const featured = props.filter(p => p.featured).slice(0, 4);
    app.innerHTML = `
      <section class="hero">
        <div class="container">
          <div class="hero-content">
            <span class="hero-eyebrow">${SKP_CONFIG.tagline}</span>
            <h1>Find the Perfect Property with <span class="gold-text">Solomon Keys</span> Properties</h1>
            <p class="lead">Buy, rent, or invest in verified homes, residential land, and commercial properties across Nigeria with direct WhatsApp support.</p>
            <div class="hero-stats">
              <div class="hero-stat"><i data-lucide="building-2"></i><div><strong>10K+</strong><span>Properties (Demo)</span></div></div>
              <div class="hero-stat"><i data-lucide="users"></i><div><strong>5K+</strong><span>Happy Clients (Demo)</span></div></div>
              <div class="hero-stat"><i data-lucide="shield-check"></i><div><strong>100%</strong><span>Verified Workflow</span></div></div>
            </div>
            <div class="hero-ctas">
              <a href="#buy" class="btn btn-gold">Explore Properties <i data-lucide="arrow-right"></i></a>
              <button class="btn btn-outline" id="watchVideoBtn"><i data-lucide="play-circle"></i> Watch Our Video</button>
            </div>
          </div>
          <div class="hero-tagline">More Than a Property...<br />A Better Lifestyle</div>
        </div>
      </section>

      <div class="container search-panel-wrap">
        <div class="search-panel">
          <div class="search-tabs" id="heroTabs">
            <button class="search-tab active" data-intent="buy"><i data-lucide="home"></i> Buy</button>
            <button class="search-tab" data-intent="rent"><i data-lucide="key"></i> Rent</button>
            <button class="search-tab" data-intent="land"><i data-lucide="map-pin"></i> Land</button>
            <button class="search-tab" data-intent="commercial"><i data-lucide="building"></i> Commercial</button>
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
          <button class="pill-card" id="pillTour"><i data-lucide="video"></i> Video Tours</button>
          <a href="#land" class="pill-card"><i data-lucide="map"></i> Prime Land</a>
          <a href="#about" class="pill-card"><i data-lucide="badge-check"></i> Verified Listings</a>
          <a href="#customer-dashboard" class="pill-card"><i data-lucide="heart"></i> Saved Properties</a>
          <a href="#agents" class="pill-card"><i data-lucide="users"></i> Expert Agents</a>
          <a href="${waLink("Hello Solomon Keys Properties, I need instant support.")}" target="_blank" class="pill-card"><i data-lucide="headphones"></i> Instant Support</a>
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
            ${SKP_REVIEWS.map(r => `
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
          ${SKP_FAQS.map((f, i) => `
            <div class="faq-item ${i === 0 ? "open" : ""}">
              <button class="faq-q">${f.q} <i data-lucide="chevron-down"></i></button>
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

    document.getElementById("heroSearchForm").addEventListener("submit", e => {
      e.preventDefault();
      window._skpSearch = {
        intent: selectedIntent,
        loc: document.getElementById("hsLoc").value.trim(),
        maxPrice: document.getElementById("hsPrice").value,
        beds: document.getElementById("hsBeds").value,
        sort: document.getElementById("hsSort").value
      };
      location.hash = `#${selectedIntent}`;
    });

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
    document.getElementById("watchVideoBtn").addEventListener("click", openVideo);
    document.getElementById("pillTour").addEventListener("click", openVideo);
    document.querySelectorAll(".faq-q").forEach(btn => btn.addEventListener("click", () => btn.parentElement.classList.toggle("open")));
    bindCardEvents();
  }

  function pageListings(intentFilter, title, subtitle) {
    const preset = window._skpSearch || {};
    window._skpSearch = null;
    const all = SKP_SERVICE.getProperties().filter(p => p.status === "approved");

    function renderList() {
      const q = (document.getElementById("fLoc")?.value || "").toLowerCase();
      const maxP = Number(document.getElementById("fMax")?.value || 0);
      const beds = Number(document.getElementById("fBeds")?.value || 0);
      const sort = document.getElementById("fSort")?.value || "default";

      let items = all.filter(p => {
        if (intentFilter !== "all" && p.intent !== intentFilter) return false;
        if (q && !`${p.title} ${p.location} ${p.state} ${p.city} ${p.neighbourhood}`.toLowerCase().includes(q)) return false;
        if (maxP && p.price > maxP) return false;
        if (beds && p.bedrooms < beds) return false;
        return true;
      });
      if (sort === "low") items.sort((a, b) => a.price - b.price);
      if (sort === "high") items.sort((a, b) => b.price - a.price);

      const grid = document.getElementById("listingGrid");
      grid.innerHTML = items.length ? items.map(renderPropertyCard).join("") : `<p class="muted">No matching demonstration properties found. Try clearing filters.</p>`;
      if (window.lucide) lucide.createIcons();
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
    ["fLoc", "fMax", "fBeds", "fSort"].forEach(id => document.getElementById(id).addEventListener("input", renderList));
    renderList();
  }

  function pagePropertyDetails(id) {
    const p = SKP_SERVICE.getProperties().find(x => x.id === id);
    if (!p) {
      app.innerHTML = `<section class="section"><div class="container"><h2>Property not found</h2><a href="#home" class="btn btn-gold" style="margin-top:12px;">Back Home</a></div></section>`;
      return;
    }
    SKP_SERVICE.addRecent(p.id);
    const agent = SKP_AGENTS.find(a => a.id === p.agentId) || SKP_AGENTS[0];
    const similar = SKP_SERVICE.getProperties().filter(x => x.id !== p.id && x.status === "approved").slice(0, 3);

    app.innerHTML = `
      <section class="section">
        <div class="container">
          <a href="#buy" class="muted" style="display:inline-flex;align-items:center;gap:6px;margin-bottom:16px;"><i data-lucide="arrow-left"></i> Back to listings</a>
          <div class="details-grid">
            <div>
              <div class="gallery-main"><img id="mainGalleryImg" src="${p.gallery[0]}" alt="${p.title}" /></div>
              <div class="gallery-thumbs">
                ${p.gallery.map((g, i) => `<img src="${g}" class="${i === 0 ? "active" : ""}" data-thumb="${g}" alt="View ${i + 1}" />`).join("")}
              </div>
              <div class="panel-card">
                <span class="prop-badge ${p.badgeClass}" style="position:static;display:inline-block;margin-bottom:10px;">${p.badge}</span>
                <span class="status-pill status-pending" style="margin-left:6px;">Demo Listing</span>
                <h1 style="font-size:1.8rem;margin:8px 0;">${p.title}</h1>
                <div class="prop-loc" style="margin-bottom:12px;"><i data-lucide="map-pin"></i> ${p.location}</div>
                <div class="prop-price" style="font-size:1.6rem;margin-bottom:16px;">${formatNaira(p.price)} <small>${p.priceLabel}</small></div>
                <p style="color:#d5dce8;">${p.description}</p>
                <h3 style="margin-top:22px;">Facilities &amp; Features</h3>
                <div class="facilities-list">
                  ${p.facilities.map(f => `<div class="facility-item"><i data-lucide="check-circle-2"></i> ${f}</div>`).join("")}
                </div>
              </div>

              <div class="panel-card">
                <h3>Mortgage Estimator (₦)</h3>
                <div class="form-grid" style="margin-top:12px;">
                  <div class="field"><label>Down Payment (%)</label><input type="number" id="mDown" value="30" min="10" max="90" /></div>
                  <div class="field"><label>Years</label><input type="number" id="mYears" value="15" min="1" max="30" /></div>
                </div>
                <button class="btn btn-outline btn-sm" id="calcMortgage" style="margin-top:12px;">Calculate Monthly Estimate</button>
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
                  <a href="tel:+2349063875553" class="btn btn-outline"><i data-lucide="phone"></i> Call ${SKP_CONFIG.displayPhone}</a>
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
        document.getElementById("mainGalleryImg").src = img.dataset.thumb;
        document.querySelectorAll("[data-thumb]").forEach(t => t.classList.remove("active"));
        img.classList.add("active");
      });
    });

    document.getElementById("calcMortgage").addEventListener("click", () => {
      const down = Number(document.getElementById("mDown").value || 30) / 100;
      const years = Number(document.getElementById("mYears").value || 15);
      const loan = p.price * (1 - down);
      const r = 0.14 / 12;
      const n = years * 12;
      const monthly = (loan * r) / (1 - Math.pow(1 + r, -n));
      document.getElementById("mortgageOut").textContent = `Est. Monthly Payment: ${formatNaira(Math.round(monthly))} (at 14% demo rate)`;
    });

    document.getElementById("enqForm").addEventListener("submit", e => {
      e.preventDefault();
      SKP_SERVICE.addEnquiry({
        propertyTitle: p.title,
        name: document.getElementById("eqName").value,
        phone: document.getElementById("eqPhone").value,
        preferredDate: document.getElementById("eqDate").value || "Flexible"
      });
      showToast("Enquiry saved! Opening WhatsApp...");
      window.open(waLink(`Hello, my name is ${document.getElementById("eqName").value}. I submitted an inspection enquiry for ${p.title}.`), "_blank");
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
    document.getElementById("listPropForm").addEventListener("submit", e => {
      e.preventDefault();
      const intent = document.getElementById("lpIntent").value;
      SKP_SERVICE.addProperty({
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
      });
      showToast("Submitted! Visible in Admin Dashboard for approval.");
      location.hash = "#admin-dashboard";
    });
  }

  function pageDashboard(activeTab) {
    const props = SKP_SERVICE.getProperties();
    const favs = SKP_SERVICE.getFavs();
    const enqs = SKP_SERVICE.getEnquiries();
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
                      ${activeTab === "admin" && p.status !== "approved" ? `<button class="btn btn-success btn-sm" data-approve="${p.id}">Approve</button>` : ""}
                      ${activeTab === "admin" && p.status !== "rejected" ? `<button class="btn btn-outline btn-sm" data-reject="${p.id}">Reject</button>` : ""}
                      <button class="btn btn-danger btn-sm" data-del="${p.id}">Delete</button>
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
          ${SKP_AGENTS.map(a => `
            <div class="panel-card" style="text-align:center;">
              <img src="${a.photo}" alt="${a.name}" style="width:92px;height:92px;border-radius:50%;object-fit:cover;margin:0 auto 12px;border:2px solid var(--gold);" />
              <h3>${a.name}</h3>
              <p class="gold-text" style="font-size:0.86rem;">${a.role}</p>
              <p class="muted" style="font-size:0.82rem;margin:6px 0 14px;">${a.location} · ${a.listings} listings</p>
              <a href="${waLink(`Hello ${a.name}, I found you on Solomon Keys Properties.`)}" target="_blank" class="btn btn-gold btn-sm">Chat on WhatsApp</a>
            </div>
          `).join("")}
        </div>
      </div></section>
    `;
  }

  function pageAbout() {
    app.innerHTML = `
      <section class="section"><div class="container" style="max-width:860px;">
        <div class="section-title" style="margin-bottom:18px;"><h2>About Solomon Keys Properties</h2><p>${SKP_CONFIG.tagline}</p></div>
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
          <p style="margin-bottom:14px;"><strong>WhatsApp / Call:</strong> <a href="tel:+2349063875553" class="gold-text">+234 906 387 5553</a></p>
          <form id="contactForm" style="display:grid;gap:12px;">
            <div class="field"><label>Name</label><input required id="cName" /></div>
            <div class="field"><label>Email or Phone</label><input required id="cInfo" /></div>
            <div class="field"><label>Message</label><textarea required id="cMsg" rows="4"></textarea></div>
            <button type="submit" class="btn btn-gold">Send via WhatsApp</button>
          </form>
        </div>
      </div></section>
    `;
    document.getElementById("contactForm").addEventListener("submit", e => {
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
    document.getElementById("authForm").addEventListener("submit", e => {
      e.preventDefault();
      showToast("Preview mode: redirecting to Customer Dashboard");
      location.hash = "#customer-dashboard";
    });
  }

  function pageLegal(title, body) {
    app.innerHTML = `<section class="section"><div class="container" style="max-width:820px;"><div class="section-title" style="margin-bottom:18px;"><h2>${title}</h2></div><div class="panel-card"><p style="color:#d5dce8;">${body}</p></div></div></section>`;
  }

  function router() {
    const hash = (location.hash || "#home").replace(/^#/, "");
    navLinks.classList.remove("open");
    document.querySelectorAll(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.route === hash));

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

    syncBadges();
    if (window.lucide) lucide.createIcons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("mobileToggle").addEventListener("click", () => navLinks.classList.toggle("open"));
  document.getElementById("favNavBtn").addEventListener("click", () => { location.hash = "#customer-dashboard"; });
  document.getElementById("userNavBtn").addEventListener("click", () => { location.hash = "#login"; });
  document.getElementById("modalClose").addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", e => { if (e.target === modalBackdrop) closeModal(); });

  document.getElementById("compareBtn").addEventListener("click", () => {
    const ids = SKP_SERVICE.getCompare();
    const items = SKP_SERVICE.getProperties().filter(p => ids.includes(p.id));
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

  window.addEventListener("hashchange", router);
  window.addEventListener("load", () => {
    router();
    setTimeout(() => document.getElementById("loader").classList.add("done"), 450);
  });
})();
