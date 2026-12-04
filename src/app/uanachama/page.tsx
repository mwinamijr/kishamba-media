import type { Metadata } from "next";
import MembershipCheckout from "@/components/MembershipCheckout";

export const metadata: Metadata = {
  title: "Uanachama",
  description: "Kuwa mwanachama wa Kishamba Media — soma habari za kipekee na uunge mkono uandishi huru.",
};

const BENEFITS = [
  "Habari na uchambuzi wa kipekee (zenye alama ya Wanachama)",
  "Uchambuzi wa kina wa michezo — Ligi Kuu, Simba, Yanga na Taifa Stars",
  "Jarida la kila asubuhi lenye habari kuu",
  "Unaunga mkono uandishi wa habari huru wa Kitanzania",
];

export default function MembershipPage() {
  return (
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-primary-600">Uanachama</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink sm:text-4xl">Kuwa Mwanachama wa Kishamba Media</h1>
        <p className="mt-3 text-secondary-500">Lipa kwa M-Pesa, Tigo Pesa, Airtel Money au HaloPesa — bila kadi ya benki.</p>
        <ul className="mt-6 flex flex-col gap-3">
          {BENEFITS.map((b) => (
            <li key={b} className="flex gap-3 text-ink">
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-500 text-xs font-bold text-white" aria-hidden="true">
                ✓
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>
      <MembershipCheckout />
    </div>
  );
}
