
import Link from "next/link";

export default function About() {
  return (
    <section id="about" className="bg-[#081f46] py-20 text-white">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
        <div
          className="h-[350px] rounded-2xl bg-cover bg-center shadow-2xl sm:h-[430px]"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=1200')",
          }}
        />

        <div>
          <span className="inline-flex rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-blue-300">
            About OWN YOUR MIND
          </span>

          <h2 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">
            Knowledge That Inspires.
            <span className="text-blue-400"> Ideas That Transform.</span>
          </h2>

          <p className="mt-6 text-sm leading-8 text-blue-100/70">
            We believe that great ideas have the power to change perspectives
            and create opportunities. Our platform brings together useful
            insights, informative articles and practical knowledge across
            multiple industries.
          </p>

          <p className="mt-4 text-sm leading-8 text-blue-100/70">
            Our mission is simple: make valuable information accessible,
            engaging and meaningful for everyone.
          </p>

          <Link
            href="/about"
            className="mt-8 inline-flex items-center gap-3 rounded-lg bg-blue-600 px-6 py-3.5 text-xs font-bold text-white transition hover:bg-blue-500"
          >
            Learn More About Us →
          </Link>
        </div>
      </div>
    </section>
  );
}
