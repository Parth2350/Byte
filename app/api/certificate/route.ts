import { NextResponse } from "next/server";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { getCurrentUser } from "@/lib/rbac";
import { EVENT } from "@/lib/event-config";

const TITLES: Record<string, string> = {
  PARTICIPANT: "Certificate of Participation",
  WINNER: "Certificate of Achievement",
  MENTOR: "Certificate of Mentorship",
  JUDGE: "Certificate of Appreciation",
  ORGANIZER: "Certificate of Recognition",
};

const LINES: Record<string, string> = {
  PARTICIPANT: "for participating in",
  WINNER: "for outstanding achievement at",
  MENTOR: "for mentoring teams at",
  JUDGE: "for judging projects at",
  ORGANIZER: "for organizing",
};

/** GET /api/certificate?type=PARTICIPANT — generates a personalised PDF certificate. */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = (searchParams.get("type") ?? "PARTICIPANT").toUpperCase();
  const name = user.name ?? "Participant";

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]); // A4 landscape
  const { width, height } = page.getSize();

  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const oblique = await pdf.embedFont(StandardFonts.HelveticaOblique);

  // background + neon border
  page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(0.024, 0.063, 0.047) });
  page.drawRectangle({ x: 24, y: 24, width: width - 48, height: height - 48, borderColor: rgb(0, 0.78, 0.46), borderWidth: 2 });
  page.drawRectangle({ x: 32, y: 32, width: width - 64, height: height - 64, borderColor: rgb(0.176, 0.831, 0.749), borderWidth: 0.8 });

  const center = (text: string, y: number, f = font, size = 18, color = rgb(0.9, 0.92, 0.98)) => {
    const w = f.widthOfTextAtSize(text, size);
    page.drawText(text, { x: (width - w) / 2, y, size, font: f, color });
  };

  center(EVENT.name.toUpperCase(), height - 90, bold, 34, rgb(0, 0.78, 0.46));
  center(`by ${EVENT.organizer}`, height - 112, font, 12, rgb(0.4, 0.45, 0.6));
  center(TITLES[type] ?? TITLES.PARTICIPANT, height - 175, bold, 26, rgb(0.176, 0.831, 0.749));
  center("This certificate is proudly presented to", height - 215, font, 13, rgb(0.7, 0.74, 0.85));
  center(name, height - 265, bold, 40, rgb(1, 1, 1));

  // underline under the name
  const nameW = bold.widthOfTextAtSize(name, 40);
  page.drawLine({ start: { x: (width - nameW) / 2, y: height - 278 }, end: { x: (width + nameW) / 2, y: height - 278 }, thickness: 1, color: rgb(0.639, 0.902, 0.208) });

  center(`${LINES[type] ?? LINES.PARTICIPANT} ${EVENT.name} ${EVENT.edition},`, height - 315, oblique, 15, rgb(0.8, 0.83, 0.92));
  center("the flagship innovation hackathon, demonstrating creativity, skill and collaboration.", height - 338, font, 12, rgb(0.6, 0.65, 0.78));

  // footer signatures
  page.drawText("____________________", { x: 110, y: 110, size: 12, font, color: rgb(0.5, 0.55, 0.7) });
  page.drawText("Organizing Committee", { x: 130, y: 92, size: 11, font, color: rgb(0.7, 0.74, 0.85) });
  page.drawText("____________________", { x: width - 270, y: 110, size: 12, font, color: rgb(0.5, 0.55, 0.7) });
  page.drawText("Event Lead, ByteBraniacs", { x: width - 268, y: 92, size: 11, font, color: rgb(0.7, 0.74, 0.85) });

  center(`Verified digital certificate · ${EVENT.venue}`, 56, font, 9, rgb(0.4, 0.45, 0.6));

  const bytes = await pdf.save();
  return new NextResponse(bytes as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="BYTE-${type}-certificate.pdf"`,
    },
  });
}
