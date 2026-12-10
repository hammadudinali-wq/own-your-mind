type SocialPlatform = "facebook" | "pinterest" | "instagram";

type Props = {
  facebook?: string;
  pinterest?: string;
  instagram?: string;
};

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  if (platform === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V21h3.4Z" />
      </svg>
    );
  }

  if (platform === "pinterest") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5a9.5 9.5 0 0 0-3.5 18.3c0-.8 0-1.7.2-2.5l1.3-5.4s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.3-.9 3.6-.3 1.1.5 2 1.6 2 1.9 0 3.2-2.4 3.2-5.3 0-2.2-1.5-3.8-4.1-3.8-3 0-4.9 2.2-4.9 4.7 0 .9.3 1.9.8 2.4.2.2.2.3.1.6l-.3 1c-.1.3-.3.4-.6.3-1.3-.5-1.9-1.9-1.9-3.5 0-2.6 2.2-5.8 6.7-5.8 3.6 0 6 2.6 6 5.5 0 3.8-2.1 6.7-5.1 6.7-1 0-2-.6-2.3-1.2l-.7 2.6c-.2.9-.7 1.7-1.1 2.4A9.5 9.5 0 1 0 12 2.5Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function FooterSocialLinks({ facebook, pinterest, instagram }: Props) {
  const links: { platform: SocialPlatform; label: string; href: string }[] = [
    { platform: "facebook", label: "Facebook", href: facebook || "" },
    { platform: "pinterest", label: "Pinterest", href: pinterest || "" },
    { platform: "instagram", label: "Instagram", href: instagram || "" },
  ];

  const validLinks = links.filter((link) =>
    /^https?:\/\/\S+$/i.test(link.href.trim())
  );

  if (validLinks.length === 0) return null;

  return (
    <div className="mt-4 flex items-center gap-3" aria-label="Social media links">
      {validLinks.map((social) => (
        <a
          key={social.platform}
          href={social.href.trim()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          title={social.label}
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/65 transition-colors duration-300 hover:text-[#e8b88a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b88a]"
        >
          <span className="h-[17px] w-[17px]">
            <SocialIcon platform={social.platform} />
          </span>
        </a>
      ))}
    </div>
  );
}