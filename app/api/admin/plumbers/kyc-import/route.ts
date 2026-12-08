import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireAdminPermission } from "@/lib/admin-auth";
import { getDb } from "@/lib/mongodb";
import * as XLSX from "xlsx";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 300;

const BATCH_SIZE = 500;
const MAX_ROW_ERRORS = 100;

type KycStatus = "pending" | "approved" | "reject" | "suspect";

type BulkUpdateOp = {
  updateOne: {
    filter: Record<string, unknown>;
    update: { $set: Record<string, unknown>; $setOnInsert?: Record<string, unknown> };
    upsert?: boolean;
  };
};

function normalizeKycStatus(value: unknown): KycStatus | null {
  if (value === null || value === undefined) return null;
  const v = String(value).trim().toLowerCase();
  if (!v) return null;
  if (v === "pending") return "pending";
  if (v === "approved" || v === "verified" || v === "verify") return "approved";
  if (v === "reject" || v === "rejected") return "reject";
  if (v === "suspect") return "suspect";
  return null;
}

function excelCell(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toLocaleString("en-US", {
      maximumFractionDigits: 0,
      useGrouping: false,
    });
  }
  return String(value).trim();
}

function normalizeZeroDate(value: unknown): string {
  const v = excelCell(value);
  if (!v) return "";
  if (v === "0000-00-00" || v === "0000-00-00 00:00:00") return "";
  return v;
}

function normalizeAccountStatus(value: unknown): "active" | "inactive" | "suspended" {
  const v = String(value ?? "")
    .trim()
    .toLowerCase();
  if (v === "inactive" || v === "disabled") return "inactive";
  if (v === "suspended" || v === "blocked") return "suspended";
  return "active";
}

function isExcelFileName(fileName: string): boolean {
  return /\.(xlsx|xls|xlsm)$/i.test(fileName);
}

function isExcelBuffer(buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  const sig = buffer.subarray(0, 4);
  // XLSX / XLSM (ZIP)
  if (sig[0] === 0x50 && sig[1] === 0x4b) return true;
  // Legacy XLS (OLE)
  if (sig[0] === 0xd0 && sig[1] === 0xcf && sig[2] === 0x11 && sig[3] === 0xe0) {
    return true;
  }
  return false;
}

function normalizeHeader(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

function normalizePhone(value: unknown): string {
  const raw = String(value ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

function parseExcel(buffer: Buffer): Record<string, unknown>[] {
  const wb = XLSX.read(buffer, {
    type: "buffer",
    cellDates: false,
    cellNF: false,
    cellStyles: false,
  });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  if (!ws) return [];
  return XLSX.utils.sheet_to_json(ws, { defval: "" }) as Record<string, unknown>[];
}

function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      continue;
    }

    if (ch === ",") {
      row.push(cell);
      cell = "";
      continue;
    }

    if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    if (ch === "\r") continue;

    cell += ch;
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => String(c ?? "").trim().length > 0));
}

function buildExcelOp(
  r: Record<string, unknown>,
  rowNumber: number,
  now: Date
): { op?: BulkUpdateOp; error?: string } {
  const phone = normalizePhone(r.Mobile ?? r.mobile ?? r.Phone ?? r.phone);
  const name = excelCell(r.Name ?? r.name);
  const city = excelCell(r.City ?? r.city);
  const state = excelCell(r.State ?? r.state);
  const district = excelCell(r.District ?? r.district);
  const country = excelCell(r.Country ?? r.country);
  const address = excelCell(r.Address ?? r.address);
  const aadhar = excelCell(r.Aadhar ?? r.Aadhaar ?? r.aadhar ?? r.aadhaar);
  const pan = excelCell(r.Pan ?? r.PAN ?? r.pan);
  const bankName = excelCell(r["Bank Name"] ?? r.BankName ?? r.bankName);
  const accountHolderName = excelCell(
    r["Account Holder Name"] ?? r.AccountHolderName ?? r.accountHolderName
  );
  const accountNo = excelCell(
    r["Account No"] ?? r["Account No."] ?? r.AccountNo ?? r.accountNo
  );
  const rawKyc = r["KYC Status"] ?? r.KycStatus ?? r.kycStatus ?? "";
  const kycRemark = excelCell(r["KYC Remark"] ?? r.KycRemark ?? r.kycRemark);
  const rawStatus = r.Status ?? r.status ?? "";
  const srNo = excelCell(r.Sr_no ?? r["Sr No"] ?? r["Sr no"] ?? r.sr_no ?? r.srNo);
  const dateCreated = normalizeZeroDate(
    r["Date Created"] ?? r.DateCreated ?? r.dateCreated
  );
  const doa = normalizeZeroDate(r.Doa ?? r.DOA ?? r.doa);
  const dob = normalizeZeroDate(r.Dob ?? r.DOB ?? r.dob);
  const kycVerifiedDate = normalizeZeroDate(
    r["KYC Verified Date"] ?? r.KycVerifiedDate ?? r.kycVerifiedDate
  );
  const kycVerifiedBy = excelCell(
    r["KYC Verified By"] ?? r.KycVerifiedBy ?? r.kycVerifiedBy
  );
  const siteStatus = excelCell(r["Site Status"] ?? r.SiteStatus ?? r.siteStatus);
  const referredBy = excelCell(r.Referred_by ?? r["Referred By"] ?? r.referredBy);
  const referredCode = excelCell(
    r["Referred Code"] ?? r.ReferredCode ?? r.referredCode
  );
  const referredName = excelCell(
    r["Referred Name"] ?? r.ReferredName ?? r.referredName
  );
  const approvedBy = excelCell(r["Approved By"] ?? r.ApprovedBy ?? r.approvedBy);
  const scanPoint = excelCell(r["Scan Point"] ?? r.ScanPoint ?? r.scanPoint);
  const welcomePoint = excelCell(
    r["Welcome Point"] ?? r.WelcomePoint ?? r.welcomePoint
  );
  const firstApprovedDate = normalizeZeroDate(
    r["First Approved Date"] ?? r.FirstApprovedDate ?? r.firstApprovedDate
  );
  const lastApprovedDate = normalizeZeroDate(
    r["Last Approved Date"] ?? r.LastApprovedDate ?? r.lastApprovedDate
  );

  if (!phone) return { error: "Missing Mobile/Phone" };
  if (!name) return { error: "Missing Name" };

  const mapped = normalizeKycStatus(rawKyc) ?? "pending";
  const verified = mapped === "approved";
  const statusNorm = normalizeAccountStatus(rawStatus);

  return {
    op: {
      updateOne: {
        filter: { phone },
        update: {
          $set: {
            role: "plumber",
            phone,
            name,
            city,
            state,
            district,
            country,
            address,
            aadhar: aadhar === "0" ? "" : aadhar,
            pan,
            bankName,
            accountHolderName,
            accountNo,
            status: statusNorm,
            importedStatus: excelCell(rawStatus),
            kycStatus: mapped,
            kycRemark,
            kycUpdatedAt: now,
            importedSrNo: srNo,
            importedDateCreated: dateCreated,
            doa,
            dob,
            kycVerifiedDate,
            kycVerifiedBy,
            siteStatus,
            referredBy,
            referredCode,
            referredName,
            approvedBy,
            scanPoint,
            welcomePoint,
            firstApprovedDate,
            lastApprovedDate,
            verified,
            ...(verified ? { verifiedAt: now } : {}),
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        upsert: true,
      },
    },
  };
}

async function bulkWriteInBatches(
  users: Awaited<ReturnType<Awaited<ReturnType<typeof getDb>>["collection"]>>,
  ops: BulkUpdateOp[]
) {
  let upserted = 0;
  let updated = 0;
  let matched = 0;
  const writeErrors: string[] = [];

  for (let i = 0; i < ops.length; i += BATCH_SIZE) {
    const batch = ops.slice(i, i + BATCH_SIZE);
    try {
      const result = await users.bulkWrite(
        batch as unknown as Parameters<typeof users.bulkWrite>[0],
        { ordered: false }
      );
      upserted += result.upsertedCount ?? 0;
      updated += result.modifiedCount ?? 0;
      matched += result.matchedCount ?? 0;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Batch write failed";
      writeErrors.push(`Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${message}`);
    }
  }

  return { upserted, updated, matched, writeErrors };
}

export async function POST(req: Request) {
  const auth = await requireAdminPermission("plumbers.verify");
  if (auth.error) return auth.error;

  const form = await req.formData();
  const fileEntry = form.get("file");
  if (!fileEntry || typeof fileEntry === "string") {
    return NextResponse.json(
      { error: "Missing file. Upload under form field name `file`." },
      { status: 400 }
    );
  }

  const file = fileEntry as unknown as { arrayBuffer?: () => Promise<ArrayBuffer> };
  if (typeof file.arrayBuffer !== "function") {
    return NextResponse.json(
      { error: "Invalid upload. Expected a file." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName =
    typeof (fileEntry as { name?: unknown })?.name === "string"
      ? String((fileEntry as { name?: unknown }).name)
      : "";
  const isXlsx = isExcelFileName(fileName) || isExcelBuffer(buffer);

  const now = new Date();
  const baseFilter = { role: "plumber", deleted: { $ne: true } } as const;

  const opsByPhone = new Map<string, BulkUpdateOp>();
  const rowErrors: { row: number; error: string }[] = [];
  let totalRows = 0;

  if (isXlsx) {
    let rows: Record<string, unknown>[];
    try {
      rows = parseExcel(buffer);
    } catch {
      return NextResponse.json(
        { error: "Could not read Excel file. Save as .xlsx and try again." },
        { status: 400 }
      );
    }

    if (rows.length === 0) {
      return NextResponse.json({ error: "Excel sheet is empty" }, { status: 400 });
    }

    totalRows = rows.length;

    for (let i = 0; i < rows.length; i++) {
      const rowNumber = i + 2;
      const built = buildExcelOp(rows[i], rowNumber, now);

      if (built.error) {
        if (rowErrors.length < MAX_ROW_ERRORS) {
          rowErrors.push({ row: rowNumber, error: built.error });
        }
        continue;
      }

      const phone =
        (built.op?.updateOne.update.$set.phone as string | undefined) ?? "";
      if (phone) opsByPhone.set(phone, built.op!);
    }
  } else {
    const text = buffer.toString("utf8");
    let rows: string[][];
    try {
      rows = parseCsv(text);
    } catch {
      return NextResponse.json({ error: "Invalid CSV" }, { status: 400 });
    }

    if (rows.length < 2) {
      return NextResponse.json(
        { error: "CSV must have a header row and at least 1 data row" },
        { status: 400 }
      );
    }

    const header = rows[0];
    const headers = header.map((h) => normalizeHeader(h));
    const getColIndex = (names: string[]) =>
      names
        .map(normalizeHeader)
        .map((n) => headers.indexOf(n))
        .find((i) => i >= 0) ?? -1;

    const idIdx = getColIndex(["id", "plumberid"]);
    const phoneIdx = getColIndex(["phone", "mobile"]);
    const kycIdx = getColIndex(["kycstatus", "kyc"]);

    if (kycIdx < 0) {
      return NextResponse.json(
        { error: "Missing `kycStatus` column (expected header: `kycStatus` or `KYC Status`)." },
        { status: 400 }
      );
    }

    if (idIdx < 0 && phoneIdx < 0) {
      return NextResponse.json(
        { error: "CSV must include either `id` or `phone` column to match plumbers." },
        { status: 400 }
      );
    }

    totalRows = rows.length - 1;

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      const rawId = idIdx >= 0 ? (row[idIdx] ?? "").trim() : "";
      const rawPhone = phoneIdx >= 0 ? normalizePhone(row[phoneIdx]) : "";
      const rawKyc = row[kycIdx] ?? "";
      const mapped = normalizeKycStatus(rawKyc) ?? "pending";

      const filter: Record<string, unknown> = { ...baseFilter };
      if (rawId) {
        if (!ObjectId.isValid(rawId)) {
          if (rowErrors.length < MAX_ROW_ERRORS) {
            rowErrors.push({
              row: r + 1,
              error: `Invalid id (expected Mongo ObjectId): ${rawId}`,
            });
          }
          continue;
        }
        filter._id = new ObjectId(rawId);
      } else if (rawPhone) {
        filter.phone = rawPhone;
      } else {
        if (rowErrors.length < MAX_ROW_ERRORS) {
          rowErrors.push({ row: r + 1, error: "Missing both id and phone" });
        }
        continue;
      }

      const verified = mapped === "approved";
      const op: BulkUpdateOp = {
        updateOne: {
          filter,
          update: {
            $set: {
              kycStatus: mapped,
              kycUpdatedAt: now,
              verified,
              ...(verified ? { verifiedAt: now } : {}),
              updatedAt: now,
            },
          },
        },
      };

      const key = rawPhone || rawId;
      opsByPhone.set(key, op);
    }
  }

  const ops = Array.from(opsByPhone.values());
  const duplicateRowsSkipped = Math.max(0, totalRows - ops.length - rowErrors.length);

  if (ops.length === 0) {
    const firstErrors = rowErrors
      .slice(0, 5)
      .map((e) => `row ${e.row}: ${e.error}`)
      .join("; ");
    return NextResponse.json(
      {
        ok: false,
        error:
          rowErrors.length > 0
            ? `No valid rows to import. ${firstErrors}`
            : "No valid rows to import. Check that Mobile, Name, and KYC Status columns are filled.",
        updated: 0,
        totalRows,
        rowErrors,
      },
      { status: 400 }
    );
  }

  try {
    const db = await getDb();
    const users = db.collection("users");
    const { upserted, updated, matched, writeErrors } = await bulkWriteInBatches(
      users,
      ops
    );

    if (writeErrors.length > 0 && upserted + updated === 0) {
      return NextResponse.json(
        {
          error: `Import failed while saving to database. ${writeErrors[0]}`,
          totalRows,
          rowErrors,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      updated,
      upserted,
      imported: upserted + updated,
      matched,
      totalRows,
      processedRows: ops.length,
      duplicateRowsSkipped,
      failedRows: rowErrors.length,
      rowErrors: rowErrors.slice(0, 50),
      writeErrors: writeErrors.slice(0, 5),
    });
  } catch (err) {
    console.error("[admin/plumbers/kyc-import POST]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Failed to import KYC sheet: ${err.message}`
            : "Failed to import KYC sheet",
      },
      { status: 500 }
    );
  }
}
