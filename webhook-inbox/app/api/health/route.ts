import {NextResponse} from 'next/server';
import {db} from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(){try{await db.$queryRaw`SELECT 1`;return NextResponse.json({ok:true,service:'webhook-inbox',database:'connected',timestamp:new Date().toISOString()});}catch{return NextResponse.json({ok:false,service:'webhook-inbox',database:'unavailable'},{status:503});}}
