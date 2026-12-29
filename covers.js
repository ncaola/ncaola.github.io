/* Tiny handmade sprites for the three project covers. */
(() => {
  for (const canvas of document.querySelectorAll('[data-cover]')) {
    const kind=canvas.dataset.cover;
    const g=canvas.getContext('2d');
    const sky={
      book:['#beb4ff','#e3d8ff','#aea0e8','#8979da'],
      flask:['#97dfd7','#c9f6dc','#6cc6bc','#54afa8'],
      monitor:['#ffb794','#ffdec0','#f7a69c','#e99087']
    }[kind];
    const bg=g.createLinearGradient(0,0,0,68);
    bg.addColorStop(0,sky[0]);bg.addColorStop(1,sky[1]);
    const ink='#29243f', white='#fffceb';
    const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    r(0,0,160,68,bg);
    const oval=(x,y,a,b,c)=>{
      for(let i=-b;i<=b;i++){let k=Math.round(Math.sqrt(1-(i/(b+.4))**2)*a);r(x-k,y+i,2*k+1,1,c)}
    };
    const box=(x,y,w,h,c,b=1)=>{r(x+b,y,w-2*b,h,c);r(x,y+b,w,h-2*b,c)};
    const sparkle=(x,y,t,c)=>{
      r(x,y-t-1,1,2*t+3,c);r(x-t,y,t*2+1,1,c);
      if(t>1)r(x-1,y-1,3,3,c);
    };
    const cloud=(x,y,z)=>{
      g.globalAlpha=.54;
      g.save();g.translate(x,y);g.scale(z,1);
      for(const [i,h,w] of [[0,1,42],[3,3,36],[8,5,19],[11,7,13],[14,9,8],[28,5,6]])r(i,-h,w,Math.min(2,h),white);
      r(4,3,16,1,white);r(38,2,7,1,white);r(29,-3,12,2,white);
      g.restore();g.globalAlpha=1;
    };
    cloud(-12,47,1);cloud(168,28,-1);
    for(const [x,y,s] of [[23,19,2],[131,46,2],[112,14,1],[12,34,0],[45,12,0],[150,13,0],[42,49,1],[115,53,0],[49,29,1],[143,36,0]])sparkle(x,y,s,white);
    for(const [x,y,s] of [[31,30,1],[104,40,0],[117,26,1],[138,54,0],[37,15,0],[58,12,1],[18,54,0]])sparkle(x,y,s,sky[3]);
    oval(80,56,27,2,sky[2]);
    if(kind==='book'){
      // Open notebook with stitched binding, page edges and ribbon.
      box(52,25,55,28,ink,2);box(54,27,51,24,'#8052aa');
      r(56,49,47,1,'#d28dd3');box(75,49,10,6,ink);r(77,50,6,3,'#c481de');
      for(let side of [-1,1]){
        const at=(u,y,w,h,c)=>r(side===1?80+u:80-u-w,y,w,h,c);
        for(let i=0;i<24;i++){
          const y=18+[4,3,3,2,2,2,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0][i];
          at(i,y,1,28,ink);
          if(i>21)continue;
          at(i,y+2,1,24,'#e4bd9c');
          at(i,y+2,1,22,i<2?'#efd8b3':white);
          if(i>3&&i<19)for(let j=7;j<21;j+=4)if(i<16||j<19)at(i,y+j,1,1,'#b6a1a5');
        }
        at(23,28,2,20,ink);at(22,28,1,19,'#ffd59a');
      }
      r(79,22,2,28,'#604058');
      r(60,20,6,14,'#813750');r(61,20,4,12,'#ff655e');r(61,32,1,2,'#ff655e');r(64,32,1,2,'#ff655e');r(62,33,2,1,white);
      for(let i=0;i<25;i++){
        let x=109-i, y=9+i;
        let wid=Math.min(Math.floor(i*.9)+1,5,Math.floor((25-i)*.37)+1);
        r(x-wid,y,wid*2+1,2,ink);
        if(i>1&&i<22){
          r(x-wid+2,y,wid*2-3,1,'#ffa54b');
          r(x-wid+2,y,Math.max(1,wid-2),1,'#ffe790');
        }
        if(i>9&&i<22)r(x,y+1,1,1,ink);
      }
      r(97,18,2,2,white);r(104,15,2,1,white);
    }else if(kind==='flask'){
      for(let i=0;i<34;i++){
        let a=Math.min(20,7+Math.max(0,Math.floor((i-8)*.68)));
        if(i>29)a-=i-29;
        const x=80-a,y=20+i;
        r(x,y,a*2+1,1,ink);
        if(i>31)continue;
        r(x+2,y,2*a-3,1,'#e6fff8');r(x+4,y,2*a-7,1,'#b8ebe9');
        if(i>=15){
          r(x+2,y,2*a-3,1,'#128da3');
          r(x+3,y,2*a-6,1,'#24cbba');
          r(x+4,y,2,1,'#9bffdd');
        }
      }
      box(70,16,21,7,ink);r(72,18,17,3,'#dcfffa');r(78,19,9,2,'#8acfda');
      r(75,23,2,10,white);r(84,23,2,9,'#84c4d7');
      r(71,35,17,2,'#7bffdc');r(76,34,7,1,'#7bffdc');
      for(let [x,y,k] of [[82,42,2],[76,38,1],[72,46,1],[88,48,1]])oval(x,y,k,k,'#ccfff1');
      for(let [x,y,k] of [[72,10,3],[83,12,1],[89,7,2],[100,27,2],[56,29,1]]){
        oval(x,y,k,k,'#368d9c');oval(x,y,k-1,k-1,'#90ffea');r(x-1,y-1,1,1,white);
      }
      sparkle(96,39,2,white);
    }else{
      box(70,43,20,12,ink);r(72,45,16,9,'#996c77');
      box(63,51,34,6,ink);r(65,53,30,2,'#ffdfb9');
      box(54,12,52,37,ink,3);box(56,14,48,33,'#e69e86',2);
      box(56,14,46,31,'#fff0cd',2);r(59,15,40,1,'#fffdf0');
      box(59,17,40,24,ink,2);box(61,19,36,20,'#464269',2);
      for(let x=62;x<97;x+=5)r(x,20,1,18,'#595076');
      for(let y=22;y<=36;y+=5)r(62,y,34,1,'#595076');
      let last=29;
      for(let i=0;i<33;i++){
        let v=29-Math.round(Math.sin(i*Math.PI/8)*(i<4||i>28?3:7));
        r(63+i,Math.min(last,v),1,Math.abs(last-v)+2,'#69f4d2');last=v;
      }
      r(60,43,9,1,'#ad7472');r(91,42,3,2,'#9a737f');r(96,42,3,2,'#e5705e');r(101,20,1,18,'#efd0a9');
    }
  }
})();
