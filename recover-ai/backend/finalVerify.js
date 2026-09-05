(async () => {
  // 1. RESET
  await fetch('http://localhost:5000/api/recovery/reset-demo', {method: 'POST'});
  console.log('=== RESET OK ===');

  // 2. START BATCH
  const start = await fetch('http://localhost:5000/api/recovery/batch', {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({count: 20})
  }).then(r => r.json());
  console.log('Batch start:', start.message);

  // 3. WAIT FOR COMPLETION
  let done = false;
  while (!done) {
    await new Promise(r => setTimeout(r, 1500));
    const s = await fetch('http://localhost:5000/api/recovery/batch/status').then(r => r.json());
    process.stdout.write('Prog: ' + s.processed + '/' + s.total + '\r');
    if (!s.isProcessing && s.processed >= 20) { done = true; console.log('\nBatch complete!'); }
  }

  // 4. QUERY ALL ENDPOINTS
  console.log('\n=== /api/recovery/batch/status ===');
  const batchStatus = await fetch('http://localhost:5000/api/recovery/batch/status').then(r => r.json());
  console.log('total:       ', batchStatus.total);
  console.log('processed:   ', batchStatus.processed);
  console.log('recovered:   ', batchStatus.recovered);
  console.log('blocked:     ', batchStatus.blocked);
  console.log('unrecovered: ', batchStatus.unrecovered);
  console.log('notified:    ', batchStatus.notified, '(sub-breakdown)');
  console.log('scheduled:   ', batchStatus.scheduled, '(sub-breakdown)');
  console.log('recoveryRate:', batchStatus.recoveryRate + '%');
  console.log('amountAtRisk:', 'Rs.' + batchStatus.amountAtRisk);
  console.log('amountRecov: ', 'Rs.' + batchStatus.amountRecovered);
  const batchSum = batchStatus.recovered + batchStatus.blocked + batchStatus.unrecovered;
  console.log('--- INVARIANT CHECK ---');
  console.log('rec + blk + unrec =', batchSum, '=== total', batchStatus.processed, '?', batchSum === batchStatus.processed ? '✅ PASS' : '❌ FAIL');

  console.log('\n=== /api/metrics ===');
  const metrics = await fetch('http://localhost:5000/api/metrics').then(r => r.json());
  console.log('totalFailed:    ', metrics.totalFailed);
  console.log('totalRecovered: ', metrics.totalRecovered);
  console.log('totalBlocked:   ', metrics.totalBlocked);
  console.log('totalUnrecovered:', metrics.totalUnrecovered);
  console.log('recoveryRate:   ', metrics.recoveryRate + '%');
  const metricsSum = metrics.totalRecovered + metrics.totalBlocked + metrics.totalUnrecovered;
  console.log('--- INVARIANT CHECK ---');
  console.log('rec + blk + unrec =', metricsSum, '=== total', metrics.totalFailed, '?', metricsSum === metrics.totalFailed ? '✅ PASS' : '❌ FAIL');

  console.log('\n=== CROSS-PAGE CONSISTENCY ===');
  const paymentsRes = await fetch('http://localhost:5000/api/payments?limit=100').then(r => r.json());
  const allPayments = paymentsRes.payments || [];
  const dbRecovered  = allPayments.filter(p => p.status === 'RECOVERED').length;
  const dbBlocked    = allPayments.filter(p => p.status === 'BLOCKED').length;
  const dbNotified   = allPayments.filter(p => p.status === 'NOTIFIED').length;
  const dbScheduled  = allPayments.filter(p => p.status === 'SCHEDULED').length;
  const dbUnrecov    = allPayments.length - dbRecovered - dbBlocked;
  console.log('DB total payments: ', allPayments.length);
  console.log('DB RECOVERED:      ', dbRecovered,  '| API batch:', batchStatus.recovered,  batchStatus.recovered === dbRecovered ? '✅' : '❌');
  console.log('DB BLOCKED:        ', dbBlocked,    '| API batch:', batchStatus.blocked,    batchStatus.blocked === dbBlocked ? '✅' : '❌');
  console.log('DB NOTIFIED:       ', dbNotified,   '| API notified sub:', batchStatus.notified, batchStatus.notified === dbNotified ? '✅' : '❌');
  console.log('DB SCHEDULED:      ', dbScheduled,  '| API scheduled sub:', batchStatus.scheduled, batchStatus.scheduled === dbScheduled ? '✅' : '❌');
  console.log('DB unrecovered:    ', dbUnrecov,    '| API unrecovered:', batchStatus.unrecovered, batchStatus.unrecovered === dbUnrecov ? '✅' : '❌');

  console.log('\n=== PAYMENT DETAIL (audit trace check) ===');
  const p1 = await fetch('http://localhost:5000/api/payments/pay_demo_001').then(r => r.json());
  console.log('pay_demo_001 status:', p1.payment.status);
  console.log('Audit stages:', p1.auditTrace.map(a => a.stage).join(' → '));
})();
