(function (root, factory) {
  "use strict";
  const helpers = factory();
  if (typeof module === "object" && module.exports) module.exports = helpers;
  if (root) {
    root.CareerOSCreateSingleFlight = helpers.createSingleFlight;
    root.CareerOSCandidateAnalysisViewState = helpers.candidateAnalysisViewState;
  }
})(typeof window !== "undefined" ? window : null, function () {
  "use strict";
  function createSingleFlight() {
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
  }
  function candidateAnalysisViewState(state = {}, active = false) {
    const hasAnalysis = Boolean(state.analysis);
    const profileStale = state.analysisState === "profile-updated";
    const failed = state.failed === true;
    const staleResult = failed && hasAnalysis;
    let status = "No AI analysis has been run for this Candidate.";
    let tone = "";
    if (active) {
      status = hasAnalysis ? "Refreshing Candidate analysis..." : "Analysing Candidate Profile...";
    } else if (staleResult) {
      status = "We couldn't refresh the analysis. The results below use the last successful analysis.";
      tone = "error";
    } else if (failed) {
      status = "We couldn't complete the analysis. Please try again.";
      tone = "error";
    } else if (state.analysisState === "ready") {
      status = "Analysis ready";
      tone = "success";
    } else if (profileStale) {
      status = "Profile updated";
      tone = "warning";
    }
    return {
      hasAnalysis,
      staleResult,
      status,
      tone,
      note: staleResult ? "Showing last successful analysis" : "",
      buttonLabel: active
        ? (hasAnalysis ? "Refreshing analysis..." : "Analysing Candidate Profile...")
        : (hasAnalysis || profileStale ? "Run analysis again" : failed ? "Try again" : "Run AI potential analysis")
    };
  }
  return { createSingleFlight, candidateAnalysisViewState };
});
