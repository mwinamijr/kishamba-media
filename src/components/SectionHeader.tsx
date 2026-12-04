import Link from "next/link";

// Shared section heading used across the home page and dashboards, so
// every section title looks consistent.
export default function SectionHeader({
  title,
  href,
  as: Tag = "h2",
}: {
  title: string;
  href?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-4 flex items-center justify-between border-t-4 border-primary-500 pt-2">
      <Tag className="font-serif text-xl font-bold text-ink">
        {href ? (
          <Link href={href} className="hover:text-primary-600">
            {title}
          </Link>
        ) : (
          title
        )}
      </Tag>
      {href && (
        <Link href={href} className="text-sm font-medium text-primary-600 hover:underline">
          Zaidi ›
        </Link>
      )}
    </div>
  );
}
