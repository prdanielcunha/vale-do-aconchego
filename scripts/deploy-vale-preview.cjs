/* Publishes only a temporary Firebase Hosting preview channel. Never deploys live. */
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const [project,site]=process.argv.slice(2);
if(!project||!site||!/^[-a-z0-9]+$/.test(project)||!/^[-a-z0-9]+$/.test(site)){
 console.error('Uso: node scripts/deploy-vale-preview.cjs PROJECT_ID HOSTING_SITE_ID');process.exit(2);
}
const cli=spawnSync('firebase',['--version'],{stdio:'inherit'});
if(cli.error||cli.status!==0){console.error('Firebase CLI autenticado é necessário; nenhum deploy realizado.');process.exit(2);}
const stage=fs.mkdtempSync(path.join(os.tmpdir(),'vale-preview-'));
try{
 const verify=spawnSync('git',['-C',root,'rev-parse','--verify','HEAD'],{encoding:'utf8'});
 if(verify.status!==0)throw Error('Execute a partir de um checkout Git completo da branch de testes.');
 const branch=spawnSync('git',['-C',root,'branch','--show-current'],{encoding:'utf8'});
 if(branch.stdout.trim()!=='vitral-v7-continuacao-runtime')throw Error('O deploy exige a branch vitral-v7-continuacao-runtime.');
 const publicDir=path.join(stage,'public');
 fs.cpSync(path.join(root,'vale-preview'),publicDir,{recursive:true,filter:f=>!/(^|[\\/])(tests|node_modules)([\\/]|$)/.test(f)});
 for(const f of ['index.html','vitral.js','wardrobe-parts.js','assets/hero-front.webp','assets/luna-front.webp','assets/hero-side.webp','assets/luna-side.webp','assets/hero-back.webp','assets/luna-back.webp'])if(!fs.existsSync(path.join(publicDir,f)))throw Error('Arquivo faltando: '+f);
 const config=path.join(stage,'firebase.json');
 fs.writeFileSync(config,JSON.stringify({hosting:{site,public:'public',ignore:['**/.*','**/node_modules/**','**/*.cjs','**/*.test.js'],headers:[{source:'**/*.@(js|html|css)',headers:[{key:'Cache-Control',value:'no-cache'}]}]}},null,2));
 const deploy=spawnSync('firebase',['hosting:channel:deploy','vitral-v7','--project',project,'--config',config,'--expires','7d','--non-interactive'],{cwd:stage,stdio:'inherit'});
 if(deploy.error||deploy.status!==0)throw Error('A publicação do canal de testes não foi confirmada.');
}finally{fs.rmSync(stage,{recursive:true,force:true})}
