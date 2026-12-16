import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { adminDb } from "@/lib/firebase-admin";

function makeSlug(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(value: unknown) {
  if (!value) return "";
  let date: Date;

  if (typeof value === "object" && value !== null && "toDate" in value) {
    date = (value as { toDate: () => Date }).toDate();
  } else {
    date = new Date(value as string | number);
  }

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

async function AuthorContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  const authorsSnapshot = await adminDb.collection("authors").get();

  const authorDoc = authorsSnapshot.docs.find((doc) => {
    const data = doc.data();
    const name = String(data.name || "").trim();
    const savedSlug = String(data.slug || "").trim();

    return doc.id === decodedSlug ||
      savedSlug === decodedSlug ||
      makeSlug(name) === decodedSlug;
  });

  if (!authorDoc) notFound();

  const authorData = authorDoc.data();
  const authorId = authorDoc.id;
  const name = String(authorData.name || "Author").trim();
  const email = String(authorData.email || "").trim();
  const bio = String(authorData.bio || "").trim();
  const authorLink = String(authorData.link || "").trim();
  const image = String(authorData.image || authorData.photo || "").trim();
  const savedSlug = String(authorData.slug || "").trim() || authorId;

  const postsSnapshot = await adminDb.collection("posts")
    .where("status", "==", "published")
    .get();

  const articles = postsSnapshot.docs
    .map((doc) => {
      const data = doc.data();
      const postAuthor = data.author && typeof data.author === "object"
        ? data.author as Record<string, unknown>
        : {};

      const linked =
        String(data.authorId || "").trim() === authorId ||
        String(postAuthor.id || "").trim() === authorId ||
        Boolean(savedSlug && String(postAuthor.slug || "").trim() === savedSlug) ||
        String(postAuthor.name || "").trim().toLowerCase() === name.toLowerCase();

      if (!linked) return null;

      const featured = data.featuredImage;
      const articleImage = typeof featured === "string"
        ? featured
        : featured && typeof featured === "object"
          ? String((featured as Record<string, unknown>).url || "")
          : String(data.featuredImageUrl || data.coverImage || "");

      return {
        id: doc.id,
        title: String(data.title || "Untitled article"),
        slug: String(data.slug || ""),
        image: articleImage,
        date: formatDate(data.publishedAt || data.createdAt),
        category: String(data.categoryName || data.category || "Article"),
      };
    })
    .filter((article): article is NonNullable<typeof article> =>
      article !== null && Boolean(article.slug)
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f5ef] text-[#22312c]">

      <section className="relative px-6 pb-12 pt-10 sm:px-10 sm:pb-16 sm:pt-14">
        <div className="pointer-events-none absolute -left-24 top-36 h-64 w-64 rounded-full bg-[#eaf2ec] blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-10 h-64 w-64 rounded-full bg-[#eaf2ec] blur-3xl" />

        <div className="relative mx-auto max-w-5xl">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-3 text-sm font-medium text-[#1f3d34] transition hover:text-[#6f9a86]"
          >
            <span>←</span> Back to Authors
          </Link>

          <div className="mx-auto mt-10 max-w-3xl text-center">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={name}
                className="mx-auto h-52 w-52 rounded-full border-[7px] border-white object-cover shadow-md sm:h-64 sm:w-64"
              />
            ) : (
              <div className="mx-auto flex h-52 w-52 items-center justify-center rounded-full border-[7px] border-white bg-[#eaf2ec] font-serif text-7xl text-[#3f6b5a] shadow-md sm:h-64 sm:w-64">
                {name.charAt(0).toUpperCase()}
              </div>
            )}

            <h1 className="mt-7 font-serif text-4xl font-semibold tracking-tight text-[#172b22] sm:text-5xl">
              {name}
            </h1>

            <div className="mx-auto mt-4 flex max-w-sm items-center gap-3">
              <span className="h-px flex-1 bg-[#b9825a]" />
              <span className="text-[#3f6b5a]">✦</span>
              <span className="h-px flex-1 bg-[#b9825a]" />
            </div>

            <p className="mx-auto mt-5 max-w-2xl whitespace-pre-line text-base leading-8 text-[#4f6057]">
              {bio || "Discover the author behind the stories and ideas shared with the OWN YOUR MIND community."}
            </p>

            {/^https?:\/\//i.test(authorLink) && (
              <a
                href={authorLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1f3d34] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#152c25]"
              >
                Visit Author Website <span aria-hidden="true">↗</span>
              </a>
            )}

            {email && (
              <a
                href={`mailto:${email}`}
                className="mt-5 inline-flex items-center gap-3 text-sm font-medium text-[#1f3d34] transition hover:text-[#b9825a]"
              >
                <span>Email: </span>
                {email}
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20 sm:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-4">
              <span className="h-0.5 w-9 bg-[#b9825a]" />
              <h2 className="font-serif text-3xl font-semibold text-[#172b22] sm:text-4xl">
                Recent Articles
              </h2>
            </div>
          </div>

          <Link
            href="/blogs"
            className="text-sm font-medium text-[#1f3d34] transition hover:text-[#b9825a]"
          >
            View All Articles
          </Link>
        </div>

        {articles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/post/${article.slug}`}
                className="group overflow-hidden rounded-xl border border-[#e3e0d6] bg-white/80 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {article.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={article.image}
                    alt={article.title}
                    className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex aspect-[16/9] items-center justify-center bg-[#eaf2ec] font-serif text-3xl text-[#6f9a86]">
                    OWN YOUR MIND
                  </div>
                )}

                <div className="p-5">
                  <span className="inline-block rounded-full bg-[#eaf2ec] px-3 py-1 text-[10px] font-semibold text-[#3f6b5a]">
                    {article.category}
                  </span>

                  <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-[#1f3d34] transition group-hover:text-[#6f9a86]">
                    {article.title}
                  </h3>

                  {article.date && (
                    <p className="mt-5 text-xs text-[#7b8981]">
                      • &nbsp; {article.date}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#e3e0d6] bg-white/70 px-6 py-12 text-center">
            <h3 className="font-serif text-2xl text-[#1f3d34]">
              Articles coming soon
            </h3>
            <p className="mt-3 text-sm text-[#687970]">
              This author&apos;s published articles will appear here.
            </p>
          </div>
        )}
      </section>

    </main>
  );
}

export default function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f7f5ef]">
          <p className="text-sm text-[#6f9a86]">Loading author profile...</p>
        </main>
      }
    >
      <AuthorContent params={params} />
    </Suspense>
  );
}
