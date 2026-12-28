const R="file:///home/user/2d12/foundry/twod12/module/";
globalThis.Hooks={on(){},off(){},once(){}};
globalThis.Combat=class{ constructor(l){this.list=l;this.turns=[];this.turn=0;} setupTurns(){return [...this.list];} getFlag(){return null;} get combatant(){return this.turns[this.turn]} };
globalThis.CONFIG={time:{},Canvas:{detectionModes:{}},statusEffects:[]};
globalThis.CONST={KEYBINDING_PRECEDENCE:{PRIORITY:1}};
globalThis.ui={notifications:{info(){},warn(){},error(){}}};
globalThis.foundry={applications:{api:{ApplicationV2:class{},DialogV2:{},HandlebarsApplicationMixin:c=>c},sheets:{},ux:{TextEditor:{implementation:{}}}},utils:{deepClone:o=>JSON.parse(JSON.stringify(o??null)),randomID:()=>"x"}};
globalThis.game={system:{version:"x"},user:{id:"gm",isGM:true,isActiveGM:true},settings:{register(){},get:()=>false},combat:null};
globalThis.canvas={grid:{size:100,distance:1,isSquare:true},tokens:{placeables:[]},regions:{placeables:[]}};

const C=await import(R+"combat.mjs");
const mk=(id,init,attr,disp=1)=>({id,initiative:init,token:{disposition:disp},getFlag:(f,k)=>({initAttr:attr})[k]});
const show=l=>{const c=new C.TwoD12Combat(l);c.setupTurns();return c.turns.map(x=>`${x.id}(${x.initiative})`).join(" ");};
console.log("before:",show([mk("A",14,3),mk("C",14,1),mk("B",12,0)]),"-> A swaps with B:",show([mk("A",12,3),mk("C",14,1),mk("B",14,0)]));
console.log("before:",show([mk("A",12,3),mk("C",12,2),mk("B",12,0)]),"-> A swaps with B:",show([mk("A",11.99,3),mk("C",12,2),mk("B",12,0)]));
globalThis.ChatMessage={create:async()=>null,getSpeaker:()=>({})};
const flags={apTurn:"1:c",ap:0}; 
const fx={id:"e1",name:"Slowed 1",disabled:false,statuses:new Set(["slowed"]),origin:"",flags:{twod12:{value:1,duration:{until:"rounds",rounds:2},remaining:2,rules:[{id:"r",ruleType:"actionPoints",how:"regainsLess",amount:1,timesValue:true,endsAtTurnEnd:true}]}},getFlag(n,k){return this.flags.twod12[k]}};
const effects=[fx]; effects.get=id=>effects.find(e=>e.id===id); effects.has=id=>effects.some(e=>e.id===id);
const actor={uuid:"Actor.a",id:"a",name:"Orc",type:"npc",isOwner:true,statuses:new Set(),system:{apMax:4},items:[],itemTypes:{action:[],weapon:[],armor:[],gear:[]},effects,getFlag(){},update:async()=>{},
 deleteEmbeddedDocuments:async(t,ids)=>{console.log("deleted:",ids.map(i=>effects.get(i)?.name));for(const i of ids)effects.splice(effects.findIndex(e=>e.id===i),1);}};
const c={id:"c",name:"Orc",actor,isOwner:true,initiative:10,getFlag:(n,k)=>flags[k],setFlag:async(n,k,v)=>{flags[k]=v},update:async u=>{for(const[k,v]of Object.entries(u))flags[k.replace("flags.twod12.","")]=v;return c}};
const combat={started:true,round:1,turn:0,combatant:c,combatants:[c],turns:[c]};combat.combatants.get=()=>c;game.combat=combat;
console.log("slowedOf:",C.slowedOf(actor));
try{console.log("regained:",await C.regainAtTurnEnd(combat,c,{round:1}),"AP",flags.ap,"| Slowed 1 (2 rounds) left:",effects.length);}catch(e){console.log(e)}
