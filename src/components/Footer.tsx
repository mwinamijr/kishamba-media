import BrandLogo from "./BrandLogo";
import Link from "next/link";
import NewsletterSignup from "./NewsletterSignup";
import { getCategories } from "@/lib/server-api";

import { SITE } from "@/lib/site";

const CONTACT = SITE.contact;
const SOCIAL_LINKS = SITE.social;

export default async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="mt-16 border-t border-secondary-50 bg-secondary-900 text-secondary-50">
      <div className="mx-auto max-w-container px-4 py-10">
        <div className="grid gap-8 border-b border-secondary-500/40 pb-8 md:grid-cols-2">
          <NewsletterSignup dark />
          <nav aria-label="Sehemu zote" className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            {categories.map((c) => (
              <Link key={c.slug} href={`/${c.slug}`} className="text-secondary-50/90 hover:text-primary-500">
                {c.name}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 grid gap-8 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo variant="dark" size="sm" />
            <p className="mt-3 max-w-xs font-semibold text-white">{SITE.tagline}</p>
            <p className="mt-1 max-w-xs text-secondary-50/70">{SITE.mission}</p>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-secondary-50/70">
              Wasiliana Nasi
            </h2>
            <address className="flex flex-col gap-2 not-italic text-secondary-50/90">
              <span>{CONTACT.address}</span>
              <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="hover:text-primary-500">
                {CONTACT.phone}
              </a>
              <a href={`mailto:${CONTACT.email}`} className="hover:text-primary-500">
                {CONTACT.email}
              </a>
            </address>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-secondary-50/70">
              Viungo
            </h2>
            <nav className="flex flex-col gap-2">
              <Link href="/kuhusu" className="text-secondary-50/90 hover:text-primary-500">
                Kuhusu
              </Link>
              <Link href="/wasiliana-nasi" className="text-secondary-50/90 hover:text-primary-500">
                Wasiliana Nasi
              </Link>
              <Link href="/video" className="text-secondary-50/90 hover:text-primary-500">
                Video
              </Link>
              <Link href="/uanachama" className="text-secondary-50/90 hover:text-primary-500">
                Uanachama
              </Link>
              <Link href="/matangazo" className="text-secondary-50/90 hover:text-primary-500">
                Tangaza Nasi
              </Link>
              <Link href="/tafuta" className="text-secondary-50/90 hover:text-primary-500">
                Tafuta
              </Link>
              <a href="/rss.xml" className="text-secondary-50/90 hover:text-primary-500">
                RSS
              </a>
            </nav>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-secondary-50/70">
              Tufuate
            </h2>
            <div className="flex gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex h-9 w-9 items-center justify-center rounded bg-white/10 text-secondary-50 hover:bg-primary-500 hover:text-white"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-secondary-50/20 pt-6 text-xs text-secondary-50/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.name}. Haki zote zimehifadhiwa.</p>
          <p>
            Imetengenezwa na{" "}
            {SITE.builtBy.href ? (
              <a href={SITE.builtBy.href} className="font-semibold text-secondary-50/80 hover:text-primary-500">
                {SITE.builtBy.name}
              </a>
            ) : (
              <span className="font-semibold text-secondary-50/80">{SITE.builtBy.name}</span>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
