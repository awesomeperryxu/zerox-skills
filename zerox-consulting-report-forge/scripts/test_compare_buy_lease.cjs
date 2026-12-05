'use strict';
const assert = require('node:assert/strict');
const {compare} = require('./compare_buy_lease.cjs');
const got = compare({months:24,purchaseDown:32,maintenanceMonthly:0.4,leaseMonthly:1.8,residual:8,initialCash:20,residualScenarios:[5.6,8,10.4]});
const equal = (a,b) => assert.ok(Math.abs(a-b)<1e-9, `${a} != ${b}`);
equal(got.purchaseMaintenance,9.6);
equal(got.purchaseGross,41.6);
equal(got.purchaseNet,33.6);
equal(got.leaseTotal,43.2);
equal(got.purchaseMinusLease,-9.6);
equal(got.upfrontCashGap,12);
equal(got.breakEvenResidual,-1.6);
[[5.6,36,-7.2],[8,33.6,-9.6],[10.4,31.2,-12]].forEach(([residual,net,gap],i)=>{
  const actual = got.residualScenarios[i];
  equal(actual.residual,residual); equal(actual.purchaseNet,net); equal(actual.purchaseMinusLease,gap);
});
assert.throws(()=>compare({months:24,purchaseDown:32,maintenanceMonthly:0.4,leaseMonthly:1.8,residual:-8}),/residual/);
console.log('PASS buy/lease arithmetic: gross, net, cash gap and residual scenarios');
