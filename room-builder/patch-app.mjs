// Links the room builder into the shop's compiled app.js. Safe to run again: it stops if already linked.
// If the shop is rebuilt from its own source, run this afterwards, or add the same route, section and links there.
import { readFileSync, writeFileSync } from 'node:fs';
const file = new URL('../app.js', import.meta.url), html = new URL('../index.html', import.meta.url); let s = readFileSync(file, 'utf8');
if (s.includes('RoomBuilder')) { console.log('Already linked.'); process.exit(); }
const swap = (a, b) => { if (s.split(a).length !== 2) throw Error(`Expected exactly one: ${a}`); s = s.replace(a, () => b); };
const component = 'function RoomBuilder({home:e}){let t=_.useRef(null),n=rr(),r=_.useRef(n);r.current=n;return _.useEffect(()=>{let n,i=!1,a={products:()=>r.current,image:(e,t)=>be(e,t),canSell:ve,add:(e,t,n)=>vn.getState().add({productId:e.id,colourId:t,quantity:n},ye(e,O.commerce.maxPerLine)),openCart:()=>En.getState().set({cartOpen:!0}),toast:e=>En.getState().toast(e),go:C};return import(`./room.js`).then(r=>{i||!t.current||(n=r.mount(t.current,a,{home:e}))}).catch(e=>console.warn(e)),()=>{i=!0,n?.destroy()}},[]),e?E.jsx(`section`,{className:`rb-home-band`,"aria-label":`Room builder`,ref:t}):E.jsx(`div`,{className:`rb-page`,ref:t})}';
swap('function al(){let e=rr(),t=[...e].sort(', component + 'function al(){let e=rr(),t=[...e].sort(');
swap('E.jsx(ca,{all:e}),E.jsxs(`section`,{className:`wrap band`,children:[E.jsx(Ti,{title:`Best sellers`', 'E.jsx(ca,{all:e}),E.jsx(RoomBuilder,{home:!0}),E.jsxs(`section`,{className:`wrap band`,children:[E.jsx(Ti,{title:`Best sellers`');
swap('inspiration:()=>E.jsx(ul,{}),', 'inspiration:()=>E.jsx(ul,{}),"room-builder":()=>E.jsx(RoomBuilder,{}),');
swap('{name:`Inspiration`,href:`/inspiration`}];function ua(', '{name:`Inspiration`,href:`/inspiration`},{name:`Room builder`,href:`/room-builder`}];function ua(');
swap('[[`Everything`,`/shop`],', '[[`Everything`,`/shop`],[`Room builder`,`/room-builder`],');
swap('[`Our story`,`/about`],[`Inspiration`,`/inspiration`],', '[`Our story`,`/about`],[`Room builder`,`/room-builder`],[`Inspiration`,`/inspiration`],');
writeFileSync(file, s);
let h = readFileSync(html, 'utf8'); if (!h.includes('room.css')) writeFileSync(html, h.replace('</head>', '  <link rel="stylesheet" href="./room.css">\n</head>')); console.log('Linked.');
