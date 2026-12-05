'use strict';
const assert = require('node:assert/strict');
const numeric = require('./numeric_narrative_contract.cjs');

const fixture = () => ({
  claims: [{id:'purchase-cost',metrics:[
    {id:'purchase-total',unit:'万元',value:41.6},
    {id:'lease-total',unit:'万元',value:43.2},
    {id:'gap-rate',unit:'%',value:22.2},
  ],statement:'购买累计 {{metric:purchase-total}}，租赁 {{metric:lease-total}}。',
    inference:'仍需核实融资与提前退出条款。'}],
  slides:[{id:'cost',pageRole:'analysis',title:'24 个月所列支出：购买 {{metric:purchase-total}}，租赁 {{metric:lease-total}}',proves:'只比较已列支出。'}],
});

assert.deepEqual(numeric.inspect(fixture()), [], '引用指标 token 的正常标题与主张应通过');
const wrong = fixture();
wrong.slides[0].title = '购买 73.6 万元，租赁 43.2 万元';
wrong.claims[0].statement = '购买净额 65.6 万元，比租赁高 50.9%';
const errors = numeric.inspect(wrong);
assert.ok(errors.some(e => /cost\.title.*73\.6 万元/.test(e)), errors.join('\n'));
assert.ok(errors.some(e => /purchase-cost\.statement.*65\.6 万元/.test(e)), errors.join('\n'));
assert.ok(errors.some(e => /purchase-cost\.statement.*50\.9%/.test(e)), errors.join('\n'));
assert.ok(errors.some(e => /cost\.title.*43\.2 万元/.test(e)), '即使手写数字碰巧正确，也须用同源 token');
const {fixture: strictFixture, task: legacyTask} = require('../tests/fixtures/analysis_fixture.cjs');
const strict = strictFixture(); strict.analysisAlgorithm = 'semantic-v2';
const task = {...legacyTask, version: 3, analysisAlgorithm: 'semantic-v2'};
assert.deepEqual(require('./analysis_contract.cjs').validate(strict, {task, stage: 'synthesis', preview: true}), []);
strict.slides[1].title = '合成收入增长 73.6 万元';
assert.ok(require('./analysis_contract.cjs').validate(strict, {task, stage: 'synthesis', preview: true})
  .some(e => /手写数值 73\.6 万元/.test(e)), '真实严格蓝图校验必须拒绝硬写金额');
console.log('PASS numeric narrative: financial claims must use declared metric tokens');
