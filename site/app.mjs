import {
  FEATURES, CONDITIONS, OUTPUTS, MAX_RULES, STATUSES,
  validateCatalogue, initialState, transition, analyze
} from './model.mjs';

const $ = id => document.getElementById(id);
const label = {
  single:'Single match',overlap:'Consistent overlap',conflict:'Conflict',
  gap:'No matches',indigo:'Indigo rack',ochre:'Ochre rack',
  any:'Any',yes:'Yes',no:'No'
};
let data, state, selected = 0;

function node(tag,text,className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function selectOption(parent,value,text) {
  const o = node('option',text);
  o.value = value;
  parent.append(o);
}

function selectField(title, choices, value, key, callback) {
  const wrap = node('label',title);
  const select = node('select');
  select.dataset.focusKey = key;
  for (const v of choices) selectOption(select,v,label[v]);
  select.value = value;
  select.addEventListener('change',() => callback(select.value));
  wrap.append(select);
  return wrap;
}

function moveFocus(key, fallback) {
  const target = [...document.querySelectorAll('[data-focus-key]')]
    .find(el=>el.dataset.focusKey === key);
  if (target) target.focus();
  else if (fallback) fallback.focus();
}

function edit(action,key,fallback) {
  $('error').hidden = true;
  try {
    state = transition(state,action);
    render();
    if (key) moveFocus(key,fallback);
  } catch (error) {
    $('error').textContent = error.message;
    $('error').hidden = false;
  }
}

function renderRules(metrics) {
  const holder = $('rules');
  holder.replaceChildren();
  $('no-rules').hidden = state.rules.length !== 0;
  $('add').disabled = state.rules.length >= MAX_RULES;
  $('undo').disabled = state.history.length === 0;
  $('limit').textContent = state.rules.length + ' / ' + MAX_RULES + ' rules';
  state.rules.forEach((r,i) => {
    const row = node('div',undefined,'rule');
    row.dataset.rule = r.id;
    row.append(node('strong',r.id.toUpperCase(),'rule-name'));
    FEATURES.forEach((feature,k) => {
      const key = r.id + '-condition-' + k;
      row.append(selectField(r.id.toUpperCase()+' '+feature,CONDITIONS,r.when[k],key,
        value=>edit({type:'condition',id:r.id,index:k,value},key)));
    });
    const outcome = r.id + '-output';
    row.append(selectField(r.id.toUpperCase()+' rack',OUTPUTS,r.output,outcome,
      value=>edit({type:'output',id:r.id,value},outcome)));
    const remove = node('button','Remove','secondary');
    remove.type = 'button';
    remove.dataset.focusKey = r.id+'-remove';
    remove.setAttribute('aria-label','Remove '+r.id.toUpperCase());
    remove.addEventListener('click',()=>edit({type:'remove',id:r.id},
      state.rules[i+1]?.id+'-remove',$('add')));
    row.append(remove);
    const metric = metrics.find(m=>m.id===r.id);
    const status = metric.removable ? 'Outcome-redundant' :
      'Removal changes '+metric.changes.length+' case(s)';
    const details = node('p',metric.hits+' matches · '+metric.unique+
      ' unique matches · '+metric.conflicts+' conflicts · '+status,'rule-details');
    details.dataset.metric = r.id;
    row.append(details);
    holder.append(row);
  });
}

function renderCounts(counts) {
  $('counts').replaceChildren();
  for (const s of STATUSES) {
    const stat = node('div',undefined,'stat');
    const n = node('strong',String(counts[s]));
    n.id = 'count-'+s;
    stat.append(n,node('span',label[s]));
    $('counts').append(stat);
  }
  $('summary').textContent = counts.single+' single, '+counts.overlap+
    ' consistent overlap, '+counts.conflict+' conflict, '+counts.gap+' unmatched.';
}

function caseName(id) {
  return 'Swatch '+String(id+1).padStart(2,'0');
}

function featureText(values) {
  return FEATURES.map((f,i)=>f+': '+(values[i]?'yes':'no')).join(' · ');
}

function renderTrace(c) {
  $('trace').hidden = !c;
  if (!c) return;
  $('trace-title').textContent = caseName(c.id);
  const content = $('trace-content');
  content.replaceChildren(node('p',featureText(c.values)),node('strong',label[c.status]));
  content.append(node('p',c.outputs.length ? c.outputs.map(v=>label[v]).join(' + ') :
    'No rack assigned.'));
  const list = node('ul');
  for (const r of state.rules) {
    const pass = c.matched.includes(r.id);
    const misses = FEATURES.filter((_,i)=>r.when[i]!=='any' &&
      (r.when[i]==='yes')!==c.values[i]);
    list.append(node('li',r.id.toUpperCase()+': '+(pass?'matches → '+label[r.output] :
      'does not match ('+misses.join(', ')+')')));
  }
  content.append(list);
  if (!state.rules.length) content.append(node('p','The rulebook is empty.'));
}

function renderCases(states) {
  const filter = $('filter').value;
  const shown = states.filter(c=>filter==='all' || c.status===filter);
  if (!shown.some(c=>c.id===selected)) selected = shown[0]?.id ?? -1;
  const grid = node('div',undefined,'cases-grid');
  for (const c of shown) {
    const b = node('button',undefined,'case '+c.status);
    b.type = 'button';
    b.dataset.case = String(c.id);
    b.dataset.focusKey = 'case-'+c.id;
    b.setAttribute('aria-pressed',String(c.id===selected));
    b.setAttribute('aria-label',caseName(c.id)+', '+featureText(c.values)+', '+label[c.status]);
    const swatch = node('span',undefined,'swatch');
    swatch.setAttribute('aria-hidden','true');
    FEATURES.forEach((f,i)=>{if(c.values[i]) swatch.classList.add(f.toLowerCase());});
    b.append(swatch,node('strong',caseName(c.id)),node('em',label[c.status]));
    const flags = c.values.map(v=>v?'1':'0').join('');
    b.append(node('small',flags+' / '+c.matched.length+' rules'));
    b.addEventListener('click',()=>{
      selected = c.id;
      renderCases(states);
      moveFocus('case-'+c.id);
    });
    grid.append(b);
  }
  $('cases').replaceChildren(grid);
  $('no-cases').hidden = shown.length !== 0;
  renderTrace(shown.find(c=>c.id===selected));
}

function render() {
  const result = analyze(state.rules);
  renderRules(result.metrics);
  renderCounts(result.counts);
  renderCases(result.states);
}

function reset() {
  const preset = data.presets.find(p=>p.id===$('preset').value);
  state = initialState(preset.rules);
  selected = 0;
  $('filter').value = 'all';
  $('error').hidden = true;
  render();
}

async function load() {
  $('loading').hidden = false;
  $('load-error').hidden = true;
  $('lab').hidden = true;
  try {
    const response = await fetch('./catalogue.json');
    if (!response.ok) throw new Error('Catalogue HTTP error.');
    data = validateCatalogue(await response.json());
    $('preset').replaceChildren();
    data.presets.forEach(p=>selectOption($('preset'),p.id,p.name));
    reset();
    $('lab').hidden = false;
  } catch {
    $('load-error').hidden = false;
  } finally {
    $('loading').hidden = true;
  }
}

$('preset').addEventListener('change',reset);
$('reset').addEventListener('click',reset);
$('retry').addEventListener('click',load);
$('add').addEventListener('click',()=>{
  const previous = state.rules.map(r=>r.id);
  edit({type:'add'});
  const added = state.rules.find(r=>!previous.includes(r.id));
  if (added) moveFocus(added.id+'-condition-0');
});
$('undo').addEventListener('click',()=>{
  edit({type:'undo'});
  if ($('undo').disabled) $('reset').focus();
});
$('filter').addEventListener('change',()=>renderCases(analyze(state.rules).states));
load();
