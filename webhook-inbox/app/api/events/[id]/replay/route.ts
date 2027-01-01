import {NextResponse} from 'next/server';
import {getUser} from '@/lib/auth';
import {db} from '@/lib/db';
import {jsonError} from '@/lib/http';
type C={params:Promise<{id:string}>};
export async function POST(_:Request,{params}:C){const u=await getUser();if(!u)return jsonError('Unauthorized',401);const {id}=await params;const original=await db.webhookEvent.findFirst({where:{id,endpoint:{userId:u.id}},include:{endpoint:true}});if(!original)return jsonError('Event not found',404);if(!original.endpoint.enabled)return jsonError('Endpoint is paused. Resume it before replaying.',409);const replay=await db.webhookEvent.create({data:{endpointId:original.endpointId,method:original.method,path:original.path,query:original.query,headers:original.headers,bodyText:original.bodyText,contentType:original.contentType,sourceIp:'Replay from dashboard',userAgent:'Webhook Inbox replay',statusCode:202,signatureVerified:original.signatureVerified}});return NextResponse.json({success:true,eventId:replay.id,createdAt:replay.createdAt},{status:201});}
