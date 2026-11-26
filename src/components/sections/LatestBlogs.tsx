
import Image from "next/image";
import Link from "next/link";

const articles = [
  {
    category: "ENTREPRENEURSHIP",
    title: "How Young Entrepreneurs Are Building the Businesses of Tomorrow",
    description:
      "Discover how a new generation of founders is transforming industries through fresh ideas, creativity and innovation.",
    image: "/images/trending-1.jpg",
    date: "November 17, 2025",
    readTime: "6 min read",
  },
  {
    category: "TECHNOLOGY",
    title: "Artificial Intelligence Is Changing the Future of Work",
    description:
      "Explore how artificial intelligence and emerging technologies are reshaping modern workplaces.",
    image: "/images/hero-2.jpg",
    date: "November 16, 2025",
    readTime: "5 min read",
  },
  {
    category: "LEADERSHIP",
    title: "The Leadership Skills Every Modern Business Needs",
    description:
      "Learn about the leadership habits that help businesses build stronger teams and achieve their goals.",
    image: "/images/hero-3.jpg",
    date: "November 15, 2025",
    readTime: "7 min read",
  },
];

export default function LatestBlogs() {
  return (
    <section>
      <div className="grid gap-x-7 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <article key={article.title} className="group">
            <Link href="/blogs" className="block">
              <div className="relative aspect-[16/10] overflow-hidden bg-gray-200">
                <Image
                  src={article.image}
                  alt={article.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <span className="absolute left-4 top-4 bg-white px-3 py-2 text-[9px] font-extrabold uppercase tracking-[1.5px] text-blue-700">
                  {article.category}
                </span>
              </div>

              <div className="pt-5">
                <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-wider text-gray-500">
                  <span>{article.date}</span>
                  <span className="h-1 w-1 rounded-full bg-blue-700" />
                  <span>{article.readTime}</span>
                </div>

                <h3 className="font-serif text-xl font-black leading-[1.25] tracking-tight text-gray-950 sm:text-2xl">
                  <span className="relative inline bg-[linear-gradient(#1d4ed8,#1d4ed8)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-300 ease-out group-hover:bg-[length:100%_2px]">
                    {article.title}
                  </span>
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {article.description}
                </p>

                <div className="mt-5 text-[10px] font-extrabold uppercase tracking-[1.5px] text-gray-950">
                  <span className="relative inline-block pb-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-blue-700 after:transition-all after:duration-300 group-hover:after:w-full">
                    Read Article →
                  </span>
                </div>
              </div>
            </Link>
          </article>
        ))}
      </div>

      <div className="mt-12 flex justify-center">
        <Link
          href="/blogs"
          className="border-2 border-black px-8 py-4 text-[11px] font-extrabold uppercase tracking-[1.5px] transition-colors duration-300 hover:bg-black hover:text-white"
        >
          Explore All Articles
        </Link>
      </div>
    </section>
  );
}
