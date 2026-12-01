import Phaser from "phaser";

type Pokemon = {
  id:number; name:string; sprites:{front_default:string|null;other?:{["official-artwork"]?:{front_default:string|null}}};
  types:{type:{name:string}}[]; stats:{base_stat:number;stat:{name:string}}[];
  height:number; weight:number; base_experience:number|null;
};
type OwnedPokemon={data:Pokemon;level:number;hp:number;maxHp:number};
type Roamer={id:number; image:Phaser.GameObjects.Image; label:Phaser.GameObjects.Text; direction:Phaser.Math.Vector2; speed:number; turnAt:number};
const POKEAPI="https://poketbt-api.korenexus.workers.dev/api";
const cache=new Map<number,Pokemon>();

export class WorldScene extends Phaser.Scene {
  private cursors!:Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!:Record<string,Phaser.Input.Keyboard.Key>;
  private player!:Phaser.GameObjects.Container;
  private grassZones=[{x:4,y:18,w:7,h:6},{x:27,y:18,w:8,h:6},{x:11,y:3,w:5,h:3},{x:30,y:5,w:6,h:5},{x:5,y:24,w:7,h:3}];
  private touchX=0; private touchY=0; private cooldown=0; private coins=100; private orbs=5; private party:OwnedPokemon[]=[];
  private wild:OwnedPokemon|null=null; private playerHp=30; private busy=false;
  private roamers:Roamer[]=[]; private readonly roamingIds=[1,4,7,25,37,52,133,147];
  private toast!:Phaser.GameObjects.Text; private toastTimer?:Phaser.Time.TimerEvent;
  private mapWidth=40; private mapHeight=30;
  constructor(){super("WorldScene");}
  preload(){
    this.roamingIds.forEach(id=>this.load.image("roamer-"+id,"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+id+".png"));
  }
  create(){
    this.paintMap();this.makePlayer();this.createRoamers();
    this.cursors=this.input.keyboard!.createCursorKeys();
    this.keys=this.input.keyboard!.addKeys("W,A,S,D,SPACE") as Record<string,Phaser.Input.Keyboard.Key>;
    this.toast=this.add.text(384,28,"",{fontFamily:"Arial",fontSize:"15px",color:"#fff",backgroundColor:"#173322dd",padding:{x:10,y:7}}).setOrigin(.5).setDepth(9999);
    this.cameras.main.setBounds(0,0,this.mapWidth*32,this.mapHeight*32).startFollow(this.player,true,.12,.12);
    this.input.keyboard!.on("keydown-SPACE",()=>this.interact());this.bindTouchControls();this.notice("Explore o vale! Procure Pokémon na grama.");this.updateUI();
  }
  private paintMap(){
    const g=this.add.graphics();
    for(let y=0;y<this.mapHeight;y++)for(let x=0;x<this.mapWidth;x++){
      const col=(x*7+y*11)%6===0?0x72b77a:0x80c180;g.fillStyle(col,1);g.fillRect(x*32,y*32,32,32);g.lineStyle(1,0x559a61,.13);g.strokeRect(x*32,y*32,32,32);
    }
    g.fillStyle(0xc8b17b,1);g.fillRect(0,13*32,this.mapWidth*32,4*32);g.fillRect(18*32,0,5*32,this.mapHeight*32);
    g.fillStyle(0xd9c18c,1);g.fillRect(16*32,12*32,9*32,6*32);
    g.fillStyle(0x4e9dc3,1);g.fillEllipse(8*32,7*32,7*32,4*32);g.lineStyle(3,0x8bd3dd,.5);g.strokeEllipse(8*32,7*32,7*32,4*32);
    for(let y=1;y<this.mapHeight-1;y++)for(let x=1;x<this.mapWidth-1;x++){const edge=x<2||y<2||x>this.mapWidth-3||y>this.mapHeight-3;const cluster=(x*13+y*17)%37===0&&!(x>14&&x<26&&y>10&&y<20);if(edge||cluster)this.tree(x,y);}
    this.grassZones.forEach(p=>{for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++){const patch=this.add.graphics();patch.fillStyle(0x4e995d,.8);patch.fillRect(x*32+2,y*32+2,28,28);patch.fillStyle(0x78bb6d,.85);patch.fillTriangle(x*32+5,y*32+27,x*32+11,y*32+8,x*32+15,y*32+27);patch.fillTriangle(x*32+17,y*32+27,x*32+23,y*32+7,x*32+29,y*32+27);}});
    this.house(15*32,9*32,"CASA");this.house(25*32,9*32,"CENTRO");this.add.text(20*32,10*32,"VALE DO COMEÇO",{fontFamily:"Arial",fontSize:"12px",color:"#5b4931",backgroundColor:"#f0d79a",padding:{x:5,y:4}}).setOrigin(.5);this.add.text(20*32,19*32,"↑ ROTA 01",{fontFamily:"Arial",fontSize:"10px",color:"#594b32",backgroundColor:"#d9c18c",padding:{x:4,y:3}}).setOrigin(.5);
  }
  private tree(x:number,y:number){const px=x*32,py=y*32,t=this.add.graphics();t.fillStyle(0x6b4930);t.fillRect(px+13,py+18,7,12);t.fillStyle(0x285e3b);t.fillCircle(px+16,py+13,15);t.fillStyle(0x3b8049);t.fillCircle(px+8,py+10,10);t.fillCircle(px+22,py+9,10);t.fillStyle(0x5b9e58);t.fillCircle(px+15,py+6,7);t.setDepth(py+32);}
  private house(x:number,y:number,label:string){const h=this.add.graphics();h.fillStyle(0xdbc99b);h.fillRect(x,y+18,128,80);h.fillStyle(0x8b5545);h.fillRect(x+4,y+50,120,48);h.fillStyle(0x9e6850);h.fillTriangle(x-8,y+22,x+64,y-24,x+136,y+22);h.fillStyle(0x684333);h.fillRect(x+54,y+57,22,41);h.fillStyle(0x9ed1db);h.fillRect(x+15,y+45,22,20);h.fillRect(x+90,y+45,22,20);this.add.text(x+64,y+3,label,{fontFamily:"Arial",fontSize:"9px",color:"#fff",backgroundColor:"#603d2b",padding:{x:4,y:2}}).setOrigin(.5);}
  private makePlayer(){const shadow=this.add.ellipse(0,12,20,8,0x244c30,.35);const body=this.add.rectangle(0,0,18,22,0x2d73c8).setStrokeStyle(2,0x17416c);const head=this.add.circle(0,-13,10,0xf0c19b).setStrokeStyle(1,0x8e5e49);const cap=this.add.rectangle(0,-21,19,5,0xe04f4b).setStrokeStyle(1,0x873c3b);const eyes=[this.add.circle(-3,-14,1.5,0x302a26),this.add.circle(3,-14,1.5,0x302a26)];const bag=this.add.rectangle(10,1,5,10,0xefa443);this.player=this.add.container(20*32,15*32,[shadow,body,bag,head,cap,...eyes]).setDepth(15*32);}
  update(time:number,delta:number){this.updateRoamers(time,delta);if(this.wild)return;let dx=0,dy=0;const kb=this.cursors;if(kb.left.isDown||this.keys.A.isDown)dx=-1;else if(kb.right.isDown||this.keys.D.isDown)dx=1;if(kb.up.isDown||this.keys.W.isDown)dy=-1;else if(kb.down.isDown||this.keys.S.isDown)dy=1;if(this.touchX||this.touchY){dx=this.touchX;dy=this.touchY;}if(dx&&dy){dx*=.707;dy*=.707;}if(dx||dy){const nx=Phaser.Math.Clamp(this.player.x+dx*160*delta/1000,64,(this.mapWidth-2)*32),ny=Phaser.Math.Clamp(this.player.y+dy*160*delta/1000,64,(this.mapHeight-2)*32);if(!this.blocked(nx,ny)){this.player.setPosition(nx,ny);this.player.setDepth(ny+16);}this.cooldown=Math.max(0,this.cooldown-delta);if(this.cooldown<=0&&this.inGrass(this.player.x,this.player.y)&&Math.random()<.009){this.cooldown=3500;void this.encounter();}}else this.cooldown=Math.max(0,this.cooldown-delta);}
  private bindTouchControls(){
    const controls:Record<string,[number,number]>={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
    Object.entries(controls).forEach(([direction,vector])=>{
      const button=document.querySelector<HTMLButtonElement>(`[data-direction="${direction}"]`);
      if(!button)return;
      const press=(event:Event)=>{event.preventDefault();this.touchX=vector[0];this.touchY=vector[1];};
      const release=()=>{if(this.touchX===vector[0]&&this.touchY===vector[1]){this.touchX=0;this.touchY=0;}};
      button.addEventListener("pointerdown",press);button.addEventListener("pointerup",release);button.addEventListener("pointerleave",release);button.addEventListener("pointercancel",release);
    });
    const interact=document.querySelector<HTMLButtonElement>("[data-touch-interact]");
    interact?.addEventListener("pointerdown",e=>{e.preventDefault();this.interact();});
  }
  private blocked(x:number,y:number){const tx=Math.floor(x/32),ty=Math.floor(y/32);if(tx<1||ty<1||tx>=this.mapWidth-1||ty>=this.mapHeight-1)return true;if(((x-8*32)/(3.5*32))**2+((y-7*32)/(2*32))**2<1)return true;if(tx>=15&&tx<=18&&ty>=8&&ty<=12)return true;if(tx>=25&&tx<=28&&ty>=8&&ty<=12)return true;const edge=tx<2||ty<2||tx>this.mapWidth-3||ty>this.mapHeight-3;const cluster=(tx*13+ty*17)%37===0&&!(tx>14&&tx<26&&ty>10&&ty<20);return edge||cluster;}
  private inGrass(x:number,y:number){return this.grassZones.some(p=>x/32>=p.x&&x/32<p.x+p.w&&y/32>=p.y&&y/32<p.y+p.h);}
  private createRoamers(){
    const spots=[[6,9],[12,17],[23,7],[31,13],[34,23],[8,25],[27,25],[18,4]];
    this.roamingIds.forEach((id,index)=>{
      const x=spots[index][0]*32+16,y=spots[index][1]*32+16;
      const image=this.add.image(x,y,"roamer-"+id).setScale(1.45).setDepth(y+20).setInteractive({useHandCursor:true});
      image.setOrigin(.5,.75);
      const label=this.add.text(x,y-25,"",{fontFamily:"Arial",fontSize:"10px",color:"#fff",backgroundColor:"#14281dcc",padding:{x:4,y:2}}).setOrigin(.5).setDepth(y+30);
      const roamer:Roamer={id,image,label,direction:new Phaser.Math.Vector2(Phaser.Math.Between(-1,1),Phaser.Math.Between(-1,1)).normalize(),speed:Phaser.Math.Between(18,32),turnAt:0};
      image.on("pointerdown",()=>{if(Phaser.Math.Distance.Between(this.player.x,this.player.y,image.x,image.y)<90)void this.encounter(id);else this.notice("Chegue mais perto para interagir.");});
      this.roamers.push(roamer);
      this.loadPokemonName(id).then(name=>label.setText(name));
    });
  }
  private async loadPokemonName(id:number){try{const r=await fetch(POKEAPI+"/pokemon/"+id);if(!r.ok)throw 0;const p=await r.json() as Pokemon;return p.name.replace(/-/g," ");}catch{return "Pokémon";}}
  private updateRoamers(time:number,delta:number){
    this.roamers.forEach(r=>{
      if(time>r.turnAt){r.direction.set(Phaser.Math.Between(-1,1),Phaser.Math.Between(-1,1)).normalize();r.turnAt=time+Phaser.Math.Between(1200,3500);}
      const nx=r.image.x+r.direction.x*r.speed*delta/1000,ny=r.image.y+r.direction.y*r.speed*delta/1000;
      if(this.blocked(nx,ny)){r.direction.scale(-1);r.turnAt=time+400;}
      else{r.image.setPosition(nx,ny).setDepth(ny+20);r.label.setPosition(nx,ny-25);}
      r.image.setFlipX(r.direction.x<0);
    });
  }
  private interact(){if(this.wild)return;const near=this.roamers.find(r=>Phaser.Math.Distance.Between(this.player.x,this.player.y,r.image.x,r.image.y)<90);if(near){void this.encounter(near.id);return;}if(this.inGrass(this.player.x,this.player.y))void this.encounter();else this.notice("Aproxime-se de um Pokémon ou entre na grama alta.");}
  private async encounter(preferredId?:number){if(this.wild)return;this.notice("Procurando Pokémon...");try{const id=preferredId??Phaser.Math.Between(1,151);let data=cache.get(id);if(!data){let response=await fetch(POKEAPI+"/pokemon/"+id);if(!response.ok)response=await fetch("https://pokeapi.co/api/v2/pokemon/"+id);if(!response.ok)throw new Error("PokéAPI unavailable");data=await response.json() as Pokemon;cache.set(id,data);}this.wild={data,level:Phaser.Math.Between(2,5),hp:Math.max(10,data.stats.find(s=>s.stat.name==="hp")?.base_stat??20),maxHp:Math.max(10,data.stats.find(s=>s.stat.name==="hp")?.base_stat??20)};this.playerHp=30;this.busy=false;this.renderBattle();}catch{this.notice("Não consegui carregar o Pokémon. Tente novamente.");}}
  private sprite(p:Pokemon){return p.sprites.other?.["official-artwork"]?.front_default||p.sprites.front_default||"";}
  private renderBattle(){if(!this.wild)return;const root=document.getElementById("modal-root")!;const name=this.wild.data.name.replace(/-/g," ");const img=this.sprite(this.wild.data);root.innerHTML='<div class="modal-backdrop"><div class="modal"><span class="eyebrow">ENCONTRO SELVAGEM · POKÉAPI</span><h2>Um Pokémon apareceu!</h2><div class="creature-card"><div class="creature-art"><img style="width:88px;height:88px;object-fit:contain;image-rendering:pixelated" src="'+img+'" alt="'+name+'"></div><div><strong>'+name.charAt(0).toUpperCase()+name.slice(1)+'</strong><small>Lv. '+this.wild.level+' · HP '+this.wild.hp+'/'+this.wild.maxHp+'</small><small>Tipo: '+this.wild.data.types.map(t=>t.type.name).join(", ")+'</small></div></div><p>O que deseja fazer?</p><div class="modal-actions"><button class="btn btn-primary" id="attack">⚔ Atacar</button><button class="btn btn-primary" id="catch">🟠 Capturar ('+this.orbs+')</button><button class="btn btn-secondary" id="run">Fugir</button></div></div></div>';root.querySelector("#attack")?.addEventListener("click",()=>this.attack());root.querySelector("#catch")?.addEventListener("click",()=>this.capture());root.querySelector("#run")?.addEventListener("click",()=>this.endBattle("Você fugiu do encontro."));
  }
  private attack(){if(!this.wild||this.busy)return;this.busy=true;this.wild.hp=Math.max(0,this.wild.hp-Phaser.Math.Between(7,13));if(this.wild.hp<=0){this.coins+=12;this.endBattle("Vitória! +12 moedas.");return;}this.playerHp-=Phaser.Math.Between(2,6);if(this.playerHp<=0){this.endBattle("Você voltou ao Centro Pokémon.");this.player.setPosition(20*32,15*32);return;}this.renderBattle();this.busy=false;}
  private capture(){if(!this.wild||this.busy)return;if(this.orbs<=0){this.notice("Você ficou sem orbes de captura.");return;}this.orbs--;const chance=.3+(1-this.wild.hp/this.wild.maxHp)*.5;if(Math.random()<chance){this.party.push({...this.wild,hp:this.wild.maxHp});this.endBattle("Capturado! "+this.wild.data.name+" entrou na equipe.");}else{this.playerHp-=3;if(this.playerHp<=0){this.endBattle("O Pokémon escapou. Você retornou ao Centro.");this.player.setPosition(20*32,15*32);}else this.renderBattle();}this.updateUI();}
  private endBattle(msg:string){this.wild=null;document.getElementById("modal-root")!.innerHTML="";this.notice(msg);this.updateUI();}
  private notice(msg:string){if(!this.toast)return;this.toast.setText(msg);if(this.toastTimer)this.toastTimer.remove();this.toastTimer=this.time.delayedCall(2600,()=>this.toast?.setText(""));}
  private updateUI(){const c=document.getElementById("coins"),o=document.getElementById("orb-count"),p=document.getElementById("party");if(c)c.textContent=String(this.coins);if(o)o.textContent=String(this.orbs);if(!p)return;if(!this.party.length){p.innerHTML="Você ainda não capturou criaturas.<br>Explore a grama alta!";return;}p.innerHTML=this.party.slice(0,3).map(v=>'<div class="creature-card" style="margin:6px 0;padding:7px"><div class="creature-art"><img style="width:44px;height:44px;object-fit:contain" src="'+this.sprite(v.data)+'"></div><div><strong>'+v.data.name+'</strong><small>Lv. '+v.level+' · HP '+v.hp+'/'+v.maxHp+'</small></div></div>').join("");}
}