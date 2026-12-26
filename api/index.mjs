import {openDB} from '../db.mjs';import {createHandler} from '../handler.mjs';import {loadConfig} from '../config.mjs';
let dbPromise,hPromise;
const json=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
export default async function(req,res){
 try{
  const config=loadConfig(process.env,{production:true});if(!config.origin)throw Error('Origin required');
  dbPromise??=openDB({production:true});const db=await dbPromise;
  // Health is strictly read-only and never migrates or creates records.
  if(new URL(req.url,'http://localhost').pathname==='/api/health'){const ready=await db.verify();return json(res,ready?200:503,{ok:ready,database:db.kind,fee_enabled:ready&&config.enabled,manual_review:true,real_food_delivery:false})}
  hPromise??=(async()=>{if(!await db.verify()){if(process.env.OMIGGY_AUTO_MIGRATE!=='1')throw Error('Dedicated migration required');await db.migrate();if(!await db.verify())throw Error('Dedicated marker verification failed')}return createHandler(db,config)})();
  return await (await hPromise)(req,res);
 }catch{hPromise=undefined;return json(res,503,{error:'Demo-fee backend is not configured or dedicated schema check failed.'})}
}
