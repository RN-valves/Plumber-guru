import { NextResponse } from "next/server";
import { requireAdminPermission, plumberBaseFilter } from "@/lib/admin-auth";
import { getDb } from "@/lib/mongodb";
import type { PlumberFiltersResponse } from "@/types/admin-api";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdminPermission("plumbers.view");
  if (auth.error) return auth.error;

  try {
    const db = await getDb();
    const users = db.collection("users");
    const base = plumberBaseFilter();

    const [cityAgg, skillAgg] = await Promise.all([
      users
        .aggregate<{ _id: string }>([
          {
            $match: {
              ...base,
              city: { $exists: true, $nin: ["", null] },
            },
          },
          { $group: { _id: "$city" } },
          { $sort: { _id: 1 } },
          { $limit: 500 },
        ])
        .toArray(),
      users
        .aggregate<{ _id: string }>([
          {
            $match: {
              ...base,
              skills: { $exists: true, $ne: [] },
            },
          },
          { $unwind: "$skills" },
          { $group: { _id: "$skills" } },
          { $sort: { _id: 1 } },
          { $limit: 100 },
        ])
        .toArray(),
    ]);

    const body: PlumberFiltersResponse = {
      cities: cityAgg.map((c) => c._id).filter(Boolean),
      skills: skillAgg.map((s) => s._id).filter(Boolean),
    };

    return NextResponse.json(body);
  } catch (err) {
    console.error("[admin/plumbers/filters GET]", err);
    return NextResponse.json(
      { error: "Failed to load plumber filters" },
      { status: 500 }
    );
  }
}
