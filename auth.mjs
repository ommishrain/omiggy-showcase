import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const scrypt=promisify(scryptCallback);
const params={N:32768,r:8,p:1,maxmem:64*1024*1024};
export async function hashPassword(password){const salt=randomBytes(16).toString('hex');const hash=await scrypt(password,salt,64,params);return 'scrypt$32768$'+salt+'$'+hash.toString('hex')}
export async function verifyPassword(password,encoded){const [type,cost,salt,expected]=String(encoded).split('$');if(type!=='scrypt'||cost!=='32768'||!salt||!expected)return false;const actual=await scrypt(password,salt,64,params);const target=Buffer.from(expected,'hex');return actual.length===target.length&&timingSafeEqual(actual,target)}
export const newToken=()=>randomBytes(32).toString('base64url');
export const digest=t=>createHash('sha256').update(t).digest('hex');
export function cookie(token,secure=false,maxAge=604800){return 'omiggy_session='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+maxAge+(secure?'; Secure':'')}
export function tokenFrom(req){let match=String(req.headers.cookie||'').match(/(?:^|;\s*)omiggy_session=([A-Za-z0-9_-]{43})(?:;|$)/);return match?.[1]||null}
export async function sessionUser(db,req){let token=tokenFrom(req);if(!token)return null;return db.one('SELECT u.id,u.username,u.role FROM users u JOIN sessions s ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?',[digest(token),Date.now()])}
