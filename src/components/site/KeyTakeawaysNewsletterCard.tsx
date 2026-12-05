type Props = {
  takeaways: string[];
};

export default function KeyTakeawaysNewsletterCard({ takeaways }: Props) {
  return (
    <section
      aria-label="Key takeaways"
      className="my-14 w-full overflow-hidden rounded-[26px] border border-[#d5e1d7] bg-[#E9F0EA] px-7 py-9 shadow-[0_18px_55px_-35px_rgba(31,61,52,0.35)] sm:px-10 sm:py-11 lg:px-12 lg:py-12"
    >
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-5 flex items-center gap-3">
          <span className="h-px w-8 bg-[#b9825a]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8d765e]">
            THE ESSENTIALS
          </span>
        </div>

        <h2 className="font-serif text-[30px] font-semibold tracking-[-0.035em] text-[#1f3d34] sm:text-[36px]">
          Key takeaways
        </h2>

        <p className="mt-2 text-sm leading-7 text-[#718078]">
          A few important ideas to carry with you.
        </p>

        <ul className="mt-8 space-y-6">
          {takeaways.map((item, index) => (
            <li key={`${index}-${item}`} className="flex items-start gap-4 sm:gap-5">
              <span
                aria-hidden="true"
                className="mt-[0.7em] h-[7px] w-[7px] shrink-0 rounded-full bg-[#1f3d34]"
              />

              <span className="min-w-0 flex-1 text-[15px] leading-[1.85] text-[#394840] sm:text-base">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}