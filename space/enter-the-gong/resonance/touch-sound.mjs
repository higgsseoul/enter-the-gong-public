// The figure speaks to the gong here and hears it back. The page fills these in once sound exists.
export const gongVoice={
 ready:()=>false,          // the gong may sound right now
 strike(){},               // (position 0..1, {power, rate, hz, short, rough, deep})
 hum(){},                  // 0..1, the body of the gong heard from close by
 level:()=>0               // how loud the gong is ringing, 0..1
};
