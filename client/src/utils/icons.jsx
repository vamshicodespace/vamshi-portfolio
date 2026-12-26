import {
  Atom,
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Figma,
  Flame,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Linkedin,
  Mail,
  Palette,
  Phone,
  Server,
  Shield,
  Smartphone,
  Terminal,
  Wrench,
  Youtube,
  Instagram,
  Github,
  Twitter,
  Send,
  Link as LinkIcon,
  Coffee,
  Boxes,
  Workflow,
} from 'lucide-react';

export const SKILL_ICON_OPTIONS = [
  { key: 'react', label: 'React', Icon: Atom },
  { key: 'html5', label: 'HTML5', Icon: FileCode2 },
  { key: 'css3', label: 'CSS3', Icon: Palette },
  { key: 'javascript', label: 'JavaScript', Icon: Braces },
  { key: 'typescript', label: 'TypeScript', Icon: Code2 },
  { key: 'nodejs', label: 'Node.js', Icon: Server },
  { key: 'express', label: 'Express', Icon: Workflow },
  { key: 'mongodb', label: 'MongoDB', Icon: Database },
  { key: 'python', label: 'Python', Icon: Terminal },
  { key: 'java', label: 'Java', Icon: Coffee },
  { key: 'github', label: 'GitHub', Icon: Github },
  { key: 'git', label: 'Git', Icon: GitBranch },
  { key: 'cloud', label: 'Cloud / AWS', Icon: Cloud },
  { key: 'docker', label: 'Docker', Icon: Boxes },
  { key: 'layout', label: 'UI / Layout', Icon: Layout },
  { key: 'mobile', label: 'Mobile', Icon: Smartphone },
  { key: 'ai', label: 'AI / ML', Icon: Cpu },
  { key: 'security', label: 'Security', Icon: Shield },
  { key: 'firebase', label: 'Firebase', Icon: Flame },
  { key: 'figma', label: 'Figma', Icon: Figma },
  { key: 'layers', label: 'Full Stack', Icon: Layers },
  { key: 'tools', label: 'Tools', Icon: Wrench },
  { key: 'code', label: 'Code', Icon: Code2 },
];

export const SOCIAL_ICON_OPTIONS = [
  { key: 'github', label: 'GitHub', Icon: Github },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'x', label: 'X / Twitter', Icon: Twitter },
  { key: 'mail', label: 'Email', Icon: Mail },
  { key: 'phone', label: 'Phone', Icon: Phone },
  { key: 'telegram', label: 'Telegram', Icon: Send },
  { key: 'globe', label: 'Website', Icon: Globe },
  { key: 'link', label: 'Custom Link', Icon: LinkIcon },
];

const ALL_ICON_MAP = new Map(
  [...SKILL_ICON_OPTIONS, ...SOCIAL_ICON_OPTIONS].map((item) => [item.key, item.Icon])
);

ALL_ICON_MAP.set('server', Server);
ALL_ICON_MAP.set('twitter', Twitter);
ALL_ICON_MAP.set('database', Database);

export function isImageIcon(icon) {
  if (!icon || typeof icon !== 'string') return false;
  return icon.startsWith('/') || icon.startsWith('http://') || icon.startsWith('https://');
}

export function DynamicIcon({ name, className = 'h-5 w-5', alt = 'icon' }) {
  if (isImageIcon(name)) {
    return (
      <img
        src={name}
        alt={alt}
        className={`${className} object-contain`}
        loading="lazy"
      />
    );
  }
  const normalized = String(name || 'code').toLowerCase().trim();
  const Icon = ALL_ICON_MAP.get(normalized) || Code2;
  return <Icon className={className} strokeWidth={1.75} />;
}
