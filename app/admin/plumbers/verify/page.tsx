"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { PlumberVerifyResponse } from "@/types/admin-api";

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then(async (r) => {
    if (!r.ok) throw new Error(await r.text().catch(() => "Request failed"));
    return (await r.json()) as PlumberVerifyResponse;
  });

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function cell(value?: string) {
  return value?.trim() ? value : "—";
}

export default function VerifyPlumbersPage() {
  const { data, error, isLoading, mutate } = useSWR(
    "/api/admin/plumbers/verify",
    fetcher
  );
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>(
    {}
  );
  const [actingId, setActingId] = useState<string | null>(null);

  async function updateKyc(
    id: string,
    kycStatus: "approved" | "reject",
    kycRemark?: string
  ) {
    setActingId(id);
    try {
      const res = await fetch(`/api/admin/plumbers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          kycStatus,
          ...(kycRemark ? { kycRemark } : {}),
        }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error || "Update failed");
      }
      await mutate();
    } finally {
      setActingId(null);
    }
  }

  const stats = data?.stats ?? { pending: 0, approvedToday: 0, rejectedToday: 0 };
  const queue = data?.queue ?? [];
  const history = data?.history ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Verify Plumbers</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review imported plumber records and update KYC status
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatPill
          label="Pending"
          value={stats.pending}
          className="border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-400"
        />
        <StatPill
          label="Approved today"
          value={stats.approvedToday}
          className="border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-400"
        />
        <StatPill
          label="Rejected today"
          value={stats.rejectedToday}
          className="border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400"
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading verification queue…</p>
      ) : error ? (
        <p className="text-sm text-red-600">Failed to load verification data.</p>
      ) : (
        <Tabs defaultValue="queue">
          <TabsList>
            <TabsTrigger value="queue">
              Verification queue ({queue.length})
            </TabsTrigger>
            <TabsTrigger value="history">Verified history</TabsTrigger>
          </TabsList>

          <TabsContent value="queue" className="mt-4">
            {queue.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No pending plumbers. All imported records are processed.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {queue.map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col items-center bg-muted/40 px-4 py-6">
                        <Avatar className="size-24">
                          <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                            {initials(item.name)}
                          </AvatarFallback>
                        </Avatar>
                        <h3 className="mt-3 text-lg font-semibold">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.phone}</p>
                        <p className="text-sm text-muted-foreground">
                          {[item.city, item.state].filter(Boolean).join(", ") || "—"}
                        </p>
                        <div className="mt-2 flex flex-wrap justify-center gap-1">
                          {item.skills.length > 0 ? (
                            item.skills.map((s) => (
                              <Badge key={s} variant="secondary" className="text-xs">
                                {s}
                              </Badge>
                            ))
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              Imported record
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3 p-4">
                        <div>
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Imported details
                          </p>
                          <ul className="space-y-2 text-sm">
                            <DocumentRow
                              label="Aadhaar"
                              uploaded={Boolean(item.aadhar)}
                              value={cell(item.aadhar)}
                            />
                            <DocumentRow
                              label="PAN"
                              uploaded={Boolean(item.pan)}
                              value={cell(item.pan)}
                            />
                            <DocumentRow
                              label="Bank account"
                              uploaded={Boolean(item.accountNo)}
                              value={cell(item.accountNo)}
                            />
                          </ul>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Imported: {cell(item.importedDateCreated || item.joinedDate)}
                        </p>
                        {item.referredCode && (
                          <p className="text-xs text-muted-foreground">
                            Referred: {item.referredCode}
                            {item.referredName ? ` — ${item.referredName}` : ""}
                          </p>
                        )}

                        <Button
                          className="w-full bg-green-600 hover:bg-green-700"
                          disabled={actingId === item.id}
                          onClick={() => void updateKyc(item.id, "approved")}
                        >
                          <CheckCircle2 className="size-4" />
                          Verify & Approve
                        </Button>
                        <div className="space-y-2">
                          <Label htmlFor={`reject-${item.id}`} className="text-xs">
                            Rejection reason
                          </Label>
                          <Textarea
                            id={`reject-${item.id}`}
                            placeholder="Reason for rejection…"
                            rows={2}
                            value={rejectReasons[item.id] ?? ""}
                            onChange={(e) =>
                              setRejectReasons((r) => ({
                                ...r,
                                [item.id]: e.target.value,
                              }))
                            }
                          />
                          <Button
                            variant="outline"
                            className="w-full text-red-600"
                            disabled={actingId === item.id}
                            onClick={() =>
                              void updateKyc(
                                item.id,
                                "reject",
                                rejectReasons[item.id]
                              )
                            }
                          >
                            <XCircle className="size-4" />
                            Reject
                          </Button>
                        </div>
                        <Button
                          variant="link"
                          size="sm"
                          className="w-full"
                          render={<Link href={`/admin/plumbers/${item.id}`} />}
                        >
                          View full profile
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Recently verified</CardTitle>
                <CardDescription>Last 50 approved plumbers from your data</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Verified at</TableHead>
                      <TableHead>Verified by</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                          No verified plumbers yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      history.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="font-medium">{row.name}</TableCell>
                          <TableCell>{row.city}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {row.verifiedAt}
                          </TableCell>
                          <TableCell>{row.verifiedBy}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              render={<Link href={`/admin/plumbers/${row.id}`} />}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function StatPill({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <Card className={cn("border py-4", className)}>
      <CardContent className="flex items-center justify-between px-4 py-0">
        <div>
          <p className="text-sm font-medium opacity-80">{label}</p>
          <p className="text-3xl font-bold">{value.toLocaleString("en-IN")}</p>
        </div>
        {label.includes("Pending") && <Clock className="size-8 opacity-50" />}
        {label.includes("Approved") && (
          <CheckCircle2 className="size-8 opacity-50" />
        )}
        {label.includes("Rejected") && (
          <XCircle className="size-8 opacity-50" />
        )}
      </CardContent>
    </Card>
  );
}

function DocumentRow({
  label,
  uploaded,
  value,
}: {
  label: string;
  uploaded: boolean;
  value: string;
}) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm">
      <span className="flex items-center gap-2">
        <FileText className="size-4 text-muted-foreground" />
        {label}
      </span>
      {uploaded ? (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Eye className="size-3" />
          {value}
        </span>
      ) : (
        <Badge variant="outline" className="text-orange-600">
          Missing
        </Badge>
      )}
    </li>
  );
}
