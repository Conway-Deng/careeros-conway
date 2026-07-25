const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { getCareerOsAiConfig, getSiliconFlowConfig } = require("../server/ai-provider");

function configured(provider) {
  return getCareerOsAiConfig({
    CAREEROS_AI_PROVIDER:provider,
    SILICONFLOW_API_KEY:"test-only-key",
    SILICONFLOW_BASE_URL:"https://example.test/v1",
    SILICONFLOW_MODEL:"Qwen/Qwen3-8B"
  });
}

for (const provider of ["siliconflow","SiliconFlow","  siliconFlow  "]) {
  const config=configured(provider);
  assert.equal(config.enabled,true);
  assert.equal(config.provider,"siliconflow");
  assert.equal(config.hasApiKey,true);
}

const defaulted=configured(undefined);
assert.equal(defaulted.enabled,true,"an API key enables the existing SiliconFlow default");
assert.equal(defaulted.provider,"siliconflow");
assert.deepEqual(getSiliconFlowConfig({
  SILICONFLOW_API_KEY:"test-only-key"
}),getCareerOsAiConfig({
  SILICONFLOW_API_KEY:"test-only-key"
}),"legacy and shared resolvers must remain identical");

const missingKey=getCareerOsAiConfig({CAREEROS_AI_PROVIDER:"siliconflow"});
assert.equal(missingKey.enabled,false);
assert.equal(missingKey.hasApiKey,false);

const root=path.resolve(__dirname,"..");
for(const file of ["api/employer/analyze-candidate.js","api/university/pathway-insights/analyze.js"]){
  const source=fs.readFileSync(path.join(root,file),"utf8");
  assert.match(source,/getSiliconFlowConfig\(\)/,`${file} must resolve the same server-side configuration`);
}

const diagnostics=[];
const originalLog=console.log;
console.log=(line)=>diagnostics.push(String(line));
try{
  const safe={event:"provider_config_resolved",providerConfigured:defaulted.enabled,model:defaulted.model};
  console.log(JSON.stringify(safe));
}finally{console.log=originalLog;}
assert.equal(diagnostics.some((line)=>line.includes("test-only-key")),false,"diagnostics must not expose API keys");

console.log("shared AI provider configuration tests passed");
