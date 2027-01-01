const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = fs.readFileSync(path.resolve(__dirname, '../../../electrostatic.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const elements = new Map();
const buttons = [];
class Element {
  constructor(id, value = '') { this.id=id; this.value=value; this.hidden=false; this.textContent=''; this.innerHTML=''; this.events={}; this.dataset={}; }
  set value(v) { this._value=String(v); }
  get value() { return this._value; }
  addEventListener(name, fn) { this.events[name]=fn; }
  setAttribute(name, val) { this[name]=val; }
  fire(name) { assert(this.events[name]); this.events[name](); }
}
for (const m of html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)) {
  const val = m[0].match(/\bvalue="([^"]*)"/);
  elements.set(m[1], new Element(m[1], val ? val[1] : ''));
}
for (const m of html.matchAll(/<button[^>]+data-(target|source)="([^"]+)"[^>]*>/g)) {
  const el = new Element(); el.dataset[m[1]]=m[2]; buttons.push(el);
}
const document={ getElementById:id=>{assert(elements.has(id),id); return elements.get(id);},querySelectorAll:sel=>buttons.filter(b=>sel==='[data-target]'?b.dataset.target:b.dataset.source) };
const context=vm.createContext({document,console});vm.runInContext(script,context);
const get=id=>elements.get(id);
const fill=(id,value)=>{get(id).value=String(value);get(id).fire('input')};
const toggle=(key,value)=>buttons.find(b=>b.dataset[key]===value).fire('click');
const calc=p=>vm.runInContext('calculate('+JSON.stringify(p)+')',context);
const near=(a,b)=>assert(Math.abs(a-b)<=Math.max(1e-12,Math.abs(b)*1e-10), a+' vs '+b);
const defaults={m:70,M:5.9722e24,R:6371,h:0,gCustom:9.81,EInput:100,QInput:-451600,a:.5,d:1,target:'newton',source:'field'};
const g=6.67430e-11*5.9722e24/(6371e3)**2;
const z=calc(defaults);near(z.q,70*g/100);near(z.U,8.9875517923e9*z.q*z.q);near(z.work,70*g);
assert.match(get('result').innerHTML,/^\+6\.8/);
toggle('target','custom');fill('mass',1);assert.equal(get('result').innerHTML,'+0.0981 <small>C</small>');
fill('field',-100);assert.equal(get('result').innerHTML,'-0.0981 <small>C</small>');assert.equal(get('electronsLabel').textContent,'Electrons added');
fill('field',0);assert(get('outputs').hidden);fill('field',100);assert(!get('outputs').hidden);
toggle('source','charge');const charge=calc({...defaults,m:1,target:'custom',source:'charge'});near(charge.q,9.81/(8.9875517923e9*451600/(6371e3)**2));assert(!get('chargeGroup').hidden);
fill('objectRadius','');assert(get('energyOutputs').hidden);assert(!get('outputs').hidden);fill('objectRadius',.5);assert(!get('energyOutputs').hidden);
get('reset').fire('click');assert.equal(Number(get('mass').value),70);assert.match(get('result').innerHTML,/^\+6\.8/);
console.log('PASS: calculation, charge signs, energy, custom target, planet charge, zero-field error, recovery, and reset.');
