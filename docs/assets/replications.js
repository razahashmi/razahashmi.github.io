// These small, deterministic checks use published inputs or explicitly illustrative cases.
// A reader can reproduce the same operation in Python without the original simulator.
const checks={
  city:{
    title:'Minutes saved per resident',
    source:'The city study follows the same 500 simulated residents for one week per policy. Subtract the reported weekly means to check the time saved.',
    label:'Policy',items:['Transit upgrade','Remote work','Baseline'],
    run(i){
      const value=[157.8,181.9,192.8][i], base=192.8;
      const saving=Math.round((base-value)*10)/10;
      return [saving.toFixed(1)+' minutes saved',`${base} − ${value} minutes per resident per week.`,
        `baseline = 192.8
policy = ${value}
print(round(baseline - policy, 1))`];
    }
  },
  insurance:{
    title:'The cost of selection',
    source:'These prices come from the contract table in the study. Divide the simulated break-even price by the price with universal participation.',
    label:'Contract term',items:['Annual','5% cap','Three years','Six-month wait','Combined'],
    run(i){
      const [all,selected]=[[1099,1875],[701,800],[1100,1180],[607,620],[613,615]][i];
      return [(selected/all).toFixed(2)+'× the universal price',
        `${selected} ÷ ${all} dollars per employee. Coverage differs between contracts.`,
        `universal, selected = ${all}, ${selected}
print(f"{selected / universal:.2f}")`];
    }
  },
  delivery:{
    title:'Twelve seconds at checkout',
    source:'Take two estimates twelve seconds apart. Round each up to the next five-minute mark, leaving an exact multiple unchanged. This checks the display rule in the simulation.',
    label:'First estimate',items:['29.9 min','30 min','30.1 min','34.9 min'],
    run(i){
      const a=[299,300,301,349][i],b=a+2,shown=t=>Math.ceil(t/50)*5;
      return [(shown(b)-shown(a))+' minutes apart on screen',
        `${(a/10).toFixed(1)} min becomes ${shown(a)} min. ${(b/10).toFixed(1)} min becomes ${shown(b)} min.`,
        `from math import ceil
# t counts tenths of a minute
def display(t):
    return ceil(t / 50) * 5
t = ${a}
print(display(t + 2) - display(t))`];
    }
  },
  harness:{
    title:'Follow a revoked source',
    source:'A four-step example from the cohort export. Churn depends on the export, retention depends on churn, and the decision depends on retention. Remove one item and count the downstream steps it affects.',
    label:'Remove',items:['Export','Churn','Retention','Decision'],
    run(i){
      const labels=['Export','Churn','Retention','Decision'],parents=[-1,0,1,2];
      const affected=new Set([i]);
      parents.forEach((parent,k)=>{if(affected.has(parent))affected.add(k)});
      const stale=[...affected].slice(1).map(k=>labels[k]);
      return [stale.length+' downstream '+(stale.length===1?'step':'steps')+' affected',
        stale.length?stale.join(' → ')+'. The original source is excluded from the count.':'The decision is the last step in this example.',
        `parent = [-1, 0, 1, 2]
removed = {${i}}
for k, p in enumerate(parent):
    if p in removed:
        removed.add(k)
print(len(removed) - 1)`];
    }
  },
  adaptive:{
    title:'How much of the blur covered the sign?',
    source:'This uses the eight illustrated frames below. The sign appears in frames 3, 4 and 5. End the blur just before frame 6 and compare the marked frames with the sign. These are example frames, separate from the 42-clip evaluation.',
    label:'Start at',initial:2,items:['0 sec','1 sec','2 sec','3 sec','4 sec','5 sec'],
    run(i){
      const start=i,marked=6-start,hits=6-Math.max(start,3);
      return [hits+' of '+marked+' blurred frames contain the sign',
        `${marked-hits} clean frames blurred. ${3-hits} sign frames missed.`,
        `sign = {3, 4, 5}
blur = set(range(${start}, 6))
print(len(sign & blur), "of", len(blur))
print(len(blur - sign), len(sign - blur))`];
    }
  }
};
function runCheck(id,i){
  const [value,note,code]=checks[id].run(i);
  return `<div class="check-result" aria-live="polite"><strong>${safe(value)}</strong>${safe(note)}</div>
    <details class="check-code"><summary>See the Python calculation</summary><pre><code>${safe(code)}</code></pre></details>`;
}
function repeatPanel(id){
  const spec=checks[id], first=spec.initial??0;
  return `<details class="check" data-check="${id}">
    <summary><span>Repeat a result</span> ${spec.title}</summary>
    <p>${spec.source}</p>
    <div class="check-options" role="group" aria-label="${spec.label}"><span>${spec.label}</span>
      ${spec.items.map((x,i)=>`<button type="button" aria-pressed="${i===first}" data-run="${i}">${x}</button>`).join('')}
    </div><div data-output>${runCheck(id,first)}</div>
  </details>`;
}
function bindRepeat(root){
  const box=root.querySelector('[data-check]');
  if(!box)return;
  box.onclick=e=>{
    const pick=e.target.closest('[data-run]');
    if(!pick)return;
    for(const btn of box.querySelectorAll('[data-run]'))btn.setAttribute('aria-pressed',btn===pick);
    const output=box.querySelector('[data-output]'), show=output.querySelector('details').open;
    output.innerHTML=runCheck(box.dataset.check,Number(pick.dataset.run));
    output.querySelector('details').open=show;
  };
}
