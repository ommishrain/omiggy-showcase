export function loadConfig(env=process.env,{production=false}={}){
 const staffHash=env.OMIGGY_STAFF_PASSWORD_HASH,secret=env.OMIGGY_RATE_SECRET,origin=env.OMIGGY_PUBLIC_ORIGIN;
 const staffConfigured=typeof staffHash==='string'&&/^scrypt\$32768\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(staffHash)&&typeof secret==='string'&&secret.length>=32&&(!production||(/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin||'')));
 // Payment disabled in public showcase.
 return {enabled:false,staffConfigured,qr:null,staffHash,secret,origin,production};
}
