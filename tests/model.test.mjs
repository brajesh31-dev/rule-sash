import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CONDITIONS,OUTPUTS,MAX_RULES,validateCatalogue,validateRules,
  cases,matches,analyze,initialState,transition
} from '../site/model.mjs';

const data=validateCatalogue(JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url))));
const preset=id=>data.presets.find(p=>p.id===id).rules;

// Independent Cartesian enumeration using condition masks for comparison.
function mask(rule) {
  let mask=0, value=0;
  for (let i=0;i<4;i++) {
    const bit=8>>i;
    if (rule.when[i]!=='any') mask|=bit;
    if (rule.when[i]==='yes') value|=bit;
  }
  return {mask,value};
}

function oracle(rules,n) {
  const hit=rules.filter(r=>{
    const test=mask(r);
    return (n&test.mask)===test.value;
  });
  const outs=OUTPUTS.filter(o=>hit.some(r=>r.output===o));
  return {
    matched:hit.map(r=>r.id),outputs:outs,
    status:hit.length===0?'gap':outs.length===2?'conflict':hit.length===1?'single':'overlap'
  };
}

test('16 exact ordered binary swatches',() => {
  assert.deepEqual(cases().map(c=>c.values.map(Number).join('')),
    Array.from({length:16},(_,i)=>i.toString(2).padStart(4,'0')));
  for (const c of cases()) assert.equal(c.values.length,4);
});

test('default counts, rule redundancy, and specific conflict trace',() => {
  const r=analyze(preset('mixed'));
  assert.deepEqual(r.counts,{single:8,overlap:2,conflict:4,gap:2});
  assert.deepEqual(r.states[12].matched,['r1','r2']);
  assert.deepEqual(r.states[12].outputs,['indigo','ochre']);
  assert.deepEqual(r.states[0].matched,[]);
  assert.equal(r.metrics[2].removable,true);
  assert.equal(r.metrics[2].hits,2);
  assert.equal(r.metrics[2].unique,0);
  assert.equal(r.metrics[0].removable,false);
  assert.ok(r.metrics[0].changes.includes(12));
});

test('fully covered and empty practice sets',() => {
  assert.deepEqual(analyze(preset('clean')).counts,{single:16,overlap:0,conflict:0,gap:0});
  assert.deepEqual(analyze(preset('blank')).counts,{single:0,overlap:0,conflict:0,gap:16});
  const universal={id:'r1',when:['any','any','any','any'],output:'indigo'};
  const same={...universal,id:'r2'};
  const opposite={...same,output:'ochre'};
  assert.equal(analyze([universal,same]).counts.overlap,16);
  assert.ok(analyze([universal,same]).metrics.every(m=>m.removable));
  assert.equal(analyze([universal,opposite]).counts.conflict,16);
  assert.ok(analyze([universal,opposite]).metrics.every(m=>!m.removable));
});

test('all 81 ternary patterns and 16 assignments against independent bit oracle',() => {
  let count=0;
  for (const a of CONDITIONS) for (const b of CONDITIONS) {
    for (const c of CONDITIONS) for (const d of CONDITIONS) {
      const rule={id:'r1',when:[a,b,c,d],output:'indigo'};
      for (const swatch of cases()) {
        assert.equal(matches(rule,swatch.values),oracle([rule],swatch.id).matched.length===1);
        count++;
      }
    }
  }
  assert.equal(count,1296);
});

test('6,561 two-pattern combinations and 209,952 two-output/assignment oracle checks',() => {
  const patterns=[];
  for (const a of CONDITIONS) for (const b of CONDITIONS) {
    for (const c of CONDITIONS) for (const d of CONDITIONS) patterns.push([a,b,c,d]);
  }
  let count=0;
  for (const a of patterns) for (const b of patterns) {
    for (const out of OUTPUTS) {
      const rules=[{id:'r1',when:a,output:'indigo'},{id:'r2',when:b,output:out}];
      const r=analyze(rules);
      for (const c of r.states) {
        const {id,values,...actual}=c;
        assert.deepEqual(actual,oracle(rules,id));
        count++;
      }
      for (const m of r.metrics) {
        const without=rules.filter(rule=>rule.id!==m.id);
        const changes=Array.from({length:16},(_,i)=>i).filter(i=>
          oracle(rules,i).outputs.join(',')!==oracle(without,i).outputs.join(','));
        assert.deepEqual(m.changes,changes);
        assert.equal(m.removable,changes.length===0);
      }
    }
  }
  assert.equal(count,209952);
});

test('edit/add/remove/undo preserve immutable snapshots, no-op and bounded history',() => {
  const start=initialState(preset('mixed'));
  const removed=transition(start,{type:'remove',id:'r3'});
  assert.equal(removed.rules.length,3);
  assert.equal(analyze(removed.rules).counts.overlap,0);
  assert.deepEqual(transition(removed,{type:'undo'}),start);
  const a=transition(start,{type:'add'});
  assert.equal(a.rules.at(-1).id,'r5');
  const b=transition(a,{type:'condition',id:'r5',index:0,value:'no'});
  assert.equal(b.rules.at(-1).when[0],'no');
  assert.equal(a.rules.at(-1).when[0],'any');
  const c=transition(b,{type:'output',id:'r5',value:'ochre'});
  assert.equal(c.rules.at(-1).output,'ochre');
  assert.equal(transition(c,{type:'output',id:'r5',value:'ochre'}),c);
  let state=c;
  for(let i=0;i<30;i++) {
    state=transition(state,{type:'condition',id:'r5',index:1,value:i%2?'no':'yes'});
  }
  assert.equal(state.history.length,24);
  assert.equal(start.rules.length,4);
});

test('rule validation and limit rejection',() => {
  assert.throws(()=>validateRules([{},{}]));
  assert.throws(()=>validateRules([...preset('mixed'),preset('mixed')[0]]));
  assert.throws(()=>validateRules([{id:'a',when:['bad','any','any','any'],output:'indigo'}]));
  assert.throws(()=>validateCatalogue({presets:[]}));
  const base=initialState(preset('blank'));
  let state=base;
  for(let i=0;i<MAX_RULES;i++) state=transition(state,{type:'add'});
  assert.throws(()=>transition(state,{type:'add'}),/limit/);
  assert.throws(()=>transition(state,{type:'condition',id:'r1',index:4,value:'no'}));
  assert.throws(()=>transition(state,{type:'output',id:'r1',value:'other'}));
  assert.throws(()=>transition(state,{type:'remove',id:'missing'}));
});

test('canonical URL exact, CSP and private package',() => {
  const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
  const html=read('../site/index.html');
  const canonical=[...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(canonical.length,1);
  assert.equal(canonical[0][1],'https://brajesh31-dev.github.io/rule-sash/');
  assert.match(html,/default-src 'none'/);
  assert.equal(JSON.parse(read('../package.json')).private,true);
});
