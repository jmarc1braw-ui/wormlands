// Monta a pasta www/ a partir do jogo original + controles de toque + PWA + fontes offline
const fs=require('fs'),path=require('path');
// Aceita um arquivo OU uma pasta. Se for pasta (ex: game/), pega o .html com a MAIOR versão no nome:
// wormlands_v3.html, v4_wormlands.html, wormlands 4.2.html, wormlands-v10.html... qualquer nome serve.
function versao(n){return(n.match(/\d+/g)||['0']).map(Number)}
function maior(a,b){const x=versao(a),y=versao(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0}
let SRC=process.argv[2]||'game';
if(fs.existsSync(SRC)&&fs.statSync(SRC).isDirectory()){
  const htmls=fs.readdirSync(SRC).filter(f=>/\.html?$/i.test(f));
  if(!htmls.length)throw new Error('nenhum .html dentro da pasta '+SRC);
  htmls.sort(maior);SRC=path.join(SRC,htmls[htmls.length-1]);
}
console.log('usando o jogo:',SRC);
const W=path.join(__dirname,'www');fs.mkdirSync(path.join(W,'fonts'),{recursive:true});
let h=fs.readFileSync(SRC,'utf8');

// fontes locais (funciona sem internet)
const F=[['black-ops-one','black-ops-one-latin-400-normal.woff2'],['black-ops-one','black-ops-one-latin-ext-400-normal.woff2'],
 ['rajdhani','rajdhani-latin-500-normal.woff2'],['rajdhani','rajdhani-latin-600-normal.woff2'],['rajdhani','rajdhani-latin-700-normal.woff2']];
for(const[p,f]of F)fs.copyFileSync(path.join(__dirname,'node_modules/@fontsource',p,'files',f),path.join(W,'fonts',f));
fs.writeFileSync(path.join(W,'fonts/fonts.css'),
`@font-face{font-family:'Black Ops One';font-weight:400;font-display:swap;src:url(black-ops-one-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:'Black Ops One';font-weight:400;font-display:swap;src:url(black-ops-one-latin-ext-400-normal.woff2) format('woff2');unicode-range:U+0100-02AF,U+1E00-1EFF}
${[500,600,700].map(w=>`@font-face{font-family:'Rajdhani';font-weight:${w};font-display:swap;src:url(rajdhani-latin-${w}-normal.woff2) format('woff2')}`).join('\n')}
`);
const before=h.length;
h=h.replace(/<link rel="preconnect"[^>]*fonts\.googleapis[^>]*>\s*<link rel="preconnect"[^>]*>/,'')
   .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/,'<link rel="stylesheet" href="fonts/fonts.css">');
if(!h.includes('fonts/fonts.css'))throw new Error('não achei o link das fontes');

// viewport de app + PWA
h=h.replace(/<meta name="viewport"[^>]*>/,'<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'+
 '\n<meta name="theme-color" content="#140905"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">'+
 '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="manifest" href="manifest.webmanifest">'+
 '<link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">');

// dicas na tela: versão para toque
const H1="'Esc pausa  ·  segure Esc para sair da tela cheia  ·  1-5 armas  ·  botão direito gancho'";
const H2="'SHIFT: vira bola parada (atira e cai devagar)  ·  clique do scroll ou C: bola de corrida (mais rápida, não ataca)'";
if(!h.includes(H1)||!h.includes(H2))throw new Error('dicas não encontradas');
h=h.replace(H1,"(window.__TOUCH?'joystick anda  ·  toque na tela mira e atira  ·  ARMA troca  ·  GANCHO lança corda':"+H1+")")
 .replace(H2,"(window.__TOUCH?'BOLA (segure): bola parada, atira e cai devagar  ·  CORRIDA: bola rápida, não ataca':"+H2+")");
h=h.replace('<script>',"<script>window.__TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;</script>\n<script>");
// controles de toque + service worker (antes de </body>)
const touch=fs.readFileSync(path.join(__dirname,'src/touch.html'),'utf8');
const sw=`<script>if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.Capacitor)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));</script>`;
const i=h.lastIndexOf('</body>');if(i<0)throw new Error('sem </body>');
h=h.slice(0,i)+touch+'\n'+sw+'\n'+h.slice(i);
fs.writeFileSync(path.join(W,'index.html'),h);

fs.copyFileSync(path.join(__dirname,'src/sw.js'),path.join(W,'sw.js'));
for(const n of['icon-192.png','icon-512.png'])fs.copyFileSync(path.join(__dirname,'build',n),path.join(W,n));
fs.writeFileSync(path.join(W,'manifest.webmanifest'),JSON.stringify({
 name:'Wormlands',short_name:'Wormlands',description:'Guerra subterrânea de minhocas',
 start_url:'./',scope:'./',display:'fullscreen',orientation:'landscape',background_color:'#000000',theme_color:'#140905',
 icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]
},null,1));
console.log('www/index.html',before,'->',h.length);
