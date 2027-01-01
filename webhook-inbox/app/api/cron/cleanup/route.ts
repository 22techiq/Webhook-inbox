import {NextResponse} from 'next/server';
import {db} from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(req:Request){const secret=process.env.CRON_SECRET;if(!secret||req.headers.get('authorization')!==`Bearer ${secret}`)return NextResponse.json({error:'Unauthorized'},{status:401});const days=Math.min(Math.max(Number(process.env.RETENTION_DAYS||30),1),365);const cutoff=new Date(Date.now()-days*86400000);const result=await db.webhookEvent.deleteMany({where:{createdAt:{lt:cutoff}}});return NextResponse.json({success:true,deleted:result.count,retentionDays:days});}
