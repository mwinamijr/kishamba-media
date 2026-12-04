"use client";

import { useState } from "react";
import { useGetPaymentsQuery, useReviewPaymentMutation } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import Button from "@/components/Button";

const TABS = [
  { id: "PENDING", label: "Zinasubiri" },
  { id: "PAID", label: "Zimethibitishwa" },
  { id: "REJECTED", label: "Zimekataliwa" },
  { id: "", label: "Zote" },
];

export default function PaymentsAdminPage() {
  const [status, setStatus] = useState("PENDING");
  const { data: payments, isLoading } = useGetPaymentsQuery(status || undefined);
  const [review, { isLoading: saving }] = useReviewPaymentMutation();
  const total = payments?.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amount, 0) ?? 0;

  return (
    <div>
      <h1 className="font-serif text-2xl font-bold text-ink">Malipo ya uanachama</h1>
      <p className="mt-1 text-sm text-secondary-500">
        Linganisha namba ya muamala na SMS/taarifa ya Lipa Namba kabla ya kuthibitisha. Kuthibitisha huongeza muda wa uanachama papo hapo.
      </p>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={status === t.id} onClick={() => setStatus(t.id)}
            className={`rounded px-3 py-1.5 text-sm font-semibold ${status === t.id ? "bg-secondary-900 text-white" : "bg-secondary-50 text-ink"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {isLoading ? (
        <p className="mt-6 text-sm text-secondary-500">Inapakia…</p>
      ) : !payments?.length ? (
        <p className="mt-6 text-sm text-secondary-500">Hakuna malipo hapa.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-secondary-500">
              <tr><th className="py-2 pr-3">Tarehe</th><th className="pr-3">Msomaji</th><th className="pr-3">Mpango</th><th className="pr-3">Kiasi</th><th className="pr-3">Njia · Simu</th><th className="pr-3">Muamala</th><th></th></tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-t border-secondary-50">
                  <td className="py-2 pr-3 text-xs text-secondary-500">{formatDate(p.createdAt)} {formatTime(p.createdAt)}</td>
                  <td className="pr-3">{p.user ? <><p className="text-ink">{p.user.username}</p><p className="text-xs text-secondary-500">{p.user.email}</p></> : "—"}</td>
                  <td className="pr-3">{p.plan === "YEARLY" ? "Mwaka" : "Mwezi"}</td>
                  <td className="pr-3 font-semibold">TSh {p.amount.toLocaleString("en-US")}</td>
                  <td className="pr-3 text-secondary-500">{p.method} · {p.phone}</td>
                  <td className="pr-3 font-mono text-xs">{p.reference}</td>
                  <td className="whitespace-nowrap">
                    {p.status === "PENDING" ? (
                      <>
                        <Button size="sm" loading={saving} onClick={() => review({ id: p.id, status: "PAID" })}>Thibitisha</Button>{" "}
                        <Button size="sm" variant="danger" onClick={() => confirm("Kataa malipo haya?") && review({ id: p.id, status: "REJECTED" })}>Kataa</Button>
                      </>
                    ) : (
                      <span className={p.status === "PAID" ? "text-green-700" : "text-red-600"}>{p.status === "PAID" ? "Imethibitishwa" : "Imekataliwa"}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {status === "PAID" && <p className="mt-3 text-sm text-ink">Jumla iliyothibitishwa: <strong>TSh {total.toLocaleString("en-US")}</strong></p>}
        </div>
      )}
    </div>
  );
}
