
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-10 bg-[#101010] text-white">
      <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center">
        <div>
          <Link href="/" className="text-2xl font-black tracking-[-1px]">
            THE<span className="text-blue-500">BUSINESS</span>EDIT.
          </Link>
          <p className="mt-2 text-xs text-gray-400">
            Ideas and insights for ambitious minds.
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-xs font-semibold text-gray-300">
          <Link href="#latest" className="hover:text-blue-400">Latest</Link>
          <Link href="#entrepreneurs" className="hover:text-blue-400">Entrepreneurs</Link>
          <Link href="#business-ideas" className="hover:text-blue-400">Business Ideas</Link>
          <Link href="#technology" className="hover:text-blue-400">Technology</Link>
        </div>

        <p className="text-xs text-gray-500">
          © 2026 The Business Edit.
        </p>
      </div>
    </footer>
  );
}
