// Balloon chrome lettering: draws text as an inflated, iridescent shape and returns a canvas.
// text may hold "\n". px is the letter size; w limits the width. Transparent background.
function puff(text,px,w,seed){
  const lines=String(text).split('\n'),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),F='"Bagel Fat One","Chango","Arial Black",sans-serif';
  const meas=()=>{x.font=px+'px '+F;return Math.max(...lines.map(l=>x.measureText(l).width))};
  let m=meas();if(w&&m+px*.3>w){px=px*(w-px*.3)/m;m=meas()}
  const pad=Math.ceil(px*.14),lh=px*.94,W=c.width=Math.ceil(m+pad*2),H=c.height=Math.ceil(lh*lines.length+pad*2+px*.06);
  x.font=px+'px '+F;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';x.lineWidth=px*.045;
  lines.forEach((l,i)=>{const y=pad+px*.82+i*lh;x.strokeText(l,W/2,y);x.fillText(l,W/2,y)});
  const img=x.getImageData(0,0,W,H),d=img.data,n=W*H,INF=1e9,f=new Float32Array(n);
  for(let i=0;i<n;i++)f[i]=d[i*4+3]>127?INF:0;
  // exact distance to the edge (Felzenszwalb)
  const L=Math.max(W,H),g=new Float32Array(L),v=new Int32Array(L),z=new Float32Array(L+1);
  const pass=(o,s,len)=>{let k=0;for(let q=0;q<len;q++)g[q]=f[o+q*s];v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<len;q++){let t;do{const r=v[k];t=(g[q]+q*q-g[r]-r*r)/(2*q-2*r)}while(t<=z[k]&&--k>-1);k++;v[k]=q;z[k]=t;z[k+1]=INF}k=0;for(let q=0;q<len;q++){while(z[k+1]<q)k++;f[o+q*s]=(q-v[k])**2+g[v[k]]}};
  for(let i=0;i<W;i++)pass(i,W,H);for(let j=0;j<H;j++)pass(j*W,1,W);
  // inflate, then soften the ridges
  const R=px*.17,h=new Float32Array(n);for(let i=0;i<n;i++){const t=1-Math.min(Math.sqrt(f[i])/R,1);h[i]=f[i]?R*Math.sqrt(1-t*t):0}
  const blur=(a,r)=>{const b=new Float32Array(n);for(let y=0;y<H;y++){let s=0;for(let i=-r;i<W;i++){if(i+r<W)s+=a[y*W+i+r];if(i-r-1>=0)s-=a[y*W+i-r-1];if(i>=0)b[y*W+i]=s/(2*r+1)}}for(let i=0;i<W;i++){let s=0;for(let y=-r;y<H;y++){if(y+r<H)s+=b[(y+r)*W+i];if(y-r-1>=0)s-=b[(y-r-1)*W+i];if(y>=0)a[y*W+i]=s/(2*r+1)}}};
  const r=Math.max(1,Math.round(px*.022));blur(h,r);blur(h,r);blur(h,r);
  const P=[[255,246,226],[255,196,150],[250,140,150],[244,150,205],[186,140,240],[222,190,255],[255,214,226]],mix=t=>{t=(t%1+1)%1*P.length;const a=t|0,b=(a+1)%P.length,k=t-a,s=k*k*(3-2*k);return[0,1,2].map(i=>P[a][i]+(P[b][i]-P[a][i])*s)};
  const S=seed||0,U=px*.9;
  for(let y=1;y<H-1;y++)for(let i=1;i<W-1;i++){const o=y*W+i,a=d[o*4+3];if(!a)continue;
    let nx=(h[o-1]-h[o+1])*1.15,ny=(h[o-W]-h[o+W])*1.15;const q=1/Math.hypot(nx,ny,1);nx*=q;ny*=q;const nz=q,u=i/U,t=y/U;
    const band=.55*ny+.32*nx+.16*Math.sin(3.1*u+2.2*ny+S)+.12*Math.sin(4.3*t-2.6*nx+1.7*u+S)+.42*nz;
    let c3=mix(band*1.25+.08);
    const rim=Math.max(0,1-nz*1.75),shade=.80+.24*Math.max(0,-.35*nx-.6*ny+.72*nz);
    const s1=Math.max(0,-.42*nx-.62*ny+.66*nz)**26,s2=Math.max(0,.5*nx+.58*ny+.64*nz)**22*.55,streak=Math.max(0,Math.sin(9*band+5*ny+S))**14*.45,l=Math.min(1,s1+s2+streak);
    for(let k=0;k<3;k++){let e=c3[k]*shade;e+=([214,92,108][k]-e)*Math.min(.85,rim*rim*1.5);d[o*4+k]=e+(([255,252,244][k])-e)*l}
  }
  x.putImageData(img,0,0);return c}
