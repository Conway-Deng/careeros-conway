(function (root, factory) {
  "use strict";
  const createSingleFlight = factory();
  if (typeof module === "object" && module.exports) module.exports = { createSingleFlight };
  if (root) root.CareerOSCreateSingleFlight = createSingleFlight;
})(typeof window !== "undefined" ? window : null, function () {
  "use strict";
  return function createSingleFlight() {
    let active = false;
    return {
      get active() { return active; },
      async run(operation) {
        if (active) return false;
        active = true;
        try {
          await operation();
          return true;
        } finally {
          active = false;
        }
      }
    };
  };
});
