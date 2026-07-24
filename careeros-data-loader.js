(function (root, factory) {
  const loader = factory();
  if (typeof module === "object" && module.exports) module.exports = loader;
  if (root) root.CareerOSDataLoader = loader;
}(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const cache = new Map();
  const inflight = new Map();
  const keyVersions = new Map();
  const scopes = new Map();
  const stateTimers = new WeakMap();
  const DEFAULT_TTL = 15000;

  function now() { return Date.now(); }
  function fresh(entry, ttl) {
    return entry && (ttl === Infinity || now() - entry.storedAt < ttl);
  }
  function load(key, requestFunction, options = {}) {
    const ttl = options.ttl ?? DEFAULT_TTL;
    const cached = cache.get(key);
    if (!options.force && fresh(cached, ttl)) return Promise.resolve(cached.value);
    if (!options.force && inflight.has(key)) return inflight.get(key);
    const version = (keyVersions.get(key) || 0) + 1;
    keyVersions.set(key, version);
    const request = Promise.resolve().then(requestFunction).then((value) => {
      if (keyVersions.get(key) === version) cache.set(key, { value, storedAt:now() });
      return value;
    }).finally(() => {
      if (inflight.get(key) === request) inflight.delete(key);
    });
    inflight.set(key, request);
    return request;
  }
  function peek(key, ttl = DEFAULT_TTL) {
    const entry = cache.get(key);
    return fresh(entry, ttl) ? entry.value : undefined;
  }
  function invalidate(keyOrPrefix) {
    const prefix = String(keyOrPrefix || "");
    const keys = new Set([...cache.keys(), ...inflight.keys()]);
    for (const key of keys) {
      if (key !== prefix && !key.startsWith(prefix)) continue;
      cache.delete(key);
      keyVersions.set(key, (keyVersions.get(key) || 0) + 1);
    }
  }
  function begin(scope) {
    const token = (scopes.get(scope) || 0) + 1;
    scopes.set(scope, token);
    return token;
  }
  function isCurrent(scope, token) { return scopes.get(scope) === token; }
  function commit(scope, token, operation) {
    if (!isCurrent(scope, token)) return false;
    operation();
    return true;
  }
  function clearTimer(container) {
    const timer = stateTimers.get(container);
    if (timer) clearTimeout(timer);
    stateTimers.delete(container);
  }
  function friendlyState(state, options) {
    const labels = {
      loading:options.loadingText || "Loading data...",
      refreshing:options.refreshingText || "Refreshing...",
      empty:options.emptyText || "No data available yet.",
      error:options.errorText || "We couldn't load this data.",
    };
    return labels[state] || "";
  }
  function renderState(container, state, options = {}) {
    if (!container) return;
    clearTimer(container);
    const hasContent = options.preserveContent === true && String(container.innerHTML || "").trim();
    container.setAttribute?.("aria-live", "polite");
    container.setAttribute?.("aria-busy", state === "loading" || state === "refreshing" ? "true" : "false");
    container.dataset && (container.dataset.loadingState = state);
    const retry = options.retryKey ? `<button class="secondary-action" data-loader-retry="${String(options.retryKey).replace(/"/g, "&quot;")}" type="button">Retry</button>` : "";
    const message = friendlyState(state, options);
    if (state === "refreshing" && hasContent) {
      container.querySelector?.("[data-loader-refreshing]")?.remove();
      container.insertAdjacentHTML?.("afterbegin", `<p class="data-loader-refreshing" data-loader-refreshing>${message}</p>`);
      return;
    }
    if (state === "ready") {
      container.querySelector?.("[data-loader-refreshing]")?.remove();
      return;
    }
    if (state === "loading") {
      if (!hasContent) container.innerHTML = `<div class="data-loading-state" role="status"><span class="data-loading-line"></span><span>${message}</span></div>`;
      const timer = setTimeout(() => {
        if (container.dataset?.loadingState !== "loading") return;
        container.innerHTML = `<div class="data-loading-state is-long" role="status"><span>This is taking longer than expected.</span>${retry}</div>`;
      }, options.longWaitMs ?? 8000);
      stateTimers.set(container, timer);
      return;
    }
    container.innerHTML = `<div class="empty-state data-${state}-state"><p>${message}</p>${state === "error" ? retry : ""}</div>`;
  }
  function reset() {
    cache.clear();
    inflight.clear();
    keyVersions.clear();
    scopes.clear();
  }

  return { begin, commit, invalidate, isCurrent, load, peek, renderState, reset };
}));
