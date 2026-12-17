export const defaults={form:10,hold:17,fall:6,density:100,grain:100,flow:100,light:100};
export const valid=s=>s&&Object.keys(s).length===7&&Object.entries({
 form:[5,30],hold:[1,35],fall:[1,18],density:[10,100],grain:[40,200,5],flow:[0,200,5],light:[20,180,5]
}).every(([k,[min,max,step=k==='fall'?.5:1]])=>Number.isFinite(s[k])&&s[k]>=min&&s[k]<=max&&Number.isInteger(s[k]/step));
