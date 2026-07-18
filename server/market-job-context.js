const jobs = require("../data/market-jobs.json");

function slug(value) { return String(value || "company").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
const jobRecords = jobs.map((job) => ({ ...job, companyId:slug(job.company) }));
const companyContexts = [...new Map(jobRecords.map((job) => [job.companyId,{ id:job.companyId, name:job.company }])).values()].sort((a,b)=>a.name.localeCompare(b.name));

function getCompanyContexts() { return companyContexts.map((item) => ({...item})); }
function getJob(jobId) { return jobRecords.find((job) => job.id === jobId) || null; }
function validCompany(companyId) { return companyContexts.some((item) => item.id === companyId); }
function validJobForCompany(jobId,companyId) { const job=getJob(jobId);return Boolean(job&&job.companyId===companyId); }

module.exports = { getCompanyContexts, getJob, slug, validCompany, validJobForCompany };
