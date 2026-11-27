/* Concept pavilion, model coordinates in metres. Transparent 2D canvas projects a
   three-dimensional scene; meshes and marks are painter-sorted for each view. */
(function () {
  'use strict';
  const TAU = 2 * Math.PI;
  const bound = (v, a, b) => Math.max(a, Math.min(b, v));
  function noise(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const imagePaths = {
    archive: 'media/pavilion/pavilion-capture-screen.png',
    metalFinish: 'media/site/cubes/revision/mutant-base.webp',
    landscape: 'media/art/unreal-rose-landscape.webp',
    visual: 'media/art/layered-visual.webp',
    tracking: 'media/site/cubes/final/pink-rose.jpg',
    flower: 'media/pavilion/pink-rose-corolla.webp'
  };
  const earthTextures = new Map();
  // A salt pan in section. All drawing on this side belongs to the ground or
  // the underground storage organs growing from the central specimen.
  function mutantSoilTexture() {
    if (earthTextures.has('mineral')) return earthTextures.get('mineral');
    const sheet=document.createElement('canvas');
    sheet.width=1200; sheet.height=320;
    const g=sheet.getContext('2d'), rand=noise(27191), w=sheet.width, h=sheet.height;
    g.lineJoin='round'; g.lineCap='round';
    const colors=['#bda990','#9e8169','#b99b7b','#847265','#aaa294','#cec3a6','#8b8179','#aea08e'];
    const levels=[0,.065,.20,.39,.46,.64,.72,.88,1.2];
    function edge(k,x) {
      return h*levels[k]+(k?1:0)*(8*Math.sin(.007*x+k)+4*Math.sin(.021*x-k*.5)+2*Math.sin(.044*x+k));
    }
    for(let k=0;k<colors.length;k++) {
      g.fillStyle=colors[k]; g.beginPath(); g.moveTo(0,edge(k,0));
      for(let x=0;x<=w;x+=3) g.lineTo(x,edge(k,x));
      for(let x=w;x>=0;x-=3) g.lineTo(x,edge(k+1,x)+1);
      g.closePath();g.fill();
    }
    for(let i=0;i<34000;i++) {
      const x=rand()*w,y=rand()*h, s=.25+rand()**4*4.6;
      g.fillStyle=rand()<.42?'rgba(240,230,196,.28)':'rgba(68,53,51,.23)';
      g.beginPath();g.ellipse(x,y,s,s*(.2+rand()*.45),rand()*.55-.21,0,TAU);g.fill();
    }
    // Salt follows tiny fissures, with larger fault lines thinning down into the clay.
    function fault(x,y,length,lean,thickness) {
      g.beginPath();g.moveTo(x,y);
      const step=length/9;
      for(let i=0;i<9;i++) { x+=lean*step+(rand()-.5)*12;y+=step;g.lineTo(x,y); }
      g.lineWidth=thickness;g.strokeStyle='rgba(95,70,61,.75)';g.stroke();
      g.save();g.translate(1.3,0);g.lineWidth=thickness*.42;g.strokeStyle='#d9c9a4';g.stroke();g.restore();
    }
    for(let i=0;i<29;i++)fault(rand()*w,rand()*26,18+rand()**2*130,rand()*.8-.4,.9+rand()*2);
    for(let i=0;i<27;i++) {
      const x=rand()*w,y=edge(5,x)+rand()*10, s=4+rand()**2*20;
      g.fillStyle='rgba(228,218,183,.65)';g.beginPath();g.moveTo(x,y);
      g.lineTo(x+s*.72,y-s*.22);g.lineTo(x+s,y-s*.10);g.lineTo(x+s*.27,y+s*.07);g.fill();
    }
    // Sweep an irregular, swollen taproot along knots in x, y and radius.
    // The narrow neck, scaly scars and attenuated ends give each lobe volume.
    function tuber(knots, tone) {
      const centers=[];
      for(let j=0;j<knots.length-1;j++){
        const a=knots[Math.max(0,j-1)],b=knots[j],c=knots[j+1],d=knots[Math.min(j+2,knots.length-1)];
        for(let k=0;k<14;k++){
          const t=k/14,t2=t*t,t3=t2*t;
          centers.push(b.map((v,i)=>.5*((2*v)+(-a[i]+c[i])*t+(2*a[i]-5*v+4*c[i]-d[i])*t2+(-a[i]+3*v-3*c[i]+d[i])*t3)));
        }
      }
      centers.push(knots[knots.length-1]);
      const phase=rand()*TAU;
      const strip=centers.map(([x,y,r],i)=>{
        const p=centers[Math.max(0,i-1)],n=centers[Math.min(centers.length-1,i+1)];
        const dx=n[0]-p[0],dy=n[1]-p[1],m=Math.hypot(dx,dy)||1;
        const radius=Math.max(.5,r)*(1+.055*Math.sin(i*.63+phase)+.034*Math.sin(i*1.68));
        return {x,y,r:radius,nx:-dy/m,ny:dx/m};
      });
      const point=(p,q)=>[p.x+p.nx*p.r*q,p.y+p.ny*p.r*q];
      const shape=new Path2D();
      strip.forEach((p,i)=>shape[i?'lineTo':'moveTo'](...point(p,-1)));
      for(let i=strip.length-1;i>=0;i--)shape.lineTo(...point(strip[i],1));
      shape.closePath();
      g.save();g.translate(2,4);g.fillStyle='rgba(52,42,40,.53)';g.fill(shape);g.restore();
      g.save();g.clip(shape);
      const [deep,mid,light]=tone;
      const rgb=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
      for(let j=0;j<28;j++) {
        const q=-1+j/14, q2=q+1/14+.008;
        const path=new Path2D();
        strip.forEach((p,i)=>path[i?'lineTo':'moveTo'](...point(p,q)));
        for(let i=strip.length-1;i>=0;i--)path.lineTo(...point(strip[i],q2));
        path.closePath();
        const ridge=Math.max(0,1-Math.abs(q+.33)/1.34);
        g.fillStyle=ridge<.62?rgb(deep,mid,ridge/.62):rgb(mid,light,(ridge-.62)/.38);g.fill(path);
      }
      // Broken longitudinal folds and small lenticels embedded in the skin.
      for(let j=0;j<15;j++){
        const k=-.9+j*.127,start=1+Math.floor(rand()*14),stop=strip.length-1-Math.floor(rand()*15);
        g.beginPath();
        for(let i=start;i<=stop;i++){
          const p=strip[i], q=k+.055*Math.sin(phase+i*.11+j);
          const [x,y]=point(p,q);if(i===start)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.strokeStyle=j%3?'rgba(45,32,41,.23)':'rgba(216,179,151,.38)';
        g.lineWidth=.65+rand()*.8;g.stroke();
      }
      const specks=Math.round(strip.reduce((sum,p)=>sum+p.r,0)/5);
      for(let i=0;i<specks;i++){
        const p=strip[Math.floor(rand()*strip.length)], q=rand()*2-1,[x,y]=point(p,q);
        g.fillStyle=rand()>.48?'rgba(234,196,164,.37)':'rgba(46,30,38,.4)';
        g.beginPath();g.ellipse(x,y,.4+rand()**3*3,.5+rand(),rand()*2,0,TAU);g.fill();
      }
      for(let i=5;i<strip.length-4;i+=7+Math.floor(rand()*5)) {
        const p=strip[i],q=rand()*1.35-.7, [x,y]=point(p,q),[x1,y1]=point(p,q+.25);
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x1)*.5+2,(y+y1)*.5+2,x1,y1);
        g.strokeStyle='rgba(51,37,38,.56)';g.lineWidth=1.3;g.stroke();
      }
      g.restore();
    }
    const bruised=[[54,38,39],[109,70,61],[169,125,100]];
    const mauve=[[56,43,51],[118,76,82],[172,134,119]];
    const grey=[[49,45,43],[102,88,77],[164,146,122]];
    // The trunk at mid-span forks beneath a salt crust; the largest
    // storage lobes turn back upon themselves and taper to hair roots.
    tuber([[615,-25,15],[589,38,22],[503,102,31],[444,192,25],[461,257,10],[429,294,2],[401,309,.4]],grey);
    tuber([[577,46,9],[475,85,17],[357,65,29],[284,94,37],[201,124,17],[118,97,7],[56,103,1],[17,123,.4]],bruised);
    tuber([[488,88,4],[430,152,14],[367,210,34],[302,243,39],[233,232,13],[197,260,4],[148,279,.5]],mauve);
    tuber([[599,-18,19],[635,46,24],[707,86,18],[761,155,33],[825,215,37],[898,209,12],[944,236,2],[983,246,.4]],bruised);
    tuber([[711,86,9],[821,100,18],[891,70,29],[951,57,34],[1026,84,15],[1107,113,5],[1170,95,1]],grey);
    tuber([[1020,83,6],[1050,134,16],[1099,173,26],[1146,185,15],[1173,225,5],[1195,238,.5]],mauve);
    tuber([[306,96,6],[233,72,14],[172,56,19],[121,66,11],[85,58,2],[62,37,.4]],mauve);
    tuber([[605,-29,33],[598,14,33],[567,61,25],[550,95,15],[508,119,6],[481,142,1]],bruised);
    tuber([[761,151,7],[756,203,18],[714,227,22],[691,253,7],[707,286,1]],grey);
    earthTextures.set('mineral',sheet);
    return sheet;
  }
  // A continuous section of loam, fine sediment and mineral aggregate. Root
  // branches are drawn into the same material as the strata on both glass faces.
  function earthTexture(mineral) {
    if(mineral) return mutantSoilTexture();
    const key='loam';
    if (earthTextures.has(key)) return earthTextures.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 1000; canvas.height = 220;
    const g = canvas.getContext('2d'), r = noise(294);
    const palette =
      ['#30251f','#49382e','#5c4837','#70533c','#4c3b30','#a0876d','#6d5a49'];
    const bounds = [0,.15,.34,.48,.66,.83,.92,1.1];
    function seam(layer,x) {
      if (!layer) return 0;
      return bounds[layer]*canvas.height + 4*Math.sin(x*.011+layer)+4*Math.sin(x*.021+.83*layer)+2*Math.cos(x*.039+layer);
    }
    for(let k=0;k<palette.length;k++) {
      g.beginPath();
      for(let x=0;x<=1000;x+=4) {const y=seam(k,x); if(!x) g.moveTo(x,y); else g.lineTo(x,y);}
      for(let x=1000;x>=0;x-=4) g.lineTo(x,seam(k+1,x)+1.5);
      g.closePath(); g.fillStyle=palette[k]; g.fill();
    }
    for(let i=0;i<17000;i++) {
      const x=r()*1000,y=r()*220,radius=.25+(r()**3)*2.9;
      g.fillStyle=r()>.48?'rgba(218,193,158,'+(.07+.25*r())+')':'rgba(24,19,21,'+(.13+.27*r())+')';
      g.beginPath();g.ellipse(x,y,radius,radius*(.25+.65*r()),r()*.75,0,TAU);g.fill();
    }
    function root(x,y,steps,spread,depth) {
      const width=Math.max(.43,1.45-depth*.33), bend=(r()-.5)*7;
      g.beginPath();g.moveTo(x,y);
      const forks=[];
      for(let j=0;j<steps;j++) {
        const nx=x+bend+(r()-.5)*spread,ny=y+3+r()*6;
        g.quadraticCurveTo(x+(r()-.5)*3,(y+ny)*.5,nx,ny);x=nx;y=ny;
        if(depth<2 && j>1 && j<steps-2 && r()<.23) forks.push([x,y]);
      }
      g.lineWidth=width;g.strokeStyle='rgba(210,179,137,.74)';g.stroke();
      for(const fork of forks) root(fork[0],fork[1],Math.ceil(steps*.44),spread*1.3,depth+1);
    }
    for(let i=0;i<12;i++) root(30+i*85+r()*25,-3,8+Math.floor(r()*15),9,0);
    // The viewing face is a physical section. Looms, individual wires and roots
    // meet the same header pins, so the connections remain legible in close-up.
    const signal=['#a57c74','#9a9175','#aa879e','#657e7f','#958485'];
    function trace(curve,colour,width) {
      g.lineWidth=width;g.strokeStyle=colour;g.stroke(curve);
    }
    function insulated(curve,width,colour) {
      trace(curve,'rgba(12,10,14,.80)',width+2.2);
      trace(curve,colour,width);
      g.save();g.translate(-.35,-.7);trace(curve,'rgba(224,220,211,.34)',Math.max(.6,width*.2));g.restore();
    }
    function path(x,y) {const curve=new Path2D();curve.moveTo(x,y);return curve;}
    g.lineCap='round';g.lineJoin='round';
    // Independently bending conductors tied to a darker jacketed trunk.
    const harness=[];
    for(let k=0;k<8;k++) {
      const y=49+k*2.7+(k%3)*7;
      const segments=[
        [[-8,y],[98,y-27],[102,162+k*2],[235,145+k*2]],
        [[235,145+k*2],[340,142+k*1.7],[333,78+k*2],[460,114+k*2]],
        [[460,114+k*2],[590,161+k],[633,116+k],[735,101+k*2]],
        [[735,101+k*2],[848,86+k*2],[872,y+59],[1008,y+9]]
      ];
      const cable=path(-8,y);
      for(const [,a,b,c] of segments)cable.bezierCurveTo(...a,...b,...c);
      insulated(cable,k<2?4.1:1.7,k<2?'#39363b':signal[k%signal.length]);
      harness.push(segments);
    }
    function loomAt(x,k) {
      const seg=harness[k].find(points=>points[3][0]>=x)||harness[k][3];
      let lo=0,hi=1;
      const bez=(t,axis)=>seg[0][axis]*(1-t)**3+3*seg[1][axis]*t*(1-t)**2+
        3*seg[2][axis]*t*t*(1-t)+seg[3][axis]*t**3;
      for(let step=0;step<12;step++){const mid=(lo+hi)/2;if(bez(mid,0)<x)lo=mid;else hi=mid;}
      return [bez((lo+hi)/2,0),bez((lo+hi)/2,1)];
    }
    // The boards have a plated edge, copper tracks, soldered headers, IC
    // packages and mounting holes, all in the same scale as the adjacent roots.
    function board(x,y,angle,length,boardHeight,index) {
      g.save();g.translate(x,y);g.rotate(angle);
      const bw=length,bh=boardHeight, left=-bw/2, top=-bh/2;
      for(let k=0;k<5;k++){
        const pinY=top+7+k*(bh-14)/4;
        const lead=path(left+2,pinY);
        lead.bezierCurveTo(left-16,pinY+3,left-32,20-k*3,left-48,5+k*1.8);
        const [jx,jy]=loomAt(Math.max(-5,x-99+k*2),k+1);
        const bx=(jx-x)*Math.cos(angle)+(jy-y)*Math.sin(angle);
        const by=-(jx-x)*Math.sin(angle)+(jy-y)*Math.cos(angle);
        lead.bezierCurveTo(left-64,5+k*2,bx+8,by+1.4,bx,by);
        insulated(lead,k%3===0?2.7:1.5,k%2?signal[(k+index)%signal.length]:'#3e4142');
      }
      g.fillStyle='rgba(19,15,19,.75)';g.fillRect(left+2,top+3,bw,bh);
      g.fillStyle='#a59e7c';g.fillRect(left,top,bw,bh);
      g.fillStyle=['#226044','#3e5643','#283a3e','#38674e'][index%4];g.fillRect(left+1.3,top+1.3,bw-2.6,bh-2.6);
      for(let j=0;j<9;j++){
        const off=(j-4)*1.43, lane=top+4+j*(bh-8)/8;
        const route=path(left+6,lane);
        route.lineTo(-bw*.29+off,lane);route.lineTo(-bw*.20+off,off);route.lineTo(bw*.16,off);
        route.lineTo(bw*.29+off,lane);route.lineTo(bw*.41,lane);
        trace(route,j%3===0?'#b4a869':'#699480',.85);
      }
      function chip(cx,cy,cw,ch) {
        g.fillStyle='#d3c9ac';
        for(let i=0;i<6;i++){
          const off=cx-cw*.38+i*cw*.15;
          g.fillRect(off,cy-ch*.5-2.1,1.1,ch+4.2);
        }
        g.fillStyle='#181d20';g.fillRect(cx-cw*.5,cy-ch*.5,cw,ch);
        g.strokeStyle='#568075';g.lineWidth=.7;g.strokeRect(cx-cw*.5+.7,cy-ch*.5+.7,cw-1.4,ch-1.4);
        g.fillStyle='#c7bfb2';g.fillRect(cx-cw*.30,cy-ch*.23,1.5,1.4);
      }
      chip(-bw*.12,0,bw*.22,bh*.34);chip(bw*.17,bh*.12,bw*.135,bh*.21);
      for(let j=0;j<6;j++){
        const xx=left+bw*.13+j*3.25;
        g.fillStyle='#a39c80';g.fillRect(xx,top+3.8,2.1,3.3);
        g.fillStyle='#282d30';g.fillRect(xx,top+4.8,2.1,1.5);
      }
      g.fillStyle='#272d2b';g.fillRect(left+1.7,top+5,4,bh-10);
      for(let j=0;j<5;j++){
        const yy=top+7+j*(bh-14)/4;
        g.fillStyle='#d7b885';g.fillRect(left+1,yy-1,5,1.9);
      }
      for(const xx of [left+4,bw*.5-4])for(const yy of [top+3.8,bh*.5-3.8]){
        g.beginPath();g.arc(xx,yy,1.7,0,TAU);g.fillStyle='#ccc19f';g.fill();
        g.beginPath();g.arc(xx,yy,.74,0,TAU);g.fillStyle='#342c29';g.fill();
      }
      g.fillStyle='#abb3aa';g.fillRect(bw*.29,top+3.8,bw*.12,4);
      g.fillStyle='#5d635e';g.fillRect(bw*.29+.7,top+4.3,bw*.12-1.4,1.5);
      for(let row=0;row<2;row++)for(let col=0;col<4;col++){
        const xx=-bw*.13+col*3,yy=bh*.27+row*2.4;
        g.fillStyle='#c8ba88';g.fillRect(xx,yy,1.7,1.45);
        g.fillStyle='#473e35';g.fillRect(xx+.55,yy+.4,.6,.6);
      }
      const tap=path(left-23,top-49);
      tap.bezierCurveTo(left-22,top-25,left-8,top-34,left-9,top-19);
      tap.bezierCurveTo(left-11,top-9,left+12,top-6,left+6,top+2);
      tap.bezierCurveTo(left-2,top+11,left+8,top+11,left+3,top+17);
      trace(tap,'#51402e',4.2);trace(tap,'#c7a984',2.4);
      const cap=path(left-7,top-16);
      cap.bezierCurveTo(left+8,top-16,left+6,top-3,left+19,top-1);
      cap.bezierCurveTo(left+25,top+2,left+21,top+8,left+28,top+11);
      trace(cap,'#cdb08a',1.25);
      const hair=path(left+6,top+1);
      hair.bezierCurveTo(left+2,top+10,left-6,top+8,left-7,top+13);
      hair.bezierCurveTo(left-7,top+18,left-18,top+18,left-23,top+24);
      trace(hair,'#b99d7e',1.05);
      // A woody parent root turns over the laminate edge. Smaller roots fork
      // from that exact contact and creep across the package and back into soil.
      const woody=path(bw*.08,-bh*.5-57);
      woody.bezierCurveTo(bw*.04,-bh*.5-32,bw*.26,-bh*.5-37,bw*.25,-bh*.5-17);
      woody.bezierCurveTo(bw*.25,-bh*.5-4,bw*.44,-bh*.5-7,bw*.40,-bh*.5+1);
      woody.bezierCurveTo(bw*.34,-bh*.5+11,bw*.48,-2,bw*.52,5);
      woody.bezierCurveTo(bw*.56,14,bw*.48,17,bw*.65,30);
      trace(woody,'#4b3d36',3.5);trace(woody,'#b99a7e',1.75);
      const tendril=path(bw*.40,-bh*.5+1);
      tendril.bezierCurveTo(bw*.32,-bh*.5+5,bw*.32,-2,bw*.19,-3);
      tendril.bezierCurveTo(bw*.09,-5,bw*.12,4,bw*.03,5);
      trace(tendril,'#cfb49b',1);
      for(const [xx,yy] of [[bw*.08,-bh*.5-56],[bw*.43,-2],[bw*.57,21]]){
        root(xx,yy,5+Math.floor(r()*3),5,1);
      }
      g.restore();
    }
    const positions=[[105,72,-.12],[301,148,.12],[520,76,-.09],[722,137,.15],[930,90,-.10]];
    positions.forEach(([x,y,angle],i)=>board(x,y,angle,76+r()*20,33+r()*11,i));
    earthTextures.set(key,canvas);
    return canvas;
  }
  // Recover the striation of the artist-approved mutant directly from small
  // material samples. Each transparent tile adds only the original relief.
  function mutantFinishTiles(image) {
    const crops={bark:[.492,.834,.091,.148],plate:[.57,.33,.16,.129],conduit:[.388,.276,.131,.112]};
    const tiles={};
    for(const [name,[x,y,w,h]] of Object.entries(crops)) {
      const tile=document.createElement('canvas');
      tile.width=96;tile.height=96;
      const brush=tile.getContext('2d');
      brush.drawImage(image,image.width*x,image.height*y,image.width*w,image.height*h,0,0,96,96);
      const bits=brush.getImageData(0,0,96,96), d=bits.data;
      const values=[];
      for(let i=0;i<d.length;i+=4) values.push(.32*d[i]+.57*d[i+1]+.11*d[i+2]);
      const mean=values.reduce((sum,v)=>sum+v,0)/values.length;
      const deviation=values.reduce((sum,v)=>sum+Math.abs(v-mean),0)/values.length;
      values.forEach((v,j)=>{
        const i=j*4,t=bound((v-mean)/Math.max(20,2.15*deviation),-1,1);
        d[i]=t>0?225:37;d[i+1]=t>0?206:27;d[i+2]=t>0?197:33;d[i+3]=Math.round(Math.abs(t)*118);
      });
      brush.putImageData(bits,0,0);tiles[name]=tile;
    }
    return tiles;
  }

  function paintMutantFinish(ctx,pts,finish,tiles) {
    if(!tiles)return;
    const [name,u,v,du,dv]=finish;
    const [a,b,c,d]=pts;
    const ux=(d[0]-a[0]+c[0]-b[0])*.5, uy=(d[1]-a[1]+c[1]-b[1])*.5;
    const vx=(b[0]-a[0]+c[0]-d[0])*.5, vy=(b[1]-a[1]+c[1]-d[1])*.5;
    if(Math.abs(ux*vy-uy*vx)<12)return;
    if(finish.length>5) {
      const lo=pts[finish[5]],hi=pts[finish[6]];
      const blend=ctx.createLinearGradient(lo[0],lo[1],hi[0],hi[1]);
      blend.addColorStop(0,finish[7]);blend.addColorStop(1,finish[8]);ctx.fillStyle=blend;ctx.fill();
    }
    const ox=(a[0]+b[0]+c[0]+d[0])*.25-(ux+vx)*.5, oy=(a[1]+b[1]+c[1]+d[1])*.25-(uy+vy)*.5;
    ctx.save();ctx.clip();ctx.transform(ux,uy,vx,vy,ox,oy);
    ctx.drawImage(tiles[name],-u/du,-v/dv,1/du,1/dv);ctx.restore();
  }

  function build(layout) {
    const floor = [], objects = [], glass = [], wall = [], insideDisplay = [], outsideDisplay = [];
    const specimens=[], metalSpecimens=[], cablePickups=[];
    const floorLight=[], ceilingLight=[], screenShell=[], overheadScreen=[];
    const soilHeight=.60;
    let laptopPort=null, localPort=null;
    let layer = floor;
    const rng = noise(957);
    function face(points, fill, stroke, weight = .009) {
      layer.push({ kind: 'face', points, fill, stroke, weight });
    }
    function stroke(points, color, weight = .012) {
      layer.push({ kind: 'stroke', points, stroke: color, weight });
    }
    function imagePlane(points,asset,fill,crop=[0,0,1,1]) {
      layer.push({kind:'image',points,asset,fill,crop});
    }
    function dot(point, size, color, type = 'dot', seed = 0) {
      layer.push({ kind: type, points: [point], size, fill: color, seed });
    }
    function box(x,y,z,w,h,d,colors) {
      const l=x-w/2, r=x+w/2, f=z+d/2, b=z-d/2, t=y+h;
      const points = [
        [[l,y,f],[r,y,f],[r,t,f],[l,t,f]],
        [[r,y,b],[l,y,b],[l,t,b],[r,t,b]],
        [[r,y,f],[r,y,b],[r,t,b],[r,t,f]],
        [[l,y,b],[l,y,f],[l,t,f],[l,t,b]],
        [[l,t,f],[r,t,f],[r,t,b],[l,t,b]]
      ];
      points.forEach((p,i) => face(p, colors[i]));
    }
    const stone = ['#777174','#888283','#5f5a5f','#706b6e','#a6a1a0'];
    box(0,-.14,0,6.12,.14,3.12,stone);
    layer=objects;

    function saltSurface(x,z,w,d,height) {
      const r=noise(6291),rows=Math.max(2,Math.ceil(d/.13)),cols=Math.max(2,Math.ceil(w/.17));
      const cells=[];
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)
        cells.push([x-w/2+(i+.16+r()*.68)*w/cols,z-d/2+(j+.15+r()*.7)*d/rows]);
      const hues=['#bbac96','#afa290','#c6b8a0','#b9ad9c','#a89c8b','#ccc0a7','#c4b8a7'];
      for(const p of cells) {
        let poly=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
        for(const q of cells) {
          if(q===p || Math.abs(q[0]-p[0])>w/cols*3 || Math.abs(q[1]-p[1])>d/rows*3)continue;
          const nx=q[0]-p[0],nz=q[1]-p[1],cut=(q[0]**2+q[1]**2-p[0]**2-p[1]**2)*.5;
          const clipped=[];
          poly.forEach((a,i)=>{
            const b=poly[(i+1)%poly.length];
            const aDist=a[0]*nx+a[1]*nz-cut,bDist=b[0]*nx+b[1]*nz-cut;
            if(aDist<=0)clipped.push(a);
            if((aDist<0)!==(bDist<0)){
              const t=aDist/(aDist-bDist);
              clipped.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
            }
          });
          poly=clipped;
        }
        if(poly.length<3)continue;
        const lip=poly.map(([a,b])=>[p[0]+.981*(a-p[0]),height+.001,p[1]+.981*(b-p[1])]);
        face(lip,hues[Math.floor(r()*hues.length)],'#8d8173',.0015);
        if(r()<.43)stroke(lip.slice(0,2),'#dbceb3',.003);
      }
    }
    function rootShoulders(x,z,w,d,h) {
      // Exposed shoulders lead from the trunk into the bed at the front
      // and back of the section. Their lower lobes reappear behind glass.
      const collarX=bound(x,-w*.36,w*.36),collarZ=bound(z,-d*.47,d*.47);
      const shades=['#655049','#836457','#a1846b','#866b5e','#674e4c','#553e40','#614b47'];
      for(const [arm,[along,side]] of [[-.40,-1],[-.20,1],[.35,1],[.20,-1]].entries()){
        const rings=[];
        for(let i=0;i<=16;i++){
          const t=i/16, phase=arm*1.76;
          const dx=along*w*(.65*t+.35*t*t);
          const pz=collarZ*(1-t)+side*d*.45*t;
          const y=h+.09*(1-t)+.042*Math.sin(Math.PI*t*1.8+phase)*Math.sin(Math.PI*t)-.043*t;
          const radius=Math.min(w*.12,d*.23,.081)*((1-t)*.56+.79*Math.sin(Math.PI*t)**1.8+.035);
          const ring=[];
          for(let j=0;j<7;j++){
            const a=j*TAU/7+.28*Math.sin(t*3+phase),rib=1+.08*Math.sin(3*a+6*t);
            ring.push([collarX+dx,y+Math.cos(a)*radius*rib,pz+Math.sin(a)*radius*rib]);
          }
          rings.push(ring);
        }
        for(let i=0;i<16;i++)for(let j=0;j<7;j++) {
          const k=(j+1)%7;
          face([rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k]],shades[(j+arm)%7]);
        }
        for(const j of [1,3])stroke(rings.map(r=>r[j]),'#ab8c73',.0018);
      }
    }
    function bed(x,z,w,d,h,mineral) {
      const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;
      const sides=[[[l,f],[r,f]], [[r,b],[l,b]], [[r,f],[r,b]], [[l,b],[l,f]]];
      for(const [[ax,az],[bx,bz]] of sides) {
        const length=Math.hypot(bx-ax,bz-az), textureLength=mineral?w:2.80;
        const at=(t,y)=>[ax+t*(bx-ax),y,az+t*(bz-az)];
        // Work in metres so even the narrow end faces show boards at the
        // same scale. Break strips both for sorting and at material repeats.
        for(let repeat=0;repeat<length;repeat+=textureLength){
          const span=Math.min(length-repeat,textureLength);
          const strips=Math.ceil(span/.36);
          for(let i=0;i<strips;i++){
            const low=span*i/strips,high=span*(i+1)/strips;
            const u=(repeat+low)/length,v=(repeat+high)/length;
            imagePlane([at(u,h),at(v,h),at(v,0),at(u,0)],mineral?'mineral':'loam',
              mineral?'#a8927e':'#624f41',[low/textureLength,0,(high-low)/textureLength,1]);
          }
        }
      }
      if(mineral){saltSurface(x,z,w,d,h);return;}
      const topStrips=Math.max(1,Math.ceil(w/.30));
      for(let i=0;i<topStrips;i++){
        const a=l+w*i/topStrips,c=l+w*(i+1)/topStrips;
        face([[a,h,b],[c,h,b],[c,h,f],[a,h,f]],'#392d27');
      }
      for(let i=0;i<w*d*100;i++) {
        dot([l+rng()*w,h+.002,b+rng()*d],.0015+rng()*.007,'#775c43');
      }
    }
    function specimenTag(p,number,seed) {
      layer.push({kind:'tag',points:[p],number,seed,size:.125,fill:'#ece4d6'});
    }
    function instrumentBed(id,item) {
      // Build in metres, in the bed's own frame; one sample, one port and one
      // identification tag at every station. The earth keeps its exact footprint.
      const angle=item.angle*Math.PI/180,c=Math.cos(angle),n=Math.sin(angle);
      const at=(x,y,z)=>[item.x-layout.shell.w/2+x*c-z*n,y,item.z-layout.shell.d/2+x*n+z*c];
      layer=[];
      const soil=soilHeight, axial=item.w, depth=item.d;
      bed(0,0,axial,depth,soil,false);
      const samples=window.pavilionRoseSpecimens(id,axial);
      const columns=samples.length/2;
      const span=Math.max(.12,item.h-soil);
      const upperTip=soil+span*.95, lowerTip=soil+span*.42;
      const bloomSize=Math.min(.107,axial/columns*.37,depth*.245,span*.12);
      for(const {u,row,number} of samples) {
        const seed=Number(number),phase=seed*2.399963;
        const x=(u-.5)*axial,z=0;
        const start=row ? lowerTip+Math.min(.19,span*.15) : soil;
        const rise=(row?upperTip:lowerTip)-start;
        const atStem=t=>[x,start+t*rise,z];
        if(row) {
          // A slim clear sleeve suspends the second stem. Both flowers
          // keep a common vertical axis with air between the two specimens.
          const a=atStem(0),b=atStem(.39);
          for(const dx of [-.011,.011]) stroke([[x+dx,a[1],z],[x+dx,b[1],z]],'rgba(191,210,208,.65)',.0024);
          stroke([[x-.011,a[1],z],[x+.011,a[1],z]],'#9caaa6',.002);
        }
        const tip=atStem(1), lower=atStem(.4), middle=atStem(.58);
        stroke([atStem(0),atStem(.24),lower,atStem(.73),tip],'#566346',.008);
        stroke([atStem(0),atStem(.24),lower],'#60694c',.010);
        stroke([atStem(.03),atStem(.38),atStem(.66)],'#879077',.0026);
        for(let j=0;j<2;j++) {
          const st=atStem(.32+j*.20+.042*Math.sin(phase+j)), side=(j?1:-1)*(seed%3?-1:1);
          const le=Math.min(.102,axial/columns*.34)*(.88+.20*Math.sin(phase+j));
          const leafTilt=.76+.40*Math.cos(phase+j*1.4);
          const [a,b,t]=st;
          const point=(k,r,v)=>[a+side*le*k,b+r*leafTilt,t+v+.025*Math.cos(phase+j)*k];
          stroke([st,point(.24,.023,.018)],'#465741',.007);
          function leafAt(u,v) {
            const crown=Math.sin(Math.PI*u), ripple=1-.10*(Math.round(u*11)%2);
            const width=crown*le*.26*ripple;
            return [a+side*(le*(.20+1.2*u)-v*width*.25),
              b+.018+(.088*u+.023*crown)*leafTilt+v*width,t+.014+u*.018+v*width*.47];
          }
          const rib=[],left=[],right=[];
          for(let k=0;k<=10;k++) {
            const u=k/10;rib.push(leafAt(u,0));left.push(leafAt(u,-1));right.push(leafAt(u,1));
          }
          face(rib.concat(left.reverse()),j?'#687655':'#596d50');
          face(rib.concat(right.reverse()),j?'#526447':'#42583f');
          stroke(rib,'#94a07a',.0024);
          for(const u of [.3,.45,.6,.75]) {
            stroke([leafAt(u,0),leafAt(u+.098,.74)],'#7d896c',.0015);
            stroke([leafAt(u,0),leafAt(u+.10,-.74)],'#7c8b68',.0015);
          }
        }
        // Galvanic pickup touches the stem just below its calyx. Multiple
        // hairline conductors leave this same connector and go straight up.
        const offset=Math.min(.085,axial/columns*.25);
        const attachment=[tip[0]+(row?-offset*.55:offset),tip[1]-.013,tip[2]-.025];
        stroke([[tip[0]-.009,tip[1]-.013,tip[2]],attachment],'#aa8e90',.004);
        stroke([[tip[0]-.019,tip[1]-.014,tip[2]],[tip[0]+.013,tip[1]-.009,tip[2]]],'#ae8b85',.005);
        layer.push({kind:'rose',points:[tip],size:bloomSize,seed,fill:'#d691ab'});
        const ring=[middle[0]+.014,middle[1]+.003,middle[2]];
        const tag=[middle[0]+.071,middle[1]-.032,middle[2]+.025];
        stroke([middle,ring,tag],'#bda898',.003);
        specimenTag(tag,number,seed);
        specimens.push({point:at(...tip),soil,upperTip,angle,number,id,row});
        cablePickups.push({point:at(...attachment),seed});
      }
      for(const mark of layer) objects.push({...mark,bedId:id,points:mark.points.map(p=>at(...p))});
    }
    function mutant(x,z,scale,bedWidth) {
      const soil=.36;
      const position=([px,py,pz])=>[x+px*scale,soil+py*scale,z+pz*scale];
      const add=(a,b)=>a.map((v,i)=>v+b[i]);
      const sub=(a,b)=>a.map((v,i)=>v-b[i]);
      const mul=(a,k)=>a.map(v=>v*k);
      const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
      const unit=a=>mul(a,1/(Math.hypot(...a)||1));
      const bark=[110,98,97], shell=[143,123,126], inner=[112,91,96], horn=[177,160,157];
      // Light from above and slightly to the side picks out the folds in the metal.
      function shade(n,pigment,variation) {
        const diffuse=n[0]*-.51+n[1]*.75+n[2]*.42;
        const glint=Math.max(0,n[0]*-.58+n[1]*.42+n[2]*.70)**9;
        const reflection=Math.exp(-(((n[0]+.49*n[1]-.14)/.23)**2))*Math.max(0,n[1]+.32);
        const value=.68+.32*diffuse+variation;
        const rgb=pigment.map((channel,i)=>Math.round(bound(channel*value+(i===0?2:0)
          +57*glint+23*reflection,0,255)));
        return {colour:'rgb('+rgb.join(',')+')',level:rgb[0]};
      }
      function patch(points,pigment,variation=0,finish) {
        const n=unit(cross(sub(points[1],points[0]),sub(points[points.length-1],points[0])));
        face(points.map(position),shade(n,pigment,variation).colour);
        if(finish) layer[layer.length-1].finish=finish;
      }
      function line(points,colour,weight) { stroke(points.map(position),colour,weight*scale); }
      function skin(surface,rings,sides,pigment,variation=()=>0,material,repeatU=1) {
        function lightBand(i) {
          if(!material)return [];
          const t=bound(i/rings,.002,.998);
          return Array.from({length:sides+1},(_,j)=>{
            const q=bound(j/sides,.002,.998);
            const along=sub(surface(t+.002,q),surface(t-.002,q));
            const across=sub(surface(t,q+.002),surface(t,q-.002));
            return shade(unit(cross(along,across)),pigment,variation(i,j));
          });
        }
        let previous=Array.from({length:sides+1},(_,j)=>surface(0,j/sides)), lastLight=lightBand(0);
        for(let i=1;i<=rings;i++) {
          const band=Array.from({length:sides+1},(_,j)=>surface(i/rings,j/sides)), light=lightBand(i);
          for(let j=0;j<sides;j++) {
            const finish=material && [material, (j*repeatU/sides)%1, (i-1)/rings, repeatU/sides, 1/rings];
            if(finish) {
              const corners=[lastLight[j],light[j],light[j+1],lastLight[j+1]];
              let lo=0,hi=0;
              for(let k=1;k<4;k++) {
                if(corners[k].level<corners[lo].level)lo=k;
                if(corners[k].level>corners[hi].level)hi=k;
              }
              if(corners[hi].level-corners[lo].level>5) finish.push(lo,hi,corners[lo].colour,corners[hi].colour);
            }
            patch([previous[j],band[j],band[j+1],previous[j+1]],pigment,variation(i,j),finish);
          }
          previous=band;lastLight=light;
        }
      }
      function cubic(from,c1,c2,to,t) {
        const u=1-t;
        return from.map((p,i)=>u*u*u*p+3*u*u*t*c1[i]+3*u*t*t*c2[i]+t*t*t*to[i]);
      }
      // Build tapered horns and conduits with solid cross sections around a curved axis.
      function tube(path,radius,pigment,segments,sides,ribs=0) {
        const rings=[];
        for(let i=0;i<=segments;i++) {
          const t=i/segments, p=path(t);
          const direction=unit(sub(path(Math.min(1,t+.002)),path(Math.max(0,t-.002))));
          let side;
          if(i===0) side=unit(cross(Math.abs(direction[0])<.84?[1,0,0]:[0,0,1],direction));
          else side=unit(sub(rings[i-1].side,mul(direction,rings[i-1].side.reduce((s,v,k)=>s+v*direction[k],0))));
          const up=cross(side,direction), r=radius(t);
          const points=Array.from({length:sides},(_,j)=>{
            const a=j*TAU/sides;
            return add(p,add(mul(side,r*Math.cos(a)),mul(up,r*Math.sin(a))));
          });
          rings.push({side,points});
        }
        for(let i=0;i<segments;i++) {
          const shade=ribs?.032*Math.sin(i*2.4):0;
          for(let j=0;j<sides;j++) {
            const next=(j+1)%sides;
            patch([rings[i].points[j],rings[i+1].points[j],rings[i+1].points[next],rings[i].points[next]],pigment,shade, ribs ? ['conduit', j/sides, i/segments, 1/sides, 1/segments] : null);
          }
        }
      }
      function thorn(start,control,tip,width) {
        const shoulder=add(start,mul(sub(control,start),.31));
        tube(t=>cubic(start,shoulder,control,tip,t),t=>width*(1-t)**1.25+.0004,horn,4,5);
      }
      function trunk(t,a) {
        const flare=.149+.078*(1-t)**3+.099*t**3;
        const blade=.83+.17*Math.cos(7*a-5.1*t+.4*Math.sin(5*t));
        return [-.065*Math.sin(t*Math.PI)+.060*t+Math.cos(a)*flare*blade,
          1.29*t, .065*t+.021*Math.sin(t*5)+Math.sin(a)*flare*.83*blade];
      }
      skin((t,q)=>trunk(t,q*TAU),11,28,bark,(i,j)=>.02*Math.cos(j*Math.PI/2-i*.43),'bark',4);
      for(let i=0;i<7;i++) {
        for(const [offset,shade,weight] of [[0,'rgba(205,181,172,.78)',.005],[-.072,'rgba(48,38,42,.72)',.008],[.058,'rgba(156,135,132,.72)',.003]]) {
          for(let half=0;half<2;half++) {
            const lengths=Array.from({length:9},(_,k)=>(k/8+half)/2);
            const points=lengths.map(t=>trunk(t,(i*TAU+5.1*t-.4*Math.sin(5*t))/7+offset));
            line(points,shade,weight);
          }
        }
      }
      [[.15,-.3,.20],[.29,2,.24],[.52,-2.6,.16],[.65,.4,.23],[.77,2.5,.16]].forEach(([t,a,l])=>{
        const p=trunk(t,a), reach=(r,h)=>add(p,[Math.cos(a)*r,h,Math.sin(a)*r]);
        thorn(p,reach(l*.4,.12),reach(l,.19),.057);
      });

      // The bud leans into the aisle. Its mouth is visible in elevation, retaining
      // the thick overlapping plates around its back and underside in other views.
      function head([u,v,n]) { return [.06+u,1.32+.912*v+.410*n,.065-.410*v+.912*n]; }
      const polar=(a,r,n)=>head([Math.cos(a)*r,Math.sin(a)*r,n]);
      skin((t,q)=>{
        const lat=(t-.5)*Math.PI, a=q*TAU, r=Math.cos(lat);
        return head([.35*Math.cos(a)*r,.327*Math.sin(a)*r,.19*Math.sin(lat)]);
      },7,18,[90,66,78]);
      // Long recurved sepals continue the twisting trunk into the cheek of the bud.
      for(let j=0;j<6;j++) {
        const a=j*TAU/6+.13, phase=Math.sin(3.7*j);
        function sepal(t,s) {
          const side=2*s-1, angle=a+.64*t+.22*Math.sin(t*3);
          const r=.13+.22*t+.025*(1-side*side)*Math.sin(Math.PI*t);
          const w=.066*(.65*(1-t)+Math.sin(Math.PI*t)**.80);
          const ridge=(1-Math.abs(side))*.042*Math.sin(Math.PI*t);
          return [.04+Math.cos(angle)*(r+ridge)-Math.sin(angle)*w*side,
            .75+.70*t+.029*phase*t+.029*Math.sin(Math.PI*t),
            .048+Math.sin(angle)*(r+ridge)+Math.cos(angle)*w*side];
        }
        skin(sepal,7,4,[123,107,106],(i,k)=>.02*phase-.028*(k%3),'bark');
        line(Array.from({length:10},(_,i)=>sepal(i/9,.49)),'rgba(225,202,189,.80)',.004);
      }
      // Each whorl has a different pitch and overlap. The last third of each
      // broad petal folds into a narrow, recurved blade.
      for(const [tier,count,reach,depth,halfWidth] of [[0,8,.432,-.065,.120],[1,7,.357,.045,.120],[2,5,.245,.134,.091]]) {
        for(let i=0;i<count;i++) {
          const phase=i*2.39996+tier*.87;
          const angle=TAU*i/count+tier*.41+.055*Math.sin(phase);
          const len=reach*(1+.08*Math.sin(phase+.8));
          function petal(t,s) {
            const bend=angle-.41+.69*t+.27*Math.sin(Math.PI*t)+.27*Math.sin(phase)*t*t;
            const centre=(tier===0?.117:tier===1?.066:.018)+len*.83*t;
            const side=2*s-1;
            const width=halfWidth*(.19*(1-t)+Math.sin(Math.PI*t)**.82)*(1+.22*side);
            const tangent=side*width;
            const keel=(1-side*side)*Math.sin(Math.PI*t);
            const rise=depth+.115*Math.sin(Math.PI*t)+.082*t+.066*keel
              +.027*side*Math.sin(Math.PI*t)-.036*t*t*t;
            const u=Math.cos(bend)*centre-Math.sin(bend)*tangent;
            const v=Math.sin(bend)*centre+Math.cos(bend)*tangent;
            return head([u,v,rise]);
          }
          skin(petal,8,5,tier===2?inner:shell,(r,j)=>.048*Math.cos(phase)-.024*Math.abs(j-1)-.035*(1-r/8),tier===2?'conduit':'plate');
          // Fine parallel striae and a turned edge follow the folds. Short
          // strokes allow the adjacent plates to pass in front of one another.
          for(const [s,from,to,shade,width] of [
            [.49,.10,.95,'rgba(214,188,182,.85)',.0045],[.35,.21,.73,'rgba(70,51,57,.85)',.004],
            [.57,.41,.80,'rgba(205,173,175,.75)',.0027],[.69,.32,.84,'rgba(81,63,69,.70)',.003],
            [.85,.26,.74,'rgba(193,166,164,.75)',.003],[.98,.53,.96,'rgba(232,208,201,.88)',.0044]]) {
            for(let half=0;half<2;half++) {
              const pts=Array.from({length:5},(_,k)=>petal(from+(to-from)*(half+k/4)/2,s));
              line(pts,shade,width);
            }
          }
        }
      }
      // A few projecting thorns break the rounded profile, as in the source plate.
      [[.83,.58,.11],[1.43,.52,-.05],[2.37,.49,.10],[3.59,.52,-.06],
        [4.12,.49,.03],[5.52,.53,.18],[6.24,.56,-.03]].forEach(([a,length,n],i)=>{
        thorn(polar(a-.15,.255,-.035),polar(a-.1,.38,.045),polar(a,length,n),i%3===0?.061:.045);
      });
      // The largest hooked tendrils leave the same central opening. Their tips
      // sweep back towards the bud, each on its own plane and at its own height.
      const curls=[
        [[-.026,.008,.173],[-.14,.07,.32],[-.41,.095,.28],[-.472,.207,.19],[-.56,.33,.12],[-.43,.443,.095],[-.290,.366,.105],.045],
        [[.018,.025,.174],[.13,.12,.33],[.325,.02,.35],[.39,.105,.265],[.472,.223,.185],[.395,.303,.16],[.334,.251,.17],.037],
        [[-.023,-.014,.175],[-.09,-.055,.34],[-.282,-.023,.36],[-.344,-.124,.32],[-.452,-.27,.25],[-.393,-.370,.20],[-.300,-.291,.195],.076],
        [[.018,-.012,.168],[.088,-.038,.27],[.175,-.11,.29],[.198,-.172,.23],[.23,-.24,.19],[.180,-.252,.168],[.157,-.213,.17],.025]
      ];
      for(const [p,a,b,q,c,d,end,r] of curls) {
        const path=t=>head(t<=.55?cubic(p,a,b,q,t/.55):cubic(q,c,d,end,(t-.55)/.45));
        tube(path,t=>r*(1-t)**1.09*(1+.07*Math.sin(23*Math.PI*t))+.0006,
          [150,125,128],r>.06?23:17,7,1);
      }
    }
    function desktop() {
      // A single visitor console carries a small archive CRT on its canopy.
      layer.push({kind:'bounds',points:[[-.425,0,-.35],[.425,2.02,.35]]});
      const mainEnamel={light:'#e1d3bd',front:'#c8bfa9',side:'#9c9988',edge:'#a9a894',shadow:'#615d50',deck:'#c4ad9b',base:'#bcab9d'};
      function terminal(cx,cz,w,horizontal,vertical,yaw,paint,asset) {
        const half=w/2, co=Math.cos(yaw),si=Math.sin(yaw);
        const at=(u,y,v)=>[cx+u*co-v*horizontal*si,y*vertical,cz+u*si+v*horizontal*co];
        const plate=(shape,ink)=>face(shape.map(p=>at(...p)),ink);
        const wire=(shape,ink,weight)=>stroke(shape.map(p=>at(...p)),ink,weight);
        function cabinet(profile,palette) {
          const side=(u)=>profile.map(([v,y])=>at(u,y,v));
          const L=side(-half),R=side(half);
          face(L,paint.side);face(R,paint.edge);
          for(let i=0;i<profile.length;i++) {
            const j=(i+1)%profile.length;
            face([L[i],R[i],R[j],L[j]],palette[i]);
          }
        }
        // Continuous folded sidewalls follow the toe recess, projecting
        // wrist rest, control slope and the canopy above the glass.
        const shellStart=layer.length;
        cabinet([[-.257,.025],[.112,.025],[.112,.086],[.153,.097],[.153,.854],
          [.322,.881],[.337,.907],[.337,.928],[.297,.943],[.095,1.008],
          [.066,1.117],[.064,1.654],[.098,1.667],[.104,1.716],
          [.087,1.729],[-.248,1.729],[-.262,1.695]],
          [paint.shadow,paint.shadow,paint.side,paint.base,paint.shadow,paint.side,
           paint.deck,paint.light,paint.deck,paint.front,paint.front,paint.shadow,
           paint.front,paint.light,paint.light,paint.side,paint.side]);
        for(const mark of layer.slice(shellStart))mark.enamel=true;
        const baseMarks=layer.length;
        const front=.154;
        plate([[-half+.019,.112,front],[half-.019,.112,front],[half-.019,.857,front],[-half+.019,.857,front]],paint.base);layer[layer.length-1].enamel=true;
        wire([[-half+.014,.114,front+.001],[-half+.014,.868,front+.001],[half-.015,.868,front+.001]],paint.edge,.0023);
        wire([[half-.017,.119,front+.001],[half-.017,.866,front+.001]],paint.light,.0018);
        for(const yy of [.139,.847])for(const xx of [-half+.031,half-.031])
          dot(at(xx,yy,front+.002),.0028,'#77796c');
        for(let j=0;j<10;j++){
          const xx=half-.16+j*.010;
          wire([[xx,.172,front+.002],[xx,.225,front+.002]],paint.shadow,.0033);
        }
        for(const mark of layer.slice(baseMarks)) mark.sortAt=at(0,.50,front+.012);

        // Four concave reveals recess the curved CRT glass into a broad bezel.
        const z=.073, inner=.056, bottom=1.205, top=1.680, bezel=w*.084;
        const frameStart=layer.length;
        const rect=(a,b,c,d,depth)=>[[a,b,depth],[c,b,depth],[c,d,depth],[a,d,depth]];
        plate(rect(-half+.023,1.121,half-.023,1.659,z),paint.light);layer[layer.length-1].enamel=true;
        const hw=half-bezel,ib=1.260,it=1.635;
        const outer=rect(-hw,bottom,hw,top-.026,z+.002);
        const window=rect(-hw+.018,ib,hw-.018,it,inner+.002);
        ['#9a9383','#686b62','#41483f','#7b7f72'].forEach((ink,j)=>{
          const k=(j+1)%4;
          plate([outer[j],outer[k],window[k],window[j]],ink);
        });
        plate(window,'#262928');
        const glass=(u,v)=>at((hw-.027)*(u*2-1),ib+.008+(it-ib-.016)*v,inner+.005);
        imagePlane([glass(0,1),glass(1,1),glass(1,0),glass(0,0)],asset,'#4a4847');
        layer[layer.length-1].crt=true;
        for(const mark of layer.slice(frameStart))mark.sortAt=at(0,1.454,z+.019);

        // The sloping control surface is part of the cabinet. The key rows
        // follow that plane, with a separate cap and inset shadow per key.
        const controlStart=layer.length;
        const deckY=v=>1.000-(v-.120)*.320;
        const ctrl=(u,v,rise=.002)=>[u,deckY(v)+rise,v];
        function pad(l,near,r,far,rise,colour) {
          plate([ctrl(l,near,rise),ctrl(r,near,rise),ctrl(r,far,rise),ctrl(l,far,rise)],colour);
        }
        const kl=-half+.041, kr=half*.49, cols=12, keyW=(kr-kl-.014)/cols;
        pad(kl-.008,.293,kr+.006,.159,.004,paint.shadow);
        pad(kl-.004,.290,kr+.003,.160,.006,'#8d8979');
        for(let row=0;row<4;row++)for(let i=0;i<cols;i++) {
          const x=kl+.004+i*keyW+(row%2)*keyW*.11;
          const v=.164+row*.030, kw=keyW*.83;
          if(row===3 && i>2 && i<8)continue;
          const keyRight=row===3 && i===2 ? x+keyW*5.83 : x+kw;
          pad(x,v+.024,keyRight,v,.008,'#69695f');
          pad(x+.0015,v+.020,keyRight-.0015,v+.0017,.013,
            row===0 || i>10 ? '#aaa998' : '#d0cbb8');
          if(row!==3 && i<10)
            wire([ctrl(x+.003,v+.010,.014),ctrl(x+.006,v+.010,.014)],'#777a70',.0015);
        }
        for(let j=0;j<3;j++){
          const u=half*.58+j*w*.048;
          pad(u,.185,u+w*.036,.156,.004,paint.shadow);
          pad(u+.001,.180,u+w*.034,.159,.009,['#aa8476','#b3a184','#899683'][j]);
        }
        const d=half*.74;
        pad(d-.032,.274,d+.033,.201,.004,'#565b53');
        dot(at(...ctrl(d,.232,.011)),.014,'#85897a');
        // Small fluted dials and glowing panel lights sit behind the keyboard.
        for(let j=0;j<5;j++){
          const u=-half+.06+j*.037*horizontal;
          dot(at(...ctrl(u,.123,.018)),.011*horizontal,'#6f7569');
          dot(at(...ctrl(u,.121,.024)),.007*horizontal,'#beb79d');
        }
        for(const mark of layer.slice(controlStart))mark.sortAt=at(0,1.003,.352);
        const lampStart=layer.length;
        for(let i=0;i<3;i++) {
          const lx=-half+.054+i*.024*horizontal;
          plate(rect(lx,1.679,lx+.016*horizontal,1.697,.1055),'#676859');
          plate(rect(lx+.002,1.681,lx+.014*horizontal,1.695,.106),
            ['#dbb28f','#d8b0a4','#e4c4a4'][i]);
        }
        for(let i=0;i<6;i++){
          const lx=half-.18+i*.017*horizontal;
          wire([[lx,1.690,.106],[lx+.010*horizontal,1.690,.106]],paint.shadow,.0027);
        }
        for(const m of layer.slice(lampStart))m.sortAt=at(0,1.700,.109);
        return at;
      }
      const mainAt=terminal(0,-.012,.757,1,1,0,mainEnamel,'landscape');
      // The CRT shell steps back towards its neck. The archive occupies
      // one uninterrupted 4:3 glass face, with its own controls and feet.
      function archiveSet(at) {
        const cx=.014,half=.197,base=1.731;
        const panel=(x,y,z)=>at(cx+x,base+y,z);
        const ring=(w,b,t,z,r)=>{
          return [[-w+r,b],[w-r,b],[w,b+r],[w,t-r],[w-r,t],[-w+r,t],[-w,t-r],[-w,b+r]].map(([x,y])=>panel(x,y,z));
        };
        const nose=ring(half,.017,.289,.127,.011);
        const shoulder=ring(half,.017,.289,.085,.011);
        const back=ring(half*.78,.038,.247,-.158,.016);
        const shades=['#5f615a','#78796e','#aaa392','#c6bba6','#cfc2ae','#bfb4a0','#89897b','#76776b'];
        for(let j=0;j<8;j++){
          const k=(j+1)%8;
          face([back[j],back[k],shoulder[k],shoulder[j]],shades[j]);
          face([shoulder[j],shoulder[k],nose[k],nose[j]],shades[j]);
        }
        face(back,'#77786b');
        box(cx-.14,base,-.012,.052,.018,.165,['#55574e','#53554f','#6b6f62','#55574f','#76796c']);
        box(cx+.14,base,-.012,.052,.018,.165,['#55574e','#53554f','#6b6f62','#55574f','#76796c']);
        const painted=layer.length;
        face(nose,'#aaa491');layer[layer.length-1].enamel=true;
        const rim=ring(.169,.036,.278,.129,.008);
        face(rim,'#555751');
        const glass=(u,v)=>panel((u-.5)*.310,.044+v*.2325,.131);
        imagePlane([glass(0,1),glass(1,1),glass(1,0),glass(0,0)],'archive','#f2eee8');
        for(let j=0;j<3;j++){
          const x=.104+j*.026;
          stroke([panel(x,.026,.132),panel(x+.013,.026,.132)],'#69685e',.0035);
        }
        dot(panel(-.148,.026,.133),.0029,'#c6c8a0');
        for(const m of layer.slice(painted))m.sortAt=panel(0,.163,.135);
        for(let j=0;j<8;j++){
          const x=-.08+j*.022;
          stroke([panel(x,.283,.059),panel(x,.270,-.040)],'#717367',.004);
        }
      }
      archiveSet(mainAt);

      // Fine branching foliage trails around the greenhouse terminal's
      // canopy and along its outer seams, leaving the glass and controls clear.
      const fern=noise(19791);
      const greens=['#58664b','#4b6044','#798765','#667b55','#909275','#485a40'];
      function sprig(on,origin,vector,bend,count,amplitude) {
        const path=[];
        for(let i=0;i<=count;i++){
          const t=i/count;
          const p=origin.map((a,j)=>a+vector[j]*t+bend[j]*Math.sin(t*Math.PI));
          path.push(p);
          if(i===0)continue;
          const side=i%2?1:-1, length=amplitude*(.56+.48*fern())*(1-.30*t);
          const tip=[p[0]+side*length*.84,p[1]+length*(.14+fern()*.31),p[2]+length*(.22+.42*fern())];
          const mid=p.map((v,k)=>(v+tip[k])*.5);
          const wing=length*(.19+.09*fern());
          const A=[mid[0]-side*wing*.18,mid[1]+wing,mid[2]-.002],
                B=[mid[0]+side*wing*.12,mid[1]-wing*.65,mid[2]+wing*.70];
          const ink=Math.floor(fern()*greens.length);
          face([on(...p),on(...A),on(...tip),on(...mid)],greens[ink]);
          face([on(...p),on(...mid),on(...tip),on(...B)],greens[(ink+2)%greens.length]);
        }
        stroke(path.map(p=>on(...p)),'#636a4e',.003);
      }
      {
        const on=mainAt,half=.377,light=1;
        for(let j=0;j<19;j++){
          const x=(fern()*2-1)*(half-.045),z=-.18+fern()*.21;
          const y=1.731;
          sprig(on,[x,y,z],[(fern()-.5)*.12,.011+fern()*.025,(fern()-.42)*.078],
            [(fern()-.5)*.048,.014,.023],4+Math.floor(fern()*4),.026*light);
          if(j%6===0)dot(on(x,y+.025,z),.027*light,'#ca95a3','rose',j+1);
        }
        for(const side of [-1,1]){
          for(let k=0;k<4;k++){
            const x=side*(half-.022-fern()*.018), span=.23+fern()*(side<0?.52:.38);
            sprig(on,[x,1.74,.020+fern()*.04],[side*.007,-span,.057+fern()*.015],
              [side*.018,.01,.061],12+Math.floor(fern()*6),.032*light);
          }
        }
        for(let j=0;j<4;j++){
          const x=-half+.045+fern()*(half*1.7);
          sprig(on,[x,1.735,.065],[(fern()-.43)*.055,-.05-fern()*.08,.044],
            [.012,0,.028],5+Math.floor(fern()*3),.025);
        }
      }
      // A tangle of ivy grows over the brow between the two terminals, with
      // a second clump along the base. Individual leaf blades fold on a midrib.
      function ivy(on,half,climb,quantity){
        function leaf(p,size,turn){
          const yaw=Math.cos(turn), roll=Math.sin(turn),tip=[p[0]+size*yaw*.76,p[1]+size*roll*.48-size*.48,p[2]+size*.47];
          const pos=(a,b,c)=>[p[0]+a*size*yaw-b*size*roll,p[1]+a*size*roll+b*size*yaw,p[2]+c*size];
          const base=on(...p), spine=on(...pos(.37,-.08,.27)),end=on(...tip);
          const outside=[pos(.21,.36,.12),pos(.19,.21,.18),pos(.56,.23,.21),tip,pos(.49,-.34,.12),pos(.27,-.22,.09),pos(.10,-.30,.055)];
          const edge=outside.map(v=>on(...v));
          const k=Math.floor(fern()*greens.length);
          for(let n=0;n<edge.length-1;n++)face([spine,edge[n],edge[n+1]],greens[(n<3?k:k+2)%greens.length]);
          face([spine,edge[0],base,edge[edge.length-1]],greens[(k+1)%greens.length]);
          stroke([base,spine,end],greens[(k+4)%greens.length],.0016);
        }
        for(let k=0;k<quantity;k++){
          const side=k%3?-1:1, x=side*(half-.025-(fern()**1.4)*half*.19);
          const z=.094+fern()*.043, reach=climb*(.21+.79*fern());
          const knots=[];
          for(let j=0;j<=6;j++){
            const t=j/6;
            const pt=[x+Math.sin(t*4.9+k)*.030,1.735-reach*t,z+Math.sin(t*3)*.030];
            knots.push(on(...pt));
            if(j)leaf(pt,.040+fern()*.053, (j+k)%2 ? .17+fern()*.37 : Math.PI+.22+fern()*.42);
          }
          stroke(knots,'#566247',.003);
        }
        // A thick band across the cabinet brow joins the upper hanging vines.
        for(let j=0;j<55;j++){
          const x=(fern()*2-1)*(half-.03),v=-.09+fern()*.220;
          const y=1.733+.017*Math.sin((x+half)*8)+fern()*.012;
          leaf([x,y,v],.038+fern()*.045,j%2 ? Math.PI+.17 : -.34);
        }
        for(let j=0;j<6;j++){
          const x=half*(-.89+fern()*.34);
          const pts=[];
          for(let k=0;k<7;k++){
            const t=k/6, pt=[x+Math.sin(t*6+j)*.036,.015+t*(.21+j*.028),.156+.018*Math.cos(t*5+j)];
            pts.push(on(...pt));if(k%2===0 || fern()>.3)leaf(pt,.041+.034*fern(),k%2 ? Math.PI+.15 : .43);
          }
          stroke(pts,'#566348',.004);
        }
      }
      ivy(mainAt,.377,.67,16);
      // Internal service shelf: laptop, power brick and coiled slack sit
      // below the key deck. A rear grommet admits the overhead sensor loom.
      const startOfShelf=layer.length;
      const metal=['#494b45','#343831','#51544b','#53554f','#6a6d60'];
      box(0,.334,-.087,.568,.018,.259,metal);
      box(-.105,.352,-.102,.300,.020,.159,metal);
      box(-.105,.372,-.104,.293,.009,.148,metal);
      box(.180,.352,-.087,.083,.042,.114,metal);
      for(let i=0;i<3;i++){
        const coil=Array.from({length:24},(_,n)=>{
          const t=n/23*Math.PI*2;
          return [.121+(.088-.008*i)*Math.cos(t),.367+.006*i,-.063+.050*Math.sin(t)];
        });
        stroke(coil,i?'#5a5357':'#484747',.006);
      }
      localPort=[.192,.381,-.259];
      stroke([[.026,.367,-.183],[.127,.370,-.188],localPort],'#4d4847',.007);
      // The flush front hatch and vent indicate the service compartment.
      // Optical sorting must keep the physical internals behind the closed door.
      for(const m of layer.slice(startOfShelf))m.kind='service';
    }
    function place(id, draw) {
      const item = layout.items[id];
      layer = [];
      draw(item,id);
      const kind = id.split('-')[0];
      if ((kind === 'projection' || kind === 'exterior') && item.d > item.w) {
        const turn = kind === 'exterior' ? 1 : -1;
        for (const mark of layer) mark.points = mark.points.map(([x,y,z]) => [turn*z,y,-turn*x]);
      }
      const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
      for(const mark of layer) for(const p of mark.points) {
        for(let i=0;i<3;i++){ min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i]); }
      }
      const left=min[0], back=min[2], width=max[0]-left,depth=max[2]-back,top=max[1];
      // Speaker height is the top of the cabinet, mounted above the beds.
      const lift=kind==='speaker'?Math.max(0,item.h-.34):0;
      const sx=item.w/width, sy=(item.h-lift)/top, sz=item.d/depth;
      const radians=item.angle*Math.PI/180, cos=Math.cos(radians), sin=Math.sin(radians);
      const mineral=kind==='mutant';
      let offsetX=0,offsetZ=0;
      function transform([x,y,z]) {
        const px=mineral?x:(x-left-width/2)*sx, pz=mineral?z:(z-back-depth/2)*sz;
        const elevation=mineral ? soilHeight+(y-.36)*(item.h-soilHeight)/(top-.36) : lift+y*sy;
        return [item.x-layout.shell.w/2+px*cos-pz*sin+offsetX,elevation,
          item.z-layout.shell.d/2+px*sin+pz*cos+offsetZ];
      }
      if(mineral) {
        // Only the planter stretches along the glass. Give the sculptural
        // crown its native volume, shifting its root toward the aisle enough
        // for the outward-facing tips to clear the glass by 15 mm.
        const lo=[Infinity,Infinity],hi=[-Infinity,-Infinity];
        for(const mark of layer) if(mark.kind!=='bounds') for(const p of mark.points) {
          const [x,,z]=transform(p);
          lo[0]=Math.min(lo[0],x);lo[1]=Math.min(lo[1],z);
          hi[0]=Math.max(hi[0],x);hi[1]=Math.max(hi[1],z);
        }
        const shift=(low,high,span)=>Math.max(0,-span/2+.015-low)+Math.min(0,span/2-.015-high);
        offsetX=shift(lo[0],hi[0],layout.shell.w);offsetZ=shift(lo[1],hi[1],layout.shell.d);
        const crownBounds=[];
        for(const xx of [lo[0]+offsetX,hi[0]+offsetX]) for(const zz of [lo[1]+offsetZ,hi[1]+offsetZ])
          for(const yy of [soilHeight+(item.h-soilHeight)*.36,item.h]) crownBounds.push([xx,yy,zz]);
        metalSpecimens.push({id,crownBounds,angle:radians});
      }
      if(id==='desktop') laptopPort=transform(localPort);
      const scene=objects;
      if(kind==='mutant') {
        const sculpture=layer;
        layer=[];
        bed(0,0,item.w,item.d,soilHeight,true);
        rootShoulders(offsetX*cos+offsetZ*sin,-offsetX*sin+offsetZ*cos,item.w,item.d,soilHeight);
        for(const mark of layer) {
          const pts=mark.points.map(([px,y,pz])=>[item.x-layout.shell.w/2+px*cos-pz*sin,y,
            item.z-layout.shell.d/2+px*sin+pz*cos]);
          scene.push({...mark,points:pts,fixture:kind,bedId:id});
        }
        layer=sculpture;
      }
      for (const mark of layer) {
        if(mark.kind==='bounds' || mark.kind==='service')continue;
        scene.push({...mark,fixture:kind,fixtureId:id,points:mark.points.map(transform),
          sortAt:mark.sortAt && transform(mark.sortAt),size:mark.size && mark.size*(mineral?1:Math.min(sx,sy,sz))});
      }
    }
    function screen(x,y,z,w,h) {
      face([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],'#3f3440','#50434d',.018);
      face([[x+.035,y+.035,z+.004],[x+w-.035,y+.035,z+.004],
        [x+w-.035,y+h-.035,z+.004],[x+.035,y+h-.035,z+.004]],'#e3b3c3');
      imagePlane([[x+.033,y+h-.033,z+.011],[x+w-.033,y+h-.033,z+.011],
        [x+w-.033,y+.033,z+.011],[x+.033,y+.033,z+.011]],'visual','#8b6480');
    }
    function drawProjection() {
      box(0,1.03,0,.95,.65,.06,['#554952','#4d424a','#50454c','#50454c','#60535d']);
      screen(-.475,1.03,.031,.95,.65);
    }
    function drawCaptureMonitor() {
      const casing=['#514a51','#38363b','#615760','#504850','#80777c'];
      // Side bracket fixes the slim panel to the standing console at deck height.
      const startPanel=layer.length;
      box(-.044,.353,-.018,.116,.020,.044,casing);
      box(-.006,.345,-.004,.030,.105,.026,casing);
      const z=(y)=>.059-(y-.402)*.23;
      const at=(x,y,offset=0)=>[x,y,z(y)+offset];
      const plane=(l,b,r,t,offset)=>[at(l,t,offset),at(r,t,offset),at(r,b,offset),at(l,b,offset)];
      const l=-.095,r=.095,b=.402,t=.56;
      const front=plane(l,b,r,t,0),back=plane(l,b,r,t,-.024);
      face(back,casing[1]);
      for(let j=0;j<4;j++)face([back[j],back[(j+1)%4],front[(j+1)%4],front[j]],casing[j+1]);
      const start=layer.length;
      face(front,casing[0]);
      face(plane(l+.007,b+.011,r-.007,t-.008,.0015),'#242126');
      imagePlane(plane(l+.011,b+.024,-.019,t-.021,.003),'visual','#775961');
      // A specimen number is the QR payload in the installation study.
      const matrix=[
        '111111101111101111111',
        '100000101010101000001',
        '101110101000001011101',
        '101110101111001011101',
        '101110100000101011101',
        '100000101101001000001',
        '111111101010101111111',
        '000000000111100000000',
        '110011100101000101111',
        '010010000001100101110',
        '011001110101001110001',
        '010100010000011010000',
        '000011100010111001111',
        '000000001110111001111',
        '111111100100110001001',
        '100000101111100101010',
        '101110101011001110111',
        '101110100011100101011',
        '101110100111001111100',
        '100000101100011010110',
        '111111101000111000111'
      ];
      const size=.097,left=-.014,top=.531,cell=size/29;
      face(plane(left,top-size,left+size,top,.004),'#eee9e5');
      for(let row=0;row<21;row++){
        const stripes=matrix[row];
        let col=0;
        while(col<21) {
          if(stripes[col]==='0'){col++;continue;}
          const begin=col;
          while(col<21 && stripes[col]==='1')col++;
          const x=left+cell*(4+begin),y=top-cell*(4+row);
          face(plane(x,y-cell,left+cell*(4+col),y,.005),'#242127');
        }
      }
      dot(at(.075,.411,.004),.0024,'#d6c1bf');
      const middle=at(0,.48,.008);
      for(const mark of layer.slice(start))mark.sortAt=middle;
      for(const mark of layer.slice(startPanel)){
        mark.points=mark.points.map(([x,y,z])=>[x,y+.58,z]);
        if(mark.sortAt)mark.sortAt=[mark.sortAt[0],mark.sortAt[1]+.58,mark.sortAt[2]];
      }
    }
    function drawSpeaker() {
      box(0,0,0,.24,.34,.19,['#49424e','#323036','#605867','#47404b','#817987']);
      for (const [y,radius] of [[.12,.077],[.255,.038]]) {
        const ring=Array.from({length:16},(_,i)=>[Math.cos(i*TAU/16)*radius,y+Math.sin(i*TAU/16)*radius,.097]);
        face(ring,'#211f25','#a09aa4',.008);
        dot([0,y,.099],radius*.29,'#7b747e');
      }
    }
    function drawExteriorDisplay() {
      box(0,.91,0,1.3,.78,.09,['#443b43','#393439','#53474f','#53474f','#74636d']);
      screen(-.65,.91,.046,1.3,.78);
    }
    const renderers = {
      mutant:item => mutant(0,0,1.09,bound(item.w/item.d,.25,12)*.78*1.09), desktop,
      projection:drawProjection, capture:drawCaptureMonitor, speaker:drawSpeaker, exterior:drawExteriorDisplay
    };
    for (const id of Object.keys(layout.items)) {
      const kind=id.split('-')[0];
      if(kind==='capture' && layout.items[id].dock==='desktop')continue;
      if(kind==='roses') instrumentBed(id,layout.items[id]);
      else if(id!=='projection' && id!=='exterior') place(id, renderers[kind]);
    }
    function cableSegments(points,color,width) {
      for(let j=1;j<points.length;j++) stroke([points[j-1],points[j]],color,width);
    }
    layer=objects;
    const {w,d,h}=layout.shell;
    const soilSeams=window.pavilionSoilSeams(layout);
    for(const seam of soilSeams) {
      const x=seam.x-w/2, z=seam.z-d/2, front=z+seam.d/2,back=z-seam.d/2;
      const lip=soilHeight+.004;
      // A clear partition is inserted at the shared cut plane. Its refractive
      // edges, rather than an opaque mullion or a void, mark the transition.
      const first=objects.length;
      face([[x,0,back],[x,0,front],[x,lip,front],[x,lip,back]],'rgba(178,214,211,.15)');
      stroke([[x,0,front],[x,lip,front],[x,lip,back],[x,0,back]],'#adc3bf',.004);
      for(let i=first;i<objects.length;i++)objects[i].soilDivider=true;
    }
    const soilJoint=soilSeams.slice().sort((a,b)=>b.z-a.z)[0];
    const fallback=layout.items.roses;
    const soilFocus=soilJoint ? [soilJoint.x-w/2,soilHeight*.48,
      soilJoint.z-d/2+Math.sign(soilJoint.z-d/2)*soilJoint.d/2]
      : [fallback.x-w/2,soilHeight*.48,fallback.z-d/2];
    const ceiling=h-Math.min(.042,h*.035);
    const cableColours=['#6a676c','#b1a4a6','#705760','#4e494f','#a27784'];
    for(const side of [-1,1]) {
      const railZ=side*(d/2-Math.min(.11,d*.09));
      const taps=cablePickups.filter(p=>(p.point[2]<0?-1:1)===side);
      if(!taps.length) continue;
      const railEnds=taps.map(t=>t.point[0]).concat(laptopPort[0]);
      const start=Math.min(...railEnds)-.015, end=Math.max(...railEnds)+.015;
      stroke([[start,ceiling-.014,railZ],[end,ceiling-.014,railZ]],'#8d8488',.017);
      const mounts=Math.max(1,Math.ceil((end-start)/.9));
      for(let k=0;k<=mounts;k++){
        const x=start+(end-start)*k/mounts;
        stroke([[x,h,railZ],[x,ceiling-.024,railZ]],'#bcb2b3',.012);
      }
    }
    cablePickups.forEach(({point,seed},i)=>{
      const startMark=objects.length;
      const [x,y,z]=point, side=z<0?-1:1;
      const rail=side*(d/2-Math.min(.11,d*.09)), spread=(i%7-3)*.005;
      const upper=ceiling-.016-(i%4)*.006;
      const [px,py,pz]=laptopPort;
      // Each specimen has its own vertical drop. The return follows the side
      // of the ceiling, then crosses above the concealed control computer.
      for(let j=0;j<2;j++) {
        const xx=x+(j ? .009 : 0),zz=z+(j ? .008 : 0),track=rail+spread+j*.004;
        const socketX=px+spread+j*.003, rearZ=pz+spread;
        cableSegments([[xx,y,zz],[xx,(y+upper)/2,zz],[xx,upper,zz],
          [xx,upper,track],[socketX,upper,track],[socketX,upper,rearZ],[socketX,py,rearZ],laptopPort],
          cableColours[(seed+i+j)%cableColours.length],j?.003:.0056);
      }
      for(let mark=startMark;mark<objects.length;mark++) objects[mark].cableOwner=seed;
    });

    const [portX,portY,portZ]=laptopPort;
    const spine=[[portX,ceiling-.03,portZ],[portX,portY+.12,portZ],[portX,portY,portZ]];
    cableSegments(spine,'#574852',.031);
    cableSegments(spine.map(([x,y,z])=>[x+.009,y,z+.004]),'#9d808b',.006);
    for(let y=portY+.24;y<ceiling-.06;y+=.37)
      stroke([[portX-.019,y,portZ],[portX+.021,y-.008,portZ]],'#b3a6a1',.012);

    // The opaque end wall receives the base projection. The exterior display is optional.
    // Keep its surfaces in their own draw pass to avoid the painter's algorithm cutting
    // a room-sized plane in front of the smaller fittings when the camera turns.
    const thickness=layout.items.projection.w, innerX=w/2-thickness;
    layer=wall;
    box(w/2-thickness/2,0,0,thickness,h,d,['#685b66','#665863','#4e454d','#4e454d','#ab99a4']);
    layer=insideDisplay;
    const study=window.pavilionProjectionStudy(layout);
    const atWall=(u,v)=>[innerX-.001,v*study.interior.h,(u-.5)*d];
    // Project onto the matte inner face, up to the edges of the clear interior.
    imagePlane([atWall(0,1),atWall(1,1),atWall(1,0),atWall(0,0)],'visual','#ac9fa7');
    // Use the active frame on each horizontal surface. The space beyond
    // the smaller ceiling image remains a matte lining; furniture is drawn
    // after the floor so soil beds and the console hide the image below them.
    function beamImage(surface,y,level,colour) {
      const unit=study.units.find(u=>u.surface===surface);
      const xs=unit.corners.map(p=>p[0]-w/2), zs=unit.corners.map(p=>p[2]-d/2);
      const lo=Math.min(...xs),hi=Math.max(...xs),near=Math.min(...zs),far=Math.max(...zs);
      imagePlane([[lo,y,near],[hi,y,near],[hi,y,far],[lo,y,far]],'visual',colour);
      layer[layer.length-1].lightLevel=level;
    }
    const matteFloor={kind:'face',points:[[-w/2,.001,-d/2],[innerX,.001,-d/2],
      [innerX,.001,d/2],[-w/2,.001,d/2]],fill:'#898286'};
    layer=floorLight;
    beamImage('floor',.003,.76,'#57474f');
    layer=ceilingLight;
    const lining=study.interior.h;
    const matteCeiling={kind:'face',points:[[-w/2,lining,-d/2],[innerX,lining,-d/2],
      [innerX,lining,d/2],[-w/2,lining,d/2]],fill:'#b0a8a8'};
    beamImage('ceiling',lining-.003,.76,'#584653');

    // The ceiling screen occupies the same central zone as the alternative
    // wash. Show its thin casing as a cutaway from above and its luminous
    // underside at the entrance, while keeping the planting visible below.
    const corners=study.ceilingDisplay.corners;
    const xs=corners.map(p=>p[0]-w/2), zs=corners.map(p=>p[2]-d/2);
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    const topY=lining-.012, bottomY=topY-.038;
    const rim=[[x0,bottomY,z0],[x1,bottomY,z0],[x1,bottomY,z1],[x0,bottomY,z1]];
    const back=rim.map(([x,,z])=>[x,topY,z]);
    layer=screenShell;
    face(back,'rgba(91,92,95,.18)','#615e63',.009);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face([rim[i],rim[j],back[j],back[i]],'#423e44');
    }
    layer=overheadScreen;
    face(rim,'#302c31');
    const bezel=.015;
    imagePlane([[x0+bezel,bottomY-.002,z0+bezel],[x1-bezel,bottomY-.002,z0+bezel],
      [x1-bezel,bottomY-.002,z1-bezel],[x0+bezel,bottomY-.002,z1-bezel]],'visual','#ae789c');
    overheadScreen[1].lightLevel=1;

    // Schematic lens and optical axis only. The projector enclosure and
    // mounting hardware depend on the measured venue and the selected lens.
    layer=objects;
    for(const {surface,lens,target} of study.units) {
      const p=[lens[0]-w/2,lens[1],lens[2]-d/2];
      const offset=target.map((v,i)=>v-lens[i]);
      const len=Math.hypot(...offset)||1, axis=offset.map(v=>v/len);
      const right=Math.abs(axis[1])>.97 ? [1,0,0] : [axis[2],0,-axis[0]];
      const rightLen=Math.hypot(...right);
      for(let i=0;i<3;i++)right[i]/=rightLen;
      const up=[axis[1]*right[2]-axis[2]*right[1],axis[2]*right[0]-axis[0]*right[2],axis[0]*right[1]-axis[1]*right[0]];
      const ring=(depth,radius)=>Array.from({length:12},(_,j)=>{
        const a=TAU*j/12;
        return p.map((v,i)=>v+depth*axis[i]+radius*(Math.cos(a)*right[i]+Math.sin(a)*up[i]));
      });
      const start=layer.length,front=ring(0,.050),rear=ring(-.067,.056);
      for(let j=0;j<12;j++){
        const next=(j+1)%12;
        face([rear[j],rear[next],front[next],front[j]],j<6?'#57565c':'#42434a');
      }
      face(front,'#302f35','#ccb4c2',.008);
      face(ring(.002,.026),'#dba3c3');
      for(const part of layer.slice(start))part.projector=surface;
    }

    layer=outsideDisplay;
    const screenDepth=layout.items.exterior.w;
    box(w/2+screenDepth/2,0,0,screenDepth,h,d,['#403b40','#3b373c','#393539','#393539','#565057']);
    const outsideX=w/2+screenDepth+.001;
    imagePlane([[outsideX,h,d/2],[outsideX,h,-d/2],[outsideX,0,-d/2],[outsideX,0,d/2]],'visual','#906c88');

    layer=glass;
    for(const z of [-1.5,1.5]){
      const cuts=[-3,-1,1,3];
      for(let i=0;i<cuts.length-1;i++){
        const l=cuts[i],r=cuts[i+1];
        face([[l,0,z],[r,0,z],[r,3,z],[l,3,z]],'rgba(183,214,215,.032)');
      }
      for(const x of cuts){
        stroke([[x,0,z],[x,3,z]],'rgba(65,75,79,.65)',Math.abs(x)===3?.024:.013);
      }
      for(const y of [.04,2.96])stroke([[-3,y,z],[3,y,z]],'#788185',.025);
    }
    for (const [back,front] of [[-1.5,-.65],[.65,1.5]]) {
      face([[-3,0,back],[-3,0,front],[-3,3,front],[-3,3,back]],'rgba(174,191,195,.08)');
      stroke([[-3,.04,back],[-3,.04,front]],'#768184',.025);
    }
    stroke([[-3,2.96,-1.5],[-3,2.96,1.5]],'#768184',.025);
    stroke([[-3,0,-.65],[-3,2.20,-.65],[-3,2.20,.65],[-3,0,.65]],'#80576a',.023);

    function fit(items, ax, ay, az){
      return items.map(item=>({...item,points:item.points.map(([x,y,z])=>[x*ax,y*ay,z*az])}));
    }
    const glazing=fit(glass,w/6,h/3,d/3);
    for(const mark of glazing)mark.glazing=true;
    return {floor:fit(floor,w/6,h/3,d/3),parts:objects.concat(glazing),wall,insideDisplay,outsideDisplay,specimens,metalSpecimens,soilFocus,floorLight,ceilingLight,matteFloor,matteCeiling,screenShell,overheadScreen};
  }

  function mountRoseModel(canvas,layout,onProject){
    const ctx=canvas.getContext('2d');
    if(!ctx)throw new Error('Canvas 2D is unavailable.');
    const model=build(layout);
    const home={angle:-.72,elev:.42};
    let atStation=false, atSpecimen=false, atSoil=false, atMutant=false, atEntrance=false;
    let projectionMode='day', ceilingMode='wall-only';
    const textures={}, flowers=[];
    let metalTiles=null;
    for(const [key,src] of Object.entries(imagePaths)) {
      const bitmap=new Image();
      bitmap.onload=()=>{
        textures[key]=bitmap;
        if(key==='metalFinish') {
          try{metalTiles=mutantFinishTiles(bitmap);}catch(e){if(e.name!=='SecurityError')throw e;}
        }
        if(key==='flower') {
          for(const [tone,opacity] of [['#e2a2b7',.05],['#e0b4c8',.15],['#ac5c78',.12],['#f6d3ce',.16]]) {
            const tile=document.createElement('canvas');tile.width=bitmap.width;tile.height=bitmap.height;
            const brush=tile.getContext('2d');brush.drawImage(bitmap,0,0);
            brush.globalCompositeOperation='source-atop';brush.fillStyle=tone;brush.globalAlpha=opacity;
            brush.fillRect(0,0,tile.width,tile.height);flowers.push(tile);
          }
        }
        invalidate();
      };
      bitmap.src=key==='flower' ? canvas.dataset.image || src : key==='metalFinish' ? canvas.dataset.mutantFinish || src : key==='archive' ? canvas.dataset.archiveImage || src : src;
    }
    let angle=home.angle,elev=home.elev,mag=1,request=0,destroyed=false;
    let width=1,height=1,ratio=1,scale=1,cx,cy,sx,sz,sy,ce;
    let eye=[0,0,0], focal=1;
    function cameraDepth(p) {
      return -((p[0]-eye[0])*sx+(p[2]-eye[2])*sz)*ce-(p[1]-eye[1])*sy;
    }
    function point(p){
      if(atEntrance){
        const dx=p[0]-eye[0],dy=p[1]-eye[1],dz=p[2]-eye[2];
        const depth=cameraDepth(p), units=focal/Math.max(.08,depth);
        return [cx+(dx*sz-dz*sx)*units,cy+((dx*sx+dz*sz)*sy-dy*ce)*units,-depth];
      }
      const lateral=p[0]*sx+p[2]*sz;
      return [cx+(p[0]*sz-p[2]*sx)*scale,cy+((lateral*sy)-(p[1]-layout.shell.h*.47)*ce)*scale,
        lateral*ce+(p[1]-layout.shell.h*.47)*sy];
    }
    function drawImagePlane(item,pts) {
      const hasPerspective=atEntrance && !item.crt && item.asset!=='archive';
      if(hasPerspective) { drawPerspectivePlane(item,pts); return; }
      const [a,b,,d]=pts;
      const dx=b[0]-a[0],dy=b[1]-a[1],ex=d[0]-a[0],ey=d[1]-a[1];
      const det=dx*ey-dy*ex;
      if(Math.abs(det)<.015)return;
      const soil=item.asset==='loam' || item.asset==='mineral';
      const bitmap=soil?earthTexture(item.asset==='mineral'):textures[item.asset];
      ctx.save();ctx.transform(dx,dy,ex,ey,a[0],a[1]);
      if(item.crt){
        ctx.beginPath();
        ctx.moveTo(.042,.016);ctx.quadraticCurveTo(.50,-.007,.958,.016);
        ctx.quadraticCurveTo(.984,.017,.990,.068);ctx.quadraticCurveTo(1.01,.50,.990,.932);
        ctx.quadraticCurveTo(.987,.978,.958,.983);ctx.quadraticCurveTo(.50,1.006,.042,.983);
        ctx.quadraticCurveTo(.014,.976,.010,.932);ctx.quadraticCurveTo(-.01,.50,.010,.068);
        ctx.quadraticCurveTo(.016,.022,.042,.016);ctx.closePath();ctx.clip();
      }
      ctx.fillStyle=item.fill;ctx.fillRect(0,0,1,1);
      if(bitmap){
        let [u,v,du,dv]=item.crop;
        if(item.asset==='archive'){
          // The capture and its QR share one screen. Preserve the entire composite.
          ctx.imageSmoothingEnabled=false;
          const dist=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
          const ratio=dist(item.points[0],item.points[1])/dist(item.points[0],item.points[3]);
          const natural=bitmap.width/bitmap.height;
          const vw=Math.min(1,natural/ratio), vh=Math.min(1,ratio/natural);
          ctx.drawImage(bitmap,(1-vw)*.5,(1-vh)*.5,vw,vh);ctx.restore();return;
        }
        if(item.lightLevel)ctx.globalAlpha=item.lightLevel;
        if(!soil) {
          // Crop to the physical plane, preserving the aspect of the artwork while orbiting.
          const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
          const ratio=length(item.points[0],item.points[1])/length(item.points[0],item.points[3]);
          const sourceRatio=bitmap.width/bitmap.height;
          if(sourceRatio>ratio){du=ratio/sourceRatio;u=(1-du)/2;}
          else{dv=sourceRatio/ratio;v=(1-dv)/2;}
        }
        ctx.drawImage(bitmap,bitmap.width*u,bitmap.height*v,bitmap.width*du,bitmap.height*dv,0,0,1,1);
      }
      if(item.crt){
        const glaze=ctx.createRadialGradient(.44,.47,.14,.50,.5,.67);
        glaze.addColorStop(0,'rgba(211,209,190,.035)');glaze.addColorStop(.72,'rgba(65,66,57,.09)');
        glaze.addColorStop(1,'rgba(21,25,22,.57)');
        ctx.fillStyle=glaze;ctx.fillRect(0,0,1,1);
        if(Math.abs(det)>10000){
          ctx.fillStyle='rgba(31,27,31,.10)';
          for(let j=0;j<130;j++)ctx.fillRect(0,j/130,1,.0018);
        }
      }
      ctx.restore();
    }
    // A horizontal slice has constant optical depth across each screen row.
    // Sample that row directly. Long, shallow washes on a floor would show
    // the diagonals of affine texture triangles even with fine tessellation.
    const lightRasters=new WeakMap(), lightSources=new WeakMap();
    function paintHorizontalLight(item,pts,texture){
      if(!texture)return false;
      const span=Math.min(640,texture.width,texture.height);
      let pixels=lightSources.get(texture);
      if(!pixels){
        try {
          const temp=document.createElement('canvas');temp.width=span;temp.height=span;
          const src=temp.getContext('2d',{willReadFrequently:true});src.drawImage(texture,0,0,span,span);
          pixels=src.getImageData(0,0,span,span).data;lightSources.set(texture,pixels);
        } catch(e){if(e.name==='SecurityError')return false;throw e;}
      }
      const stamp=[width,height,cx,cy,focal,angle,elev].join(',');
      const prior=lightRasters.get(item);
      if(prior && prior.stamp===stamp){ctx.drawImage(prior.canvas,prior.x,prior.y);return true;}
      const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
      const x0=Math.max(0,Math.floor(Math.min(...xs))),x1=Math.min(Math.ceil(width),Math.ceil(Math.max(...xs)));
      const y0=Math.max(0,Math.floor(Math.min(...ys))),y1=Math.min(Math.ceil(height),Math.ceil(Math.max(...ys)));
      if(x1<=x0||y1<=y0)return true;
      const tile=document.createElement('canvas');tile.width=x1-x0;tile.height=y1-y0;
      const brush=tile.getContext('2d'),out=brush.createImageData(tile.width,tile.height),dst=out.data;
      const [[left,level,back],[right],,[,,front]]=item.points;
      const physical=(right-left)/(front-back);
      const du=Math.min(1,physical), dv=Math.min(1,1/physical);
      const wash=item.lightLevel,ink=parseInt(item.fill.slice(1),16);
      const base=[ink>>16,(ink>>8)&255,ink&255].map(v=>v*(1-wash));
      for(let y=y0;y<y1;y++) {
        const v=(cy-y-.5)/focal, depth=(level-eye[1])/(v*ce-sy);
        if(depth<=.08)continue;
        const s=(x0+.5-cx)/focal,flat=ce+v*sy;
        let px=eye[0]+depth*(-sx*flat+s*sz),pz=eye[2]+depth*(-sz*flat-s*sx);
        const stepx=depth*sz/focal,stepz=-depth*sx/focal;
        for(let x=x0;x<x1;x++,px+=stepx,pz+=stepz){
          if(px<left||px>right||pz<back||pz>front)continue;
          const ix=Math.max(0,Math.min(span-1,((1-du)*.5+(px-left)*du/(right-left))*(span-1)));
          const iz=Math.max(0,Math.min(span-1,((1-dv)*.5+(pz-back)*dv/(front-back))*(span-1)));
          const a=Math.floor(ix),b=Math.floor(iz),fx=ix-a,fz=iz-b;
          const i=(b*span+a)*4,di=a<span-1?4:0,dj=b<span-1?span*4:0,at=((y-y0)*tile.width+x-x0)*4;
          for(let k=0;k<3;k++){
            const first=pixels[i+k]*(1-fx)+pixels[i+di+k]*fx;
            const next=pixels[i+dj+k]*(1-fx)+pixels[i+di+dj+k]*fx;
            dst[at+k]=base[k]+wash*(first*(1-fz)+next*fz);
          }
          dst[at+3]=255;
        }
      }
      brush.putImageData(out,0,0);lightRasters.set(item,{stamp,canvas:tile,x:x0,y:y0});
      ctx.drawImage(tile,x0,y0);return true;
    }
    // Tessellate the receding surfaces in the doorway view so the rose image
    // follows the vanishing lines instead of stretching into a parallelogram.
    function drawPerspectivePlane(item,pts){
      const [a,b,,d]=item.points;
      const along=b.map((v,i)=>v-a[i]),cross=d.map((v,i)=>v-a[i]);
      const loam=item.asset==='loam'||item.asset==='mineral';
      const texture=loam?earthTexture(item.asset==='mineral'):textures[item.asset];
      if(item.lightLevel && item.points.every(p=>p[1]===a[1]) && paintHorizontalLight(item,pts,texture))return;
      ctx.save();ctx.fillStyle=item.fill;ctx.beginPath();
      pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
      if(!texture){ctx.restore();return;}
      let [u,v,du,dv]=item.crop;
      const ratio=Math.hypot(...along)/Math.hypot(...cross), source=texture.width/texture.height;
      if(!loam){
        if(source>ratio){du=ratio/source;u=(1-du)*.5;}
        else {dv=source/ratio;v=(1-dv)*.5;}
      }
      const perspective=(u,v)=>point(a.map((p,i)=>p+along[i]*u+cross[i]*v));
      const cols=Math.min(24,Math.max(1,Math.ceil(Math.abs(pts[0][2]-pts[1][2])/.25)));
      const rows=Math.min(24,Math.max(1,Math.ceil(Math.abs(pts[0][2]-pts[3][2])/.25)));
      ctx.globalAlpha=item.lightLevel||1;
      // Each source cell is drawn twice, with its diagonally opposed triangle
      // clipped off. An overlapping half-pixel path suppresses raster seams.
      function triangle(p,q,r,x,y,cw,ch,opposite){
        ctx.save();
        const mid=[(p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3];
        const expand=(a,i)=>a[i]+(a[i]-mid[i])*.55/Math.max(1,Math.hypot(a[0]-mid[0],a[1]-mid[1]));
        ctx.beginPath();ctx.moveTo(expand(p,0),expand(p,1));ctx.lineTo(expand(q,0),expand(q,1));
        ctx.lineTo(expand(r,0),expand(r,1));ctx.closePath();ctx.clip();
        ctx.transform(q[0]-p[0],q[1]-p[1],r[0]-p[0],r[1]-p[1],p[0],p[1]);
        if(opposite){ctx.translate(1,1);ctx.scale(-1,-1);}
        ctx.drawImage(texture,x,y,cw,ch,0,0,1,1);
        ctx.restore();
      }
      const cw=texture.width*du/cols,ch=texture.height*dv/rows;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const u0=i/cols,u1=(i+1)/cols,v0=j/rows,v1=(j+1)/rows;
        const corners=[perspective(u0,v0),perspective(u1,v0),perspective(u1,v1),perspective(u0,v1)];
        if(corners.every(p=>p[0]<-1)||corners.every(p=>p[0]>width+1)||
           corners.every(p=>p[1]<-1)||corners.every(p=>p[1]>height+1)||corners.every(p=>p[2]>-.1))continue;
        const x=u*texture.width+i*cw,y=v*texture.height+j*ch;
        triangle(corners[0],corners[1],corners[3],x,y,cw,ch,false);
        triangle(corners[2],corners[3],corners[1],x,y,cw,ch,true);
      }
      ctx.restore();
    }

    function paintBloom(mark,a){
      const width=mark.size*scale*2;
      ctx.save();ctx.translate(a[0],a[1]);
      const bloom=flowers[mark.seed%4];
      if(bloom){
        if(mark.seed%2)ctx.scale(-1,1);
        const size=width*.86;
        ctx.drawImage(bloom,-width*.5,-size*.91,width,size);
      } else {
        const r=width*.5;
        const g=ctx.createRadialGradient(-r*.13,-r*1.02,.1,0,-r*.61,r*1.16);
        g.addColorStop(0,'#fce6ec');g.addColorStop(.61,'#e69fba');g.addColorStop(1,'#a65370');
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-r*.16,0);
        ctx.bezierCurveTo(-r*.67,-r*.04,-r*.93,-r*.65,-r,-r*1.10);
        ctx.bezierCurveTo(-r*.90,-r*1.40,-r*.6,-r*1.12,-r*.48,-r*1.36);
        ctx.bezierCurveTo(-r*.10,-r*1.74,r*.18,-r*1.27,r*.37,-r*1.40);
        ctx.bezierCurveTo(r*.61,-r*1.53,r*.88,-r*1.18,r,-r*.96);
        ctx.bezierCurveTo(r*.72,-r*.19,r*.48,-r*.07,r*.16,0);ctx.fill();
      }
      ctx.restore();
    }
    function paintTag(item,a){
      const width=item.size*scale,h=width*.38;
      ctx.save();ctx.translate(a[0],a[1]);ctx.rotate((item.seed%5-2)*.035);
      ctx.fillStyle=item.fill;ctx.fillRect(0,-h*.25,width,h);
      ctx.lineWidth=Math.max(.35,width*.012);ctx.strokeStyle='#a79989';ctx.strokeRect(0,-h*.25,width,h);
      if(width>=13) {
        ctx.fillStyle='#352d2d';ctx.font='500 '+(width*.225)+'px ui-monospace,Menlo,monospace';
        ctx.textBaseline='middle';ctx.fillText(item.number,width*.056,h*.31,width*.91);
      }
      ctx.restore();
    }
    function paint(item){
      const pts=item.points.map(point), a=pts[0];
      if(atEntrance){
        const distances=pts.map(p=>-p[2]);
        if(distances.every(z=>z<.10))return;
        const depth=distances.reduce((sum,z)=>sum+z,0)/distances.length;
        scale=focal/Math.max(.10,depth);
      }
      if(item.kind==='image'){drawImagePlane(item,pts);return;}
      if(item.kind==='tag'){paintTag(item,a);return;}
      if(item.kind==='rose'){paintBloom(item,a);return;}
      if(item.kind==='face'||item.kind==='stroke'){
        ctx.beginPath();ctx.moveTo(a[0],a[1]);
        for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);
        if(item.kind==='face'){
          ctx.closePath();
          if(item.enamel){
            const x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0]));
            const y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
            const pigment=parseInt(item.fill.slice(1),16);
            const rgb=[pigment>>16,pigment>>8&255,pigment&255];
            const tint=d=>'rgb('+rgb.map((v,k)=>bound(Math.round(v+d[k]),0,255)).join(',')+')';
            const g=ctx.createLinearGradient(x0,y1,x1+.005,y0-.005);
            g.addColorStop(0,tint([10,-14,-8]));g.addColorStop(.34,tint([5,-3,-3]));
            g.addColorStop(.73,tint([-1,2,1]));g.addColorStop(1,tint([9,9,8]));ctx.fillStyle=g;
          }else ctx.fillStyle=item.fill;
          ctx.fill();
          if(item.finish)paintMutantFinish(ctx,pts,item.finish,metalTiles);
        }
        if(item.stroke){ctx.strokeStyle=item.stroke;ctx.lineWidth=Math.max(.40,item.weight*scale);ctx.stroke();}
        return;
      }
      const radius=Math.max(.24,item.size*scale);ctx.fillStyle=item.fill;
      ctx.beginPath();ctx.ellipse(a[0],a[1],radius,radius*.84,0,0,TAU);ctx.fill();
    }
    function rank(item){
      if(item.sortAt) {
        const [x,y,z]=item.sortAt;
        return (x*sx+z*sz)*ce+y*sy;
      }
      let x=0,y=0,z=0;
      for(const p of item.points){x+=p[0];y+=p[1];z+=p[2];}
      return ((x*sx+z*sz)*ce+y*sy)/item.points.length;
    }
    function paintSorted(items){items.map(o=>[rank(o),o]).sort((a,b)=>a[0]-b[0]).forEach(el=>paint(el[1]));}
    function draw(){
      request=0;if(destroyed)return;
      const rect=canvas.getBoundingClientRect();
      width=rect.width;height=rect.height;if(width<3||height<3)return;
      ratio=Math.min(window.devicePixelRatio||1,2);
      const pw=Math.round(width*ratio),ph=Math.round(height*ratio);
      if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
      if(atEntrance && projectionMode==='day') {
        const sky=ctx.createLinearGradient(0,0,0,height);
        sky.addColorStop(0,'#9a979a');sky.addColorStop(.55,'#a3a09d');sky.addColorStop(1,'#797775');
        ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
      }
      if(atSpecimen || atMutant || atSoil) {
        const ambient=ctx.createLinearGradient(0,0,width*.56,height);
        ambient.addColorStop(0,'#343237');ambient.addColorStop(.64,'#29282a');ambient.addColorStop(1,'#1e2021');
        ctx.fillStyle=ambient;ctx.fillRect(0,0,width,height);
      }
      sx=Math.sin(angle);sz=Math.cos(angle);sy=Math.sin(elev);ce=Math.cos(elev);
      const {w,d,h}=layout.shell;
      const spanX=w*1.03*Math.abs(sz)+d*1.05*Math.abs(sx);
      const spanY=(w*1.03*Math.abs(sx)+d*1.05*Math.abs(sz))*sy+h*1.06*ce;
      scale=Math.min(width*.87/spanX,height*.83/spanY)*mag;
      cx=width*.50;cy=height*.50;ctx.lineJoin='round';ctx.lineCap='round';
      if(atEntrance){
        eye=[-w/2-.39,Math.min(1.53,h*.58),0];
        focal=Math.min(height*.67,width*.61)*mag;
        cx=width*.5;cy=height*.50;
      }
      const desk=layout.items.desktop;
      const dx=desk.x-w/2, dz=desk.z-d/2;
      const study=focusRose();
      if(atSpecimen) {
        const sample=study.point;
        scale=mag*Math.min(width/1.55,height/Math.max(.4,study.upperTip-study.soil+.36));
        const target=point([sample[0],(study.soil+study.upperTip)*.5+.04,sample[2]]);
        cx+=width*.5-target[0];cy+=height*.5-target[1];
      } else if(atMutant) {
        const selected=model.metalSpecimens[0];
        const projected=selected.crownBounds.map(point);
        const xs=projected.map(p=>p[0]),ys=projected.map(p=>p[1]);
        const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
        const fit=Math.min(width*.84/Math.max(1,x1-x0),height*.80/Math.max(1,y1-y0));
        const centerX=(x0+x1)*.5,centerY=(y0+y1)*.5;
        cx=width*.5+(cx-centerX)*fit*mag;cy=height*.51+(cy-centerY)*fit*mag;
        scale*=fit*mag;
      } else if(atSoil) {
        scale=mag*Math.min(width/(width<600?1.14:1.89),height/.88);
        const target=point(model.soilFocus);
        cx+=width*.50-target[0];cy+=height*.57-target[1];
      } else if(atStation) {
        scale=mag*Math.min(width*.84/Math.max(desk.w+.30,desk.d,.75),height*.87/Math.max(desk.h,.8));
        const target=point([dx,desk.h*.50,dz]);
        cx+=width*.5-target[0];cy+=height*.5-target[1];
      }
      if (onProject) {
        const anchors=window.pavilionDetailAnchors(layout);
        onProject(anchors.map(([x,y,z])=>point([x-w/2,y,z-d/2])));
      }
      // Soft shadow stays under the floor during orbit, including top view.
      if(!atEntrance){
      const ground=point([0,-.15,0]);ctx.save();ctx.translate(ground[0],ground[1]);
      ctx.scale(Math.max(1,spanX*scale*.62),Math.max(1,(.28+sy*1.85)*scale));
      const grad=ctx.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,'rgba(54,56,46,.18)');grad.addColorStop(.66,'rgba(60,60,52,.09)');grad.addColorStop(1,'rgba(60,60,52,0)');
      ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
      }
      const scheme=window.pavilionScreenSchemes[ceilingMode];
      if(!atSoil && !atMutant){
        if(!atEntrance)paintSorted(model.floor);
        const dark=projectionMode==='dark';
        paint(dark?{...model.matteFloor,fill:'#514b50'}:model.matteFloor);
        if(dark && scheme.floor)model.floorLight.forEach(paint);
        // Roof cutaway from above; the lining can be seen from the threshold.
        if(atEntrance){
          paint(dark?{...model.matteCeiling,fill:'#524e51'}:model.matteCeiling);
          if(scheme.ceiling==='screen'){
            paintSorted(model.screenShell); model.overheadScreen.forEach(paint);
          }else if(dark && scheme.ceiling==='projection')model.ceilingLight.forEach(paint);
        }
      }
      // The close view sits in the aisle, in front of the workstation. Geometry
      // behind the visitor (e.g. the opposing rose bed in B) is outside this view.
      const visitorDistance=Math.max(.85,desk.d*.8+.5);
      let visibleParts=model.parts.filter(part=>!part.projector ||
        (part.projector==='floor' ? scheme.floor : scheme.ceiling==='projection'));
      if(!atEntrance && scheme.ceiling==='screen')visibleParts=visibleParts.concat(model.screenShell);
      if(atStation) {
        visibleParts=visibleParts.filter(part=>part.points.some(([x,,z])=>(x-dx)*sx+(z-dz)*sz<=visitorDistance));
      } else if(atSpecimen) {
        const activeIDs=new Set(model.specimens.filter(s=>s.id===study.id).map(s=>Number(s.number)));
        visibleParts=visibleParts.filter(part=>part.bedId===study.id || activeIDs.has(part.cableOwner));
      }
      // In the specimen detail the viewer stands in the aisle on the leaf-label side.
      // Draw the attached paper tags last so their own small twigs cannot obscure the print.
      if(atMutant) {
        const selected=model.metalSpecimens[0];
        visibleParts=visibleParts.filter(part=>part.fixtureId===selected.id);
        paintSorted(visibleParts);return;
      }
      // The street section isolates the adjoining beds at the camera-side
      // glazing. Orthographic projection otherwise brings the rear section up
      // into the frame even when the observer is standing against the glass.
      if(atSoil) {
        const side=Math.sign(model.soilFocus[2])||1;
        visibleParts=visibleParts.filter(part=>{
          if(!part.soilDivider && !part.bedId && !part.fixtureId?.startsWith('mutant'))return false;
          return part.points.every(p=>side*p[2]>0);
        });
      }
      // A wall-flush opaque soil face occludes every fitting inside the glass.
      // Painter-sorted stems and chips must never project through this skin.
      const atFront=part=>part.points.every(p=>Math.abs(p[2]-(sz>=0?d/2:-d/2))<.002);
      function paintStreetFace(items){
        if(atEntrance || atStation || atSpecimen || Math.abs(sz)<.001)return;
        const front=items.filter(part=>part.kind==='image' && (part.asset==='mineral'||part.asset==='loam') && atFront(part));
        paintSorted(front);
        for(const divider of items.filter(part=>part.soilDivider && part.kind==='stroke')){
          const edge=divider.points.filter(p=>Math.abs(p[2]-(sz>=0?d/2:-d/2))<.002);
          if(edge.length===2)paint({...divider,points:edge});
        }
        if(!atSoil)paintSorted(items.filter(part=>part.glazing && atFront(part)));
      }
      if(atSoil){paintSorted(visibleParts);paintStreetFace(visibleParts);return;}
      const readableTags=atSpecimen ? visibleParts.filter(part=>part.kind==='tag' && part.bedId===study.id) : [];
      const detailBlooms=atSpecimen ? visibleParts.filter(part=>part.kind==='rose' && part.bedId===study.id) : [];
      if(atSpecimen) visibleParts=visibleParts.filter(part=>!part.fixture && part.kind!=='tag' && part.kind!=='rose');
      if(sx<=0) {
        paintSorted(model.wall);
        model.insideDisplay.forEach(part=>paint({...part,lightLevel:projectionMode==='day'?.76:.98}));
        paintSorted(visibleParts);paintStreetFace(visibleParts);
      } else {
        paintSorted(visibleParts);paintStreetFace(visibleParts);
        paintSorted(model.wall);
        if(scheme.exterior){
          paintSorted(model.outsideDisplay.slice(0,-1));
          paint(model.outsideDisplay[model.outsideDisplay.length-1]);
        }
      }
      if(atSpecimen){paintSorted(detailBlooms);paintSorted(readableTags);}
    }
    function invalidate(){if(!destroyed&&!request)request=window.requestAnimationFrame(draw);}
    function orbitDelta(delta) {
      angle+=delta;
      if(atEntrance)angle=bound(angle,-Math.PI/2-.31,-Math.PI/2+.31);
    }
    function pitchDelta(delta) {
      elev=atEntrance?bound(elev+delta,-.18,.18):bound(elev+delta,.05,Math.PI/2);
    }
    function rotate(delta){orbitDelta(Number(delta)||0);invalidate();}
    function top(){reset();elev=Math.PI/2;angle=0;invalidate();}
    function reset(){canvas.style.height='';atEntrance=false;atStation=false;atSpecimen=false;atSoil=false;atMutant=false;angle=home.angle;elev=home.elev;mag=1;invalidate();}
    function inside() {
      reset();atEntrance=true;angle=-Math.PI/2;elev=.012;mag=1;invalidate();
    }
    function focusRose() {
      const row=model.specimens.filter(s=>s.id===model.specimens[0].id && s.row===0);
      return row[Math.floor(row.length/2)];
    }
    function specimen() {
      atEntrance=false;atStation=false;atSoil=false;atMutant=false;atSpecimen=true;
      const sample=focusRose();
      const aisle=sample.point[2]<0 ? 0 : Math.PI;
      angle=aisle-.20;
      canvas.style.height='clamp(330px, 78svh, 800px)';
      elev=.11;mag=1;invalidate();
    }
    function street() {
      reset();angle=.92;elev=.25;invalidate();
    }
    function mutant() {
      reset();
      if(!model.metalSpecimens.length)return;
      atMutant=true;angle=-model.metalSpecimens[0].angle-.23;elev=.20;invalidate();
    }
    function soil() {
      reset();atSoil=true;
      angle=model.soilFocus[2]<0 ? Math.PI+.045 : -.045;
      elev=.12;mag=1;invalidate();
    }
    function station() {
      canvas.style.height='';atEntrance=false;atSpecimen=false;atSoil=false;atMutant=false;atStation=true;
      angle=-(layout.items.desktop.angle*Math.PI/180)-.24;
      elev=.175;mag=1;invalidate();
    }
    function setCeilingMode(mode) {
      if(!Object.hasOwn(window.pavilionScreenSchemes,mode))return;
      if(ceilingMode!==mode){ceilingMode=mode;invalidate();}
    }
    function setProjectionMode(mode) {
      if(mode!=='day' && mode!=='dark')return;
      if(projectionMode!==mode){projectionMode=mode;invalidate();}
    }
    function zoom(factor){const f=Number(factor);if(f>0)mag=bound(mag*f,.65,1.85);invalidate();}
    const pointers=new Map();let distance=0;
    function gap(){const [a,b]=[...pointers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;}
    function start(e){if(e.button!==undefined&&e.button!==0)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});distance=gap();canvas.setPointerCapture(e.pointerId);}
    function move(e){
      const old=pointers.get(e.pointerId);if(!old)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size===2){const n=gap();if(distance>0)zoom(n/distance);distance=n;}
      else if(pointers.size===1){
        orbitDelta(-(e.clientX-old.x)*.008);pitchDelta((e.clientY-old.y)*.006);invalidate();
      }
    }
    function end(e){pointers.delete(e.pointerId);distance=gap();}
    function key(e){
      switch(e.key){
        case 'ArrowLeft':rotate(-.15);break;case 'ArrowRight':rotate(.15);break;
        case 'ArrowUp':pitchDelta(.12);invalidate();break;
        case 'ArrowDown':pitchDelta(-.12);invalidate();break;
        case '+':case '=':zoom(1.1);break;case '-':zoom(1/1.1);break;case 'Home':reset();break;default:return;
      }
      e.preventDefault();
    }
    const events={pointerdown:start,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end,keydown:key};
    Object.entries(events).forEach(([type,fn])=>canvas.addEventListener(type,fn));
    canvas.style.touchAction='none';if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
    if(!canvas.hasAttribute('aria-label'))canvas.setAttribute('aria-label','Rotatable glass pavilion model. Arrow keys orbit. Plus and minus zoom. Home resets the view.');
    const observer=window.ResizeObserver?new ResizeObserver(invalidate):null;
    if(observer)observer.observe(canvas);else window.addEventListener('resize',invalidate);
    invalidate();
    return {rotate,top,reset,zoom,inside,setProjectionMode,setCeilingMode,station,specimen,soil,mutant,street,redraw:invalidate,destroy(){
      destroyed=true;if(request)window.cancelAnimationFrame(request);observer?.disconnect();
      window.removeEventListener('resize',invalidate);Object.entries(events).forEach(([type,fn])=>canvas.removeEventListener(type,fn));
    }};
  }
  window.mountRoseModel=mountRoseModel;
})();

(function () {
  'use strict';
  const names = {shell:'Glass box', roses:'Pink roses', mutant:'Rose Mutant', desktop:'Standing console',
    projection:'Indoor end-wall projection', capture:'QR station', speaker:'Speaker', exterior:'Optional street-facing display'};
  const symbols = {roses:'R',mutant:'M',desktop:'D',projection:'',capture:'Q',speaker:'S',exterior:'E'};
  const artistPlans = JSON.parse(document.getElementById('artist-layouts').textContent);
  const bound = (value, min, max) => Math.max(min, Math.min(max, value));
  const toRad = angle => angle * Math.PI / 180;
  // A plan position carries a lower and an upper flower, each with its own specimen number.
  function roseSpecimens(id,width) {
    const bed=Number(id.split('-')[1] || 1);
    const columns=bound(Math.round(width/.32),1,40);
    return [0,1].flatMap(row => Array.from({length:columns},(_,index)=>({
      row, u:(index+.5)/columns, v:.5,
      number:String(10341+(bed-1)*100+row*50+index).padStart(6,'0')
    })));
  }
  window.pavilionRoseSpecimens=roseSpecimens;
  const isBed = kind => kind==='roses' || kind==='mutant';
  function soilSeams(layout) {
    const beds=Object.entries(layout.items).filter(([id])=>isBed(id.split('-')[0]));
    const seams=[];
    for (const [leftId,left] of beds) {
      for (const [rightId,right] of beds) {
        if (leftId.split('-')[0]===rightId.split('-')[0]) continue;
        const x=left.x+left.w/2;
        if (Math.abs(x-(right.x-right.w/2))>.0011) continue;
        const front=Math.max(left.z-left.d/2,right.z-right.d/2);
        const back=Math.min(left.z+left.d/2,right.z+right.d/2);
        if (back>front+.001) seams.push({x,z:(back+front)/2,d:back-front,leftId,rightId});
      }
    }
    return seams;
  }
  window.pavilionSoilSeams=soilSeams;
  // Native sculptural footprint relative to its root, in metres at the model's 1.09 scale.
  // The two permitted bed orientations share the 3D view's 15 mm glass clearance.
  function mutantRoot(item,room) {
    const far=item.angle===-180;
    const along=far ? room.w-item.x : item.x;
    const inward=far ? room.d-item.z : item.z;
    const clear=(origin,span,low,high)=>
      Math.max(0,.015-origin-low)+Math.min(0,span-.015-origin-high);
    const dx=clear(along,room.w,-.49704,.67540), dz=clear(inward,room.d,-.31459,.48172);
    return {u:.5+dx/item.w,v:.5+dz/item.d};
  }
  const details = [
    {title:'Fresh rose specimens', camera:'specimen', caption:'Touching a numbered pink rose changes the sound and the projected image. The flowers sit in two vertical tiers, each with its own wire leading to the ceiling.'},
    {title:'Metal Rose Mutants', camera:'mutant', caption:'One of the two touchable metal sculptures, installed on opposite sides of the aisle. Curled tendrils rise from the bud and twisted roots reach into dry mineral soil. The metal rose and its separately wired, blunted thorn each produce a different sound and image. Touching both layers the responses.'},
    {title:'Soil at the glass', camera:'soil', caption:'Fine roots intertwine with cables and circuit boards on the fresh rose side. A clear divider meets the cracked earth and swollen roots of the mutant bed.'},
    {title:'Standing console', camera:'station', caption:'At the main screen, visitors find their rose by its specimen number and can write about the encounter. When they choose to capture the projection, the small CRT above shows the still, its specimen number and a QR code for download.'},
    {title:'End-wall projection and options', camera:'street', caption:'The base installation projects onto the indoor end wall. The options below depend on site conditions and equipment support.'}
  ];
  function detailAnchors(layout) {
    const {shell,items}=layout, rose=items.roses, metal=items.mutant;
    const root=mutantRoot(metal,shell);
    const seam=soilSeams(layout).sort((a,b)=>b.z-a.z)[0];
    const local=(item,u,v,y)=>{
      const angle=toRad(item.angle), x=(u-.5)*item.w, z=(v-.5)*item.d;
      return [item.x+x*Math.cos(angle)-z*Math.sin(angle),y,item.z+x*Math.sin(angle)+z*Math.cos(angle)];
    };
    const positions=roseSpecimens('roses',rose.w).filter(s=>s.row===0);
    const middle=positions[Math.floor(positions.length/2)];
    return [
      local(rose,middle.u,.5,rose.h*.84),
      local(metal,root.u,root.v,metal.h*.84),
      seam ? [seam.x,.30,seam.z+(seam.z>shell.d/2?1:-1)*seam.d/2] : [rose.x,.30,rose.z],
      local(items.desktop,.5,.65,items.desktop.h*1.45/2.02),
      [items.projection.x-items.projection.w/2,items.projection.h*.63,items.projection.z]
    ];
  }
  window.pavilionDetailAnchors=detailAnchors;
  function itemName(id) {
    const [kind, number] = id.split('-');
    if (kind === 'speaker') return 'Speaker '+(number || '1');
    return number ? names[kind]+' '+number : names[kind];
  }
  function addEquipment(layout) {
    const {w,d,h}=layout.shell;
    const inset=.30;
    const corners=[[inset,inset,-35],[w-inset,inset,35],[w-inset,d-inset,145],[inset,d-inset,-145]];
    corners.forEach(([x,z,angle],i)=>{
      layout.items[i ? 'speaker-'+(i+1) : 'speaker']={x,z,w:.22,d:.18,h:h-.52,angle};
    });
    layout.items.exterior={x:w+.06,z:d/2,w:.12,d,h,angle:0};
  }
  // Intersect the actual, rotated footprints with a line across the central aisle.
  function aisleAt(layout, x) {
    const middle=layout.shell.d/2;
    let near=0,far=layout.shell.d;
    for (const [id,item] of Object.entries(layout.items)) {
      if (id.startsWith('speaker') || id.startsWith('exterior')) continue;
      const angle=toRad(item.angle),cos=Math.cos(angle),sin=Math.sin(angle);
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
        const u=i*item.w/2,v=j*item.d/2;
        return [item.x+u*cos-v*sin,item.z+u*sin+v*cos];
      });
      const cuts=[];
      corners.forEach(([ax,az],index)=>{
        const [bx,bz]=corners[(index+1)%4];
        if ((ax<=x && x<bx) || (bx<=x && x<ax)) cuts.push(az+(bz-az)*(x-ax)/(bx-ax));
      });
      if (cuts.length<2) continue;
      const lo=Math.min(...cuts),hi=Math.max(...cuts);
      if (lo<middle && middle<hi) return null;
      if (hi<=middle) near=Math.max(near,hi);
      if (lo>=middle) far=Math.min(far,lo);
    }
    return near>0 && far<layout.shell.d && far>near ? {near,far} : null;
  }
  function connect() {
    const root = document.querySelector('[data-pavilion-viewer]');
    if (!root || root.dataset.connected) return;
    root.dataset.connected = 'true';
    const one = selector => root.querySelector(selector);
    const floor = one('[data-pv-floor]'), workspace = one('[data-pv-workspace]');
    const aisle = one('[data-pv-aisle]'), projectedFloor = one('[data-pv-projected-floor]');
    const status = one('[data-pv-model-status]');
    const plan = one('[data-pv-stage="plan"]'), orbit = one('[data-pv-stage="orbit"]');
    let model = null;
    const specimenCount=one('[data-pv-count]');
    let lighting='day', ceiling='wall-only', screenAngle='inside';
    const dividerLayer=document.createElement('div');
    dividerLayer.className='pv-soil-seams';
    dividerLayer.setAttribute('aria-hidden','true');
    floor.append(dividerLayer);
    const layout = artistPlans.A;
    addEquipment(layout);
    const footprints = {};
    const detail=one('[data-pv-detail]'), detailTitle=one('[data-pv-detail-title]');
    const detailCanvas=one('[data-pv-detail-model]');
    const pinLayers=[one('[data-pv-plan-pins]'),one('[data-pv-orbit-pins]')];
    let detailIndex=-1, detailModel=null;
    let detailOpener = null;
    const detailButtons = details.map(() => []);
    function makeDetailButton(index) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', (index + 1) + ' · ' + details[index].title);
      button.setAttribute('aria-controls', detail.id);
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => openDetail(index, button));
      detailButtons[index].push(button);
      return button;
    }
    const pinSets=pinLayers.map(layer=>details.map(({title},index)=>{
      const button=makeDetailButton(index), line=document.createElement('i');
      button.className='pv-pin'; line.className='pv-pin-line';
      button.textContent=String(index+1); button.dataset.pvDetailPin=String(index+1);
      button.title=title;
      line.setAttribute('aria-hidden','true'); layer.append(line,button);
      return {button,line};
    }));
    const detailLinks = one('[data-pv-detail-links]');
    if (detailLinks) {
      details.forEach(({title}, index) => {
        const button = makeDetailButton(index);
        const number = document.createElement('span');
        number.className = 'pv-detail-number';
        number.textContent = String(index + 1);
        const name = document.createElement('span');
        name.className = 'pv-detail-name';
        name.textContent = title;
        button.append(number, name);
        detailLinks.append(button);
      });
      detailLinks.hidden = false;
    }
    function syncDetailButtons() {
      detailButtons.forEach((buttons, index) => {
        for (const button of buttons) button.setAttribute('aria-expanded', String(detailIndex === index));
      });
    }
    const screenStudy=one('[data-pv-screen-study]');
    function applyModes(viewer) {
      if (!viewer) return;
      viewer.setProjectionMode(lighting);
      viewer.setCeilingMode(ceiling);
    }
    function detailCamera() {
      const camera=details[detailIndex].camera;
      return camera==='street' ? screenAngle : camera;
    }
    screenStudy.addEventListener('change',event=>{
      if (!event.target.matches('[data-screen-view]') || screenStudy.hidden) return;
      const chosen=event.target.value;
      if (chosen!=='inside' && chosen!=='street') return;
      screenAngle=chosen;
      detailModel?.[chosen]();
    });
    function updateCaption() {
      const spec=details[detailIndex];
      let text=spec.caption;
      if (spec.camera==='station') {
        const heightScale=layout.items.desktop.h/2.02;
        text+=' The keyboard is about '+Math.round(98*heightScale)+' cm above the floor and the centre of the main screen about '+Math.round(145*heightScale)+' cm.';
      }
      one('[data-pv-detail-caption]').textContent=text;
    }
    function openDetail(index, opener = null) {
      detailOpener = opener;
      detailIndex=index; detail.hidden=false;
      const spec=details[index];
      detailTitle.textContent=(index+1)+' · '+spec.title;
      one('[data-pv-archive-closeup]').hidden=spec.camera!=='station';
      screenStudy.hidden=spec.camera!=='street';
      if (!screenStudy.hidden) {
        screenAngle=ceiling==='exterior'?'street':'inside';
        const viewSelect=screenStudy.querySelector('[data-screen-view]');
        if (viewSelect) viewSelect.value=screenAngle;
      }
      updateCaption();
      detailCanvas.setAttribute('aria-label',spec.title+' in 3D');
      try {
        if (!detailModel) {
          detailModel = window.mountRoseModel(detailCanvas, layout);
          applyModes(detailModel);
        }
        detailModel[detailCamera()]();
      } catch {
        one('[data-pv-detail-caption]').textContent=spec.caption+' This browser could not render the 3D view.';
      }
      syncDetailButtons();
      detailTitle.focus({preventScroll:true}); detail.scrollIntoView({block:'start'});
    }
    one('[data-pv-close-detail]').addEventListener('click',()=>{
      const index=detailIndex;
      detailIndex=-1; detail.hidden=true; detailModel?.destroy(); detailModel=null;
      syncDetailButtons();
      const visiblePin = pinSets[plan.hidden ? 1 : 0][index].button;
      const returnTo = detailOpener && !detailOpener.closest('[hidden]') ? detailOpener : visiblePin;
      detailOpener = null;
      returnTo.focus();
    });
    // Keep callouts tethered to their physical point, including in a narrow viewport
    // or when an orbit projects two distinct fixtures to the same place.
    function positionPins(layerIndex,points,offsets) {
      const box=pinLayers[layerIndex], width=box.clientWidth, height=box.clientHeight;
      if (width<1 || height<1) return;
      const placed=[];
      points.forEach(([anchorX,anchorY],i)=>{
        const [ox,oy]=offsets[i];
        let x,y;
        const start=Math.atan2(oy,ox), radius=Math.hypot(ox,oy);
        const at=(a,r)=>[bound(anchorX+Math.cos(a)*r,18,width-18),bound(anchorY+Math.sin(a)*r,18,height-18)];
        search: for (const extra of [0,20,40,65]) for(const delta of [0,.8,-.8,1.6,-1.6,2.4,-2.4,Math.PI]) {
          [x,y]=at(start+delta,radius+extra);
          if (placed.every(([a,b])=>Math.abs(x-a)>=36 || Math.abs(y-b)>=36)) break search;
        }
        placed.push([x,y]);
        const {button,line}=pinSets[layerIndex][i];
        button.style.left=x+'px';button.style.top=y+'px';
        const dx=x-anchorX,dy=y-anchorY;
        line.style.left=anchorX+'px';line.style.top=anchorY+'px';
        line.style.width=Math.hypot(dx,dy)+'px';line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
      });
    }
    function makeFootprints() {
      for (const id of Object.keys(layout.items)) {
        const footprint = document.createElement('div'), label = document.createElement('span');
        footprint.dataset.pvItem = id;
        footprint.setAttribute('role', 'img');
        const [kind,number]=id.split('-');
        footprint.className = 'pv-item pv-'+kind;
        footprint.title=itemName(id); footprint.setAttribute('aria-label',itemName(id));
        if(layout.items[id].planting) footprint.dataset.planting=layout.items[id].planting;
        label.textContent=symbols[kind]+(number || (kind==='speaker' ? '1' : ''));
        if (kind==='roses' || kind==='mutant') {
          label.dataset.fullName=names[kind];
          label.dataset.shortName=label.textContent;
        }
        footprint.append(label);
        if (kind==='roses') {
          const row=document.createElement('div');
          row.className='pv-specimens';
          row.setAttribute('aria-hidden','true');
          footprint.append(row);
        } else if (kind==='desktop') {
          const cabinets=document.createElement('i'), stance=document.createElement('i');
          cabinets.className='pv-console-cabinets'; stance.className='pv-console-stance';
          cabinets.setAttribute('aria-hidden','true'); stance.setAttribute('aria-hidden','true');
          footprint.append(cabinets,stance);
        } else if (kind==='mutant') {
          const crown=document.createElement('i');
          crown.className='pv-mutant-crown';
          crown.setAttribute('aria-hidden','true');
          footprint.append(crown);
        }
        floor.append(footprint);
        footprints[id] = footprint;
      }
    }
    function drawPlan() {
      if (specimenCount) {
        const total=Object.entries(layout.items).filter(([id])=>id.split('-')[0]==='roses')
          .reduce((sum,[id,item])=>sum+roseSpecimens(id,item.w).length,0);
        const sculptures=Object.keys(layout.items).filter(id=>id.split('-')[0]==='mutant').length;
        const message=total+' fresh roses in two tiers · '+sculptures+' metal Rose Mutants';
        if (specimenCount.textContent!==message) specimenCount.textContent=message;
      }
      footprints.exterior.hidden=ceiling!=='exterior';
      if (plan.hidden || workspace.clientWidth < 12) return;
      const room = layout.shell;
      const pixels = Math.min((workspace.clientWidth-30)/(room.w+1.30),(workspace.clientHeight-30)/(room.d+1.30));
      floor.style.width = room.w*pixels+'px'; floor.style.height = room.d*pixels+'px';
      const viewBounds=workspace.getBoundingClientRect(), floorBounds=floor.getBoundingClientRect();
      const anchors=detailAnchors(layout);
      const planPoints=anchors.map(([x,y,z])=>[floorBounds.left-viewBounds.left+x*pixels,floorBounds.top-viewBounds.top+z*pixels]);
      const side=z=>z>room.d/2?1:-1;
      const turn=toRad(layout.items.desktop.angle);
      const study=window.pavilionProjectionStudy(layout);
      const floorImage=study.units.find(unit=>unit.surface==='floor');
      if (lighting==='dark' && window.pavilionScreenSchemes[ceiling].floor && floorImage?.corners.length) {
        const corners=floorImage.corners;
        const x=Math.min(...corners.map(p=>p[0])), z=Math.min(...corners.map(p=>p[2]));
        const w=Math.max(...corners.map(p=>p[0]))-x, d=Math.max(...corners.map(p=>p[2]))-z;
        projectedFloor.hidden=w<=0 || d<=0;
        if (!projectedFloor.hidden) {
          Object.assign(projectedFloor.style,{left:x*pixels+'px',top:z*pixels+'px',width:w*pixels+'px',height:d*pixels+'px',
            clipPath:'polygon('+corners.map(p=>((p[0]-x)/w*100)+'% '+((p[2]-z)/d*100)+'%').join(',')+')'});
        }
      } else projectedFloor.hidden=true;
      const detailOffsets=[[0,side(anchors[0][2])*32],[0,side(anchors[1][2])*32],
        [0,side(anchors[2][2])*24],[29*Math.cos(turn)+12*Math.sin(turn),29*Math.sin(turn)+12*Math.cos(turn)],[24,0]];
      positionPins(0,planPoints,detailOffsets);
      const cut=room.w*.24,clear=aisleAt(layout,cut);
      aisle.hidden=!clear;
      if (clear) {
        aisle.style.left=cut*pixels+'px';
        aisle.style.top=clear.near*pixels+'px';
        aisle.style.height=(clear.far-clear.near)*pixels+'px';
        aisle.firstElementChild.textContent=(clear.far-clear.near).toFixed(2)+' m';
        aisle.setAttribute('aria-label','Clear aisle between the beds at this point: '+aisle.firstElementChild.textContent);
      }
      for (const id of Object.keys(layout.items)) {
        const item = layout.items[id], footprint = footprints[id], label = footprint.firstElementChild;
        footprint.style.width = item.w*pixels+'px'; footprint.style.height = item.d*pixels+'px';
        footprint.style.left = item.x/room.w*100+'%'; footprint.style.top = item.z/room.d*100+'%';
        footprint.style.transform = 'translate(-50%, -50%) rotate('+item.angle+'deg)';
        label.style.transform = 'rotate('+(-item.angle)+'deg)';
        if (label.dataset.fullName) label.textContent=item.w*pixels>100 ? label.dataset.fullName : label.dataset.shortName;
        if (id.split('-')[0]==='roses') {
          const row=footprint.lastElementChild;
          const specimens=roseSpecimens(id,item.w);
          const columns=specimens.length/2;
          if (row.childElementCount!==columns) {
            row.replaceChildren(...specimens.slice(0,columns).map(({u,v,number},index)=>{
              const blossom=document.createElement('i');
              blossom.className='pv-specimen';
              blossom.style.left=(u*100)+'%';
              blossom.style.top=(v*100)+'%';
              const upper=specimens[index+columns].number;
              blossom.title='Lower '+number+' · upper '+upper;
              blossom.dataset.specimens=number+' '+upper;
              return blossom;
            }));
          }
          row.style.setProperty('--bloom',Math.min(item.w*2/specimens.length*.49,item.d*.36)*pixels+'px');
        } else if (id.split('-')[0]==='mutant') {
          const {u,v}=mutantRoot(item,room), crown=footprint.lastElementChild;
          crown.style.left=(u*100)+'%'; crown.style.top=(v*100)+'%';
          crown.style.height=Math.max(8,Math.min(26,item.d*.43*pixels,item.w*.55*pixels))+'px';
        }
        if (id.split('-')[0]==='desktop') {
          footprint.style.setProperty('--stance-width',(.26*pixels)+'px');
          footprint.style.setProperty('--stance-length',(.235*pixels)+'px');
          footprint.style.setProperty('--stance-gap',(.08*pixels)+'px');
        }
        footprint.classList.toggle('pv-narrow', item.w*pixels<label.offsetWidth+4);
      }
      const seams=soilSeams(layout);
      while (dividerLayer.childElementCount<seams.length) dividerLayer.append(document.createElement('i'));
      while (dividerLayer.childElementCount>seams.length) dividerLayer.lastElementChild.remove();
      seams.forEach(({x,z,d},index)=>{
        const mark=dividerLayer.children[index];
        mark.style.left=(x/room.w*100)+'%'; mark.style.top=((z-d/2)/room.d*100)+'%';
        mark.style.height=(d/room.d*100)+'%';
      });
    }
    const views=Array.from(root.querySelectorAll('[data-pv-view]'));
    const viewNotes = root.querySelectorAll('[data-pv-notes]');
    function showView(view) {
      plan.hidden = view !== 'plan';
      orbit.hidden = view !== 'orbit';
      viewNotes.forEach(notes => { notes.hidden = notes.dataset.pvNotes !== view; });
      views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pvView === view)));
    }
    function switchView(view) {
      const is3D = view === 'orbit';
      showView(view);
      if (is3D) {
        try {
          if (!model) { model=window.mountRoseModel(orbit.querySelector('canvas'),layout,points=>{
            positionPins(1,points,[[0,-25],[-6,-25],[0,23],[18,-15],[23,0]]);
          }); applyModes(model); }
          status.hidden = true;
          model.redraw();
        } catch {
          showView('plan'); drawPlan();
          status.textContent='3D view is unavailable in this browser.'; status.hidden=false; return;
        }
      } else {drawPlan();}
    }
    function setModes(light,ceilingMode) {
      if (!['day','dark'].includes(light) || !Object.hasOwn(window.pavilionScreenSchemes,ceilingMode)) return;
      if (light===lighting && ceilingMode===ceiling) return;
      lighting=light; ceiling=ceilingMode;
      root.dataset.pvLightingMode=lighting; root.dataset.pvCeilingMode=ceiling;
      applyModes(model); applyModes(detailModel); drawPlan();
      document.dispatchEvent(new CustomEvent('pavilion:modes-changed',{detail:{light:lighting,ceiling}}));
    }
    root.dataset.pvLightingMode=lighting; root.dataset.pvCeilingMode=ceiling;
    // Accept page-level commands and commands sent directly to the viewer.
    for (const target of [root,document]) {
      target.addEventListener('pavilion:lighting',event=>setModes(event.detail,ceiling));
      target.addEventListener('pavilion:ceiling',event=>setModes(lighting,event.detail));
    }
    const actions={inside:()=>model.inside(),left:()=>model.rotate(-Math.PI/8),right:()=>model.rotate(Math.PI/8),
      in:()=>model.zoom(1.15),out:()=>model.zoom(1/1.15),reset:()=>model.reset()};
    views.forEach(button=>button.addEventListener('click',()=>switchView(button.dataset.pvView)));
    root.querySelectorAll('[data-pv-action]').forEach(button => {
      button.addEventListener('click', () => {
        if (orbit.hidden) switchView('orbit');
        if (!orbit.hidden) actions[button.dataset.pvAction]();
      });
    });
    root.querySelector('.pv-views').hidden=false;
    makeFootprints();
    drawPlan();
    root.addEventListener('pavilion:open-plan',()=>switchView('plan'));
    root.addEventListener('pavilion:open-3d',()=>switchView('orbit'));
    function showWorkstation() {
      switchView('orbit');
      openDetail(details.findIndex(detail=>detail.camera==='station'));
    }
    root.addEventListener('pavilion:open-workstation',showWorkstation);
    function showEntrance(light) {
      switchView('orbit');
      setModes(light,ceiling);
      if (model) model.inside();
    }
    function showScreens() {
      switchView('orbit');
      openDetail(details.findIndex(section=>section.camera==='street'));
    }
    root.addEventListener('pavilion:open-entrance',()=>showEntrance('day'));
    root.addEventListener('pavilion:open-immersive',()=>showEntrance('dark'));
    root.addEventListener('pavilion:open-screens',showScreens);
    // On a direct visit, the chapter router may have chosen a view before setup.
    if (root.dataset.routeView && !root.closest('[data-panel]').hidden) {
      root.dispatchEvent(new Event('pavilion:open-' + root.dataset.routeView));
    }
    if (window.ResizeObserver) new ResizeObserver(drawPlan).observe(workspace);
    else window.addEventListener('resize',drawPlan);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',connect,{once:true});
  else connect();
})();
