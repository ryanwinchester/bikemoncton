const {NAMES,build}=await import('/home/claude/game/src/people/body.js');const {bake}=await import('/home/claude/game/src/people/rig.js');
let t=performance.now();const T=[0,0,0];for(const n of NAMES){const r=[];for(let l=0;l<3;l++){const g=build(n,l);r.push(g.index.count/3);T[l]+=g.attributes.position.count;const p=g.attributes.position.array;if(p.some(v=>v!==v))console.log('NaN',n,l)}console.log(n,r.join(' '))}
console.log('verts',T,(performance.now()-t)|0,'ms');t=performance.now();bake();console.log('bake',(performance.now()-t)|0);
