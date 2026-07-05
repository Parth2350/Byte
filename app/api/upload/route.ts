import { NextResponse } from "next/server";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { rateLimit, clientIp } from "@/lib/ratelimit";

/**
 * POST /api/upload — uploads a base64 data-URI (e.g. a resume PDF) to Cloudinary
 * and returns the secure URL. Public + rate-limited so it works during
 * registration (before the user has an account).
 * Body: { dataUri: string, folder?: string }
 */
export async function POST(req: Request) {
  const rl = rateLimit(`upload:${clientIp(req)}`, 10, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Too many uploads — slow down." }, { status: 429 });

  const { dataUri, folder } = await req.json().catch(() => ({}));
  if (!dataUri || typeof dataUri !== "string") {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!process.env.CLOUDINARY_API_KEY) {
    return NextResponse.json({ error: "File uploads aren't configured. Paste a link instead." }, { status: 503 });
  }

  try {
    const url = await uploadToCloudinary(dataUri, folder ?? "byte/resumes");
    return NextResponse.json({ ok: true, url });
  } catch (e) {
    console.error("[upload] failed:", e);
    return NextResponse.json({ error: "Upload failed. Try a link instead." }, { status: 500 });
  }
}
