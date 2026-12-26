import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Download } from 'lucide-react';
import ErrorBoundary from './ErrorBoundary';
import { DynamicIcon } from '../utils/icons';

const HeroScene = lazy(() => import('./HeroScene'));

export default function Hero({ profile, socialLinks, accentColor }) {
  if (!profile) return null;

  const stats = profile.resolvedStats || [];
  const hasResume = Boolean(profile.resumeUrl);

  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] items-center pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: Editorial Intro */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          {profile.isAvailable && (
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/15 bg-sage/80 px-3.5 py-1.5 text-xs font-medium text-accent">
              <span className="h-2 w-2 rounded-full bg-accent" />
              <span>{profile.availabilityText || 'Open for opportunities'}</span>
            </div>
          )}

          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
            {profile.name}
          </h1>

          <p className="mt-3 text-xl font-medium text-accent sm:text-2xl">
            {profile.title}
          </p>

          {profile.tagline && (
            <p className="mt-2 font-mono text-xs uppercase tracking-[0.12em] text-muted sm:text-sm">
              {profile.tagline}
            </p>
          )}

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-[1.0625rem]">
            {profile.shortIntro}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a href="#projects" className="btn-primary">
              <span>View Projects</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
            {hasResume && (
              <a
                href="/api/resume/download"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </a>
            )}
          </div>

          {socialLinks?.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social._id}
                  href={social.url}
                  target={social.url.startsWith('http') ? '_blank' : undefined}
                  rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={social.platform}
                  title={social.platform}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-surface text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-sage/60 hover:text-accent"
                >
                  <DynamicIcon name={social.icon} className="h-4 w-4" alt={social.platform} />
                </a>
              ))}
            </div>
          )}

          {stats.length > 0 && (
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-ink/[0.08] pt-8">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-2xl font-bold text-ink sm:text-3xl">
                    {stat.value}
                    {stat.dynamicKey && stat.dynamicKey !== 'none' ? '+' : ''}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Right: Clean Portrait + Subtle 3D Accent */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex justify-center lg:col-span-5 lg:justify-end"
        >
          <div className="relative h-[320px] w-[320px] sm:h-[390px] sm:w-[390px]">
            {/* Subtle 3D geometric accent */}
            <div className="pointer-events-none absolute -inset-8 sm:-inset-12">
              <ErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                  <HeroScene accentColor={accentColor} />
                </Suspense>
              </ErrorBoundary>
            </div>

            {/* Clean portrait container */}
            <div className="relative z-10 h-full w-full overflow-hidden rounded-[2rem] border border-ink/[0.07] bg-sage/60 p-2.5 shadow-card">
              <div className="h-full w-full overflow-hidden rounded-[1.5rem] bg-surface">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.name}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-sage text-5xl font-bold text-accent">
                    {profile.name.slice(0, 1)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
