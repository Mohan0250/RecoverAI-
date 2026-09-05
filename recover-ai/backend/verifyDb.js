(async () => {
  const status = await fetch('http://localhost:5000/api/recovery/batch/status').then(r => r.json());
  console.log('=== BATCH FINAL STATUS ===');
  console.log('Processed:', status.processed + '/' + status.total);
  console.log('isProcessing:', status.isProcessing);
  console.log('Recovered:', status.recovered);
  console.log('Blocked:', status.blocked);
  console.log('Notified:', status.notified);
  console.log('Unrecovered:', status.unrecovered);
  console.log('Amount Recovered: Rs.' + status.amountRecovered);
  console.log('Amount At Risk: Rs.' + status.amountAtRisk);
  console.log('Recovery Rate:', status.recoveryRate + '%');
  console.log('Failed Payments count:', status.failedPayments ? status.failedPayments.length : 0);

  console.log('\n=== CROSS-PAGE: /api/payments ===');
  const payments = await fetch('http://localhost:5000/api/payments?limit=5').then(r => r.json());
  console.log('Total in DB:', payments.total);
  console.log('Sample payments:');
  (payments.payments || []).forEach(p => {
    console.log(' -', p.paymentId, p.status, 'Rs.' + p.amount);
  });

  console.log('\n=== CROSS-PAGE: /api/metrics ===');
  const metrics = await fetch('http://localhost:5000/api/metrics').then(r => r.json());
  console.log('Metrics:', JSON.stringify(metrics, null, 2));

  console.log('\n=== CROSS-PAGE: /api/recovery/activity ===');
  const activity = await fetch('http://localhost:5000/api/recovery/activity?limit=5').then(r => r.json());
  console.log('Activity count (top 5):', activity.length);
  activity.forEach(a => {
    console.log(' -', a.paymentId, a.stage, a.event);
  });

  console.log('\n=== RESET DEMO TEST ===');
  const reset = await fetch('http://localhost:5000/api/recovery/reset-demo', {method: 'POST'}).then(r => r.json());
  console.log('Reset result:', reset.message);

  const afterReset = await fetch('http://localhost:5000/api/recovery/batch/status').then(r => r.json());
  console.log('After reset - Processed:', afterReset.processed + '/' + afterReset.total);
  console.log('After reset - isProcessing:', afterReset.isProcessing);
  console.log('After reset - Recovered:', afterReset.recovered);
  console.log('After reset - AmountAtRisk:', afterReset.amountAtRisk);

  const afterResetPayments = await fetch('http://localhost:5000/api/payments?limit=5').then(r => r.json());
  console.log('After reset - Payments in DB:', afterResetPayments.total);

  console.log('\n=== SECOND SIMULATION ===');
  const start2 = await fetch('http://localhost:5000/api/recovery/batch', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({count: 20})
  }).then(r => r.json());
  console.log('Second batch start:', start2.message);

  await new Promise(r => setTimeout(r, 2000));
  const midway = await fetch('http://localhost:5000/api/recovery/batch/status').then(r => r.json());
  console.log('Second run - Prog:', midway.processed + '/' + midway.total, '| isProc:', midway.isProcessing, '| Curr:', midway.currentPayment ? midway.currentPayment.id : 'null');
  console.log('\nSECOND BATCH IS RUNNING:', midway.isProcessing);
})();
