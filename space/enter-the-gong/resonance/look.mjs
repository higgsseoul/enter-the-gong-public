// Colour, softness and loudness of the finished figure, set from the admin page.
export const lookDefaults=Object.freeze({blur:0,red:0,blue:0,colour:100,volume:70,depth:80,opening:5,gather:12,touch:70,tremble:50});
const limits={blur:[0,100,5],red:[-40,40,2],blue:[-40,40,2],colour:[0,160,5],volume:[0,100,5],depth:[0,100,5],opening:[0,15,1],gather:[3,20,1],touch:[0,100,5],tremble:[0,100,5]};
export const validLook=s=>!!s&&Object.keys(s).length===10&&Object.entries(limits).every(([k,[min,max,step]])=>
 Number.isInteger(s[k])&&s[k]>=min&&s[k]<=max&&s[k]%step===0);
export const look={...lookDefaults};
const watchers=new Set();
export const watchLook=f=>{watchers.add(f);return()=>watchers.delete(f)};
export function setLook(next){
 if(!validLook(next))return false;
 Object.assign(look,next);for(const f of watchers)f(look);return true;
}
