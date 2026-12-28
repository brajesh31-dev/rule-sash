export const FEATURES = ['Stripe','Dot','Border','Raised'];
export const OUTPUTS = ['indigo','ochre'];
export const CONDITIONS = ['any','yes','no'];
export const MAX_RULES = 6;
export const STATUSES = ['single','overlap','conflict','gap'];

export function validateRules(rules) {
  if (!Array.isArray(rules) || rules.length > MAX_RULES) {
    throw new Error('Use at most six rules.');
  }
  const ids = new Set();
  for (const r of rules) {
    if (!r || typeof r.id !== 'string' || !r.id.length || ids.has(r.id) ||
        !Array.isArray(r.when) || r.when.length !== FEATURES.length ||
        !r.when.every(c => CONDITIONS.includes(c)) || !OUTPUTS.includes(r.output)) {
      throw new Error('Invalid rule definition.');
    }
    ids.add(r.id);
  }
  return rules;
}

export function validateCatalogue(data) {
  if (!data || !Array.isArray(data.presets) || !data.presets.length || data.presets.length > 6) {
    throw new Error('Invalid preset catalogue.');
  }
  const ids = new Set();
  for (const preset of data.presets) {
    if (!preset || typeof preset.id !== 'string' || ids.has(preset.id) ||
        typeof preset.name !== 'string') {
      throw new Error('Invalid preset definition.');
    }
    validateRules(preset.rules);
    ids.add(preset.id);
  }
  return data;
}

export function cases() {
  return Array.from({length:16},(_,i) => ({
    id:i,
    values:FEATURES.map((_,bit) => Boolean(i & (1 << (3-bit))))
  }));
}

export function matches(rule, values) {
  return rule.when.every((c,i) => c === 'any' || (c === 'yes') === values[i]);
}

function classify(rules, values) {
  const matched = rules.filter(r => matches(r,values));
  const outputs = OUTPUTS.filter(out => matched.some(r => r.output === out));
  let status = 'single';
  if (!matched.length) status = 'gap';
  else if (outputs.length > 1) status = 'conflict';
  else if (matched.length > 1) status = 'overlap';
  return {matched:matched.map(r=>r.id),outputs,status};
}

export function analyze(rules) {
  validateRules(rules);
  const states = cases().map(c => ({...c,...classify(rules,c.values)}));
  const counts = Object.fromEntries(STATUSES.map(s=>[s,0]));
  for (const c of states) counts[c.status]++;
  const metrics = rules.map(rule => {
    const hit = states.filter(c => c.matched.includes(rule.id));
    const unique = hit.filter(c => c.matched.length === 1).length;
    const conflicts = hit.filter(c => c.status === 'conflict').length;
    const without = rules.filter(r => r.id !== rule.id);
    // Compare outcome sets, not status or multiplicity of matching rules.
    const changes = states.filter(c => {
      return classify(without,c.values).outputs.join(',') !== c.outputs.join(',');
    }).map(c=>c.id);
    return {
      id:rule.id, hits:hit.length,unique, conflicts,
      removable:changes.length === 0,changes
    };
  });
  return {states,counts,metrics};
}

function clone(rules) {
  return rules.map(r => ({id:r.id,when:[...r.when],output:r.output}));
}

export function initialState(rules) {
  validateRules(rules);
  return {rules:clone(rules),history:[]};
}

export function transition(state,action) {
  let next = clone(state.rules);
  if (action.type === 'undo') {
    if (!state.history.length) return state;
    return {
      rules:clone(state.history.at(-1)),
      history:state.history.slice(0,-1)
    };
  }
  if (action.type === 'add') {
    if (next.length >= MAX_RULES) throw new Error('Six-rule limit reached.');
    const used = new Set(next.map(r=>r.id));
    let n = 1;
    while (used.has('r'+n)) n++;
    next.push({id:'r'+n,when:['any','any','any','any'],output:'indigo'});
  } else if (action.type === 'remove' || action.type === 'condition' || action.type === 'output') {
    const at = next.findIndex(r=>r.id === action.id);
    if (at < 0) throw new Error('Rule does not exist.');
    if (action.type === 'remove') next.splice(at,1);
    if (action.type === 'condition') {
      if (!Number.isInteger(action.index) || action.index < 0 || action.index >= FEATURES.length ||
          !CONDITIONS.includes(action.value)) throw new Error('Invalid condition.');
      next[at].when[action.index] = action.value;
    }
    if (action.type === 'output') {
      if (!OUTPUTS.includes(action.value)) throw new Error('Invalid outcome.');
      next[at].output = action.value;
    }
  } else {
    throw new Error('Unknown rule action.');
  }
  validateRules(next);
  if (JSON.stringify(next) === JSON.stringify(state.rules)) return state;
  // Bound history to 24 edit snapshots; reset is an explicit fresh state.
  return {rules:next,history:[...state.history,clone(state.rules)].slice(-24)};
}
