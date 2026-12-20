/**
 * Backend-Ready Data Layer
 * No API keys or database credentials are exposed here.
 * Replace localStorage calls with fetch() endpoints when connecting a live backend.
 */
window.SKP_SERVICE = (function () {
  const KEYS = {
    props: "skp_props_v1",
    favs: "skp_favs_v1",
    compare: "skp_compare_v1",
    enquiries: "skp_enquiries_v1",
    recent: "skp_recent_v1"
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function getProperties() {
    const saved = read(KEYS.props, null);
    if (saved && Array.isArray(saved) && saved.length) return saved;
    write(KEYS.props, window.SKP_DEMO_PROPERTIES);
    return [...window.SKP_DEMO_PROPERTIES];
  }

  function saveProperties(list) { write(KEYS.props, list); }

  function addProperty(prop) {
    const list = getProperties();
    list.unshift(prop);
    saveProperties(list);
    return prop;
  }

  function updatePropertyStatus(id, status) {
    const list = getProperties().map(p => p.id === id ? { ...p, status } : p);
    saveProperties(list);
    return list;
  }

  function deleteProperty(id) {
    const list = getProperties().filter(p => p.id !== id);
    saveProperties(list);
    return list;
  }

  function getFavs() { return read(KEYS.favs, []); }
  function toggleFav(id) {
    const favs = getFavs();
    const next = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    write(KEYS.favs, next);
    return next;
  }

  function getCompare() { return read(KEYS.compare, []); }
  function toggleCompare(id) {
    const cmp = getCompare();
    if (cmp.includes(id)) {
      const next = cmp.filter(x => x !== id);
      write(KEYS.compare, next);
      return next;
    }
    if (cmp.length >= 3) return cmp;
    const next = [...cmp, id];
    write(KEYS.compare, next);
    return next;
  }

  function getEnquiries() { return read(KEYS.enquiries, []); }
  function addEnquiry(enq) {
    const list = getEnquiries();
    list.unshift({ ...enq, id: "enq-" + Date.now(), date: new Date().toLocaleDateString() });
    write(KEYS.enquiries, list);
    return list;
  }

  function addRecent(id) {
    const list = read(KEYS.recent, []).filter(x => x !== id);
    list.unshift(id);
    write(KEYS.recent, list.slice(0, 4));
  }
  function getRecent() { return read(KEYS.recent, []); }

  return {
    getProperties, addProperty, updatePropertyStatus, deleteProperty,
    getFavs, toggleFav, getCompare, toggleCompare,
    getEnquiries, addEnquiry, addRecent, getRecent
  };
})();
