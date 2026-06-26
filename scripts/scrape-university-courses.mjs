import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const appPath = path.join(rootDir, "app.js");
const outputPath = path.join(rootDir, "data", "university-courses.js");

const officialUrls = {
  um: ["https://study.um.edu.my/programmes.php?mode=undergraduate", "https://fsktm.um.edu.my/"],
  ukm: ["https://www.ukm.my/portalukm/undergraduate/", "https://www.ukm.my/portalukm/academic-programmes/"],
  upm: ["https://akademik.upm.edu.my/programme-100?L=en", "https://admission.upm.edu.my/"],
  usm: ["https://admission.usm.my/index.php/programmes/undergraduate"],
  utm: ["https://admission.utm.my/programmes/undergraduate-programmes/"],
  utp: ["https://www.utp.edu.my/Pages/Admission/Undergraduate.aspx"],
  taylors: ["https://university.taylors.edu.my/en/study/undergraduate.html"],
  ucsi: ["https://www.ucsiuniversity.edu.my/programmes"],
  sunway: ["https://sunwayuniversity.edu.my/programmes"],
  uum: ["https://www.uum.edu.my/admission/undergraduate"],
  uitm: ["https://uitm.edu.my/index.php/en/academic/undergraduate"],
  iium: ["https://www.iium.edu.my/programmes"],
  uniten: ["https://www.uniten.edu.my/programmes/"],
  mmu: ["https://www.mmu.edu.my/programmes-by-faculty/"],
  utar: ["https://study.utar.edu.my/programmes.php"],
  msu: ["https://www.msu.edu.my/programmes"],
  inti: ["https://newinti.edu.my/programmes/"],
  segi: ["https://www.segi.edu.my/programmes/"],
  umpsa: ["https://admission.umpsa.edu.my/index.php/programmes/undergraduate"],
  unimap: ["https://www.unimap.edu.my/index.php/en/academic/programmes"],
  upsi: ["https://www.upsi.edu.my/undergraduate/"],
  "monash-malaysia": ["https://www.monash.edu.my/study/undergraduate"],
  "nottingham-malaysia": ["https://www.nottingham.edu.my/Study/Undergraduate-courses/Undergraduate-courses.aspx"],
  "reading-malaysia": ["https://www.reading.edu.my/ready-to-study/study/undergraduate"],
  "heriot-watt-malaysia": ["https://www.hw.ac.uk/malaysia/study/undergraduate.htm"],
  "southampton-malaysia": ["https://www.southampton.edu.my/courses", "https://www.southampton.ac.uk/courses/campuses/malaysia"],
  "newcastle-malaysia": ["https://www.ncl.ac.uk/numed/study/undergraduate/"],
  "curtin-malaysia": ["https://courses.curtin.edu.my/", "https://study.curtin.edu.my/"],
  "swinburne-sarawak": ["https://www.swinburne.edu.my/courses/undergraduate.php"],
  "xiamen-malaysia": ["https://www.xmu.edu.my/academics/programmes/"]
};

const headers = {
  "User-Agent": "CareerOS prototype course indexer/1.0 (+local hackathon demo; public pages only)",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
};

function extractLiteral(source, constName) {
  const marker = `const ${constName} = `;
  const start = source.indexOf(marker);
  if (start < 0) throw new Error(`Could not find ${constName}`);
  let index = start + marker.length;
  let depth = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  for (; index < source.length; index += 1) {
    const char = source[index];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === quote) {
        inString = false;
      }
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      inString = true;
      quote = char;
      continue;
    }
    if (char === "{" || char === "[") depth += 1;
    if (char === "}" || char === "]") depth -= 1;
    if (depth === 0 && char === ";") {
      return source.slice(start + marker.length, index);
    }
  }
  throw new Error(`Could not parse ${constName}`);
}

function evaluateLiteral(source, constName) {
  const literal = extractLiteral(source, constName);
  return Function(`"use strict"; return (${literal});`)();
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|tr|h1|h2|h3|h4|div|section)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+\n/g, "\n")
    .replace(/\n\s+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function decodeHtmlEntities(value) {
  return String(value || "")
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\\u0027/g, "'")
    .replace(/\\u0026/g, "&")
    .replace(/\\\//g, "/");
}

function cleanText(value) {
  return stripHtml(value)
    .replace(/\s+/g, " ")
    .trim();
}

function getTitle(html) {
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  return cleanText(h1 || title || "Untitled programme").replace(/\s*\|.*$/, "").trim();
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "programme";
}

function toAbsoluteUrl(href, baseUrl) {
  try {
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return "";
    return new URL(href, baseUrl).href.replace(/#.*$/, "");
  } catch {
    return "";
  }
}

function extractLinks(html, baseUrl) {
  const links = [];
  const anchorPattern = /<a\b([^>]*?)>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorPattern.exec(html))) {
    const attrs = match[1] || "";
    const href = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] || "";
    const text = cleanText(match[2]);
    const url = toAbsoluteUrl(href, baseUrl);
    if (url && text) links.push({ text, url });
  }
  return links;
}

function extractEmbeddedProgrammeLinks(html, baseUrl) {
  const decoded = decodeHtmlEntities(html);
  const links = [];
  const patterns = [
    /"path"\s*:\s*"([^"]+)"[\s\S]{0,420}?"title"\s*:\s*"([^"]+)"/gi,
    /"url"\s*:\s*"([^"]+)"[\s\S]{0,420}?"name"\s*:\s*"([^"]+)"/gi,
    /"href"\s*:\s*"([^"]+)"[\s\S]{0,420}?"title"\s*:\s*"([^"]+)"/gi
  ];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(decoded))) {
      const url = toAbsoluteUrl(match[1], baseUrl);
      const text = cleanText(match[2]);
      if (url && text) links.push({ text, url });
    }
  }
  return links;
}

function isLikelyProgrammeLink(link) {
  const haystack = `${link.text} ${link.url}`.toLowerCase();
  if (/(master|phd|doctorate|postgraduate|foundation|diploma|certificate|short-course|fee|scholarship|apply-now|login|privacy|contact)/i.test(haystack)) return false;
  return /(bachelor|bsc|ba |beng|llb|mbbs|degree|undergraduate|programme|program|course|computer|engineering|business|finance|accounting|data|cyber|medicine|law|design|communication|hospitality|psychology)/i.test(haystack);
}

function inferYears(text) {
  const lower = text.toLowerCase();
  const years = new Set();
  for (const match of lower.matchAll(/year\s*([1-4])/g)) years.add(Number(match[1]));
  for (const match of lower.matchAll(/semester\s*([1-8])/g)) years.add(Math.min(4, Math.ceil(Number(match[1]) / 2)));
  const duration = lower.match(/(\d(?:\.\d)?)\s*(?:years|year|tahun)/);
  if (duration) {
    const count = Math.max(1, Math.min(4, Math.ceil(Number(duration[1]))));
    for (let year = 1; year <= count; year += 1) years.add(year);
  }
  if (!years.size) [1, 2, 3, 4].forEach((year) => years.add(year));
  return [...years].sort((a, b) => a - b);
}

function inferFamily(title, seed) {
  const text = `${title} ${(seed.programmeFamilies || []).join(" ")}`.toLowerCase();
  if (/cyber|security|forensic/.test(text)) return "Cybersecurity";
  if (/data|analytics|artificial|intelligence|ai|machine learning|actuarial|statistics/.test(text)) return "Data / AI";
  if (/computer|software|information technology|it |informatics|multimedia computing/.test(text)) return "Computer Science / IT";
  if (/engineer|robot|mechanical|electrical|civil|chemical|mechatronic|petroleum/.test(text)) return "Engineering";
  if (/account|finance|bank|economics|risk|fintech/.test(text)) return "Finance / Banking";
  if (/business|management|marketing|entrepreneur|operation|human resource/.test(text)) return "Business / Management";
  if (/hospitality|tourism|culinary|events/.test(text)) return "Hospitality / Tourism";
  if (/media|communication|journalism|public relations|advertising/.test(text)) return "Communication / Media";
  if (/design|architecture|built environment|quantity surveying|interior/.test(text)) return "Design / Built Environment";
  if (/medicine|medical|pharmacy|biomedical|health|nursing|psychology/.test(text)) return "Health / Life Sciences";
  if (/law|legal|social science|international relations|policy/.test(text)) return "Law / Social Sciences";
  if (/education|teaching|tesl/.test(text)) return "Education";
  return seed.programmeFamilies?.[0] || "Business / Management";
}

function familyToDirections(family) {
  const map = {
    "Computer Science / IT": ["Software Engineering", "Product Management"],
    "Data / AI": ["Data Analytics", "AI Product"],
    Cybersecurity: ["Cybersecurity", "Software Engineering"],
    "Business / Management": ["Product Management", "Consulting"],
    "Finance / Banking": ["Finance / Banking", "Data Analytics"],
    Engineering: ["Software Engineering", "Consulting"],
    "Hospitality / Tourism": ["Product Management", "Consulting"],
    "Communication / Media": ["Product Management", "Consulting"],
    "Design / Built Environment": ["Product Management", "Consulting"],
    "Health / Life Sciences": ["Data Analytics", "AI Product"],
    "Law / Social Sciences": ["Consulting", "Finance / Banking"],
    Education: ["Product Management", "Data Analytics"]
  };
  return map[family] || ["Consulting"];
}

function familyToSkills(family, title) {
  const base = {
    "Computer Science / IT": ["Programming", "Systems thinking", "Documentation"],
    "Data / AI": ["Data analysis", "Model evaluation", "Insight communication"],
    Cybersecurity: ["Threat modeling", "Security controls", "Technical reporting"],
    "Business / Management": ["Market research", "Operations", "Communication"],
    "Finance / Banking": ["Financial analysis", "Risk thinking", "Excel / analytics"],
    Engineering: ["Engineering design", "Testing", "Project documentation"],
    "Hospitality / Tourism": ["Service operations", "Customer experience", "Revenue thinking"],
    "Communication / Media": ["Writing", "Audience analysis", "Digital communication"],
    "Design / Built Environment": ["Design thinking", "Prototyping", "Project planning"],
    "Health / Life Sciences": ["Scientific reporting", "Ethics", "Evidence review"],
    "Law / Social Sciences": ["Legal / policy reasoning", "Research", "Writing"],
    Education: ["Learning design", "Assessment", "Student support"]
  };
  const skills = [...(base[family] || ["Research", "Communication", "Portfolio evidence"])];
  if (/internship|industrial training/i.test(title)) skills.push("Workplace readiness");
  if (/project|capstone/i.test(title)) skills.push("Portfolio proof");
  return skills;
}

function extractRelevantSnippets(text) {
  const lines = text
    .split(/\n|(?<=\.)\s+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 28 && line.length < 360);
  const relevant = lines.filter((line) => /(credit|module|course structure|year\s*[1-4]|semester|core|elective|internship|industrial training|placement|co-op|coop|duration|entry requirement|programme structure)/i.test(line));
  return [...new Set(relevant)].slice(0, 10);
}

function extractCreditInfo(snippets) {
  return snippets.find((line) => /credit|module|course structure|programme structure/i.test(line)) || "";
}

function programmeFromTitle(title) {
  return title
    .replace(/^Bachelor\s+of\s+/i, "")
    .replace(/^Bachelor\s+in\s+/i, "")
    .replace(/^BSc\s*(?:\(Hons\))?\s*/i, "")
    .replace(/^BEng\s*(?:\(Hons\))?\s*/i, "")
    .replace(/\s*\(Hons\)\s*/i, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(url, { headers, signal: controller.signal, redirect: "follow" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const contentType = response.headers.get("content-type") || "";
    if (!/html|text/i.test(contentType)) throw new Error(`Unsupported content type ${contentType}`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

async function runLimited(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      try {
        results[index] = await worker(items[index], index);
      } catch {
        results[index] = null;
      }
    }
  });
  await Promise.all(workers);
  return results.filter(Boolean);
}

async function getCandidatePages(seed) {
  const urls = officialUrls[seed.id] || [];
  const candidates = new Map();
  for (const url of urls) {
    try {
      const html = await fetchHtml(url);
      candidates.set(url, { text: getTitle(html), url, source: "official seed page" });
      for (const link of extractLinks(html, url)) {
        if (isLikelyProgrammeLink(link)) candidates.set(link.url, { ...link, source: "official linked page" });
      }
      for (const link of extractEmbeddedProgrammeLinks(html, url)) {
        if (isLikelyProgrammeLink(link)) candidates.set(link.url, { ...link, source: "official embedded programme data" });
      }
    } catch (error) {
      candidates.set(url, { text: seed.university, url, source: `fetch failed: ${error.message}` });
    }
  }
  return [...candidates.values()].slice(0, 32);
}

function buildFallbackCourse(seed, template, index) {
  return {
    ...template,
    code: `${seed.codePrefix}${String(index + 1).padStart(2, "0")}-${template.code}`,
    sourceFamily: template.sourceFamily || "Generated fallback",
    sourceUrl: officialUrls[seed.id]?.[0] || "",
    sourceSnippet: "Generated fallback from programme-family template because a full official course structure could not be extracted from public HTML.",
    creditInfo: "",
    courseStructure: [],
    scrapeStatus: "template-fallback"
  };
}

function buildTemplateFallbacks(seed, programmeTemplates) {
  return seed.programmeFamilies
    .flatMap((family) => (programmeTemplates[family] || []).map((template) => ({ ...template, sourceFamily: family })))
    .map((template, index) => buildFallbackCourse(seed, template, index));
}

async function scrapeCoursePage(seed, page, index) {
  const html = await fetchHtml(page.url);
  const text = stripHtml(html);
  const title = getTitle(html);
  const fullTitle = /bachelor|degree|bsc|beng|llb|mbbs|undergraduate/i.test(title) ? title : page.text;
  if (!fullTitle || !/bachelor|degree|bsc|beng|llb|mbbs|undergraduate|computer|engineering|business|finance|medicine|law|design|data|cyber|communication|hospitality/i.test(fullTitle)) return null;
  if (/master|phd|doctorate|postgraduate|foundation|diploma/i.test(fullTitle)) return null;
  const family = inferFamily(fullTitle, seed);
  const snippets = extractRelevantSnippets(text);
  const programme = programmeFromTitle(fullTitle);
  return {
    code: `${seed.codePrefix}-${String(index + 1).padStart(3, "0")}`,
    title: fullTitle,
    years: inferYears(text),
    directions: familyToDirections(family),
    interests: familyToDirections(family).map((item) => item === "Software Engineering" ? "Software engineering" : item),
    skills: familyToSkills(family, fullTitle),
    evidence: snippets[0] || `Review the official ${programme} page, then turn one assignment, project, internship, or portfolio task into evidence.`,
    gapLevel: snippets.length ? "Low" : "Medium",
    programmes: [programme || family],
    sourceFamily: family,
    sourceUrl: page.url,
    sourceSnippet: snippets[0] || text.slice(0, 260),
    creditInfo: extractCreditInfo(snippets),
    courseStructure: snippets,
    scrapeStatus: "official-page-extracted"
  };
}

async function scrapeSeed(seed, programmeTemplates) {
  const pages = await getCandidatePages(seed);
  const seen = new Set();
  const scraped = await runLimited(pages, 8, (page, index) => scrapeCoursePage(seed, page, index));
  const courses = [];
  for (const course of scraped) {
    const key = slugify(course.title);
    if (seen.has(key)) continue;
    seen.add(key);
    course.code = `${seed.codePrefix}-${String(courses.length + 1).padStart(3, "0")}`;
    courses.push(course);
  }
  const fallbackCourses = buildTemplateFallbacks(seed, programmeTemplates);
  const merged = [...courses];
  const programmeNames = new Set(merged.flatMap((course) => course.programmes || []));
  for (const fallback of fallbackCourses) {
    const programme = fallback.programmes?.[0] || fallback.sourceFamily;
    if (merged.length >= 42 && programmeNames.has(programme)) continue;
    merged.push(fallback);
    programmeNames.add(programme);
  }
  return {
    ...seed,
    country: "Malaysia",
    officialUrls: officialUrls[seed.id] || [],
    courses: merged.slice(0, 56),
    scrapeMeta: {
      scrapedAt: new Date().toISOString(),
      officialPagesVisited: pages.length,
      officialCourseRecords: courses.length,
      fallbackCourseRecords: Math.max(0, Math.min(56, merged.length) - courses.length)
    }
  };
}

async function main() {
  const appSource = await fs.readFile(appPath, "utf8");
  const programmeTemplates = evaluateLiteral(appSource, "malaysiaProgrammeTemplates");
  const seeds = evaluateLiteral(appSource, "malaysiaUniversitySeeds");
  const catalogs = [];
  for (const seed of seeds) {
    process.stdout.write(`Scraping ${seed.shortName}... `);
    const catalog = await scrapeSeed(seed, programmeTemplates);
    catalogs.push(catalog);
    console.log(`${catalog.scrapeMeta.officialCourseRecords} official, ${catalog.scrapeMeta.fallbackCourseRecords} fallback`);
  }
  const officialRecords = catalogs.reduce((total, catalog) => total + catalog.scrapeMeta.officialCourseRecords, 0);
  const fallbackRecords = catalogs.reduce((total, catalog) => total + catalog.scrapeMeta.fallbackCourseRecords, 0);
  const payload = `// Generated by scripts/scrape-university-courses.mjs\n// Public official pages only. Keep sourceUrl and scrapeStatus visible for auditability.\nwindow.CAREEROS_UNIVERSITY_CATALOGS = ${JSON.stringify(catalogs, null, 2)};\nwindow.CAREEROS_UNIVERSITY_CATALOGS_META = ${JSON.stringify({ generatedAt: new Date().toISOString(), universities: catalogs.length, officialRecords, fallbackRecords }, null, 2)};\n`;
  await fs.writeFile(outputPath, payload, "utf8");
  console.log(`Wrote ${outputPath}`);
  console.log(`${catalogs.length} universities, ${officialRecords} official records, ${fallbackRecords} fallback records.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
