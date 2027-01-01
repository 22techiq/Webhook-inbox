import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { db } from './db';
const COOKIE = 'whi_session';
function key(){ const s=process.env.AUTH_SECRET; if(!s || s.length<32) throw new Error('AUTH_SECRET must be set to at least 32 characters'); return new TextEncoder().encode(s); }
export async function setSession(userId:string){ const token=await new SignJWT({sub:userId}).setProtectedHeader({alg:'HS256'}).setIssuedAt().setExpirationTime('14d').sign(key()); (await cookies()).set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:60*60*24*14}); }
export async function clearSession(){ (await cookies()).delete(COOKIE); }
export async function getUser(){ try { const token=(await cookies()).get(COOKIE)?.value; if(!token)return null; const {payload}=await jwtVerify(token,key()); if(!payload.sub)return null; return await db.user.findUnique({where:{id:String(payload.sub)},select:{id:true,name:true,email:true,createdAt:true}}); } catch { return null; } }
