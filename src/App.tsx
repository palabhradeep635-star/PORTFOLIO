import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Github, Linkedin, Mail, Menu, X, ExternalLink, Award, Code2, Cpu, BrainCircuit, ArrowRight, Download, MapPin } from 'lucide-react';
import { PROFILE, EDUCATION, SKILLS } from './constants';
import { downloadResumePDF } from './utils/generateResumePDF';

const work = [
  {
    id: 'plant',
    number: '01',
    category: 'Computer vision / Deep learning',
    name: 'Plant Disease Detection',
    description: 'A transfer-learning pipeline for classifying plant leaf diseases. Built around the PlantVillage dataset, with 54,306 images spanning 38 classes and a focus on evaluation and generalization.',
    tags: ['PyTorch', 'EfficientNet-B3', 'Python'],
    status: 'Research & development',
    link: PROFILE.actualGithub,
    art: 'leaf',
  },
  {
    id: 'pace',
    number: '02',
    category: 'Full-stack / Developer tools',
    name: 'PACE Learning Platform',
    description: 'A multi-user learning dashboard that brings coding practice, progress heatmaps, competitive programming, and peer insights into a single place.',
    tags: ['React', 'PostgreSQL', 'Supabase'],
    status: 'In development',
    link: PROFILE.actualGithub,
    art: 'heatmap',
  },
  {
    id: 'aogiri',
    number: '03',
    category: 'Robotics / Edge AI',
    name: 'AOGIRI',
    description: 'An autonomous search-and-rescue drone concept exploring computer vision, edge inference, navigation, and mission-aware robotics architecture.',
    tags: ['ROS 2', 'PX4', 'Computer Vision'],
    status: 'Concept & system design',
    link: PROFILE.actualGithub,
    art: 'drone',
  },
  {
    id: 'aquasense',
    number: '04',
    category: 'Embedded systems / IoT',
    name: 'AquaSense',
    description: 'An ESP32-based water-level monitoring prototype with sensor calibration, configurable warning thresholds, and cloud telemetry.',
    tags: ['ESP32', 'Embedded C++', 'Ubidots'],
    status: 'Hardware prototype',
    link: PROFILE.actualGithub,
    art: 'waves',
  },
] as const;

function ProjectArt({ type }: { type: string }) {
  if (type === 'heatmap') return <div className="artboard art-heatmap" aria-hidden="true">
    <div className="heatmap-title"><span>PACE / ACTIVITY</span><span>35 DAYS</span></div>
    <div className="heatmap-cells">{Array.from({length: 140}, (_, i) => <span key={i} className={'heat-' + ((i * 17 + Math.floor(i / 9)) % 6)} />)}</div>
    <div className="heatmap-foot">BUILD CONSISTENCY. MEASURE PROGRESS.</div>
  </div>;
  if (type === 'leaf') return <div className="artboard art-leaf" aria-hidden="true">
    <div className="art-mini-label">COMPUTER VISION / 001</div>
    <svg viewBox="0 0 480 250" className="leaf-svg">
      <defs><linearGradient id="leafFill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a9cb72"/><stop offset="1" stopColor="#345c43"/></linearGradient></defs>
      <path d="M160 205 C87 154 129 63 328 39 C315 175 244 219 160 205Z" fill="url(#leafFill)" stroke="#a0c87d" strokeWidth="2"/>
      <path d="M154 220 L302 65 M206 171 L167 111 M236 139 L280 151 M254 121 L234 73" fill="none" stroke="#d4f6a6" strokeWidth="2" opacity=".75"/>
      <rect x="110" y="25" width="249" height="208" rx="4" fill="none" stroke="#c4f086" strokeWidth="1.5" strokeDasharray="7 6"/>
      <path d="M110 45 V25 H130 M339 25 H359 V45 M110 213 V233 H130 M339 233 H359 V213" fill="none" stroke="#c4f086" strokeWidth="3"/>
    </svg>
    <div className="art-stat"><span>CLASSIFICATION PIPELINE</span><strong>38 CLASSES</strong></div>
  </div>;
  if (type === 'drone') return <div className="artboard art-drone" aria-hidden="true">
    <div className="art-mini-label">AOGIRI / SEARCH & RESCUE</div>
    <svg viewBox="0 0 480 250" className="drone-svg" fill="none" stroke="currentColor">
      <g strokeWidth="3"><path d="M171 74 L309 177 M309 74 L171 177"/><rect x="218" y="96" width="44" height="58" rx="12" fill="#273438"/><circle cx="171" cy="74" r="29"/><circle cx="309" cy="74" r="29"/><circle cx="171" cy="177" r="29"/><circle cx="309" cy="177" r="29"/></g>
      <g stroke="#c4f086" strokeWidth="2"><circle cx="171" cy="74" r="7"/><circle cx="309" cy="74" r="7"/><circle cx="171" cy="177" r="7"/><circle cx="309" cy="177" r="7"/><path d="M240 14 V47 M224 30 H256 M240 204 V237 M224 220 H256"/></g>
    </svg>
    <div className="art-stat"><span>MISSION SYSTEM</span><strong>EDGE INTELLIGENCE</strong></div>
  </div>;
  return <div className="artboard art-waves" aria-hidden="true">
    <div className="art-mini-label">AQUASENSE / REAL-TIME TELEMETRY</div>
    <svg viewBox="0 0 480 250" className="wave-svg">
      <path d="M-20 132 Q40 88 100 132 T220 132 T340 132 T460 132 T580 132 V270 H-20 Z" fill="#6e9dab" opacity=".17"/>
      <path d="M-20 157 Q40 112 100 157 T220 157 T340 157 T460 157 T580 157 V270 H-20 Z" fill="#76b7bd" opacity=".25"/>
      <path d="M-20 183 Q40 145 100 183 T220 183 T340 183 T460 183 T580 183 V270 H-20 Z" fill="#82c9d0" opacity=".38"/>
      <path d="M65 66 H415 M65 92 H415" stroke="#9dc7ce" strokeWidth="1" strokeDasharray="4 6" opacity=".5"/>
    </svg>
    <div className="art-stat"><span>LIVE LEVEL MONITORING</span><strong>ESP32 / IOT</strong></div>
  </div>;
}

function SectionHeader({ eyebrow, title, aside }: { eyebrow: string; title: string; aside?: string }) {
  return <div className="section-heading">
    <div><p className="eyebrow"><span className="mini-dot" />{eyebrow}</p><h2>{title}</h2></div>
    {aside && <p className="section-aside">{aside}</p>}
  </div>;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const filters = ['All', 'AI / ML', 'Software', 'Hardware'];
  const visibleWork = work.filter((p) => activeTab === 'All' || (activeTab === 'AI / ML' ? ['plant','aogiri'].includes(p.id) : activeTab === 'Software' ? p.id === 'pace' : p.id === 'aquasense'));

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>('.reveal');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { rootMargin: '0px 0px -45px 0px', threshold: .08 });
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [activeTab]);

  const navLinks = [
    {name:'Work', href:'#work'},
    {name:'About', href:'#about'},
    {name:'Skills', href:'#skills'},
    {name:'Contact', href:'#contact'}
  ];

  return <div className="site">
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="shell nav-wrap">
        <a href="#top" aria-label="Abhradeep Pal — home" className="wordmark">AP<span>.</span><small>ENGINEERING / 2026</small></a>
        <nav className={menuOpen ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
          {navLinks.map(link => <a key={link.name} href={link.href} onClick={() => setMenuOpen(false)}>{link.name}</a>)}
          <a className="nav-cta" href={`mailto:${PROFILE.email}`} onClick={() => setMenuOpen(false)}>Let's talk <ArrowUpRight size={15}/></a>
        </nav>
        <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>

    <main id="main">
      <section className="hero shell" id="top" aria-labelledby="hero-heading">
        <div className="hero-content">
          <div className="hero-topline"><span className="live-dot"/> AI / ML · SOFTWARE · EMBEDDED SYSTEMS <span className="hero-year">© 2026</span></div>
          <p className="hero-kicker">Hi, I'm Abhradeep Pal.</p>
          <h1 id="hero-heading">Building <em>intelligent</em><br/>systems for the<br/><span>real world.</span></h1>
          <div className="hero-lower"><p>Computer Science (AI & ML) undergraduate at Chandigarh University. I work across machine learning, software, and physical computing — turning ideas into systems you can test and use.</p>
            <div className="hero-actions"><a className="btn btn-primary" href="#work">Explore my work <ArrowUpRight size={18}/></a><button type="button" className="btn btn-secondary" onClick={() => downloadResumePDF()}>Download résumé <Download size={17}/></button></div>
          </div>
        </div>
        <div className="hero-bottom"><span><MapPin size={13}/> Based in India · Building everywhere</span><a href="#work">Scroll to explore <ArrowDownRight size={17}/></a></div>
      </section>

      <section id="work" className="section-work section-block">
        <div className="shell">
          <SectionHeader eyebrow="01 / SELECTED WORK" title="Work that speaks for itself." aside="From neural networks to embedded sensors — a selection of things I'm building."/>
          <div className="filters" aria-label="Filter projects">{filters.map(filter => <button key={filter} type="button" className={activeTab === filter ? 'filter active' : 'filter'} aria-pressed={activeTab === filter} onClick={() => setActiveTab(filter)}>{filter}</button>)}</div>
          <div className="project-grid">{visibleWork.map((project) => <article className="project-card reveal" key={project.id}>
            <ProjectArt type={project.art}/>
            <div className="project-body">
              <div className="project-upper"><span>{project.number} / {project.category}</span><a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`Explore code for ${project.name} on GitHub`}><ArrowUpRight size={21}/></a></div>
              <h3>{project.name}</h3><p>{project.description}</p>
              <div className="project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
              <div className="project-status"><span className="status-dot" />{project.status}</div>
            </div>
          </article>)}</div>
          <a href={PROFILE.actualGithub} className="more-work" target="_blank" rel="noopener noreferrer">View more on GitHub <ArrowUpRight size={18}/></a>
        </div>
      </section>

      <section id="about" className="section-about section-block">
        <div className="shell about-grid">
          <div className="about-heading"><p className="eyebrow"><span className="mini-dot"/>02 / THE PERSON</p><h2>Curiosity<br/>with a <em>purpose.</em></h2></div>
          <div className="about-copy reveal"><p className="about-lead">I like working at the boundary where software meets the physical world.</p><p>I'm studying Computer Science with a specialization in Artificial Intelligence & Machine Learning at Chandigarh University. My interests range from computer vision models to full-stack applications and microcontroller-based systems.</p><p>I care about clean implementations, measurable outcomes, and understanding the engineering trade-offs — not just getting a demo to run.</p>
            <div className="about-facts"><div><span>2025 — 2029</span><strong>B.E. Computer Science (AI & ML)</strong></div><div><span>CHANDIGARH UNIVERSITY</span><strong>Mohali, Punjab, India</strong></div><div><span>MICROSOFT CERTIFIED</span><strong>Azure Fundamentals · AZ-900</strong></div></div>
          </div>
        </div>
      </section>

      <section id="skills" className="section-skills section-block"><div className="shell">
        <SectionHeader eyebrow="03 / TECHNICAL TOOLKIT" title="Tools of the trade." aside="Technologies I use to explore, prototype and build."/>
        <div className="skills-grid">
          <div className="skill-panel"><div className="skill-icon"><BrainCircuit size={22}/></div><span className="skill-number">01</span><h3>AI & Machine Learning</h3><p>Python, PyTorch, TensorFlow, EfficientNet, computer vision, OpenCV, transfer learning.</p></div>
          <div className="skill-panel"><div className="skill-icon"><Code2 size={22}/></div><span className="skill-number">02</span><h3>Software Engineering</h3><p>C++, Java, React, TypeScript, SQL, PostgreSQL, Git, data structures and algorithms.</p></div>
          <div className="skill-panel"><div className="skill-icon"><Cpu size={22}/></div><span className="skill-number">03</span><h3>Embedded & IoT</h3><p>ESP32, Arduino, embedded C++, sensors, I²C, SPI, cloud telemetry and prototyping.</p></div>
        </div>
      </div></section>

      <section className="section-credentials section-block"><div className="shell credentials-grid"><div><p className="eyebrow"><span className="mini-dot"/>04 / QUALIFICATIONS</p><h2>Still learning.<br/><span>Always building.</span></h2></div><div className="credential-card"><Award size={24}/><div><span>CERTIFICATION / 2026</span><strong>Microsoft Certified: Azure Fundamentals</strong><p>AZ-900 · Cloud fundamentals and Azure services</p></div><ArrowUpRight size={20}/></div></div></section>

      <section id="contact" className="section-contact section-block"><div className="shell"><p className="eyebrow"><span className="mini-dot"/>05 / GET IN TOUCH</p><h2>Have something<br/><em>worth building?</em></h2><p>I'm open to meaningful collaborations, internships, and conversations about engineering.</p><a className="contact-email" href={`mailto:${PROFILE.email}`}>{PROFILE.email}<ArrowUpRight size={25}/></a><div className="contact-socials"><a href={PROFILE.actualGithub} target="_blank" rel="noopener noreferrer"><Github size={19}/> GitHub <ExternalLink size={14}/></a><a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={19}/> LinkedIn <ExternalLink size={14}/></a><a href={PROFILE.leetcode} target="_blank" rel="noopener noreferrer"><Code2 size={19}/> LeetCode <ExternalLink size={14}/></a></div></div></section>
    </main>

    <footer className="footer"><div className="shell footer-inner"><a href="#top" className="wordmark">AP<span>.</span></a><span>© {new Date().getFullYear()} Abhradeep Pal</span><span>Made to be fast, clear and useful.</span><a href="#top">Back to top ↑</a></div></footer>
  </div>;
}
