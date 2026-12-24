// Millimetre-scale quantisation of the static island saves work on mobile CPUs.
const fs=require('fs');
require('../web/src/space.js');require('../web/src/island.js');
const m=SF.island(),b=Buffer.alloc(m.h.length*3);
for(let i=0;i<m.h.length;i++){b.writeUInt16LE(Math.round((m.h[i]+30)*200),i*3);b[i*3+2]=Math.round(m.road[i]*255)}
fs.writeFileSync('web/assets/topo.js',"globalThis.VESPER_DATA='"+b.toString('base64')+"';");
console.log(b.length,m.walls.length)
