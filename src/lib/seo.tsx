import { SITE } from "@/lib/site";
import { SITE_NAME, SITE_URL } from "@/lib/format";

// Structured data (schema.org JSON-LD) shared across pages. Google uses it
// for the knowledge panel, the sitelinks search box, breadcrumbs in
// results, Top Stories and paywall handling.

export function JsonLd({ data }: { data: object | object[] }) {
  // Escape "<" so a headline can never close the <script> tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const PUBLISHER = {
  "@type": "NewsMediaOrganization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}/logo512.png`, width: 512, height: 512 },
};

export function siteJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      ...PUBLISHER,
      slogan: SITE.tagline,
      description: SITE.mission,
      email: SITE.contact.email,
      telephone: SITE.contact.phone,
      address: { "@type": "PostalAddress", streetAddress: SITE.contact.address, addressCountry: "TZ" },
      sameAs: SITE.social.map((s) => s.href),
      contactPoint: [
        { "@type": "ContactPoint", contactType: "newsroom", email: SITE.contact.email, telephone: SITE.contact.phone, areaServed: "TZ", availableLanguage: ["sw", "en"] },
        { "@type": "ContactPoint", contactType: "advertising", url: `${SITE_URL}/matangazo` },
      ],
      correctionsPolicy: `${SITE_URL}/kuhusu`,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "sw",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/tafuta?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Mwanzo", url: SITE_URL }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}
