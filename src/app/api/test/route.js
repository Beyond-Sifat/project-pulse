export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import connectDB from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    await connectDB();
    return NextResponse.json({ message: "DB connected" });
}

// export async function GET() {
//     return Response.json({ message: "API working" });
// }






//src/app/api/db-test/route.js
// import connectDB from "@/lib/db";
// import { NextResponse } from "next/server";

// export async function GET() {
//     await connectDB();
//     return NextResponse.json({ message: "DB connected" });
// }
