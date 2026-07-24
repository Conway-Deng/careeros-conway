const assert = require("node:assert/strict");
const {
  requestStructuredCareerAnalysis,
  SILICONFLOW_MAX_ATTEMPTS,
} = require("../server/structured-career-ai");

const config = { baseUrl:"https://example.test/v1", apiKey:"test-only", model:"Qwen/Qwen3-8B" };
const success = (value = { result:"ok" }) => ({ ok:true, status:200, async json(){ return { choices:[{ message:{ content:JSON.stringify(value) } }] }; } });
const response = (status) => ({ ok:false, status, async json(){ return {}; } });
const networkError = (code = "ECONNRESET") => Object.assign(new TypeError("fetch failed"), { cause:{ code } });
const abortingFetch = (_url, options) => new Promise((_resolve, reject) => {
  options.signal.addEventListener("abort", () => {
    const error = new Error("aborted");
    error.name = "AbortError";
    reject(error);
  }, { once:true });
});
const options = (fetchImpl, extra = {}) => ({
  config, scope:"test", prompt:"test", normalize:(value)=>value, fetchImpl,
  sleepImpl:async()=>{}, ...extra
});

async function rejectedCategory(operation, category) {
  await assert.rejects(operation, (error) => error.category === category);
}

async function run() {
  const originalLog = console.log;
  const diagnostics = [];
  console.log = (line) => diagnostics.push(JSON.parse(line));
  try {
    let calls = 0;
    assert.deepEqual(await requestStructuredCareerAnalysis(options(async()=>{calls+=1;return success();})), { result:"ok" });
    assert.equal(calls, 1, "normal success should use one attempt");

    calls = 0;
    assert.deepEqual(await requestStructuredCareerAnalysis(options(async()=>{calls+=1;if(calls===1)throw networkError();return success();})), { result:"ok" });
    assert.equal(calls, 2, "network failure should retry once");
    const networkDiagnostic=diagnostics.find((item)=>item.category==="provider_network_error");
    assert.equal(networkDiagnostic.errorCode,"ECONNRESET");
    assert.equal(networkDiagnostic.attempt,1);
    assert.equal(Object.hasOwn(networkDiagnostic,"apiKey"),false);
    assert.equal(Object.hasOwn(networkDiagnostic,"prompt"),false);

    calls = 0;
    assert.deepEqual(await requestStructuredCareerAnalysis(options((url, request)=>{calls+=1;return calls===1?abortingFetch(url,request):success();},{timeoutMs:5})), { result:"ok" });
    assert.equal(calls, 2, "timeout should retry once");

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options((url,request)=>{calls+=1;return abortingFetch(url,request);},{timeoutMs:5})),"provider_timeout");
    assert.equal(calls, SILICONFLOW_MAX_ATTEMPTS, "two timeouts should stop after two attempts");

    for (const [status, category] of [[400,"provider_bad_request"],[401,"provider_auth_failed"],[403,"provider_forbidden"]]) {
      calls = 0;
      await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return response(status);})),category);
      assert.equal(calls,1,`${status} must not retry`);
    }

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return response(429);})), "provider_rate_limited");
    assert.equal(calls,2,"429 should retry once");

    for (const status of [500,502,503]) {
      calls = 0;
      await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return response(status);})), "provider_overloaded");
      assert.equal(calls,2,`${status} should retry once`);
    }

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return{ok:true,status:200,async json(){throw Error("malformed");}};})), "provider_json_parse_failed");
    assert.equal(calls,1,"malformed provider JSON must not retry");

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return{ok:true,status:200,async json(){return{choices:[]};}};})), "provider_empty_content");
    assert.equal(calls,1,"empty provider content must not retry");
  } finally {
    console.log = originalLog;
  }
  console.log("structured-career-ai focused tests passed");
}

run().catch((error)=>{console.error(error);process.exitCode=1;});
