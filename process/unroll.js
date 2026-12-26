// Opens one sheet of the rehearsal film: forty-eight pictures, each with its light above and its colour and direction of movement below. Runs beside the page so the picture never stops.
(()=>{const W=416,H=304,w=104,h=76,N=48;let c;
 self.unroll=image=>{
  c??=typeof OffscreenCanvas==='undefined'?Object.assign(document.createElement('canvas'),{width:W*8,height:380*6}):new OffscreenCanvas(W*8,380*6);
  const g=self.pen??=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);const d=new Uint32Array(g.getImageData(0,0,W*8,380*6).data.buffer),light=new Uint8Array(W*H*N),rest=new Uint8Array(w*h*4*N);
  for(let i=0,o=0;i<N;i++){const x=i%8*W,y=(i>>3)*380;for(let r=0;r<H;r++)for(let k=(y+r)*W*8+x,e=k+W;k<e;k++)light[o++]=d[k]&255}
  for(let i=0,o=0;i<N;i++){const x=i%8*W,y=(i>>3)*380+H;for(let r=0;r<h;r++)for(let q=0,k=(y+r)*W*8+x;q<w;q++,k++)for(let s=0;s<4;s++)rest[o++]=d[k+s*w]&255}
  return {light,rest};
 };
 if(typeof document==='undefined')onmessage=async e=>{try{const r=await fetch(e.data.url);if(!r.ok)throw Error(r.status);const b=await createImageBitmap(await r.blob()),o=unroll(b);b.close();postMessage({id:e.data.id,...o},[o.light.buffer,o.rest.buffer])}catch{postMessage({id:e.data.id,failed:true})}};
})();
