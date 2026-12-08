import { NextResponse } from "next/server";
import { requireAdminPermission, plumberBaseFilter } from "@/lib/admin-auth";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

type KycStatus = "pending" | "approved" | "reject" | "suspect";

function normalizeToKycLabel(status: KycStatus): string {
  switch (status) {
    case "approved":
      return "Approved";
    case "reject":
      return "Reject";
    case "suspect":
      return "Suspect";
    case "pending":
    default:
      return "Pending";
  }
}

function normalizeToKycStatus(value: unknown): KycStatus | null {
  if (typeof value !== "string") return null;
  const v = value.trim().toLowerCase();
  if (!v) return null;
  if (v === "pending") return "pending";
  if (v === "approved" || v === "verified" || v === "verify") return "approved";
  if (v === "reject" || v === "rejected") return "reject";
  if (v === "suspect") return "suspect";
  return null;
}

function csvEscape(cell: unknown): string {
  const s = String(cell ?? "");
  const needsQuotes = /[",\r\n]/.test(s);
  const escaped = s.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

function rowsToCsv(header: string[], rows: unknown[][]): string {
  const lines = [
    header.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(",")),
  ];
  return lines.join("\n") + "\n";
}

export async function GET(req: Request) {
  const auth = await requireAdminPermission("plumbers.view");
  if (auth.error) return auth.error;

  const url = new URL(req.url);
  const limit = Math.min(
    10000,
    Math.max(1, parseInt(url.searchParams.get("limit") || "2000", 10))
  );

  try {
    const db = await getDb();
    const users = db.collection("users");

    const filter = { ...plumberBaseFilter() };
    const docs = await users
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    const header = ["id", "name", "phone", "city", "kycStatus"];
    const rows = docs.map((doc) => {
      const user = doc as {
        verified?: unknown;
        kycStatus?: unknown;
        _id?: unknown;
        name?: unknown;
        phone?: unknown;
        city?: unknown;
      };

      const verified = Boolean(user.verified);
      const storedKyc = normalizeToKycStatus(user.kycStatus);
      const kycStatus: KycStatus = storedKyc ?? (verified ? "approved" : "pending");
      return [
        user._id ? String(user._id) : "",
        typeof user.name === "string" && user.name.trim() ? user.name : "Unknown",
        typeof user.phone === "string" ? user.phone : "",
        typeof user.city === "string" ? user.city : "",
        normalizeToKycLabel(kycStatus),
      ];
    });

    const csv = rowsToCsv(header, rows);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="plumbers-kyc.csv"',
      },
    });
  } catch (err) {
    console.error("[admin/plumbers/kyc-export GET]", err);
    return NextResponse.json(
      { error: "Failed to export KYC sheet" },
      { status: 500 }
    );
  }
}

