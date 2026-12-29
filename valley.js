/* A small, deterministic pixel landscape. One canvas unit is one logical pixel.
   The horizon stays anchored to the bottom when the layout changes. */
(() => {
  'use strict';
  const canvas = document.querySelector('#valley');
  const ctx = canvas.getContext('2d', { alpha: false });
  const round = Math.round, abs = Math.abs, sin = Math.sin, floor = Math.floor;
  const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  let prev = '';
  function render() {
    const { width, height } = canvas.getBoundingClientRect();
    const night = document.documentElement.dataset.theme === 'dark';
    const key = [width,height,night].join();
    if (!width || key === prev) return;
    prev=key;
    const phone = width < 740;
    const unit = phone ? Math.min(2.05,width/204) : Math.min(height/200, width/435);
    const w = canvas.width = Math.round(width/unit);
    const h = canvas.height = Math.round(height/unit);
    const Y = h-200;
    const c = ctx;
    c.setTransform(1,0,0,1,0,Y);
    let seed=37431;
    function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    const int=(a,b)=>a+floor(rnd()*(b-a+1));
    function rect(x,y,width,height,color){
      c.fillStyle=color;
      c.fillRect(round(x),round(y),round(width),round(height));
    }
    const dot=(x,y,col)=>rect(x,y,1,1,col);
    const theme=(d,n)=>night?n:d;
    function gradient(top,bottom,colors){
      const g=c.createLinearGradient(0,top,0,bottom);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    }
    function oval(x,y,a,b,col){
      for(let j=-b;j<=b;j++){
        const half=round(a*Math.sqrt(1-(j/(b+.23))**2));
        rect(x-half,y+j,2*half+1,1,col);
      }
    }
    function path(pts,col,size=1){
      for(let i=1;i<pts.length;i++){
        const [x,y]=pts[i-1], [X,Z]=pts[i], count=Math.max(1,abs(X-x),abs(Z-y));
        for(let j=0;j<=count;j++) rect(x+(X-x)*j/count, y+(Z-y)*j/count, size,size,col);
      }
    }
    function line(pts,x){
      let i=1;
      while(i<pts.length-1 && x>pts[i][0]) i++;
      let a=pts[i-1],b=pts[i];
      return a[1]+(b[1]-a[1])*clamp((x-a[0])/(b[0]-a[0]));
    }
    const cx=round(phone?w*.687:w*.783);
    const sx=round(phone?w*.343:cx-Math.min(102,w*.168));
    const horizon=140, sy=night?59:87;
    const sky=gradient(-Y,136,theme(
      ['#bacbff','#d0d7ff','#e8dffe','#ffded9','#ffe2b6'],
      ['#151635','#252758','#41397a','#845798','#ed93a4']));
    rect(0,-Y,w,h,sky);
    const aura=c.createRadialGradient(sx,sy,5,sx,sy,night?70:135);
    aura.addColorStop(0,theme('#fff2a9','#c5e5ff99'));
    aura.addColorStop(.5,theme('#ffe3b799','#989dff2a'));
    aura.addColorStop(1,theme('#ffbed800','#9298ff00'));
    rect(0,-Y,w,h,aura);
    function star(x,y,s,col){
      rect(x-s,y,2*s+1,1,col);rect(x,y-s-1,1,2*s+3,col);
    }
    for(let i=0;i<(night?150:30);i++){
      const x=int(0,w),y=int(-Y,90);
      if(i%11===0) star(x,y,1,'#ffffff');
      else dot(x,y,theme('#ffffffdc',i%3?'#dadbffab':'#fffbd0'));
    }
    // Sun or crescent moon
    if(!night){
      oval(sx,sy,24,24,'#ffefa7');oval(sx,sy,23,23,'#fffddd');
      for(let j=8;j<25;j+=4)rect(sx-25,sy+j,50,1,'#ffd29d85');
    } else {
      for(let j=-17;j<=17;j++) for(let i=-17;i<=17;i++){
        if(i*i+j*j<=281 && (i-6)**2+(j+5)**2>213) dot(sx+i,sy+j,'#fffbd5');
      }
      star(sx+14,sy-6,2,'#fff5cf');
    }
    // Stacks of cumulus clouds, with small ledges and underlit steps.
    function cloud(x,y,scale,far=false){
      const p=theme(far?['#fff8e8','#fff0e3','#ffdfd9','#f7d2de']:['#fffdf2','#fff4e7','#ffe3de','#f8ccd6'],
        far?['#b391ca','#8973b2','#735da6','#6f5fa3']:['#8b81c0','#61599c','#524d91','#4f4784']);
      c.save();c.translate(x,y);c.globalAlpha=far?.77:.94;
      const balls=[[-52,3,5],[-42,4,10],[-29,7,14],[-18,12,12],[-10,10,14],[1,16,21],[18,13,14],[26,5,11],[36,5,9],[46,2,6],[55,1,3]];
      let roof=[],shade=[];
      for(let i=-64;i<=64;i++){
        let a=0,b=0;
        for(const [mid,dy,r] of balls){
          if(abs(i-mid)<=r) a=Math.max(a,dy+Math.sqrt(r*r-(i-mid)**2));
          if(abs(i-mid-5)<=r) b=Math.max(b,dy*.74+Math.sqrt(r*r-(i-mid-5)**2));
        }
        roof.push(-round(scale*a));shade.push(-round(scale*b));
      }
      for(let i=-round(64*scale);i<=round(64*scale);i++){
        let k=clamp(round(i/scale)+64,0,128),a=roof[k],b=shade[k]+round(scale*3);
        if(a>=0) continue;
        rect(i,a,1,-a,p[0]);
        let edge=Math.max(a+1,b);
        if(edge<0)rect(i,edge,1,-edge,p[1]);
        let lower=Math.max(a+1,round(a*.39+sin(i*.18)*2*scale));
        if(lower<0)rect(i,lower,1,-lower,p[2]);
      }
      for(let k=0;k<29;k++){
        const u=int(-61,50)*scale;
        rect(u,int(-4,2)*scale,int(4,27)*scale,int(1,2),p[int(1,3)]);
      }
      for(let k=0;k<5;k++) rect(int(-77,48)*scale,int(-9,-1)*scale,int(4,22)*scale,1,p[0]);
      c.restore();
    }
    cloud(w-27,62,1.38);
    cloud(w-92,67,.58,true);
    cloud(sx-93,79,.86);
    cloud(sx-54,89,.42,true);
    cloud(sx+73,99,.85);
    cloud(3,80,.85,true);
    if(!phone){
      cloud(w*.21,109,1.47);
      cloud(w*.067,118,1.12);
      cloud(w*.38,113,.59);
    }
    cloud(sx+63,27,.32,true);
    cloud(sx-51,42,.27,true);
    if(phone){cloud(0,-Y+23,.56,true);cloud(w,-Y+109,.7,true)}
    for(let i=0;i<23;i++){
      const x=sx+int(-104,98), y=int(72,115);
      if(abs(x-sx)>23||y>94)rect(x,y,int(5,30),int(1,2),theme('#fff8dcaa','#f8afd355'));
    }
    if(!night){
      function bird(x,y,size){
        c.save();c.translate(x,y);
        path([[-size,-2],[-size+2,-2],[0,1],[size-1,-3],[size+1,-3]],'#554970');c.restore();
      }
      bird(sx-50,57,4);bird(sx-38,50,3);bird(sx-29,61,3);
    }
    function ridge(points,top,bottom,depth,amp,trees=0){
      const tint=gradient(95,depth,bottom?[top,bottom]:[top,top]);
      const ys=[];
      for(let x=0;x<w;x++){
        const jitter=sin(x*.17+amp)*1.15+sin(x*.43)*.64+sin(x*.91)*.39+sin(x*1.33)*.38;
        const y=round(line(points,x)+amp*jitter+rnd()*.9);
        ys.push(y);
        if(y<depth) rect(x,y,1,depth-y,tint);
        if(trees>0 && rnd()<.65 && y<depth){
          const th=int(1,trees);
          rect(x,y-th,1,th+1,tint);
          if(th>=4)rect(x-1,y-round(th*.55),3,round(th*.62),tint);
        }
      }
      return ys;
    }
    const peaks=[[0,115],[w*.17,142],[sx-114,116],[sx-94,108],[sx-80,111],[sx-55,94],[sx-36,106],[sx-28,105],[sx-13,115],[sx+1,118],[sx+39,93],[sx+55,97],[w-45,79],[w,104]].sort((a,b)=>a[0]-b[0]);
    const ice=ridge(phone?[[0,100],[sx-49,91],[sx-20,111],[sx-10,108],[sx,117],[sx+39,93],[sx+55,97],[w-28,79],[w,104]]:peaks,theme('#c393cd','#62589b'),theme('#ffbfb9','#d18fa8'),143,1.1);
    for(let x=1;x<w;x++){
      let y=ice[x];
      if(y>110)continue;
      const slope=(ice[x-1]-y)*Math.sign(x-sx);
      const light=theme('#ffe1d1','#bc9bd7');
      const amount=clamp(round(1+(108-y)*.28+sin(.53*x)*2+slope*2+rnd()*2),0,11);
      if(amount)rect(x,y,1,amount,light);
      if(rnd()<.48)rect(x,y+amount+1,1,2,theme('#edbcca','#aa8cc5'));
    }
    ridge(phone?[[0,102],[sx-38,116],[sx,128],[sx+38,104],[w,90]]:[[0,123],[w*.15,151],[w*.34,125],[sx-89,113],[sx-59,123],[sx-50,119],[sx-20,126],[sx,134],[sx+30,123],[sx+83,114],[w,81]].sort((a,b)=>a[0]-b[0]),theme('#a291d7','#45457f'),theme('#e7aecb','#9565a2'),145,1.45,2);
    ridge(phone?[[0,116],[sx-40,130],[sx,141],[cx,121],[w,104]]:[[0,122],[w*.27,148],[sx-98,127],[sx-80,123],[sx-55,133],[sx-32,134],[sx,145],[sx+38,129],[sx+57,128],[w,106]].sort((a,b)=>a[0]-b[0]),theme('#816fc2','#3a356c'),theme('#b497d3','#6a4b96'),146,1.08,3);
    // Lake and sun glitter
    rect(0,horizon,w,60,gradient(horizon,200,theme(['#ffd5c1','#e6b9df','#a398e7','#7e7bd2'],['#ec95ac','#8b64ab','#444889','#343575'])));
    for(let i=0;i<520;i++){
      const x=int(0,w),y=int(140,200);
      rect(x,y,int(1,15),1,rnd()>.55?'#fff8de6b':'#745ea949');
    }
    for(let y=140;y<200;y++){
      const size=(y-140)*.33+4;
      for(let j=0;j<4;j++){
        let x=sx+round((rnd()+rnd()-1)*size*2.2);
        if(rnd()<.79)rect(x-int(0,6),y,int(1,13),1,abs(x-sx)<size*.8?theme('#fff5bb','#ffe5e3'):'#ffe9d5b0');
      }
    }
    const left=phone?sx-9:sx-20;
    const pine1=theme('#8379be','#393e78'),pine2=theme('#655ca3','#262952');
    const islands=ridge(phone?[[0,123],[sx-39,141],[sx,154],[sx+52,135],[w,120]]:[[0,111],[w*.18,151],[left-97,144],[left-67,128],[left,149],[sx+8,162],[sx+47,135],[w,107]].sort((a,b)=>a[0]-b[0]),pine1,null,149,.82,4);
    for(let x=0;x<w;x++) if(islands[x]<148 && rnd()<.7)rect(x,149,1,int(0,5),pine1+'70');
    function pine(x,y,t,col,lit){
      x=round(x);y=round(y); t=round(t);
      const tw=Math.max(1,floor(t*.026));
      rect(x-floor(tw/2),y-t,tw,t,col);
      for(let i=1;i<t*.93;i++){
        const r=t*.032+i*.159;
        const k=i/(t*.118)+.11;
        const left=round(r*(.37+(k%1)*.56+rnd()*.29));
        const right=round(r*(.30+((k+.42)%1)*.62+rnd()*.31));
        let yy=round(y-t+i);
        rect(x-left,yy,left+right+1,1,col);
        if(lit&&rnd()<.54)rect(x-left,yy,int(1,Math.max(1,round(left*.45))),1,lit);
        if(i>4 && rnd()<.47){
          let len=int(1,Math.ceil(r*.66));
          rect(x-left-len,yy+1,len+1,1,col);dot(x-left-len,yy+2,col);
        }
        if(i>4 && rnd()<.38)rect(x+right,yy+1,int(1,Math.ceil(r*.64)),1,col);
      }
    }
    const shore=ridge(phone?[[0,134],[sx-48,153],[sx-23,169],[sx,185],[cx-10,152],[w,129]]:[[0,123],[w*.11,146],[w*.22,157],[left-99,156],[left-79,150],[left-46,157],[left-21,166],[sx,178],[sx+22,166],[cx+10,140],[w,127]].sort((a,b)=>a[0]-b[0]),pine2,null,163,.64,3);
    for(let x=1;x<w;x+=int(2,5)) if(shore[x]<161) pine(x,shore[x]+4,int(6,20),pine2);
    for(let i=0;i<72;i++){
      const x=int(0,w);
      if(shore[x]<162) rect(x,163+int(0,4),int(1,10),1,pine2+'8a');
    }
    const near=theme('#464381','#202048');
    const coast=ridge(phone?[[0,146],[sx-55,166],[sx-25,195],[sx,205],[cx,173],[w,124]]:[[0,146],[w*.23,166],[sx-86,163],[sx-55,174],[sx-43,185],[sx,205],[cx,173],[w,124]].sort((a,b)=>a[0]-b[0]),near,null,183,.77,3);
    for(let x=0;x<w;x+=int(2,6))if(coast[x]<178) pine(x,coast[x]+4,int(11,26),near);
    for(let i=0;i<110;i++){
      const x=int(0,w-1);
      if(coast[x]<182)rect(x,183+int(0,5),int(2,11),1,near+'78');
    }
    // Keep the typography side of the valley luminous and quiet.
    let veil=c.createLinearGradient(0,0,w*.62,0);
    const tone=theme('#f2f3ff','#191933');
    if(phone){
      veil=c.createLinearGradient(0,-Y,0,75);
      veil.addColorStop(0,tone+'ad');veil.addColorStop(.62,tone+'cf');veil.addColorStop(1,tone+'00');
    }else{
      veil.addColorStop(0,tone+'d0');veil.addColorStop(.43,tone+'ed');veil.addColorStop(.66,tone+'c9');veil.addColorStop(.92,tone+'18');veil.addColorStop(1,tone+'00');
    }
    rect(0,-Y,w,h,veil);
    // Purple forest, close-up fir branches.
    const tree=theme('#353569','#191a39'),edge=theme('#605699','#333064');
    if(!phone){
      for(let x=0;x<sx-26;x+=int(3,7)){
        let off=x/(sx-26),base=198-14*Math.cos(off*4.5);
        pine(x,base,int(15,27),theme('#7a72b3aa','#2d2d57aa'));
      }
      pine(2,195,70,edge);pine(18,198,56,edge);pine(35,203,40,edge);
      pine(0,209,73,tree,edge);pine(14,215,55,tree,edge);
    }
    for(let x=cx+38;x<=w+10;x+=int(5,12))pine(x,168,int(40,78),tree,edge);
    const dark=theme('#252442','#11132a');
    pine(w-31,171,phone?80:108,dark,tree);
    pine(w-8,162,phone?109:144,dark,tree);
    pine(w+9,176,phone?130:165,dark,tree);
    // Rock strata, grass, and foreground wildflowers
    const lip=phone?[[0,167],[sx-30,194],[sx-6,205],[cx-65,201],[cx-49,184],[cx-43,170],[cx-36,167],[cx-28,160],[cx,158],[cx+36,160],[w,143]]:[[0,167],[.11*w,184],[.24*w,192],[.34*w,190],[.44*w,201],[.49*w,205],[sx-6,203],[cx-68,202],[cx-49,184],[cx-43,170],[cx-36,167],[cx-28,160],[cx,158],[cx+36,160],[w,143]].sort((a,b)=>a[0]-b[0]);
    const ground=[],rock=theme('#37305e','#17172e');
    for(let x=0;x<w;x++){
      const j=abs(x-cx)<26?.3:1;
      const top=round(line(lip,x)+j*(sin(x*.16)*1.5+sin(x*.87)*.62+rnd()-.4));
      ground.push(top);
      rect(x,top,1,210-top,rock);
      rect(x,top+int(5,8),1,210-top,dark);
    }
    const stones=theme(['#50427b','#6d538c','#8973b0','#3e3561'],['#302957','#4e4076','#57568c','#272444']);
    for(let i=0;i<w*.54;i++){
      let x=int(0,w),y=ground[x]+int(3,28),a=int(4,19);
      if(y>201)continue;
      rect(x,y,a,2,stones[0]);rect(x+2,y-1,a-2,1,stones[1]);
      rect(x+1,y+2,a-2,int(1,5),stones[3]);
      if(rnd()<.5)rect(x+2,y-1,round(a*.48),1,stones[2]);
    }
    const grass=theme(['#383667','#53518c','#7968af','#b480c8','#f9a498','#ffd896'],['#242345','#32356a','#53518d','#7365ac','#bf7fb8','#dfabd3']);
    for(let x=0;x<w;x++){
      const y=ground[x];let lit=x<cx+24&&x>38;
      rect(x,y-1,1,int(3,9),grass[int(0,1)]);
      rect(x,y-2,1,int(2,4),grass[int(1,3)]);
      rect(x,y-2,1,1,grass[lit?int(3,5):int(1,3)]);
      if(rnd()>.33){
        let l=int(1,abs(x-cx)<25?3:7);
        path([[x,y],[x+int(-3,3),y-l]],grass[int(1,lit?4:3)]);
      }
    }
    // A cat on the ridge, looking across the water.
    c.save();c.translate(cx,158);
    const fur='#211e38',shadow='#161729',rim=theme('#93679a','#665387'),shimmer=theme('#ffb38c','#d59fd1');
    function poly(pts,col){
      const lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));
      for(let y=lo;y<=hi;y++){
        const hits=[];
        for(let i=0;i<pts.length;i++){
          let [x1,y1]=pts[i], [x2,y2]=pts[(i+1)%pts.length];
          if((y1<=y&&y2>y)||(y2<=y&&y1>y))hits.push(round(x1+(x2-x1)*(y-y1)/(y2-y1)));
        }
        hits.sort((a,b)=>a-b);
        for(let j=1;j<hits.length;j+=2)rect(hits[j-1],y,hits[j]-hits[j-1]+1,1,col);
      }
    }
    oval(4,0,22,2,shadow);
    const tail=[[8,-6],[18,-4],[25,-3],[31,-1],[35,2],[36,6],[35,10],[31,13],[26,14],[24,16],[23,19]];
    path(tail,shadow,5);path(tail,fur,4);rect(23,18,4,3,shadow);rect(24,20,2,2,shadow);
    path([[26,0],[30,1],[33,4]],'#383052');
    poly([[-10,-33],[6,-32],[10,-22],[15,-13],[16,-5],[13,0],[-15,0],[-13,-5],[-13,-17]],fur);
    poly([[-13,-16],[-11,-29],[-9,-30],[-10,-21],[-11,-14],[-11,-6],[-13,-4]],rim);
    poly([[7,-26],[11,-18],[15,-12],[16,-6],[13,0],[-12,0],[2,-3],[9,-7],[10,-15]],shadow);
    path([[-14,-1],[-11,-1],[-9,-2],[-8,-7]],shadow,2);
    rect(-15,-2,6,2,fur);rect(-15,-2,3,1,rim);
    // angular ears and rounded cheeks
    poly([[-16,-45],[-16,-60],[-14,-60],[-6,-54],[2,-54],[11,-62],[13,-62],[14,-43]],fur);
    oval(-2,-42,16,12,fur);
    poly([[-17,-46],[-20,-42],[-19,-39],[-15,-36],[-8,-33],[-8,-43]],fur);
    poly([[-15,-57],[-10,-52],[-15,-49]],'#9a6083');
    poly([[10,-59],[6,-53],[11,-50]],'#74476e');
    path([[-16,-48],[-16,-60],[-14,-60],[-8,-55],[-6,-54],[1,-54],[6,-58],[11,-62],[13,-62]],rim);
    path([[-16,-58],[-16,-60],[-14,-60],[-10,-56]],shimmer);
    path([[5,-57],[11,-62]],shimmer);
    path([[-16,-48],[-17,-46],[-17,-44],[-20,-42],[-20,-40],[-17,-38]],shimmer);
    path([[12,-48],[14,-43],[13,-38],[9,-34],[4,-33]],shadow,2);
    rect(-15,-45,3,5,'#ffcf56');rect(-15,-45,1,2,'#ffffdf');rect(-13,-44,1,3,'#a87945');
    rect(-19,-42,2,1,'#f78283');rect(-13,-39,3,1,'#a25c78');
    // windswept vermilion scarf
    poly([[6,-32],[18,-34],[26,-38],[34,-38],[43,-36],[48,-37],[45,-33],[49,-31],[41,-30],[32,-33],[27,-33],[17,-27],[6,-27]],'#a7365b');
    poly([[8,-32],[18,-34],[26,-38],[33,-38],[42,-36],[48,-37],[44,-33],[37,-33],[31,-35],[25,-34],[19,-30],[11,-28]],'#f35c56');
    path([[15,-33],[20,-35],[26,-38],[33,-38],[40,-36]],'#ffae72');
    poly([[8,-29],[15,-28],[22,-25],[28,-26],[25,-22],[27,-21],[20,-21],[12,-25],[7,-25]],'#d14356');
    poly([[-13,-34],[-7,-33],[9,-34],[11,-31],[9,-27],[0,-26],[-11,-27],[-14,-30]],'#ae3251');
    poly([[-13,-34],[-6,-33],[10,-34],[9,-31],[1,-29],[-8,-29],[-14,-30]],'#f65954');
    path([[-13,-34],[-10,-33],[-4,-33]],'#ffc078');
    rect(-14,-32,2,2,'#ff905c');rect(7,-32,4,4,'#ed5549');
    c.restore();
    const blossoms=theme(['#ffe8ad','#fbbb78','#ff97ab','#eb83bc','#b49dff','#887bd1'],['#efe8ff','#b5d5ff','#e489b4','#c574b9','#ad91f3','#7876ca']);
    for(let i=0;i<w*.53;i++){
      let x=int(0,w-1);
      if(abs(x-cx)<19||(x>cx+14&&x<cx+46)||x>55&&x<cx-68&&rnd()>.32)continue;
      let y=ground[x]+int(0,11);
      const len=int(4,16);const ax=x+int(-6,6);
      path([[x,y],[ax,y-len]],grass[int(0,2)]);
      rect(x-2,y-4,3,2,grass[int(1,3)]);
      rect(x+1,y-6,2,1,grass[int(2,3)]);
      if(rnd()<.49){
        const b=int(0,2)*2;
        rect(ax-1,y-len,3,2,blossoms[b+1]);rect(ax,y-len-1,1,2,blossoms[b]);dot(ax-1,y-len,blossoms[b]);
      }
    }
    for(let i=0;i<62;i++){
      let x=int(0,w-1),y=ground[x]-int(4,27);
      if(y<180&&x>cx-30&&x<cx+27)continue;
      dot(x,y,theme('#fff6b6','#fff6a4'));
    }
  }
  new ResizeObserver(render).observe(canvas);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  render();
})();
