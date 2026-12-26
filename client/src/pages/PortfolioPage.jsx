import { useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { apiRequest, applyThemeColors } from '../api/client';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

export default function PortfolioPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState('home');

  const fetchPortfolio = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await apiRequest('/portfolio');
      setData(payload);

      if (payload?.settings?.siteTitle) {
        document.title = payload.settings.siteTitle;
      }
      if (payload?.settings?.metaDescription) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', payload.settings.metaDescription);
      }
      if (payload?.settings?.themeColors) {
        applyThemeColors(payload.settings.themeColors);
      }
    } catch (err) {
      setError(err.message || 'Unable to load portfolio data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();

    // Track visit once per browser session to avoid double-counting reloads
    const visitKey = 'vamshi_portfolio_visited';
    if (!sessionStorage.getItem(visitKey)) {
      sessionStorage.setItem(visitKey, '1');
      apiRequest('/analytics/visit', { method: 'POST' }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (!data) return undefined;
    const ids = ['home', 'about', 'skills', 'projects', 'contact'];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [data]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="flex flex-col items-center gap-3 text-sm text-muted">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
          <span>Loading portfolio...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-6 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Unable to reach the portfolio API</h1>
        <p className="max-w-md text-sm text-muted">{error}</p>
        <button type="button" onClick={fetchPortfolio} className="btn-primary">
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  const { profile, skills, skillCategories, projects, socialLinks, settings } = data;
  const accentColor = settings?.themeColors?.accent || '#1E5631';

  return (
    <div className="min-h-screen bg-bg text-ink">
      <Navbar settings={settings} activeSection={activeSection} />
      <main>
        <Hero profile={profile} socialLinks={socialLinks} accentColor={accentColor} />
        <About profile={profile} />
        <Skills skills={skills} categories={skillCategories} />
        <Projects projects={projects} />
        <Contact profile={profile} socialLinks={socialLinks} />
      </main>
      <Footer profile={profile} settings={settings} socialLinks={socialLinks} />
    </div>
  );
}
