import { NextResponse } from "next/server";
import { requireAdminPermission, plumberBaseFilter } from "@/lib/admin-auth";
import { formatDate, serializePlumberListItem } from "@/lib/admin-serialize";
import { getDb } from "@/lib/mongodb";
import type { PlumberVerifyResponse } from "@/types/admin-api";

export const dynamic = "force-dynamic";

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET() {
  const auth = await requireAdminPermission("plumbers.verify");
  if (auth.error) return auth.error;

  try {
    const db = await getDb();
    const users = db.collection("users");
    const base = plumberBaseFilter();
    const today = startOfToday();

    const pendingFilter = {
      ...base,
      $or: [
        { kycStatus: "pending" },
        { kycStatus: { $exists: false } },
        { verified: false },
        { verified: { $exists: false } },
      ],
    };

    const [pending, approvedToday, rejectedToday, queueDocs, historyDocs] =
      await Promise.all([
        users.countDocuments(pendingFilter),
        users.countDocuments({
          ...base,
          kycStatus: "approved",
          verifiedAt: { $gte: today },
        }),
        users.countDocuments({
          ...base,
          kycStatus: "reject",
          kycUpdatedAt: { $gte: today },
        }),
        users
          .find(pendingFilter)
          .sort({ createdAt: -1 })
          .limit(60)
          .toArray(),
        users
          .find({
            ...base,
            kycStatus: "approved",
          })
          .sort({ verifiedAt: -1, kycUpdatedAt: -1, updatedAt: -1 })
          .limit(50)
          .toArray(),
      ]);

    const body: PlumberVerifyResponse = {
      stats: {
        pending,
        approvedToday,
        rejectedToday,
      },
      queue: queueDocs.map(serializePlumberListItem),
      history: historyDocs.map((doc) => ({
        id: doc._id.toString(),
        name: (doc.name as string) || "Unknown",
        city: (doc.city as string) || "—",
        verifiedAt:
          (doc.kycVerifiedDate as string)?.trim() ||
          formatDate((doc.verifiedAt as Date) || (doc.kycUpdatedAt as Date)),
        verifiedBy:
          (doc.kycVerifiedBy as string)?.trim() ||
          (doc.approvedBy as string)?.trim() ||
          "Admin",
      })),
    };

    return NextResponse.json(body);
  } catch (err) {
    console.error("[admin/plumbers/verify GET]", err);
    return NextResponse.json(
      { error: "Failed to load verification data" },
      { status: 500 }
    );
  }
}
