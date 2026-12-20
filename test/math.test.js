import test from 'node:test';
import assert from 'node:assert/strict';
import {gcd,lcm,fraction,formatFraction,topics,generateQuestion,generateWorksheet,seededRandom,topicsForGrade} from '../src/index.js';
test('exact arithmetic utilities',()=>{assert.equal(gcd(-24,18),6);assert.equal(lcm(12,18),36);assert.equal(lcm(0,0),0);assert.deepEqual(fraction(6,-8),{n:-3,d:4});assert.equal(formatFraction(fraction(0,6)),'0');assert.throws(()=>fraction(1,0));});
test('seeded worksheets reproducible',()=>{assert.deepEqual(generateWorksheet({seed:42}),generateWorksheet({seed:42}));assert.notDeepEqual(generateWorksheet({seed:42}),generateWorksheet({seed:43}));});
test('valid answers across topics, levels and languages',()=>{
  let random=seededRandom(80);
  for(let topic of topics)for(let difficulty of [1,2,3])for(let language of ['tr','en'])for(let i=0;i<100;i++){
    let q=generateQuestion({topic,difficulty,language,random}), p=q.parameters;
    let actual=q.answer.split('/').map(Number);let value=actual[0]/(actual[1]??1);
    assert.ok(q.prompt.length>5&&q.steps.length>0&&Number.isFinite(value));
    switch(topic){
      case 'fractions': assert.ok(Math.abs(value-(p.a/p.b+p.c/p.d))<1e-12);break;
      case 'ratio': assert.equal(value,p.a*p.total/(p.a+p.b));break;
      case 'percent': assert.equal(value,difficulty===3?p.n*(100-p.p)/100:p.n*p.p/100);break;
      case 'factors': assert.equal(value,p.isGcd?gcd(p.a,p.b):lcm(p.a,p.b));break;
      case 'equations': assert.equal(p.a*value+p.b,p.c);break;
      case 'probability': assert.ok(Math.abs(value-p.a/(p.a+p.b))<1e-12);break;
      case 'exponents': assert.equal(value,p.a**p.p*p.a**p.q);break;
      case 'geometry': assert.equal(value,p.area?p.a*p.b:2*(p.a+p.b));break;
    }
  }
});
test('reject invalid inputs',()=>{assert.throws(()=>generateWorksheet({count:0}));assert.throws(()=>topicsForGrade(4));assert.throws(()=>generateQuestion({difficulty:0}));assert.throws(()=>generateQuestion({language:'xx'}));assert.throws(()=>generateQuestion({random:()=>1}));});
