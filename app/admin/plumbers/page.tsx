"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  MoreHorizontal,
  Plus,
  Search,
  Upload,
  Users,
} from "lucide-react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import type {
  PlumberFiltersResponse,
  PlumberListItem,
  PlumbersListResponse,
} from "@/types/admin-api";

const PAGE_SIZE = 20;

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then(async (r) => {
    if (!r.ok) throw new Error(await r.text().catch(() => "Request failed"));
    return (await r.json()) as PlumbersListResponse;
  });

const filtersFetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then(async (r) => {
    if (!r.ok) throw new Error(await r.text().catch(() => "Request failed"));
    return (await r.json()) as PlumberFiltersResponse;
  });

function cell(value?: string) {
  return value?.trim() ? value : "—";
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AllPlumbersPage() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All cities");
  const [verified, setVerified] = useState("all");
  const [available, setAvailable] = useState("all");
  const [skill, setSkill] = useState("All skills");
  const [joinedFrom, setJoinedFrom] = useState("");
  const [joinedTo, setJoinedTo] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [sheetStatus, setSheetStatus] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMap, setStatusMap] = useState<Record<string, boolean>>({});

  const apiUrl = useMemo(() => {
    const sp = new URLSearchParams();
    sp.set("page", String(page));
    sp.set("limit", String(PAGE_SIZE));
    if (search.trim()) sp.set("search", search.trim());
    if (city && city !== "All cities") sp.set("city", city);
    if (verified && verified !== "all") sp.set("verified", verified);
    if (available && available !== "all") sp.set("available", available);
    if (skill && skill !== "All skills") sp.set("skill", skill);
    if (joinedFrom) sp.set("joinedFrom", joinedFrom);
    if (joinedTo) sp.set("joinedTo", joinedTo);
    return `/api/admin/plumbers?${sp.toString()}`;
  }, [page, search, city, verified, available, skill, joinedFrom, joinedTo]);

  const { data, error, isLoading, mutate } = useSWR(apiUrl, fetcher);
  const { data: filters } = useSWR("/api/admin/plumbers/filters", filtersFetcher);
  const cityOptions = useMemo(
    () => ["All cities", ...(filters?.cities ?? [])],
    [filters?.cities]
  );
  const skillOptions = useMemo(
    () => ["All skills", ...(filters?.skills ?? [])],
    [filters?.skills]
  );
  const pageItems = data?.plumbers ?? [];
  const totalPages = data?.totalPages ?? 1;
  const allPageSelected =
    pageItems.length > 0 && pageItems.every((p) => selected.has(p.id));

  function toggleAllPage(checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      pageItems.forEach((p) => {
        if (checked) next.add(p.id);
        else next.delete(p.id);
      });
      return next;
    });
  }

  function toggleRow(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleStatus(id: string, active: boolean) {
    setStatusMap((m) => ({ ...m, [id]: active }));
  }

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [page, totalPages]);

  async function handleDownloadKycCsv() {
    setDownloading(true);
    setSheetStatus(null);
    try {
      const res = await fetch("/api/admin/plumbers/kyc-export", {
        credentials: "include",
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => "");
        setSheetStatus(msg || "Failed to download KYC sheet.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "plumbers-kyc.csv";
      link.click();
      URL.revokeObjectURL(url);
      setSheetStatus("KYC sheet downloaded. Edit and upload to update statuses.");
    } catch {
      setSheetStatus("Failed to download KYC sheet.");
    } finally {
      setDownloading(false);
    }
  }

  async function handleUploadKycCsv() {
    if (!uploadFile) {
      setSheetStatus("Select an Excel (.xlsx) or CSV file first.");
      return;
    }
    setUploading(true);
    const isLarge = uploadFile.size > 2 * 1024 * 1024;
    setSheetStatus(
      isLarge
        ? `Uploading ${uploadFile.name} (${formatFileSize(uploadFile.size)}). Large imports can take several minutes — please keep this tab open.`
        : `Uploading ${uploadFile.name}...`
    );
    try {
      const formData = new FormData();
      formData.append("file", uploadFile);
      const res = await fetch("/api/admin/plumbers/kyc-import", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        const rowHint =
          Array.isArray(json?.rowErrors) && json.rowErrors.length > 0
            ? ` First issues: ${json.rowErrors
                .slice(0, 3)
                .map((e: { row: number; error: string }) => `row ${e.row} (${e.error})`)
                .join("; ")}.`
            : "";
        setSheetStatus((json?.error || "Upload failed.") + rowHint);
        return;
      }
      const imported = json?.imported ?? json?.updated ?? 0;
      const upserted = json?.upserted ?? 0;
      const updated = json?.updated ?? 0;
      const totalRows = json?.totalRows ?? 0;
      const processedRows = json?.processedRows ?? imported;
      const duplicateRows = json?.duplicateRowsSkipped ?? 0;
      const failed = json?.failedRows ?? 0;
      const rowHint =
        Array.isArray(json?.rowErrors) && json.rowErrors.length > 0
          ? ` Issues: ${json.rowErrors
              .slice(0, 3)
              .map((e: { row: number; error: string }) => `row ${e.row} (${e.error})`)
              .join("; ")}.`
          : "";
      setSheetStatus(
        `Imported ${imported} plumber(s) from ${totalRows.toLocaleString("en-IN")} row(s) (${upserted.toLocaleString("en-IN")} new, ${updated.toLocaleString("en-IN")} updated, ${processedRows.toLocaleString("en-IN")} unique phones${
          duplicateRows ? `, ${duplicateRows.toLocaleString("en-IN")} duplicate rows skipped` : ""
        })${failed ? ` — ${failed.toLocaleString("en-IN")} row(s) skipped` : ""}.${rowHint}`
      );
      setUploadFile(null);
      await mutate();
    } catch {
      setSheetStatus("Upload failed. For very large files, wait a few minutes and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">All Plumbers</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {(data?.totalCount ?? 0).toLocaleString("en-IN")} Plumbers
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => void handleDownloadKycCsv()}
            disabled={downloading}
          >
            <Download className="size-4" />
            Download KYC CSV
          </Button>
          <div className="flex items-center gap-2">
            <Input
              type="file"
              accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              className="max-w-[200px] text-xs"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setUploadFile(f);
              }}
            />
            <Button
              className="gap-2"
              onClick={() => void handleUploadKycCsv()}
              disabled={uploading || !uploadFile}
            >
              <Upload className="size-4" />
              {uploading ? "Importing…" : "Upload Excel"}
            </Button>
          </div>
          <Button className="gap-2">
            <Plus className="size-4" />
            Add Plumber Manually
          </Button>
        </div>
      </div>
      {sheetStatus && (
        <p className="text-xs text-muted-foreground -mt-2">{sheetStatus}</p>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Search & filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, phone, city, PAN, referral…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <FilterSelect
              label="City"
              value={city}
              onChange={(v) => {
                setCity(v);
                setPage(1);
              }}
              options={cityOptions}
            />
            <FilterSelect
              label="Verified"
              value={verified}
              onChange={(v) => {
                setVerified(v);
                setPage(1);
              }}
              options={[
                { value: "all", label: "All" },
                { value: "verified", label: "Verified" },
                { value: "pending", label: "Pending" },
              ]}
            />
            <FilterSelect
              label="Available"
              value={available}
              onChange={(v) => {
                setAvailable(v);
                setPage(1);
              }}
              options={[
                { value: "all", label: "All" },
                { value: "available", label: "Available" },
                { value: "busy", label: "Busy" },
                { value: "offline", label: "Offline" },
              ]}
            />
            <FilterSelect
              label="Skills"
              value={skill}
              onChange={(v) => {
                setSkill(v);
                setPage(1);
              }}
              options={skillOptions}
            />
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Joined from</Label>
              <Input
                type="date"
                value={joinedFrom}
                onChange={(e) => {
                  setJoinedFrom(e.target.value);
                  setPage(1);
                }}
                className="w-[150px]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Joined to</Label>
              <Input
                type="date"
                value={joinedTo}
                onChange={(e) => {
                  setJoinedTo(e.target.value);
                  setPage(1);
                }}
                className="w-[150px]"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
          <span className="text-sm font-medium">
            {selected.size} selected
          </span>
          <Button size="sm" variant="secondary">
            Verify All
          </Button>
          <Button size="sm" variant="secondary">
            Send SMS
          </Button>
          <Button size="sm" variant="outline">
            Export
          </Button>
          <Button size="sm" variant="destructive">
            Delete
          </Button>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="px-6 py-10 text-sm text-muted-foreground">
              Loading plumbers…
            </div>
          ) : error ? (
            <div className="px-6 py-10 text-sm text-red-600">
              Failed to load plumbers.
            </div>
          ) : pageItems.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <div className="overflow-x-auto">
              <Table className="min-w-[2200px] text-xs">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10 sticky left-0 z-10 bg-card">
                      <Checkbox
                        checked={allPageSelected}
                        onCheckedChange={(c) => toggleAllPage(!!c)}
                        aria-label="Select all on page"
                      />
                    </TableHead>
                    <TableHead className="sticky left-10 z-10 bg-card min-w-[160px]">Plumber</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Sr No</TableHead>
                    <TableHead>Date Created</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>District</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Aadhar</TableHead>
                    <TableHead>PAN</TableHead>
                    <TableHead>Bank</TableHead>
                    <TableHead>Account No</TableHead>
                    <TableHead>Account Holder</TableHead>
                    <TableHead>KYC Status</TableHead>
                    <TableHead>KYC Remark</TableHead>
                    <TableHead>KYC Verified</TableHead>
                    <TableHead>Imported Status</TableHead>
                    <TableHead>Site Status</TableHead>
                    <TableHead>Referred By</TableHead>
                    <TableHead>Referred Code</TableHead>
                    <TableHead>Referred Name</TableHead>
                    <TableHead>Approved By</TableHead>
                    <TableHead>Scan Pt</TableHead>
                    <TableHead>Welcome Pt</TableHead>
                    <TableHead>First Approved</TableHead>
                    <TableHead>Last Approved</TableHead>
                    <TableHead>DOA</TableHead>
                    <TableHead>DOB</TableHead>
                    <TableHead>Skills</TableHead>
                    <TableHead>Verified</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Jobs</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-12 sticky right-0 z-10 bg-card" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageItems.map((plumber) => (
                    <PlumberRow
                      key={plumber.id}
                      plumber={plumber}
                      selected={selected.has(plumber.id)}
                      active={statusMap[plumber.id] ?? true}
                      onSelect={(c) => toggleRow(plumber.id, c)}
                      onStatusChange={(a) => toggleStatus(plumber.id, a)}
                    />
                  ))}
                </TableBody>
              </Table>
              </div>
              <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row">
                <p className="text-sm text-muted-foreground">
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, data?.totalCount ?? 0)} of{" "}
                  {(data?.totalCount ?? 0).toLocaleString("en-IN")}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  {pageNumbers.map((n) => (
                    <Button
                      key={n}
                      variant={n === page ? "default" : "outline"}
                      size="sm"
                      className="min-w-8"
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    size="icon-sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    aria-label="Next page"
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[] | { value: string; label: string }[];
}) {
  const items = options.map((o) =>
    typeof o === "string" ? { value: o, label: o } : o
  );
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={(v) => onChange(v ?? value)}>
        <SelectTrigger className="w-[140px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function PlumberRow({
  plumber,
  selected,
  active,
  onSelect,
  onStatusChange,
}: {
  plumber: PlumberListItem;
  selected: boolean;
  active: boolean;
  onSelect: (checked: boolean) => void;
  onStatusChange: (active: boolean) => void;
}) {
  return (
    <TableRow data-state={selected ? "selected" : undefined}>
      <TableCell className="sticky left-0 z-10 bg-card">
        <Checkbox
          checked={selected}
          onCheckedChange={(c) => onSelect(!!c)}
          aria-label={`Select ${plumber.name}`}
        />
      </TableCell>
      <TableCell className="sticky left-10 z-10 bg-card">
        <Link
          href={`/admin/plumbers/${plumber.id}`}
          className="flex items-center gap-2 hover:text-primary"
        >
          <Avatar size="sm">
            <AvatarFallback className="text-xs">
              {initials(plumber.name)}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">{plumber.name}</span>
        </Link>
      </TableCell>
      <TableCell className="text-muted-foreground">{plumber.phone}</TableCell>
      <TableCell>{cell(plumber.importedSrNo)}</TableCell>
      <TableCell>{cell(plumber.importedDateCreated)}</TableCell>
      <TableCell>{plumber.city}</TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.state)}</TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.district)}</TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.country)}</TableCell>
      <TableCell className="max-w-[180px] truncate text-muted-foreground" title={plumber.address}>
        {cell(plumber.address)}
      </TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.aadhar)}</TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.pan)}</TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.bankName)}</TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.accountNo)}</TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.accountHolderName)}</TableCell>
      <TableCell>
        {plumber.kycStatus === "approved" ? (
          <Badge className="bg-green-600 hover:bg-green-600">Approved</Badge>
        ) : plumber.kycStatus === "reject" ? (
          <Badge className="bg-red-600 hover:bg-red-600">Reject</Badge>
        ) : plumber.kycStatus === "suspect" ? (
          <Badge className="bg-amber-500 hover:bg-amber-500">Suspect</Badge>
        ) : (
          <Badge className="bg-orange-500 hover:bg-orange-500">Pending</Badge>
        )}
      </TableCell>
      <TableCell className="text-muted-foreground">{cell(plumber.kycRemark)}</TableCell>
      <TableCell className="text-muted-foreground">
        {plumber.kycVerifiedDate
          ? `${plumber.kycVerifiedDate}${plumber.kycVerifiedBy ? ` (${plumber.kycVerifiedBy})` : ""}`
          : "—"}
      </TableCell>
      <TableCell>{cell(plumber.importedStatus)}</TableCell>
      <TableCell>{cell(plumber.siteStatus)}</TableCell>
      <TableCell>{cell(plumber.referredBy)}</TableCell>
      <TableCell>{cell(plumber.referredCode)}</TableCell>
      <TableCell>{cell(plumber.referredName)}</TableCell>
      <TableCell>{cell(plumber.approvedBy)}</TableCell>
      <TableCell>{cell(plumber.scanPoint)}</TableCell>
      <TableCell>{cell(plumber.welcomePoint)}</TableCell>
      <TableCell>{cell(plumber.firstApprovedDate)}</TableCell>
      <TableCell>{cell(plumber.lastApprovedDate)}</TableCell>
      <TableCell>{cell(plumber.doa)}</TableCell>
      <TableCell>{cell(plumber.dob)}</TableCell>
      <TableCell>
        <div className="flex max-w-[160px] flex-wrap gap-1">
          {plumber.skills.map((s) => (
            <Badge key={s} variant="secondary" className="text-[10px]">
              {s}
            </Badge>
          ))}
        </div>
      </TableCell>
      <TableCell>
        {plumber.verified ? (
          <Badge className="bg-green-600 hover:bg-green-600">Verified</Badge>
        ) : (
          <Badge className="bg-orange-500 hover:bg-orange-500">Pending</Badge>
        )}
      </TableCell>
      <TableCell>{plumber.rating}</TableCell>
      <TableCell>{plumber.jobsDone}</TableCell>
      <TableCell className="text-muted-foreground">{plumber.joinedDate}</TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Switch
            checked={active}
            onCheckedChange={onStatusChange}
            aria-label={`Toggle ${plumber.name} status`}
          />
          <span className="text-xs text-muted-foreground">
            {active ? "Active" : "Inactive"}
          </span>
        </div>
      </TableCell>
      <TableCell className="sticky right-0 z-10 bg-card">
        <RowActions plumberId={plumber.id} />
      </TableCell>
    </TableRow>
  );
}

function RowActions({ plumberId }: { plumberId: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label="Row actions" />
        }
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <Link href={`/admin/plumbers/${plumberId}`} className="w-full">
            View Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>
          <Link href="/admin/plumbers/verify" className="w-full">
            Verify
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>Send SMS</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Suspend</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-muted">
        <Users className="size-10 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground">No plumbers found</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Try adjusting your search or filters, or add a plumber manually.
      </p>
      <Button className="mt-4 gap-2">
        <Plus className="size-4" />
        Add Plumber Manually
      </Button>
    </div>
  );
}
