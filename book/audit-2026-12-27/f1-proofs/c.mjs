const R="file:///home/user/2d12/foundry/twod12/module/";
globalThis.Hooks={on(){},off(){},once(){}};
globalThis.Combat=class{ constructor(l){this.list=l;this.turns=[];this.turn=0;} setupTurns(){return [...this.list];} getFlag(){return null;} get combatant(){return this.turns[this.turn]} };
globalThis.CONFIG={time:{},Canvas:{detectionModes:{}},statusEffects:[]};
globalThis.CONST={KEYBINDING_PRECEDENCE:{PRIORITY:1}};
globalThis.ui={notifications:{info(){},warn(){},error(){}}};
globalThis.foundry={applications:{api:{ApplicationV2:class{},DialogV2:{},HandlebarsApplicationMixin:c=>c},sheets:{},ux:{TextEditor:{implementation:{}}}},utils:{deepClone:o=>JSON.parse(JSON.stringify(o??null)),randomID:()=>"x"}};
globalThis.game={system:{version:"x"},user:{id:"gm",isGM:true,isActiveGM:true},settings:{register(){},get:()=>false},combat:null};
globalThis.canvas={grid:{size:100,distance:1,isSquare:true},tokens:{placeables:[]},regions:{placeables:[]}};


const A=await import(R+"areafx.mjs");console.log("exported:",typeof A.entered);
if(A.entered)console.log("outside before, outside after:",A.entered(new Set(),new Set()),"| ends inside:",A.entered(new Set(),new Set(["fire"])));
