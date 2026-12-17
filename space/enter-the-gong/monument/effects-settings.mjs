export const effectRanges = Object.freeze({
  windAmount:[0,2.5,1], windSpeed:[.25,2,1], sandDensity:[0,2,1], sandResponse:[0,2.5,1],
  cloudAmount:[0,2,1], cloudSpeed:[.20,2,1], returnBrightness:[0,2.3,1],
  returnAfterglow:[0,2.2,1], returnSeconds:[4,14,7.2],
});

export const defaultEffects = Object.freeze(Object.fromEntries(
  Object.entries(effectRanges).map(([key,range])=>[key,range[2]])));

export function validEffects(value) {
  return value!==null && typeof value==='object' && !Array.isArray(value)
    && Object.keys(value).length===Object.keys(effectRanges).length
    && Object.entries(effectRanges).every(([key,[min,max]])=>
      Object.hasOwn(value,key) && Number.isFinite(value[key]) && value[key]>=min && value[key]<=max);
}
