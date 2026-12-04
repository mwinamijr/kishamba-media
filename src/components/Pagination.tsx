import Link from "next/link";

export default function Pagination({ page, totalPages, basePath }: { page: number; totalPages: number; basePath: string }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => `${basePath}${basePath.includes("?") ? "&" : "?"}page=${p}`;
  const cls = "rounded border border-secondary-50 px-3 py-1.5 text-sm text-secondary-500 hover:border-primary-500 hover:text-primary-600";
  return (
    <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Kurasa">
      {page > 1 && (
        <Link href={href(page - 1)} className={cls} rel="prev">
          ‹ Iliyotangulia
        </Link>
      )}
      <span className="text-sm text-secondary-500">
        Ukurasa {page} kati ya {totalPages}
      </span>
      {page < totalPages && (
        <Link href={href(page + 1)} className={cls} rel="next">
          Inayofuata ›
        </Link>
      )}
    </nav>
  );
}
