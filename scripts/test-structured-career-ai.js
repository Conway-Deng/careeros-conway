const assert = require("node:assert/strict");
const {
  parseModelJson,
  parseStructuredModelContent,
  requestStructuredCareerAnalysis,
  responseShape,
  SILICONFLOW_MAX_ATTEMPTS,
  SILICONFLOW_STRUCTURED_MAX_TOKENS,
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
    let requestBody;
    assert.deepEqual(await requestStructuredCareerAnalysis(options(async(_url,request)=>{
      calls+=1;
      requestBody=JSON.parse(request.body);
      return success();
    })), { result:"ok" });
    assert.equal(calls, 1, "normal success should use one attempt");
    assert.deepEqual(requestBody.response_format,{type:"json_object"});
    assert.equal(requestBody.enable_thinking,false);
    assert.equal(requestBody.stream,false);
    assert.equal(requestBody.n,1);
    assert.equal(requestBody.temperature,0);
    assert.equal(requestBody.max_tokens,SILICONFLOW_STRUCTURED_MAX_TOKENS);
    assert.equal(requestBody.messages[0].role,"system");
    assert.match(requestBody.messages[0].content,/JSON object/);

    assert.deepEqual(parseStructuredModelContent("\uFEFF  {\"result\":\"direct\"}  "), {result:"direct"});
    assert.deepEqual(parseModelJson("```json\n{\"result\":\"fenced\"}\n```"), {result:"fenced"});
    assert.deepEqual(parseModelJson("Analysis follows: {\"result\":\"surrounded\"} End."), {result:"surrounded"});
    assert.deepEqual(parseModelJson(JSON.stringify(JSON.stringify({result:"encoded"}))), {result:"encoded"});
    assert.throws(()=>parseStructuredModelContent(""),(error)=>error.category==="provider_empty_content");
    assert.throws(()=>parseStructuredModelContent("first {\"a\":1} second {\"b\":2}"),(error)=>error.category==="provider_json_parse_failed");

    assert.deepEqual(await requestStructuredCareerAnalysis(options(async()=>({
      ok:true,status:200,async json(){return{choices:[{message:{content:[{type:"text",text:"{\"result\":"},{type:"text",text:"\"parts\"}"}]}}]};}
    }))), {result:"parts"});

    assert.deepEqual(await requestStructuredCareerAnalysis(options(async()=>({
      ok:true,status:200,async json(){return{choices:[{message:{content:"",reasoning_content:"{\"result\":\"reasoning\"}"},finish_reason:"stop"}]};}
    }))), {result:"reasoning"});

    const shape=responseShape({id:"safe",choices:[{finish_reason:"stop",message:{content:null,reasoning_content:"12345",tool_calls:[]}}]});
    assert.deepEqual(shape.topLevelKeys,["id","choices"]);
    assert.equal(shape.choicesCount,1);
    assert.equal(shape.contentType,"null");
    assert.equal(shape.contentNull,true);
    assert.equal(shape.reasoningLength,5);
    assert.equal(shape.toolCallsPresent,false);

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

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options((url,request)=>{calls+=1;return abortingFetch(url,request);},{timeoutMs:5,retryOnTimeout:false})),"provider_timeout");
    assert.equal(calls,1,"a bounded Pathway timeout must not trigger a second full attempt");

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
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return{ok:true,status:200,async json(){return{choices:[{message:{content:"not JSON"}}]};}};})), "provider_json_parse_failed");
    assert.equal(calls,1,"malformed model JSON must not retry");

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return{ok:true,status:200,async json(){return{choices:[]};}};})), "provider_empty_content");
    assert.equal(calls,1,"empty provider content must not retry");

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return{ok:true,status:200,async json(){return{choices:[{message:{content:"",reasoning_content:""}}]};}};})), "provider_empty_content");
    assert.equal(calls,1,"empty content and reasoning must not retry");

    calls = 0;
    await rejectedCategory(()=>requestStructuredCareerAnalysis(options(async()=>{calls+=1;return success({wrong:"domain"});},{normalize:()=>{throw Error("wrong domain schema");}})), "provider_invalid_schema");
    assert.equal(calls,1,"wrong domain schema must not retry");
  } finally {
    console.log = originalLog;
  }
  console.log("structured-career-ai focused tests passed");
}

run().catch((error)=>{console.error(error);process.exitCode=1;});
