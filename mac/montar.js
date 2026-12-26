'use strict';
// Monta o aplicativo: node montar.js [arm64|x64] [darwin|linux]. Sai em mac/saida/. ELECTRON_ZIPS aponta uma pasta com o Electron já baixado.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),T=path.join(__dirname,'.montagem'),arch=process.argv[2]||process.arch,platform=process.argv[3]||'darwin';
(async()=>{const{packager}=await import('@electron/packager');fs.rmSync(T,{recursive:true,force:true});fs.mkdirSync(T+'/jogo',{recursive:true});
 for(const f of['index.html','manifest.json','css','fonts','icons','js'])fs.cpSync(path.join(R,f),T+'/jogo/'+f,{recursive:true});
 const{devDependencies,scripts,...pk}=JSON.parse(fs.readFileSync(__dirname+'/package.json'));fs.writeFileSync(T+'/package.json',JSON.stringify(pk));fs.copyFileSync(__dirname+'/principal.js',T+'/principal.js');
 const out=await packager({dir:T,out:__dirname+'/saida',overwrite:true,platform,arch,electronVersion:devDependencies.electron,electronZipDir:process.env.ELECTRON_ZIPS,asar:true,prune:false,name:'Infinda',icon:__dirname+'/icone.icns',appBundleId:'app.infinda.mac',appCategoryType:'public.app-category.role-playing-games',appCopyright:'Licença MIT',darwinDarkModeSupport:true,extendInfo:{CFBundleDevelopmentRegion:'pt-BR'}});
 // O jogo só usa português: tirar os outros idiomas do Chromium economiza espaço
 if(platform=='darwin')for(const d of out)for(const b of['Infinda.app/Contents/Resources','Infinda.app/Contents/Frameworks/Electron Framework.framework/Versions/A/Resources'])for(const f of fs.readdirSync(path.join(d,b)))if(f.endsWith('.lproj')&&!/^(pt_BR|en|en_US)\.lproj$/.test(f))fs.rmSync(path.join(d,b,f),{recursive:true});
 fs.rmSync(T,{recursive:true,force:true});console.log(out.join('\n'))})().catch(e=>{console.error(e);process.exit(1)});
