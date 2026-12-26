import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, Star } from 'lucide-react';

export default function Projects({ projects = [] }) {
  const [filter, setFilter] = useState('all');

  const hasNonFeatured = useMemo(
    () => projects.some((p) => p.featured) && projects.some((p) => !p.featured),
    [projects]
  );

  const visibleProjects = useMemo(() => {
    if (filter === 'featured') return projects.filter((p) => p.featured);
    return projects;
  }, [projects, filter]);

  if (projects.length === 0) return null;

  return (
    <section id="projects" className="bg-sage/45 py-20 sm:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
          >
            <span className="section-eyebrow">Projects</span>
            <h2 className="section-heading">Featured work.</h2>
          </motion.div>

          {hasNonFeatured && (
            <div className="inline-flex rounded-full bg-surface p-1 shadow-soft">
              {[
                { key: 'all', label: 'All Projects' },
                { key: 'featured', label: 'Featured' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilter(opt.key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                    filter === opt.key
                      ? 'bg-accent text-white'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <motion.div layout className="mt-12 grid gap-8 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, idx) => (
              <motion.article
                layout
                key={project._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="group flex flex-col overflow-hidden rounded-3xl border border-ink/[0.07] bg-surface shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-sage/60">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-medium text-muted">
                      {project.category || 'Project Preview'}
                    </div>
                  )}

                  {project.featured && (
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-semibold text-accent shadow-sm backdrop-blur">
                      <Star className="h-3 w-3 fill-accent text-accent" />
                      Featured
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-sage px-3 py-1 font-mono text-[11px] font-medium text-accent">
                      {project.category}
                    </span>
                    <span className="font-mono text-xs text-muted">{project.year}</span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-ink">{project.title}</h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">
                    {project.description}
                  </p>

                  {project.technologies?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-ink/[0.07] bg-bg px-2.5 py-1 text-xs font-medium text-ink/80"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {(project.liveDemoUrl || project.githubUrl) && (
                    <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink/[0.06] pt-5">
                      {project.liveDemoUrl && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold text-ink transition hover:border-accent/40 hover:bg-sage/60 hover:text-accent"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Source Code</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
