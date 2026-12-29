import { ChevronRight } from "lucide-react";
import { Link } from "react-router";

export function TeamBreadcrumb({ name }: { name?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-400 sm:mb-6">
      <Link className="inline-flex min-h-11 items-center hover:text-primary" to="/">Home</Link>
      <ChevronRight aria-hidden="true" size={14} />
      {name ? (
        <>
          <Link className="inline-flex min-h-11 items-center hover:text-primary" to="/team" aria-label="Team directory">Team</Link>
          <ChevronRight aria-hidden="true" size={14} />
          <span aria-current="page" className="text-gray-200">{name}</span>
        </>
      ) : <span aria-current="page" className="text-gray-200">Team</span>}
    </nav>
  );
}
