import Link from "next/link";

type Author = {
  id?: string;
  name?: string;
  slug?: string;
  bio?: string;
  image?: string;
  email?: string;
} | null;

type AuthorProfileProps = {
  author?: Author;
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AuthorProfile({ author }: AuthorProfileProps) {
  const name = author?.name?.trim() || "OWN YOUR MIND Editorial Team";
  const slug = author?.slug?.trim() || author?.id?.trim() || makeSlug(name);
  const image = author?.image?.trim() || "";
  const bio = author?.bio?.trim() || "";
  const hasProfile = Boolean(author?.name?.trim() && slug);

  return (
    <section aria-label="Article author" className="flex gap-4">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={`${name} profile`}
          className="h-[68px] w-[68px] shrink-0 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full bg-[var(--soft)] font-serif text-2xl font-semibold text-[var(--sage-dark)]">
          {name.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="min-w-0">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--sage-dark)]">
          Written by
        </p>

        {hasProfile ? (
          <Link
            href={`/authors/${slug}`}
            className="font-serif text-[20px] font-semibold text-[var(--forest)] hover:text-[var(--sage-dark)]"
          >
            {name}
          </Link>
        ) : (
          <p className="font-serif text-[20px] font-semibold text-[var(--forest)]">
            {name}
          </p>
        )}

        {bio && (
          <p className="mt-2 max-w-[620px] text-[14px] leading-7 text-[var(--muted)]">
            {bio}
          </p>
        )}

        {hasProfile && (
          <Link
            href={`/authors/${slug}`}
            className="mt-2 inline-block text-[13px] font-semibold text-[var(--sage-dark)] hover:underline"
          >
            Read author bio 
          </Link>
        )}
      </div>
    </section>
  );
}
