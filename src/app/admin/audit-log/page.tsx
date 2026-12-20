"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/shared/components/ui/badge";
import { formatIstDateTime } from "@/shared/utils/date";
import type { DemoAuditLog } from "@/shared/store/demo-store";

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<DemoAuditLog[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit-log")
      .then((r) => r.json())
      .then((data) => setLogs(data.logs ?? []));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Audit Log</h1>
          <p className="text-sm text-ink-secondary">
            Append-only log of KYC decisions, listing verification actions, settings changes, and template updates.
          </p>
        </div>
        <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
          Dashboard
        </Link>
      </div>

      {/* Mobile card view */}
      <div className="mt-6 space-y-3 md:hidden">
        {logs.map((log) => (
          <div key={log.id} className="rounded-xl border border-line bg-surface p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-ink">{log.action}</span>
              <Badge tone="neutral">{log.actorRole}</Badge>
            </div>
            <p className="text-ink-muted">{formatIstDateTime(log.createdAt)} · <span className="font-mono">{log.actorId}</span></p>
            <p className="font-mono text-[11px] text-ink-secondary">{log.entity}:{log.entityId}</p>
          </div>
        ))}
      </div>

      {/* Desktop table view */}
      <div className="mt-6 hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line bg-muted/60 uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Time (IST)</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">After Snapshot</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 whitespace-nowrap text-ink-secondary">
                  {formatIstDateTime(log.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <span className="font-mono text-ink">{log.actorId}</span>{" "}
                  <Badge tone="neutral">{log.actorRole}</Badge>
                </td>
                <td className="px-4 py-3 font-semibold text-ink">{log.action}</td>
                <td className="px-4 py-3 font-mono text-ink-secondary">
                  {log.entity}:{log.entityId}
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-ink-muted max-w-xs truncate">
                  {JSON.stringify(log.after)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
