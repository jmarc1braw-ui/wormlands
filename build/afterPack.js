// Coloca o ícone e as informações no Wormlands.exe sem precisar do Wine (só usado quando gera no Linux)
const path=require('path'),fs=require('fs');
exports.default=async ctx=>{
  if(ctx.electronPlatformName!=='win32'||process.platform==='win32')return;
  const ResEdit=await import('resedit');const R=ResEdit.default||ResEdit;
  const exe=path.join(ctx.appOutDir,ctx.packager.appInfo.productFilename+'.exe');
  const e=R.NtExecutable.from(fs.readFileSync(exe),{ignoreCert:true});const res=R.NtExecutableResource.from(e);
  const ico=R.Data.IconFile.from(fs.readFileSync(path.join(__dirname,'icon.ico')));
  const ids=R.Resource.IconGroupEntry.fromEntries(res.entries);const gid=ids.length?ids[0].id:1;const lang=ids.length?ids[0].lang:1033;
  R.Resource.IconGroupEntry.replaceIconsForResource(res.entries,gid,lang,ico.icons.map(i=>i.data));
  const vi=R.Resource.VersionInfo.fromEntries(res.entries)[0];
  if(vi){const v=ctx.packager.appInfo.version.split('.').map(Number);vi.setFileVersion(v[0],v[1],v[2],0,lang);vi.setProductVersion(v[0],v[1],v[2],0,lang);
    vi.setStringValues({lang,codepage:1200},{FileDescription:'Wormlands',ProductName:'Wormlands',CompanyName:'Jmarcos',OriginalFilename:'Wormlands.exe',InternalName:'Wormlands'});vi.outputToResourceEntries(res.entries)}
  res.outputResource(e);fs.writeFileSync(exe,Buffer.from(e.generate()));
  console.log('  • ícone aplicado em',path.basename(exe));
};
