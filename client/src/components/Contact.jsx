import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, CheckCircle2, Loader2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { DynamicIcon } from '../utils/icons';

const INITIAL_FORM = { name: '', email: '', subject: '', message: '' };

export default function Contact({ profile, socialLinks = [] }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please write at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await apiRequest('/contact', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim() || 'Portfolio Inquiry',
          message: form.message.trim(),
        },
      });
      setStatus({ type: 'success', message: res.message || 'Message sent successfully!' });
      setForm(INITIAL_FORM);
      setErrors({});
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Unable to send message right now.' });
    } finally {
      setSubmitting(false);
    }
  };

  const onChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <section id="contact" className="bg-bg py-20 sm:py-28">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Info */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <span className="section-eyebrow">Contact</span>
            <h2 className="section-heading">Let&apos;s build something meaningful.</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Open to internships, full-stack collaborations, freelance work, and conversations about clean software design.
            </p>

            <div className="mt-8 space-y-3.5">
              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-4 rounded-2xl border border-ink/[0.06] bg-surface px-4 py-3.5 transition hover:border-accent/30 hover:shadow-soft"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-accent">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Email</p>
                    <p className="truncate text-sm font-medium text-ink">{profile.email}</p>
                  </div>
                </a>
              )}

              {profile?.phone && (
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-4 rounded-2xl border border-ink/[0.06] bg-surface px-4 py-3.5 transition hover:border-accent/30 hover:shadow-soft"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-accent">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Phone</p>
                    <p className="text-sm font-medium text-ink">{profile.phone}</p>
                  </div>
                </a>
              )}

              {profile?.location && (
                <div className="flex items-center gap-4 rounded-2xl border border-ink/[0.06] bg-surface px-4 py-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage text-accent">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Location</p>
                    <p className="text-sm font-medium text-ink">{profile.location}</p>
                  </div>
                </div>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-8">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Connect</p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {socialLinks.map((social) => (
                    <a
                      key={social._id}
                      href={social.url}
                      target={social.url.startsWith('http') ? '_blank' : undefined}
                      rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-surface px-3.5 py-2 text-xs font-medium text-ink transition hover:border-accent/40 hover:bg-sage/60 hover:text-accent"
                    >
                      <DynamicIcon name={social.icon} className="h-3.5 w-3.5" alt={social.platform} />
                      <span>{social.platform}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-3xl border border-ink/[0.07] bg-surface p-6 shadow-card sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-ink">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={onChange('name')}
                    placeholder="Your name"
                    className={`input-field ${errors.name ? 'border-red-400 focus:border-red-500' : ''}`}
                    required
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-ink">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={onChange('email')}
                    placeholder="you@example.com"
                    className={`input-field ${errors.email ? 'border-red-400 focus:border-red-500' : ''}`}
                    required
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-semibold text-ink">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={onChange('subject')}
                  placeholder="Project collaboration, internship, or inquiry"
                  className="input-field"
                />
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-ink">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={onChange('message')}
                  placeholder="Tell me a bit about your project or idea..."
                  className={`input-field resize-none ${errors.message ? 'border-red-400 focus:border-red-500' : ''}`}
                  required
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
              </div>

              {status.message && (
                <div
                  className={`mt-5 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm ${
                    status.type === 'success'
                      ? 'bg-sage text-accent'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {status.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                  <span>{status.message}</span>
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full sm:w-auto">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
