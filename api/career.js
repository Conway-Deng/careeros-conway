const { handleCandidateProfileApi } = require("../server/candidate-profile-api");
const { handleThreePortalApi } = require("../server/three-portal-api");
const { handleConnectedWorkflowsApi } = require("../server/connected-workflows-api");

const surfaces = {
  profile: { prefix: "/api/candidate/profile", handle: handleCandidateProfileApi },
  guidance: { prefix: "/api/guidance/requests", handle: handleThreePortalApi },
  workflows: { prefix: "/api/workflows", handle: handleConnectedWorkflowsApi },
};

module.exports = async function careerApi(req, res) {
  const url = new URL(req.url, "http://localhost");
  const surface = surfaces[url.searchParams.get("__careeros_surface")];
  if (!surface) {
    res.statusCode = 404;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.end(JSON.stringify({ ok: false, message: "CareerOS route not found." }));
  }
  const suffix = String(url.searchParams.get("__careeros_path") || "").replace(/^\/+|\/+$/g, "");
  const pathname = suffix ? `${surface.prefix}/${suffix}` : surface.prefix;
  return surface.handle(req, res, pathname);
};
