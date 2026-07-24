const assert = require("node:assert/strict");
const { createSingleFlight, candidateAnalysisViewState } = require("../request-single-flight");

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

  const firstFailure=candidateAnalysisViewState({analysisState:"not-analysed",analysis:null,failed:true});
  assert.equal(firstFailure.status,"We couldn't complete the analysis. Please try again.");
  assert.equal(firstFailure.staleResult,false);

  const previous={summary:"Last successful result"};
  const analysedAt="2026-07-25T01:03:07.000Z";
  const refreshing=candidateAnalysisViewState({analysisState:"ready",analysis:previous,analysedAt},true);
  assert.equal(refreshing.status,"Refreshing Candidate analysis...");
  assert.equal(refreshing.hasAnalysis,true,"old result remains visible while refreshing");

  const refreshFailureState={analysisState:"ready",analysis:previous,analysedAt,failed:true};
  const refreshFailure=candidateAnalysisViewState(refreshFailureState);
  assert.equal(refreshFailure.status,"We couldn't refresh the analysis. The results below use the last successful analysis.");
  assert.equal(refreshFailure.note,"Showing last successful analysis");
  assert.equal(refreshFailure.buttonLabel,"Run analysis again");
  assert.equal(refreshFailureState.analysis,previous,"old result remains visible after refresh failure");
  assert.equal(refreshFailureState.analysedAt,analysedAt,"last analysed value remains unchanged");

  const refreshed={summary:"New successful result"};
  const refreshSuccess=candidateAnalysisViewState({analysisState:"ready",analysis:refreshed,analysedAt:"2026-07-25T02:00:00.000Z"});
  assert.equal(refreshSuccess.hasAnalysis,true);
  assert.equal(refreshSuccess.staleResult,false);
  assert.equal(refreshSuccess.note,"","stale warning clears after success");
  console.log("request single-flight test passed");
}

run().catch((error)=>{console.error(error);process.exitCode=1;});
