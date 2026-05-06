import { NextResponse } from "next/server";
import { fetchAttendees } from "@/lib/eventbrite";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const attendees = await fetchAttendees(id);
    return NextResponse.json({ attendees });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
