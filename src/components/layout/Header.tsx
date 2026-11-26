
import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between px-5 py-6 lg:px-8">
        <Link href="/" className="text-2xl font-black tracking-[-1.5px] sm:text-3xl">
          THE<span className="text-blue-700">BUSINESS</span>EDIT
          <span className="text-blue-700">.</span>
        </Link>

        <div className="hidden text-center md:block">
          <p className="text-[10px] font-bold uppercase tracking-[3px] text-gray-500">
            Knowledge for the next generation
          </p>
          <p className="mt-1 font-serif text-sm italic text-gray-700">
            Ideas. Innovation. Entrepreneurship.
          </p>
        </div>

        <Link
          href="#newsletter"
          className="rounded-full bg-blue-700 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-800"
        >
          Subscribe
        </Link>
      </div>
    </header>
  );
}
