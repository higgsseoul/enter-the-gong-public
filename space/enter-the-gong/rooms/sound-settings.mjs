export const limits={pitch:[-12,6,1],weight:[0,1,.01],space:[0,1,.01],tail:[4,60,1]};
export const initial={pitch:-8,weight:.9,space:.8,tail:40};
export function valid(s){
 return !!s&&Object.keys(s).length===4&&Object.entries(limits).every(([k,[lo,hi]])=>
 Number.isFinite(s[k])&&s[k]>=lo&&s[k]<=hi&&(!['tail','pitch'].includes(k)||Number.isInteger(s[k])));
}
