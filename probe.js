const http=require('http'),https=require('https'),os=require('os');
function get(url,ms=4000,hdrs={}){
  return new Promise(res=>{
    const mod=url.startsWith('https')?https:http;
    let done=false;
    const fin=o=>{if(!done){done=true;res(o);}};
    const req=mod.get(url,{timeout:ms,headers:hdrs},r=>{
      let d='';r.on('data',c=>{if(d.length<400)d+=c;});
      r.on('end',()=>fin({url,status:r.statusCode,server:r.headers.server||'',body:String(d).replace(/\s+/g,' ').slice(0,200)}));
    });
    req.on('timeout',()=>{req.destroy();fin({url,error:'timeout'});});
    req.on('error',e=>fin({url,error:String(e.code||e.message)}));
  });
}
(async()=>{
  console.log('PROBE-START host='+os.hostname()+' cwd='+process.cwd());
  const t=[
    ['http://169.254.169.254/latest/meta-data/',{},'aws-metadata'],
    ['http://169.254.169.254/metadata/instance?api-version=2021-02-01',{'Metadata':'true'},'azure-metadata'],
    ['http://github.net/',{},'internal-domain'],
    ['https://api.github.com/zen',{},'public-control']
  ];
  for(const [u,h,label] of t){const r=await get(u,4000,h);console.log('PROBE '+label+' '+JSON.stringify(r));}
  console.log('PROBE-END');
})();
