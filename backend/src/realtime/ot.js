export function applyOperation(content, op){
  if(op.type === 'insert'){
    if(op.index < 0) op.index = 0;
    if(op.index > content.length) op.index = content.length;
    return content.slice(0, op.index) + (op.text || '') + content.slice(op.index);
  }
  if(op.type === 'delete'){
    const from = Math.max(0, Math.min(op.index, content.length));
    const to = Math.max(from, Math.min(from + (op.count||0), content.length));
    return content.slice(0, from) + content.slice(to);
  }
  return content;
}
export function transform(a, b){
  const out = { ...a };
  if(a.type === 'insert' && b.type === 'insert'){
    if(b.index < a.index || (b.index === a.index)){ out.index += (b.text||'').length; }
  }
  if(a.type === 'insert' && b.type === 'delete'){
    if(b.index < a.index){ out.index -= Math.min((b.count||0), Math.max(0, a.index - b.index)); }
  }
  if(a.type === 'delete' && b.type === 'insert'){
    if(b.index <= a.index){ out.index += (b.text||'').length; }
    else if(b.index < a.index + (a.count||0)){ out.count += (b.text||'').length; }
  }
  if(a.type === 'delete' && b.type === 'delete'){
    const aEnd = a.index + (a.count||0), bEnd = b.index + (b.count||0);
    const overlapStart = Math.max(a.index, b.index);
    const overlapEnd = Math.min(aEnd, bEnd);
    const overlap = Math.max(0, overlapEnd - overlapStart);
    if(b.index < a.index){ out.index -= Math.min(a.index - b.index, b.count||0); }
    out.count = Math.max(0, (a.count||0) - overlap);
  }
  return out;
}
export function rebase(op, opsSince){
  return opsSince.reduce((acc,b)=> transform(acc, b.op), { ...op });
}
