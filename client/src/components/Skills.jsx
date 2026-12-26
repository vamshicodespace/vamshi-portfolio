import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DynamicIcon } from '../utils/icons';

export default function Skills({ skills = [], categories = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const tabs = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    const ordered = categories.filter((c) => present.has(c));
    return ['All', ...ordered];
  }, [skills, categories]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return skills;
    return skills.filter((s) => s.category === activeCategory);
  }, [skills, activeCategory]);

  if (skills.length === 0) return null;

  return (
    <section id="skills" className="bg-bg py-20 sm:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
          >
            <span className="section-eyebrow">Skills</span>
            <h2 className="section-heading">Technologies I work with.</h2>
          </motion.div>

          {/* Category filter pills */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter skills by category"
          >
            {tabs.map((tab) => {
              const isActive = tab === activeCategory;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab)}
                  className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    isActive ? 'text-white' : 'bg-sage/60 text-muted hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="skill-tab-pill"
                      className="absolute inset-0 rounded-full bg-accent"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((skill) => (
              <motion.article
                layout
                key={skill._id}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28 }}
                className="group rounded-2xl border border-ink/[0.07] bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/30 hover:shadow-card"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage text-accent transition-colors group-hover:bg-accent group-hover:text-white">
                    <DynamicIcon name={skill.icon} className="h-5 w-5" alt={skill.name} />
                  </div>
                  <span className="rounded-full bg-sage/70 px-2.5 py-1 font-mono text-[10px] font-medium text-accent-soft">
                    {skill.category}
                  </span>
                </div>

                <h3 className="mt-5 text-base font-semibold text-ink">{skill.name}</h3>
                {skill.description && (
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {skill.description}
                  </p>
                )}

                {typeof skill.proficiency === 'number' && skill.proficiency > 0 && (
                  <div className="mt-5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-sage">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.proficiency}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="h-full rounded-full bg-accent/85"
                      />
                    </div>
                  </div>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
