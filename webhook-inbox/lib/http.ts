import { NextResponse } from 'next/server';
export function jsonError(message:string,status=400){return NextResponse.json({error:message},{status});}
export function getClientIp(req:Request){ if(process.env.TRUST_PROXY_HEADERS==='true'){const f=req.headers.get('x-forwarded-for'); if(f)return f.split(',')[0].trim();} return req.headers.get('x-real-ip')||null; }
export function safeHeaders(headers:Headers){const out:Record<string,string>={}; headers.forEach((v,k)=>{out[k]=['authorization','cookie','set-cookie','x-api-key','proxy-authorization'].includes(k.toLowerCase())?'[REDACTED]':v.slice(0,4000)}); return out;}
export function makeToken(){return Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');}
