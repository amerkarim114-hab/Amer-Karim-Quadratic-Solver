const {test}=require('node:test');
const assert=require('node:assert/strict');
const q=require('../lib.js');
test('constant inequalities',()=>{
  assert.equal(q.inequality(0,0,1,'>').text,'all real x');
  assert.equal(q.inequality(0,0,0,'>').text,'no real x');
  assert.equal(q.inequality(0,0,0,'<=').text,'all real x');
  assert.equal(q.inequality(0,0,-1,'>=').text,'no real x');
  assert.equal(q.inequality(1,0,0,'bad').ok,false);
});
test('small roots are not rounded to zero',()=>{
  assert.equal(q.solve(0,1,-1e-15).roots[0],1e-15);
});
