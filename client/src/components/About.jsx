import { motion } from 'framer-motion';
import { GraduationCap, MapPin, Mail, Phone, CheckCircle2 } from 'lucide-react';
import { DynamicIcon } from '../utils/icons';

export default function About({ profile }) {
  if (!profile) return null;

  const paragraphs = profile.aboutParagraphs || [];
  const highlights = profile.aboutHighlights || [];

  const details = [
    { Icon: GraduationCap, label: 'Education', value: profile.education },
    { Icon: MapPin, label: 'Location', value: profile.location },
    {
      Icon: Mail,
      label: 'Email',
      value: profile.email,
      href: profile.email ? `mailto:${profile.email}` : null,
    },
    {
      Icon: Phone,
      label: 'Phone',
      value: profile.phone,
      href: profile.phone ? `tel:${profile.phone.replace(/\s+/g, '')}` : null,
    },
  ].filter((d) => d.value);

  return (
    <section id="about" className="bg-sage/45 py-20 sm:py-28">
      <div className="container-page">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <span className="section-eyebrow">About</span>
          <h2 className="section-heading">
            Thoughtful engineering, clean interfaces.
          </h2>
        </motion.div>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-12">
          {/* Portrait card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-sm lg:mx-0">
              <div className="overflow-hidden rounded-3xl border border-ink/[0.07] bg-surface p-2 shadow-card">
                <img
                  src={profile.profileImage}
                  alt={profile.name}
                  loading="lazy"
                  className="aspect-[4/4.5] w-full rounded-2xl object-cover object-top"
                />
              </div>

              {(profile.educationBadge?.top || profile.educationBadge?.bottom) && (
                <div className="absolute -bottom-5 right-4 rounded-2xl border border-ink/[0.07] bg-surface px-4 py-3 shadow-card">
                  <p className="font-display text-sm font-bold text-accent">
                    {profile.educationBadge.top}
                  </p>
                  <p className="text-xs text-muted">{profile.educationBadge.bottom}</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Copy + Structured info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <div className="space-y-4 text-base leading-relaxed text-muted">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {details.map(({ Icon, label, value, href }) => (
                <div
                  key={label}
                  className="flex items-start gap-3 rounded-2xl border border-ink/[0.06] bg-surface px-4 py-3.5"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage text-accent">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="mt-0.5 block truncate text-sm font-medium text-ink transition hover:text-accent"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-medium text-ink">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-accent/15 bg-surface px-4 py-3 text-sm">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  profile.isAvailable ? 'text-accent' : 'text-muted'
                }`}
              />
              <span className="font-medium text-ink">Availability:</span>
              <span className="text-muted">
                {profile.availabilityText || (profile.isAvailable ? 'Open for opportunities' : 'Currently unavailable')}
              </span>
            </div>

            {highlights.length > 0 && (
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {highlights.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-ink/[0.06] bg-surface p-4 transition duration-300 hover:-translate-y-0.5 hover:border-accent/25 hover:shadow-soft"
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-sage text-accent">
                      <DynamicIcon name={item.icon} className="h-4 w-4" alt={item.title} />
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{item.description}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
