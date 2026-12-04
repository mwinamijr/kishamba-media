import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tangaza Nasi",
  description: "Tangaza biashara yako kwa wasomaji na watazamaji wa Kishamba Media — tovuti, YouTube na mitandao ya kijamii.",
};

// Audience figures are what the public profiles showed on 4 Dec 2026 —
// update them from the dashboards before each sales pitch.
const REACH = [
  { value: "181K+", label: "Wafuasi Instagram", href: "https://www.instagram.com/kishambamedia/" },
  { value: "59.5K+", label: "Subscribers YouTube", href: SITE.youtube.url },
  { value: "Kila siku", label: "Habari, michezo na burudani mpya" },
];

const FORMATS = [
  { name: "Leaderboard (728×90)", where: "Juu ya ukurasa wa mbele na kurasa za sehemu", fit: "Uzinduzi wa bidhaa, kampeni kubwa" },
  { name: "Rectangle (300×250)", where: "Pembeni ya kila habari na ukurasa wa mbele", fit: "Matangazo ya kudumu, ofa" },
  { name: "Ndani ya habari", where: "Katikati ya kila makala", fit: "Huduma, matukio, ajira" },
  { name: "Habari iliyodhaminiwa", where: "Makala yenye alama ya 'Imedhaminiwa'", fit: "Kueleza bidhaa au huduma kwa kina" },
  { name: "Video YouTube", where: "Ndani au mwanzoni mwa video za Kishamba TV", fit: "Chapa zinazolenga mashabiki wa michezo" },
];

export default function AdvertisePage() {
  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-wide text-primary-600">Matangazo</p>
      <h1 className="mt-1 font-serif text-3xl font-bold text-ink sm:text-4xl">Tangaza na Kishamba Media</h1>
      <p className="mt-3 max-w-2xl text-secondary-500">
        Fikia mashabiki wa michezo, wapenzi wa burudani na wasomaji wa habari kote Tanzania — kupitia tovuti yetu,
        Kishamba TV kwenye YouTube na mitandao ya kijamii.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {REACH.map((r) => (
          <div key={r.label} className="rounded-lg bg-secondary-900 p-5 text-white">
            <p className="font-sans text-3xl font-black text-primary-500">{r.value}</p>
            <p className="mt-1 text-sm text-white/80">
              {r.href ? (
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {r.label}
                </a>
              ) : (
                r.label
              )}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 border-t-4 border-primary-500 pt-2 font-serif text-xl font-bold text-ink">Aina za matangazo</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-secondary-500">
            <tr>
              <th className="py-2 pr-4">Nafasi</th>
              <th className="py-2 pr-4">Inapoonekana</th>
              <th className="py-2">Inafaa kwa</th>
            </tr>
          </thead>
          <tbody>
            {FORMATS.map((f) => (
              <tr key={f.name} className="border-t border-secondary-50">
                <td className="py-2.5 pr-4 font-semibold text-ink">{f.name}</td>
                <td className="py-2.5 pr-4 text-secondary-500">{f.where}</td>
                <td className="py-2.5 text-secondary-500">{f.fit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-10 rounded-lg border-l-4 border-primary-500 bg-white p-6">
        <h2 className="font-serif text-xl font-bold text-ink">Pata bei na ratiba</h2>
        <p className="mt-2 text-sm text-secondary-500">
          Piga simu{" "}
          <a href={`tel:${SITE.contact.phone.replace(/\s/g, "")}`} className="font-semibold text-primary-600">
            {SITE.contact.phone}
          </a>
          , tuma barua pepe kwa{" "}
          <a href={`mailto:${SITE.contact.email}?subject=Matangazo`} className="font-semibold text-primary-600">
            {SITE.contact.email}
          </a>{" "}
          au{" "}
          <Link href="/wasiliana-nasi" className="font-semibold text-primary-600">
            tuandikie hapa
          </Link>{" "}
          (chagua &quot;Matangazo na ushirikiano&quot;).
        </p>
      </div>
    </div>
  );
}
