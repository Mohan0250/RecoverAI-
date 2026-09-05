(async () => {
  // Reset, run, wait
  await fetch('http://localhost:5000/api/recovery/reset-demo', {method: 'POST'});
  await fetch('http://localhost:5000/api/recovery/batch', {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({count: 20})
  });
  process.stdout.write('Running batch');
  let done = false;
  while (!done) {
    await new Promise(r => setTimeout(r, 1200));
    const s = await fetch('http://localhost:5000/api/recovery/batch/status').then(r => r.json());
    process.stdout.write('.');
    if (!s.isProcessing && s.processed >= 20) done = true;
  }
  console.log(' Done!\n');

  // Final counts
  const status = await fetch('http://localhost:5000/api/recovery/batch/status').then(r => r.json());
  console.log('=== FINAL COUNTS ===');
  console.log('total:', status.total, '| processed:', status.processed);
  console.log('recovered:', status.recovered, '| blocked:', status.blocked, '| unrecovered:', status.unrecovered);
  console.log('notified (sub):', status.notified, '| scheduled (sub):', status.scheduled);
  console.log('INVARIANT:', status.recovered + status.blocked + status.unrecovered, '===', status.processed,
    status.recovered + status.blocked + status.unrecovered === status.processed ? '✅' : '❌');

  // Get all payments and find examples of each outcome
  const all = await fetch('http://localhost:5000/api/payments?limit=100').then(r => r.json());
  const payments = all.payments || [];

  const recovered  = payments.find(p => p.status === 'RECOVERED');
  const blocked    = payments.find(p => p.status === 'BLOCKED');
  const notified   = payments.find(p => p.status === 'NOTIFIED');
  const scheduled  = payments.find(p => p.status === 'SCHEDULED');

  for (const [label, p] of [['RECOVERED', recovered], ['BLOCKED', blocked], ['NOTIFIED', notified], ['SCHEDULED', scheduled]]) {
    if (!p) { console.log('\n---', label, ': NONE IN THIS BATCH ---'); continue; }
    const detail = await fetch('http://localhost:5000/api/payments/' + p.paymentId).then(r => r.json());
    const stages = detail.auditTrace.map(a => a.stage).join(' → ');
    const classifier = detail.auditTrace.find(a => a.stage === 'CLASSIFIER');
    const predictor  = detail.auditTrace.find(a => a.stage === 'PREDICTOR');
    const agent      = detail.auditTrace.find(a => a.stage === 'AI_AGENT');
    const rg         = detail.auditTrace.find(a => a.stage === 'RISK_GUARD');
    const outcome    = detail.auditTrace.find(a => a.stage === 'OUTCOME');
    console.log('\n=== EXAMPLE', label, ':', p.paymentId, '===');
    console.log('  Stages:           ', stages);
    console.log('  CLASSIFIER:       rootCause=', classifier?.metadata?.rootCause, '| confidence=', classifier?.metadata?.confidence, '| inputCode=', classifier?.metadata?.inputFailureReason);
    console.log('  PREDICTOR:        probability=', predictor?.metadata?.probability, '% | confidence=', predictor?.metadata?.confidence, '| predictedAction=', predictor?.metadata?.predictedAction, '| penalty=', predictor?.metadata?.attemptPenaltyApplied);
    console.log('  AI_AGENT:         action=', agent?.metadata?.action, '| probability=', agent?.metadata?.probability, '| basis=', agent?.metadata?.basis);
    console.log('  RISK_GUARD:       approved=', rg?.metadata?.approved, '| reason=', rg?.metadata?.reason, '| retryCount=', rg?.metadata?.retryCount, '/', rg?.metadata?.maxRetries);
    console.log('  OUTCOME:          status=', outcome?.metadata?.status, '| rootCause=', outcome?.metadata?.rootCause, '| riskDecision=', outcome?.metadata?.riskDecision, '| riskReason=', outcome?.metadata?.riskReason || 'N/A');
  }
})();
