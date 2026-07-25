const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { getAiProviderStatus, getSiliconFlowConfig } = require("./server/ai-provider");
const { handleUniversityAnalysisRequest } = require("./server/university-analysis-endpoint");
const { handleCandidateCourseAnalysis } = require("./server/candidate-course-analysis-endpoint");
const { handleThreePortalApi } = require("./server/three-portal-api");
const { handleConnectedWorkflowsApi } = require("./server/connected-workflows-api");
const { handleCandidateLifePlan } = require("./server/candidate-life-plan-endpoint");
const { handleEmployerCandidateAnalysis } = require("./server/employer-candidate-analysis-endpoint");
const { handleCandidateProfileApi } = require("./server/candidate-profile-api");
const { handleStudentAnalysis } = require("./server/student-analysis-endpoint");
const { handlePathwayInsightsAnalyze } = require("./server/pathway-insights-endpoint");

const HOST = "127.0.0.1";
const PORT = 4173;
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function resolveStaticPath(pathname) {
  if (pathname === "/" || pathname === "/index.html") {
    return { filePath: path.join(ROOT_DIR, "index.html"), root: ROOT_DIR };
  }
  if (pathname === "/app.js") return { filePath: path.join(ROOT_DIR, "app.js"), root: ROOT_DIR };
  if (pathname === "/marketplace-matching.js") return { filePath: path.join(ROOT_DIR, "marketplace-matching.js"), root: ROOT_DIR };
  if (pathname === "/university-guidance.js") return { filePath: path.join(ROOT_DIR, "university-guidance.js"), root: ROOT_DIR };
  if (pathname === "/candidate-university-workflow.js") return { filePath: path.join(ROOT_DIR, "candidate-university-workflow.js"), root: ROOT_DIR };
  if (pathname === "/modular-navigation.js") return { filePath: path.join(ROOT_DIR, "modular-navigation.js"), root: ROOT_DIR };
  if (pathname === "/connected-portals.js") return { filePath: path.join(ROOT_DIR, "connected-portals.js"), root: ROOT_DIR };
  if (pathname === "/career-workflows.js") return { filePath: path.join(ROOT_DIR, "career-workflows.js"), root: ROOT_DIR };
  if (pathname === "/partner-opportunity-workspace.js") return { filePath: path.join(ROOT_DIR, "partner-opportunity-workspace.js"), root: ROOT_DIR };
  if (pathname === "/pathway-insights-workspace.js") return { filePath: path.join(ROOT_DIR, "pathway-insights-workspace.js"), root: ROOT_DIR };
  if (pathname === "/data/alumni-outcomes-demo.js") return { filePath: path.join(DATA_DIR, "alumni-outcomes-demo.js"), root: DATA_DIR };
  if (pathname === "/data/pathway-course-catalogue.js") return { filePath: path.join(DATA_DIR, "pathway-course-catalogue.js"), root: DATA_DIR };
  if (pathname === "/career-ai-workflows.js") return { filePath: path.join(ROOT_DIR, "career-ai-workflows.js"), root: ROOT_DIR };
  if (pathname === "/candidate-profile-workspace.js") return { filePath: path.join(ROOT_DIR, "candidate-profile-workspace.js"), root: ROOT_DIR };
  if (pathname === "/request-single-flight.js") return { filePath: path.join(ROOT_DIR, "request-single-flight.js"), root: ROOT_DIR };
  if (pathname === "/talent-discovery-workspace.js") return { filePath: path.join(ROOT_DIR, "talent-discovery-workspace.js"), root: ROOT_DIR };
  if (pathname === "/styles.css") return { filePath: path.join(ROOT_DIR, "styles.css"), root: ROOT_DIR };
  if (pathname === "/data/market-jobs.json") {
    return { filePath: path.join(DATA_DIR, "market-jobs.json"), root: DATA_DIR };
  }
  if (pathname === "/data/university-courses.js") {
    return { filePath: path.join(DATA_DIR, "university-courses.js"), root: DATA_DIR };
  }
  if (pathname === "/data/university-employer-network.js") {
    return { filePath: path.join(DATA_DIR, "university-employer-network.js"), root: DATA_DIR };
  }
  if (pathname === "/data/candidate-skills-catalog.js") {
    return { filePath: path.join(DATA_DIR, "candidate-skills-catalog.js"), root: DATA_DIR };
  }  if (pathname === "/data/university-guidance-demo.js") {
    return { filePath: path.join(DATA_DIR, "university-guidance-demo.js"), root: DATA_DIR };
  }
  if (pathname === "/data/university-partner-opportunities.js") {
    return { filePath: path.join(DATA_DIR, "university-partner-opportunities.js"), root: DATA_DIR };
  }
  if (pathname === "/data/nottingham-malaysia-curricula.js") {
    return { filePath: path.join(DATA_DIR, "nottingham-malaysia-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/monash-malaysia-curricula.js") {
    return { filePath: path.join(DATA_DIR, "monash-malaysia-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/universiti-malaya-curricula.js") {
    return { filePath: path.join(DATA_DIR, "universiti-malaya-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/ucsi-curricula.js") {
    return { filePath: path.join(DATA_DIR, "ucsi-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/utp-curricula.js") {
    return { filePath: path.join(DATA_DIR, "utp-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/apu-curricula.js") {
    return { filePath: path.join(DATA_DIR, "apu-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/reading-malaysia-curricula.js") {
    return { filePath: path.join(DATA_DIR, "reading-malaysia-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/southampton-malaysia-curricula.js") {
    return { filePath: path.join(DATA_DIR, "southampton-malaysia-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/taylors-curricula.js") {
    return { filePath: path.join(DATA_DIR, "taylors-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/sunway-curricula.js") {
    return { filePath: path.join(DATA_DIR, "sunway-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/usm-curricula.js") {
    return { filePath: path.join(DATA_DIR, "usm-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/utm-curricula.js") {
    return { filePath: path.join(DATA_DIR, "utm-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/ukm-curricula.js") {
    return { filePath: path.join(DATA_DIR, "ukm-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/upm-curricula.js") {
    return { filePath: path.join(DATA_DIR, "upm-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/inti-curricula.js") {
    return { filePath: path.join(DATA_DIR, "inti-curricula.js"), root: DATA_DIR };
  }
  if (pathname === "/data/university-source-manifest.js") {
    return { filePath: path.join(DATA_DIR, "university-source-manifest.js"), root: DATA_DIR };
  }
  return null;
}

async function serveStatic(req, res) {
  const { pathname } = new URL(req.url, `http://${HOST}:${PORT}`);
  if (pathname === "/favicon.ico") {
    res.writeHead(204, { "Cache-Control": "public, max-age=86400" });
    res.end();
    return;
  }

  const target = resolveStaticPath(decodeURIComponent(pathname));
  const resolved = path.resolve(target?.filePath || "");
  const root = path.resolve(target?.root || "");
  const allowed = target && (resolved === root || resolved.startsWith(`${root}${path.sep}`));

  if (!allowed) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  try {
    const content = await fs.readFile(resolved);
    res.writeHead(200, {
      "Content-Type": contentTypes[path.extname(resolved)] || "application/octet-stream",
      "Cache-Control": path.extname(resolved) === ".json" ? "no-store" : "no-cache"
    });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

async function serveApi(req, res, pathname) {
  const profileHandled = await handleCandidateProfileApi(req, res, pathname);
  if (profileHandled) return true;
  const connectedHandled = await handleConnectedWorkflowsApi(req, res, pathname);
  if (connectedHandled) return true;
  const threePortalHandled = await handleThreePortalApi(req, res, pathname);
  if (threePortalHandled) return true;
  if (req.method === "GET" && pathname === "/api/university/ai-status") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(getAiProviderStatus()));
    return true;
  }
  if (req.method === "POST" && pathname === "/api/university/analyze-student") {
    await handleUniversityAnalysisRequest(req, res, getSiliconFlowConfig());
    return true;
  }
  if (req.method === "POST" && pathname === "/api/candidate/analyze-course-plan") {
    await handleCandidateCourseAnalysis(req, res, getSiliconFlowConfig());
    return true;
  }
  if (req.method === "POST" && pathname === "/api/candidate/life-plan") {
    await handleCandidateLifePlan(req, res, getSiliconFlowConfig());
    return true;
  }
  if (["GET","POST"].includes(req.method) && pathname === "/api/ai/student-analysis") {
    await handleStudentAnalysis(req, res, getSiliconFlowConfig());
    return true;
  }
  if (req.method === "POST" && pathname === "/api/employer/analyze-candidate") {
    await handleEmployerCandidateAnalysis(req, res, getSiliconFlowConfig());
    return true;
  }
  if (req.method === "POST" && pathname === "/api/university/pathway-insights/analyze") {
    await handlePathwayInsightsAnalyze(req, res);
    return true;
  }
  return false;
}

function createServer() {
  return http.createServer((req, res) => {
    const { pathname } = new URL(req.url, `http://${HOST}:${PORT}`);
    const request = pathname.startsWith("/api/")
      ? serveApi(req, res, pathname).then((handled) => {
        if (!handled) {
          res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ ok: false, message: "API route not found." }));
        }
      })
      : serveStatic(req, res);
    request.catch((error) => {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(JSON.stringify({ ok: false, message: error.message || "Unexpected server error." }));
    });
  });
}

if (require.main === module) {
  createServer().listen(PORT, HOST, () => {
    console.log(`CareerOS static prototype running at http://${HOST}:${PORT}/index.html`);
  });
}

module.exports = { createServer };
