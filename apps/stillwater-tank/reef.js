// Layered underwater landscape in the aquarium's native coordinates.
function makeReef(ctx) {
  const cache = document.createElement('canvas');
  cache.width = 1680;
  cache.height = 880;
  const bg = cache.getContext('2d');
  bg.scale(2,2);
  const tau = Math.PI*2;
  const light = {
    morning:['#baf2dc','#339fad','#076581','#093d52','#3b8383','#1c616a','#0e424f','#89c584','#edd9af'],
    sunset:['#ffdc98','#dc867b','#9d657e','#3c3a62','#984d63','#623e59','#362d50','#f9a257','#f0ae80'],
    night:['#4a90b0','#18547f','#102c52','#040f2c','#14345e','#102443','#09162d','#5be0cd','#49698a']
  };
  let lid, seed;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function oval(c,x,y,w,h,r,color) {
    c.fillStyle=color;
    c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill();
  }
  function blade(c,x,y,dx,h,w,d,col,vein) {
    c.fillStyle=col;
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x-w+dx*.2,y-h*.3,x-w+dx+d,y-h*.7,x+dx,y-h);
    c.bezierCurveTo(x+w+dx+d,y-h*.7,x+w+dx*.2,y-h*.3,x,y);
    c.fill();
    if (vein) {
      c.strokeStyle=vein;c.lineWidth=1.4;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+dx*.2,y-h*.3,x+dx+d,y-h*.7,x+dx,y-h);c.stroke();
    }
  }
  function stone(c,x,y,w,h,p) {
    const g=c.createLinearGradient(x,y-h,x,y);
    g.addColorStop(0,p[4]);g.addColorStop(.4,p[5]);g.addColorStop(1,p[6]);
    c.beginPath();c.moveTo(x-w,y);
    c.quadraticCurveTo(x-w*.94,y-h*.84,x-w*.3,y-h);
    c.lineTo(x+w*.42,y-h*.91);c.lineTo(x+w*.8,y-h*.56);
    c.lineTo(x+w,y);c.closePath();c.fillStyle=g;c.fill();
    c.fillStyle='#acdfc72b';c.beginPath();c.moveTo(x-w*.71,y-h*.61);
    c.lineTo(x-w*.29,y-h);c.lineTo(x+w*.4,y-h*.91);c.lineTo(x,y-h*.74);c.fill();
    c.fillStyle='#0d233a33';c.beginPath();c.moveTo(x+w*.1,y);c.lineTo(x+w*.42,y-h*.91);
    c.lineTo(x+w*.79,y-h*.55);c.lineTo(x+w,y);c.fill();
  }
  function landscape(id) {
    lid=id;seed=842;
    const p=light[id];
    const g=bg.createLinearGradient(0,0,0,439);
    [0,.25,.64,1].forEach((v,i)=>g.addColorStop(v,p[i]));
    bg.fillStyle=g;bg.fillRect(0,0,840,440);
    for(let j=0;j<4;j++){
      bg.globalAlpha=.14+j*.12;
      for(let i=0;i<90;i++){
        const x=random()*900-30;
        const h=40+random()*100+Math.abs(x-400)*.23-j*20;
        blade(bg,x,337+j*22,random()*96-48,h,4+random()*16,24,p[4+Math.floor(j/2)]);
      }
    }
    bg.globalAlpha=1;
    for(let i=0;i<24;i++) {
      const x=random()*860;
      stone(bg,x,382,30+random()*50,16+random()*49+Math.abs(420-x)*.13,p);
    }
    const floor=y=>361+Math.sin(y*.02)*8+Math.sin(y*.044)*4;
    const sand=bg.createLinearGradient(0,360,0,440);
    sand.addColorStop(0,p[4]);sand.addColorStop(.42,p[8]);sand.addColorStop(1,p[5]);
    bg.fillStyle=sand;bg.beginPath();bg.moveTo(0,440);
    for(let x=0;x<=840;x+=4)bg.lineTo(x,floor(x));
    bg.lineTo(840,440);bg.fill();
    for(let i=0;i<2400;i++){
      const x=random()*840,y=floor(x)+random()*78,r=.5+random()*2.4;
      oval(bg,x,y,r,r*.54,random()-.5,random()<.45?'#fff3ca45':'#0a304849');
    }
    for(let side=0;side<2;side++){
      bg.save();bg.translate(840*side,0);bg.scale(side?-1:1,1);
      for(let i=0;i<5;i++)stone(bg,i*37,395+i%3*5,52,118-i*18,p);
      for(let j=0;j<4;j++){
        for(let i=0;i<19;i++) {
          const x=j*46+random()*46-20;
          const h=(.42+random()*.75)*(252-j*70);
          const col=bg.createLinearGradient(0,390-h,0,402);
          col.addColorStop(0,[p[7],p[4],p[1]][i%3]);col.addColorStop(1,p[6]);
          blade(bg,x,390+random()*10,random()*78-20,h,5+random()*9,12,col,'#e1fff51f');
        }
      }
      for(let i=0;i<34;i++) {
        const x=random()*215,r=4+random()*16,y=383+random()*38;
        oval(bg,x,y,r,r*.65,-.15,[p[5],p[6],p[4]][i%3]);
        oval(bg,x-2,y-r*.4,r*.56,r*.14,-.24,'#c0efd538');
      }
      bg.restore();
    }
  }
  function water(id,t) {
    if(lid!==id)landscape(id);
    const p=light[id];
    ctx.drawImage(cache,0,0,840,440);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    for(let i=0;i<18;i++){
      const x=72+i*56+Math.sin(t*.55+i*8)*27;
      const w=(i%3+1)*13;
      const g=ctx.createLinearGradient(x,0,x-70,379);
      g.addColorStop(0,p[0]+'50');g.addColorStop(.75,p[0]+'0e');g.addColorStop(1,p[0]+'00');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-w,0);ctx.lineTo(x,0);
      ctx.lineTo(x-100+Math.cos(t*.4+i)*14,402);ctx.lineTo(x-98-w*2,402);ctx.fill();
    }
    for(let i=0;i<146;i++){
      const x=(i*393+t*3)%850;
      const y=(i*107+Math.sin(i*t*.002)*12+450-t%450+450)%450;
      oval(ctx,x,y,i%7===0?1.4:.7,1,0,'#c5fff67a');
    }
    for(let i=0;i<85;i++){
      const x=i*137%880+Math.sin(t*.65+i)*17;
      const y=i*71%38+3+Math.sin(x*.063+t)*3;
      oval(ctx,x,y,9+(i%23),.5+i%3*.5,.06*Math.cos(i+t),'#d4ffeb57');
    }
    for(let i=0;i<43;i++){
      const x=i*141%890+Math.sin(t*.41+i)*18;
      const y=367+i*47%62;
      ctx.lineWidth=2;ctx.strokeStyle='#ebffc747';ctx.beginPath();
      ctx.moveTo(x,y);ctx.quadraticCurveTo(x+17,y-5+4*Math.cos(t+i),x+41,y-2);ctx.stroke();
    }
    ctx.restore();
  }
  function plant(x,t,large) {
    for(let i=-6;i<=6;i++) {
      const h=(large?162:114)-Math.abs(i)*9+Math.sin(i*9.3)*22;
      const dx=i*7+Math.sin(t*1.4+i*.52)*9;
      const g=ctx.createLinearGradient(0,400-h,0,405);
      g.addColorStop(0,['#e0ef7c','#68ecb9','#91d987'][Math.abs(i)%3]);
      g.addColorStop(.57,large?'#259c91':'#459c60');g.addColorStop(1,'#155150');
      blade(ctx,x+i*2,400,dx,h,large?13:8,Math.cos(i+t)*8,g,'#edffc752');
    }
  }
  function foreground(id,t) {
    const p=light[id];
    for(let i=0;i<32;i++){
      const x=i*71%868;
      if(x>255&&x<598&&i%4!==0)continue;
      const h=22+Math.abs(x-420)*.11+Math.sin(i*4)*10;
      blade(ctx,x,448,Math.sin(t*.9+i)*14+Math.cos(i)*16,h,9,0,p[i%2?5:6]);
    }
  }
  return {water,plant,foreground};
}
