import { NextResponse } from 'next/server'; import { workloadSchema } from '@/lib/validation'; import { estimate } from '@/lib/engine';
export async function POST(req:Request){try{const raw=await req.json(), parsed=workloadSchema.safeParse(raw); if(!parsed.success)return NextResponse.json({error:'Invalid workload',details:parsed.error.flatten()},{status:400}); return NextResponse.json(estimate(parsed.data));}catch{return NextResponse.json({error:'Request body must be valid JSON.'},{status:400});}}

