import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { sql } from "@vercel/postgres";
import * as z from "zod";

const busyTimesSchema = z.object({
  slots: z.array(z.string()),
});

async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS busy_times (
      user_id TEXT NOT NULL PRIMARY KEY,
      slots TEXT NOT NULL DEFAULT '[]'
    )
  `;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 403 });

    await ensureTable();

    const { rows } = await sql`
      SELECT slots FROM busy_times WHERE user_id = ${session.user.id}
    `;

    const slots = rows.length > 0 ? JSON.parse(rows[0].slots) : [];
    return new Response(JSON.stringify({ slots }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(null, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 403 });

    const json = await req.json();
    const { slots } = busyTimesSchema.parse(json);
    const slotsJson = JSON.stringify(slots);

    await ensureTable();

    await sql`
      INSERT INTO busy_times (user_id, slots)
      VALUES (${session.user.id}, ${slotsJson})
      ON CONFLICT (user_id) DO UPDATE SET slots = ${slotsJson}
    `;

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(null, { status: 500 });
  }
}
