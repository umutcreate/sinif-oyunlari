/* Fixed-step Plinko physics. Skins are cosmetic; every team uses the same body. */
(() => {
  const WIDTH=600, HEIGHT=760, RADIUS=18, LID=625, FLOOR=691;
  const pegs=[];
  for(let row=0;row<5;row++)for(let col=0;col<(row%2?4:5);col++)
    pegs.push({x:92+col*104+(row%2?52:0),y:165+row*86,r:8});
  function create(lane,random=Math.random){
    if(!Number.isInteger(lane)||lane<1||lane>10)throw Error('Atış noktası 1–10 olmalı.');
    return {ball:{x:30+(lane-1)*60,y:45,vx:(random()-.5)*25,vy:0,angle:0},
      broken:[false,false,false],breaks:[],settled:false,slot:null,age:0,accumulator:0,random,entry:null};
  }
  function tick(state,seconds){
    const events=[];
    if(state.settled)return events;
    state.accumulator+=Math.max(0,Math.min(seconds,.1));
    const dt=1/120,b=state.ball;
    while(state.accumulator>=dt&&!state.settled){
      state.accumulator-=dt;state.age+=dt;
      const before=b.y;
      b.vy+=780*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.angle+=b.vx*dt/36;
      // Angled side bumpers return the ball to the peg field.
      let inset=0;
      for(const y of [250,425])inset=Math.max(inset,Math.max(0,1-Math.abs(b.y-y)/48)*26);
      if(b.x<RADIUS+inset){b.x=RADIUS+inset;b.vx=Math.max(75,Math.abs(b.vx)*.8);}
      if(b.x>WIDTH-RADIUS-inset){b.x=WIDTH-RADIUS-inset;b.vx=-Math.max(75,Math.abs(b.vx)*.8);}
      // A stalled ball eventually clears the pegs by gravity, without inventing a score.
      if(state.age<18)for(const p of pegs){
        const dx=b.x-p.x,dy=b.y-p.y,distance=Math.hypot(dx,dy),contact=RADIUS+p.r;
        if(distance<contact){
          const nx=distance?dx/distance:0,ny=distance?dy/distance:-1;
          b.x=p.x+nx*(contact+.15);b.y=p.y+ny*(contact+.15);
          const velocity=b.vx*nx+b.vy*ny;
          if(velocity<0){b.vx-=1.72*velocity*nx;b.vy-=1.72*velocity*ny;}
          if(Math.abs(b.vx)<30)b.vx+=(state.random()<.5?-1:1)*55;
          b.vx+=(state.random()-.5)*12;
        }
      }
      b.vx=Math.max(-330,Math.min(330,b.vx));
      const slot=Math.max(0,Math.min(2,Math.floor(b.x/200)));
      if(before+RADIUS<=LID&&b.y+RADIUS>=LID&&b.vy>0){
        if(!state.broken[slot]){
          state.broken[slot]=true;state.breaks.push(slot);
          events.push({type:'break',slot,x:b.x,y:LID});
          b.y=LID-RADIUS-.2;b.vy=-420-state.random()*45;
          b.vx=(state.random()<.5?-1:1)*(100+state.random()*120);
          state.entry=null;
        }else state.entry=slot;
      }
      if(b.y>LID+RADIUS&&state.entry!==null){
        const left=state.entry*200+RADIUS,right=(state.entry+1)*200-RADIUS;
        if(b.x<left){b.x=left;b.vx=Math.abs(b.vx)*.5;}
        if(b.x>right){b.x=right;b.vx=-Math.abs(b.vx)*.5;}
      }
      if(b.y+RADIUS>=FLOOR&&b.vy>0){
        b.y=FLOOR-RADIUS;b.vx=b.vy=0;state.settled=true;
        state.slot=Math.max(0,Math.min(2,Math.floor(b.x/200)));
        events.push({type:'settle',slot:state.slot});
      }
    }
    return events;
  }
  const api={WIDTH,HEIGHT,RADIUS,LID,FLOOR,pegs,create,tick};
  if(typeof window!=='undefined')window.DropPhysics=api;
  if(typeof module!=='undefined')module.exports=api;
})();
