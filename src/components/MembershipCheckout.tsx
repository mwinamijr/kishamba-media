"use client";

import { useState } from "react";
import Link from "next/link";
import { useGetMeQuery, useGetMembershipPlansQuery, useGetMyMembershipQuery, useSubmitPaymentMutation } from "@/lib/api";
import type { PaymentMethod } from "@/types/api";
import { formatDate } from "@/lib/format";
import Button from "./Button";

const METHODS: { id: PaymentMethod; label: string }[] = [
  { id: "MPESA", label: "M-Pesa" },
  { id: "TIGOPESA", label: "Tigo Pesa (Mixx by Yas)" },
  { id: "AIRTELMONEY", label: "Airtel Money" },
  { id: "HALOPESA", label: "HaloPesa" },
];
const FIELD = "w-full rounded border border-secondary-50 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none";
const tzs = (n: number) => `TSh ${n.toLocaleString("en-US")}`;

export default function MembershipCheckout() {
  const { data: me } = useGetMeQuery();
  const { data: plans } = useGetMembershipPlansQuery();
  const { data: mine } = useGetMyMembershipQuery(undefined, { skip: !me?.user });
  const [submit, { isLoading }] = useSubmitPaymentMutation();
  const [plan, setPlan] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [method, setMethod] = useState<PaymentMethod>("MPESA");
  const [phone, setPhone] = useState("");
  const [reference, setReference] = useState("");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const chosen = plans?.plans.find((p) => p.id === plan);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    try {
      const r = await submit({ plan, method, phone: phone.replace(/\s/g, ""), reference }).unwrap();
      setResult({
        ok: true,
        text: r.status === "PAID" ? `Hongera! Uanachama wako uko hai hadi ${formatDate(r.membershipExpiresAt)}.` : r.message || "Tumepokea.",
      });
      setReference("");
    } catch (err) {
      const data = (err as { data?: { message?: string; errors?: Record<string, string[]> } }).data;
      const first = data?.errors && Object.values(data.errors)[0]?.[0];
      setResult({ ok: false, text: first || data?.message || "Imeshindikana. Jaribu tena." });
    }
  };

  return (
    <div className="rounded-lg border border-secondary-50 bg-white p-6 shadow-sm">
      {mine?.active && (
        <p className="mb-4 rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          Wewe ni mwanachama hadi <strong>{formatDate(mine.membershipExpiresAt)}</strong>. Unaweza kuongeza muda hapa chini.
        </p>
      )}

      <fieldset>
        <legend className="text-sm font-semibold text-ink">1. Chagua mpango</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {plans?.plans.map((p) => (
            <label
              key={p.id}
              className={`cursor-pointer rounded border-2 p-3 ${plan === p.id ? "border-primary-500 bg-primary-50" : "border-secondary-50"}`}
            >
              <input type="radio" name="plan" className="sr-only" checked={plan === p.id} onChange={() => setPlan(p.id)} />
              <span className="block text-sm font-semibold text-ink">{p.label}</span>
              <span className="block font-sans text-xl font-black text-primary-600">{tzs(p.amount)}</span>
              {p.id === "YEARLY" && <span className="text-xs text-secondary-500">Okoa miezi 2</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 text-sm">
        <p className="font-semibold text-ink">2. Lipa</p>
        <p className="mt-1 text-secondary-500">
          Tuma {chosen ? <strong className="text-ink">{tzs(chosen.amount)}</strong> : "kiasi"} kwa{" "}
          {plans?.payTo.lipaNamba ? (
            <>
              Lipa Namba <strong className="text-ink">{plans.payTo.lipaNamba}</strong> ({plans.payTo.name})
            </>
          ) : (
            <>namba ya malipo ya {plans?.payTo.name ?? "Kishamba Media"} (itawekwa na msimamizi)</>
          )}
          , kisha weka namba ya muamala (transaction ID) uliyopokea kwenye SMS.
        </p>
      </div>

      {!me?.user ? (
        <p className="mt-5 rounded bg-secondary-50/60 px-4 py-3 text-sm text-secondary-500">
          <Link href="/ingia?next=/uanachama" className="font-semibold text-primary-600">
            Ingia
          </Link>{" "}
          au{" "}
          <Link href="/jiunge" className="font-semibold text-primary-600">
            jisajili
          </Link>{" "}
          kwanza ili uanachama uunganishwe na akaunti yako.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3">
          <p className="text-sm font-semibold text-ink">3. Thibitisha malipo</p>
          <label className="text-sm text-ink">
            Njia ya malipo
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className={`mt-1 ${FIELD}`}>
              {METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
              {plans?.sandbox && <option value="SANDBOX">Majaribio (sandbox — mazingira ya maendeleo tu)</option>}
            </select>
          </label>
          <label className="text-sm text-ink">
            Namba ya simu uliyolipia
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0754 123 456" className={`mt-1 ${FIELD}`} />
          </label>
          <label className="text-sm text-ink">
            Namba ya muamala
            <input required minLength={6} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="mf. QK12AB34CD" className={`mt-1 ${FIELD} uppercase`} />
          </label>
          <Button type="submit" loading={isLoading}>
            Tuma uthibitisho
          </Button>
          {result && (
            <p role="status" className={`text-sm ${result.ok ? "text-green-700" : "text-red-600"}`}>
              {result.text}
            </p>
          )}
        </form>
      )}

      {mine && mine.payments.length > 0 && (
        <div className="mt-6 border-t border-secondary-50 pt-4">
          <p className="text-xs font-semibold uppercase text-secondary-500">Malipo yako</p>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {mine.payments.map((p) => (
              <li key={p.id} className="flex justify-between">
                <span>
                  {formatDate(p.createdAt)} · {tzs(p.amount)} · {p.reference}
                </span>
                <span className={p.status === "PAID" ? "text-green-700" : p.status === "REJECTED" ? "text-red-600" : "text-secondary-500"}>
                  {p.status === "PAID" ? "Imethibitishwa" : p.status === "REJECTED" ? "Imekataliwa" : "Inasubiri"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
