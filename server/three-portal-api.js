const { createRepository } = require("./three-portal-repository");
function send(res, status, payload) { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(payload)); }
async function body(req) { let value = ""; for await (const chunk of req) value += chunk; return value ? JSON.parse(value) : {}; }
async function handleThreePortalApi(req, res, pathname) {
  if (!["/api/guidance/requests", "/api/guidance/messages"].includes(pathname)) return false;
  const repository = createRepository();
  if (!repository) return send(res, 503, { ok: false, code: "SERVER_SYNC_NOT_CONFIGURED", message: "Server sync is not configured." });
  try {
    if (req.method === "POST" && pathname === "/api/guidance/requests") { const input = await body(req); if (!input.id || !input.studentId || !input.universityId || !input.title || !input.question) return send(res, 400, { ok: false, message: "Invalid guidance request." }); return send(res, 201, { ok: true, request: await repository.createGuidanceRequest(input) }); }
    if (req.method === "GET" && pathname === "/api/guidance/requests") { const universityId = new URL(req.url, "http://localhost").searchParams.get("universityId"); if (!universityId) return send(res, 400, { ok: false, message: "University context is required." }); return send(res, 200, { ok: true, requests: await repository.listGuidanceRequests(universityId) }); }
    if (req.method === "POST" && pathname === "/api/guidance/messages") { const input = await body(req); if (!input.id || !input.threadId || !["candidate", "university", "employer"].includes(input.senderRole) || !input.body) return send(res, 400, { ok: false, message: "Invalid guidance message." }); return send(res, 201, { ok: true, message: await repository.addGuidanceMessage(input) }); }
    return false;
  } finally { await repository.close(); }
}
module.exports = { handleThreePortalApi };
