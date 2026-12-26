import { DynamicIcon } from '../utils/icons';

export default function Footer({ profile, settings, socialLinks = [] }) {
  const logoText = settings?.logoText || profile?.name || 'Vamshi';
  const logoImage = settings?.logoImage || '';
  const quickLinks = settings?.footerQuickLinks || settings?.navLinks || [];
  const tagline = settings?.footerTagline || profile?.tagline || '';
  const copyright =
    settings?.footerCopyright || `© ${new Date().getFullYear()} ${profile?.name || 'Godadhati Vamshi'}. All rights reserved.`;

  return (
    <footer className="border-t border-ink/[0.07] bg-sage/35 py-14">
      <div className="container-page">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a href="#home" className="inline-flex items-center gap-2.5 text-lg font-bold text-ink">
              {logoImage ? (
                <img src={logoImage} alt={logoText} className="h-8 w-auto object-contain" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-mono text-xs font-semibold text-white">
                  {logoText.slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="font-display">{logoText}</span>
            </a>
            {tagline && (
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{tagline}</p>
            )}
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((item) => (
                <li key={`footer-${item.label}-${item.href}`}>
                  <a
                    href={item.href}
                    className="text-sm text-muted transition hover:text-accent"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Connect
            </h3>
            <div className="mt-4 space-y-2 text-sm text-muted">
              {profile?.location && <p>{profile.location}</p>}
              {profile?.email && (
                <a href={`mailto:${profile.email}`} className="block transition hover:text-accent">
                  {profile.email}
                </a>
              )}
              {profile?.phone && (
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="block transition hover:text-accent"
                >
                  {profile.phone}
                </a>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social._id}
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={social.platform}
                    title={social.platform}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-surface text-muted transition hover:border-accent/40 hover:text-accent"
                  >
                    <DynamicIcon name={social.icon} className="h-4 w-4" alt={social.platform} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-ink/[0.07] pt-6 text-xs text-muted sm:flex-row">
          <p>{copyright}</p>
          <p className="font-mono text-[11px] opacity-80">Crafted with React, Three.js &amp; MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
