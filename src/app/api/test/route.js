// import connectDB from "@/lib/db";

// export async function GET() {
//   await connectDB();
//   return Response.json({ message: "DB connected successfully" });
// }
export async function GET() {
    return Response.json({ message: "API working" });
}
