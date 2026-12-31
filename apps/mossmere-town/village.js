// The landscape is painted once per season and construction change. Animation
// uses the same 840 × 440 coordinates as the simulation and pointer hit tests.
function makeVillage(ctx, buildings, roleFor) {
  'use strict';
  const land = document.createElement('canvas');
  land.width = 840; land.height = 440;
  let brush = ctx, key = '', seed;
  const seasons = [
    ['#91c770','#adcf66','#cbdf83','#43865e','#64a75b','#e89c9a','#ffc8b3','#fff4cb'],
    ['#66b16a','#79bd59','#b4d95f','#24684f','#389961','#72bd4d','#9dd653','#fff38e'],
    ['#cca650','#d9b85b','#f0ce6e','#965239','#ce5e34','#f08a36','#ffc24d','#ffe5aa'],
    ['#b2d1d7','#cde4e6','#f2f8ef','#447a83','#7ca4a4','#a8c2d0','#dbe8ed','#fffcf1']
  ];
  const ink = '#49383a';
  const rand = n => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) % n;
  const box = (x,y,w,h,c) => {
    brush.fillStyle = c;
    brush.fillRect(Math.round(x),Math.round(y),w,h);
  };
  function oval(x,y,w,h,c) {
    for (let i = -h; i <= h; i+=2) {
      const r = Math.round(w * Math.sqrt(1-i*i/(h*h)));
      box(x-r,y+i,2*r,2,c);
    }
  }
  function tree(x,y,h,p,green) {
    const q = Math.round(h*.43);
    oval(x+4,y,q,5,'#1a523844');
    box(x-4,y-h+6,9,h-6,'#674334'); box(x-2,y-h+6,3,h-9,'#a27241');
    for (let i=0;i<6;i++){
      const dx = x + [0,-.62,.6,-.45,.46,0][i]*q;
      const dy = y-h*[.48,.56,.58,.72,.74,.94][i];
      const r = Math.round(q*(.52+rand(15)/100));
      oval(dx,dy+4,r+1,r,'#2e543d');
      oval(dx,dy,r,r,p[green?3:4]);
      oval(dx-2,dy-3,r-1,r-2,p[green?4:5]);
      oval(dx-4,dy-6,r-4,r-5,p[green?1:6]);
      for(let j=0;j<6;j++) box(dx+rand(r+4)-r*.6,dy+rand(r)-r,4,2,p[green?2:7]);
    }
  }
  function horizontalPath(x,y,w,h) {
    box(x,y,w,h,'#a3804e');box(x,y+2,w,h-4,'#edc785');
    for(let i=0;i<w*h/50;i++)box(x+rand(w-6),y+rand(h-6)+2,4+rand(4),2,rand(2)?'#c89560':'#ffdf99');
  }
  const bank = y => Math.round((205+Math.sin(y/33)*12+(y>360?(360-y)*.55:0))/3)*3;
  function river(){
    for(let y=95;y<440;y+=3){
      const x=bank(y),w=32+Math.floor(y/24);
      box(x-5,y,w+10,3,'#86623e');box(x-3,y,w+6,3,'#bc9758');
      box(x,y,w,3,'#428889');box(x+3,y,w-5,3,'#54b9b5');
      box(x+rand(w-9),y,6,2,'#ace2cd');
    }
    for(let x=202;x<291;x+=8){
      const y=222+Math.floor(Math.abs(254-x)*.16);
      box(x,y,8,30,ink);box(x+1,y,7,26,'#ac6841');box(x+1,y,7,22,'#e8a661');
      if(x%24===10){box(x,y-8,5,13,ink);box(x,y+16,5,13,ink);box(x,y-8,5,3,'#f6d88e');}
    }
  }
  function house(b) {
    const {x,y,w,h} = b, foot=y+h, top=y+22;
    oval(x+w/2,foot,w*.65,7,'#34453455');
    box(x-1,top,w+2,h-20,ink);box(x+2,top,w-4,h-25,'#f2cb85');
    box(x+4,top+8,w-10,h-36,'#ffedb3');
    for(let i=4;i<w-4;i+=15)box(x+i,foot-6,13,4,'#967d6b');
    for(let i of [x+1,x+w-6])box(i,top,5,h-23,'#844832');
    const mid=x+Math.floor(w/2);
    box(mid-10,foot-26,20,26,ink);box(mid-7,foot-23,14,21,'#a45333');
    for(let i=-5;i<=5;i+=5)box(mid+i,foot-21,1,17,'#753726');
    box(mid+3,foot-12,3,3,'#ffda77');
    for(let i of [x+10,x+w-24]){
      box(i-2,foot-28,18,20,ink); box(i,foot-26,14,15,'#5e9c9e');
      box(i,foot-26,14,4,'#3f797b');box(i,foot-20,14,2,ink);box(i+6,foot-26,2,15,ink);
      box(i-3,foot-11,20,3,'#ba6834');
    }
    box(x+w-22,y-6,11,18,ink);box(x+w-20,y-6,7,14,'#bc7653');box(x+w-24,y-7,15,4,ink);
    for(let i=0;i<26;i+=3){
      const a=Math.floor(i*.65);
      box(x+9-a,y+i-2,w-18+2*a,5,ink);
      box(x+11-a,y+i,w-22+2*a,3,b.roof);
      if(i%6===0) box(x+11-a,y+i,w-22+2*a,2,'#ffdfa577');
      for(let k=13-a;k<w-12+a;k+=9)box(x+k,y+i,2,3,'#57373845');
    }
    box(x+7,y-3,w-14,3,ink);
    box(x-7,top+4,w+14,3,ink);
    if (b.id==='belltower'){
      oval(mid,y+29,14,14,ink);oval(mid,y+29,11,11,'#ffefa3');
      box(mid-2,y+20,3,10,ink);box(mid,y+29,6,2,ink);
    }
    if (b.id==='bakery'||b.id==='teahouse'){
      for(let i=0;i<10;i++) box(x+2+i*8,top+7,8,9,i%2?'#fff3b2':b.roof);
    }
  }
  function windmill() {
    for(let i=0;i<46;i+=2) {
      const size=8+Math.floor(i/5);
      box(103-size,141+i,size*2,2,ink);box(105-size,141+i,size*2-4,2,'#f9d590');
    }
    for(let i=0;i<15;i+=2)box(103-i,130+i,i*2,3,'#ac4837');
    box(98,170,10,17,ink);
  }
  function background(s){
    brush=land.getContext('2d');seed=554;
    const p=seasons[s.seasonIdx];
    const sky=brush.createLinearGradient(0,0,0,123);
    sky.addColorStop(0,'#67c8df');sky.addColorStop(1,'#fff1bf');
    box(0,0,840,135,sky);oval(637,39,25,25,'#fff5c6');
    for (let i=0;i<13;i++){
      const x=rand(820),y=rand(56)+7;
      box(x,y,28+rand(68),4,'#fffbedcc');box(x+15,y-4,30,4,'#fffbedcc');box(x+22,y-8,12,4,'#fffbedcc');
    }
    for(let j=0;j<3;j++) for(let x=0;x<840;x+=4) {
      const y=48+j*23+Math.round(Math.sin(x*.027+j*3)*10+Math.cos(x*.012-j)*15)+rand(5);
      box(x,y,4,139-y,['#8bbab1','#689f91','#38796a'][j]);
    }
    box(0,112,840,330,p[0]);
    for(let i=0;i<2400;i++) {
      const x=rand(840),y=112+rand(330);
      box(x,y,5+rand(7),3,p[1]);box(x+3,y-2,3,2,p[2]);
    }
    for(let i=0;i<47;i++)tree(i*19,121+rand(24),25+rand(28),p,i%4!==1);
    horizontalPath(340,181,407,13); horizontalPath(72,230,695,21);
    horizontalPath(451,176,21,262);horizontalPath(345,175,16,62);
    horizontalPath(567,185,17,62);horizontalPath(282,330,445,17);
    horizontalPath(712,182,16,160);horizontalPath(158,247,13,52);
    river();windmill();
    for(let x=82;x<195;x+=8)box(x,263,7,90,'#805030');
    for(let y=269;y<350;y+=15) for(let x=88;x<190;x+=12) {
      box(x,y,8,11,'#673f2c');box(x,y,7,8,p[4]);box(x-1,y-1,4,5,p[2]);box(x+4,y-3,5,5,p[1]);
      box(x+1,y+4,4,3,s.seasonIdx===3?'#eeeac4':'#ffbf45');
    }
    for(let k of [[15,211,150],[84,361,106],[505,366,235],[304,386,115],[465,216,85]]){
      const [x,y,w]=k;
      box(x,y,w,4,'#724134');box(x,y-2,w,2,'#f5ca7e');
      for(let j=0;j<w;j+=17){box(x+j,y-9,6,20,'#7b4e33');box(x+j,y-9,4,15,'#f7c480');}
    }
    for(const [x,y] of [[54,175],[150,189],[284,198],[399,207],[513,187],[634,218],[775,204],[754,329],[569,315],[384,320],[261,385],[324,375],[515,395],[688,284]]){
      if(s.built.cottage2 && x===284)continue;
      tree(x,y,41+rand(22),p,x%3===0);
    }
    for(let i=0;i<28;i++){
      const x=i%2?rand(65):780+rand(68);
      tree(x,135+i*12,43+rand(30),p,i%4<2);
    }
    for(let i=0;i<36;i++){
      const x=i*24;
      if(Math.abs(x-465)>37 && Math.abs(x-80)>48)tree(x,443+rand(16),32+rand(44),p,i%4!==0);
    }
    for(let i=0;i<150;i++){
      const x=rand(790)+24,y=rand(260)+145;
      if(Math.abs(bank(y)-x+20)<39||Math.abs(241-y)<15||Math.abs(x-462)<16)continue;
      box(x,y,2,6,p[3]);box(x-1,y,4,3,i%2?p[7]:'#fff1b7');
    }
    for(const b of buildings)if(s.built[b.id] && !['farm','well'].includes(b.id))house(b);
    oval(462,285,31,10,'#3c4e3e66');oval(462,280,22,9,ink);oval(462,274,22,11,'#a18867');
    oval(462,272,18,7,ink);oval(462,272,15,5,'#5ca9b0');
    for(let x of [444,475])box(x,246,5,29,'#724434');
    for(let j=0;j<14;j+=2)box(452-j,236+j,20+2*j,2,j%4?'#763637':'#c35c39');
    brush=ctx;
  }
  function person(x,y,role,step) {
    const colors = {k:'#383035',a:'#66372c',b:'#ffce93',c:role.hat,d:role.shirt,e:'#fff4c7',f:'#dc7b52'};
    const rows=[
      '   kkkkk   ','  kccccck  ',' kceccccck ','kccccccccck',' kkaaaaakk ',
      ' kabbbbbak ',' kabkbkbak ','  kfbbbfk  ','  kddeddk  ',' kbddeedbk ',
      ' kbdddddbk ','  kaaaaak  ',step?'  kk   kk  ':'   kk kk   '
    ];
    rows.forEach((row,i)=>{for(let j=0;j<row.length;j++)if(colors[row[j]])box(x-11+j*2,y-26+i*2,2,2,colors[row[j]]);});
  }
  function icon(canvas,kind,role) {
    canvas.width=canvas.height=32;brush=canvas.getContext('2d');
    if(role)person(16,29,role,false);
    if(kind==='btnRain'){
      oval(15,12,14,7,'#416284');oval(13,9,8,7,'#699fc0');oval(16,11,12,6,'#abdbe1');oval(12,8,6,4,'#f9fff4');
      for(let i=0;i<3;i++){box(7+i*8,21,3,5,'#2174a4');box(5+i*8,24,3,5,'#41b9d1');}
    } else if(kind==='btnBonfire'){
      box(4,26,24,5,ink);oval(16,19,10,10,'#a73628');oval(15,16,8,10,'#f0702e');box(12,2,4,8,'#f0702e');oval(16,21,4,6,'#ffd657');
    } else if(kind==='btnTeaParty'){
      box(22,13,8,11,ink);box(23,15,5,7,'#ffe9ad');box(3,12,21,13,ink);box(5,14,17,9,'#69a67d');box(3,26,25,3,ink);box(10,3,2,6,'#a97943');box(16,5,2,5,'#a97943');
    } else if(kind==='btnRecruit'){
      person(12,30,{hat:'#ae6747',shirt:'#6283a1'},false);box(20,10,12,4,'#145640');box(24,6,4,12,'#145640');
    }
    brush=ctx;
  }
  function draw(s,t,focus,drops){
    const next=s.seasonIdx+Object.keys(s.built).join();
    if(key!==next){key=next;background(s);}
    ctx.drawImage(land,0,0);
    for(let i=0;i<26;i++){
      const y=112+(i*39+t*21)%326;if(y>219&&y<256)continue;
      box(bank(y)+i%5*5+5,y,7,2,'#c2f9df');
    }
    ctx.save();ctx.translate(103,149);ctx.rotate(t*.69);
    for(let i=0;i<4;i++){
      ctx.rotate(Math.PI/2);box(0,-2,33,3,'#654034');box(10,-10,23,9,'#72472f');box(11,-9,21,6,'#fff0b2');
    }
    ctx.restore();box(100,146,6,6,ink);
    const night=Math.min(1, Math.max(0,(Math.abs(s.hour-12)-5)/3));
    if(night)box(0,0,840,440,'rgba(12,22,70,'+night*.69+')');
    if(s.raining)box(0,0,840,440,'#27446338');
    if(night>.4) {
      for(let i=0;i<57;i++)box((i*349)%840,3+(i*81)%41,2,2,'rgba(255,245,180,'+(.56+.38*Math.sin(t+i))+')');
      oval(637,39,14,14,'#fff6d7');
    }
    for (const b of buildings) {
      if(!s.built[b.id]||['farm','well'].includes(b.id))continue;
      if(night>.28){
        for(const x of [b.x+10,b.x+b.w-24]) {
          const y=b.y+b.h-26;
          for(let k=0;k<2;k++)for(let l=0;l<2;l++)box(x+k*8,y+l*8,6,6,'#ffdc70');
          oval(x+7,y+7,26,25,'#ffba451f');
        }
      }
      for(let k=0;k<4;k++){
        const d=(t*11+k*11)%44;
        box(b.x+b.w-19+Math.sin(d*.12)*4+d*.19,b.y-9-d,4+Math.round(d/6),6,'rgba(255,251,222,'+(.52-d/90)+')');
      }
    }
    if(s.policy){
      for(let x of [365,545]){
        box(x,207,3,36,ink);box(x+3,208,16,13,s.policy==='fair'?'#d95b3a':'#3c8874');box(x+8,211,6,6,'#ffe396');
      }
    }
    if(s.bonfireNight){
      oval(508,298,43,39,'#ffc2593f');oval(508,299,9,13,'#ed5b22');oval(508,302,5,8+Math.round(2*Math.sin(8*t)),'#fff386');
    }
    s.villagers.forEach((v,i)=>{
      const step=Math.hypot(v.tx-v.x,v.ty-v.y)>3 && Math.sin(t*14+i)>0;
      oval(v.x,v.y+1,11,3,'#18342f66'); person(v.x,v.y-(step?2:0),roleFor(v.roleId),step);
      if(focus===v.id)for(let j=0;j<5;j++)box(v.x-7+j,v.y-42+2*j,15-2*j,2,'#ffda42');
    });
    for(const a of drops){
      if(s.raining)box(a.x,a.y,2,10,'#d4fcf8a1');
      else box(a.x,a.y,4,3,['#ffd0c2','#fff586','#d05531','#ffffff'][s.seasonIdx]);
    }
  }
  return {draw,icon};
}
