import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full border-t border-gray-200 mt-16 py-6 text-sm text-gray-500">
      <div className="container mx-auto px-4 flex flex-row justify-center sm:justify-between items-center gap-4 text-center flex-wrap">
        <div className="flex items-center gap-2">
          <span className="sm:hidden">&copy; {new Date().getFullYear()} BnBudget.</span>
          <span className="hidden sm:inline">
            &copy; {new Date().getFullYear()} BnBudget. All rights reserved.
          </span>
        </div>
        <Link href="/about" className="hover:underline">
          About
        </Link>
      </div>
    </footer>
  );
}
