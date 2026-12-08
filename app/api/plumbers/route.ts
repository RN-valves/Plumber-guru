import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

interface PublicPlumber {
  id: string;
  name: string;
  city: string;
  state: string;
  verified: boolean;
  rating: number;
  jobsDone: number;
  skills: string[];
  available: string;
}

function serializePublicPlumber(doc: Record<string, unknown>): PublicPlumber {
  return {
    id: String((doc._id as { toString(): string }).toString()),
    name: (doc.name as string) || "Unknown",
    city: (doc.city as string) || "",
    state: (doc.state as string) || "",
    verified: Boolean(doc.verified),
    rating: typeof doc.rating === "number" ? doc.rating : 0,
    jobsDone: typeof doc.jobsDone === "number" ? doc.jobsDone : 0,
    skills: Array.isArray(doc.skills) ? (doc.skills as string[]) : [],
    available: (doc.available as string) || "offline",
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const city = searchParams.get("city")?.trim() || "";

  const baseFilter = {
    role: "plumber",
    deleted: { $ne: true },
  };

  try {
    const db = await getDb();
    const users = db.collection("users");

    let plumbers: PublicPlumber[] = [];
    let isDefault = false;

    if (city) {
      // Try to find plumbers matching the requested city (case-insensitive)
      const cityFilter = {
        ...baseFilter,
        city: { $regex: `^${city}$`, $options: "i" },
      };

      const docs = await users
        .find(cityFilter)
        .sort({ verified: -1, rating: -1, createdAt: -1 })
        .limit(50)
        .toArray();

      if (docs.length > 0) {
        plumbers = docs.map(serializePublicPlumber);
      } else {
        // Fallback: return Delhi plumbers
        isDefault = true;
        const delhiFilter = {
          ...baseFilter,
          city: { $regex: "^delhi$", $options: "i" },
        };
        const delhiDocs = await users
          .find(delhiFilter)
          .sort({ verified: -1, rating: -1, createdAt: -1 })
          .limit(50)
          .toArray();
        plumbers = delhiDocs.map(serializePublicPlumber);
      }
    } else {
      // No city specified — return Delhi plumbers as default
      isDefault = true;
      const delhiFilter = {
        ...baseFilter,
        city: { $regex: "^delhi$", $options: "i" },
      };
      const delhiDocs = await users
        .find(delhiFilter)
        .sort({ verified: -1, rating: -1, createdAt: -1 })
        .limit(50)
        .toArray();

      // If no Delhi plumbers either, return a broad default (all plumbers)
      if (delhiDocs.length === 0) {
        const allDocs = await users
          .find(baseFilter)
          .sort({ verified: -1, rating: -1, createdAt: -1 })
          .limit(20)
          .toArray();
        plumbers = allDocs.map(serializePublicPlumber);
      } else {
        plumbers = delhiDocs.map(serializePublicPlumber);
      }
    }

    return NextResponse.json({
      plumbers,
      isDefault,
      searchedCity: city || null,
      defaultCity: isDefault ? "Delhi" : null,
      total: plumbers.length,
    });
  } catch (err) {
    console.error("[api/plumbers GET]", err);
    return NextResponse.json(
      { error: "Failed to load plumbers" },
      { status: 500 }
    );
  }
}
