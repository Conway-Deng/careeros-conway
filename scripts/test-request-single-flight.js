const assert = require("node:assert/strict");
const { createSingleFlight } = require("../request-single-flight");

async function run() {
  const gate=createSingleFlight();
  let requests=0;
  let release;
  const pending=new Promise((resolve)=>{release=resolve;});
  const first=gate.run(async()=>{requests+=1;await pending;});
  const second=gate.run(async()=>{requests+=1;});
  assert.equal(gate.active,true);
  assert.equal(await second,false,"a repeated click must not start another request");
  assert.equal(requests,1);
  release();
  assert.equal(await first,true);
  assert.equal(gate.active,false,"loading state must clear after completion");
  console.log("request single-flight test passed");
}

run().catch((error)=>{console.error(error);process.exitCode=1;});
