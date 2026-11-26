
import Image from "next/image";
import Link from "next/link";

const trending = [
  {
    number: "01",
    category: "BUSINESS",
    title: "Climate Change: The Road Ahead for Modern Businesses",
    date: "Nov 17, 2025",
    image: "/images/trending-1.jpg",
  },
  {
    number: "02",
    category: "TECHNOLOGY",
    title: "The Rise of Remote Work and the Future of Careers",
    date: "Nov 16, 2025",
    image: "/images/hero-2.jpg",
  },
  {
    number: "03",
    category: "LEADERSHIP",
    title: "Smart Strategies for Building a Successful Team",
    date: "Nov 15, 2025",
    image: "/images/hero-3.jpg",
  },
  {
    number: "04",
    category: "INNOVATION",
    title: "The Next Generation of Space and Technology",
    date: "Nov 15, 2025",
    image: "/images/side-4.jpg",
  },
];

export default function FeaturedArticles() {
  return (
    <aside className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between border-b-2 border-black pb-3">
        <h2 className="font-serif text-2xl font-black text-gray-950">
          Trending Now
        </h2>

        <span className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-blue-700">
          Popular
        </span>
      </div>

      <div className="flex flex-1 flex-col divide-y divide-gray-200">
        {trending.map((item) => (
          <article key={item.number} className="group flex flex-1 items-center py-4">
            <Link
              href="/blogs"
              className="flex w-full items-center gap-3 sm:gap-4"
            >
              <span className="w-8 shrink-0 font-serif text-2xl font-black text-gray-300 transition-colors duration-300 group-hover:text-blue-700">
                {item.number}
              </span>

              <div className="relative h-[96px] w-[112px] shrink-0 overflow-hidden bg-gray-200 sm:h-[96px] sm:w-[116px]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="116px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="mb-2 text-[9px] font-extrabold uppercase tracking-[1.5px] text-blue-700">
                  {item.category}
                </p>

                <h3 className="font-serif text-[16px] font-bold leading-[1.3] text-gray-950 sm:text-[17px]">
                  <span className="relative inline bg-[linear-gradient(#1d4ed8,#1d4ed8)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-300 ease-out group-hover:bg-[length:100%_2px]">
                    {item.title}
                  </span>
                </h3>

                <p className="mt-2 text-[11px] text-gray-500">
                  {item.date}
                </p>
              </div>
            </Link>
          </article>
        ))}
      </div>

      <Link
        href="/blogs"
        className="group mt-3 flex items-center justify-between border-t border-black pt-4 text-[11px] font-extrabold uppercase tracking-[1.5px] text-gray-950"
      >
        <span className="relative after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-blue-700 after:transition-all after:duration-300 group-hover:after:w-full">
          Explore All Stories
        </span>
        <span className="text-lg">→</span>
      </Link>
    </aside>
  );
}
