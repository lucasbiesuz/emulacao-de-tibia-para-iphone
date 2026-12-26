'use strict';
// Janela do Infinda para Mac. O jogo é o mesmo da raiz do repositório, servido de dentro do aplicativo, sem internet.
const{app,BrowserWindow,Menu,protocol,session,net,screen}=require('electron'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const JOGO=path.join(__dirname,'jogo'),INI='infinda://jogo/index.html';let win=null;
for(const s of['disable-background-networking','disable-component-update','disable-domain-reliability'])app.commandLine.appendSwitch(s);
if(process.env.INFINDA_DADOS)app.setPath('userData',process.env.INFINDA_DADOS);// usado só nos testes
protocol.registerSchemesAsPrivileged([{scheme:'infinda',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
const EST=()=>path.join(app.getPath('userData'),'janela.json');
// Volta no tamanho e no lugar em que a janela estava, se ainda couber em alguma tela
function estado(){try{const e=JSON.parse(fs.readFileSync(EST(),'utf8')),b=e.b,ok=b&&['x','y','width','height'].every(k=>Number.isFinite(b[k]))&&screen.getAllDisplays().some(({workArea:a})=>b.x<a.x+a.width-80&&b.x+b.width>a.x+80&&b.y>=a.y-10&&b.y<a.y+a.height-80);return{b:ok?b:null,cheia:!!e.cheia}}catch{return{b:null,cheia:false}}}
function abrir(){const e=estado();
 win=new BrowserWindow({width:1280,height:800,...e.b,minWidth:900,minHeight:620,title:'Infinda',backgroundColor:'#1d6f86',show:false,fullscreen:e.cheia,
  webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false,devTools:!app.isPackaged}});
 win.once('ready-to-show',()=>win.show());win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',(ev,u)=>{if(!u.startsWith('infinda://jogo/'))ev.preventDefault()});
 win.on('close',()=>{try{fs.writeFileSync(EST(),JSON.stringify({b:win.getNormalBounds(),cheia:win.isFullScreen()}))}catch{}});win.on('closed',()=>win=null);win.loadURL(INI)}
const menu=()=>Menu.buildFromTemplate([
 {label:'Infinda',submenu:[{role:'about',label:'Sobre o Infinda'},{type:'separator'},{role:'hide',label:'Ocultar Infinda'},{role:'hideOthers',label:'Ocultar outros'},{role:'unhide',label:'Mostrar tudo'},{type:'separator'},{role:'quit',label:'Encerrar Infinda'}]},
 {label:'Editar',submenu:[{role:'cut',label:'Recortar'},{role:'copy',label:'Copiar'},{role:'paste',label:'Colar'},{role:'selectAll',label:'Selecionar tudo'}]},
 {label:'Janela',submenu:[{role:'togglefullscreen',label:'Tela cheia'},{type:'separator'},{role:'resetZoom',label:'Tamanho normal'},{role:'zoomIn',label:'Aumentar'},{role:'zoomOut',label:'Diminuir'},{type:'separator'},{role:'minimize',label:'Minimizar'},{role:'close',label:'Fechar'}]}]);
app.whenReady().then(()=>{const s=session.defaultSession;
 protocol.handle('infinda',r=>{const u=new URL(r.url),f=path.normalize(path.join(JOGO,decodeURIComponent(u.pathname)));if(u.host!='jogo'||!f.startsWith(JOGO+path.sep))return new Response('',{status:404});return net.fetch(pathToFileURL(f).toString()).catch(()=>new Response('',{status:404}))});
 s.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(d,ok)=>ok({cancel:true}));// nada sai do computador
 s.setSpellCheckerEnabled(false);s.setSpellCheckerDictionaryDownloadURL('infinda://jogo/');// sem baixar dicionários
 s.setPermissionRequestHandler((w,p,ok)=>ok(p=='fullscreen'||p=='clipboard-sanitized-write'));
 Menu.setApplicationMenu(menu());abrir();app.on('activate',()=>{if(!win)abrir()})});
app.on('before-quit',()=>session.defaultSession.flushStorageData());
app.on('window-all-closed',()=>app.quit());
