import React, { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  GraduationCap,
  Heart,
  Languages,
  Lightbulb,
  Menu,
  MessageCircle,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Video,
  X,
  Zap,
  Globe,
  Target,
  Clock,
  UserRound,
  Monitor,
} from "lucide-react";

import "./LandingPage.css";

const categories = [
  {
    name: "Programming",
    description: "Build your technical skills",
    icon: Code2,
    color: "purple",
    skills: "120+ skills",
  },
  {
    name: "Design",
    description: "Bring creative ideas to life",
    icon: Palette,
    color: "pink",
    skills: "85+ skills",
  },
  {
    name: "Languages",
    description: "Learn a new language",
    icon: Languages,
    color: "orange",
    skills: "60+ skills",
  },
  {
    name: "Business",
    description: "Grow your professional skills",
    icon: BriefcaseBusiness,
    color: "blue",
    skills: "70+ skills",
  },
  {
    name: "Technology",
    description: "Explore emerging technologies",
    icon: Cpu,
    color: "green",
    skills: "95+ skills",
  },
  {
    name: "Personal Growth",
    description: "Improve yourself every day",
    icon: Lightbulb,
    color: "yellow",
    skills: "50+ skills",
  },
];

const members = [
  {
    name: "Alex Morgan",
    role: "UI/UX Designer",
    teaches: "Figma, UI Design",
    learns: "React.js",
    initials: "AM",
    color: "purple",
    rating: "4.9",
  },
  {
    name: "Sophia Chen",
    role: "Frontend Developer",
    teaches: "React, JavaScript",
    learns: "Product Design",
    initials: "SC",
    color: "pink",
    rating: "5.0",
  },
  {
    name: "Daniel Kim",
    role: "Digital Marketer",
    teaches: "SEO, Marketing",
    learns: "Python",
    initials: "DK",
    color: "blue",
    rating: "4.8",
  },
];

const features = [
  {
    icon: Target,
    title: "Smart Skill Matching",
    description:
      "Find people whose teaching skills match exactly what you want to learn.",
  },
  {
    icon: MessageCircle,
    title: "Real-time Chat",
    description:
      "Connect with your learning partners and discuss your goals instantly.",
  },
  {
    icon: Video,
    title: "Video Meetings",
    description:
      "Learn face-to-face through online sessions with your exchange partner.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Community",
    description:
      "Build meaningful connections in a supportive learning environment.",
  },
  {
    icon: Clock,
    title: "Flexible Scheduling",
    description:
      "Arrange sessions that fit your availability and learning pace.",
  },
  {
    icon: Globe,
    title: "Learn Without Limits",
    description:
      "Connect with people from different backgrounds and locations.",
  },
];

const testimonials = [
  {
    quote:
      "I wanted to learn UI design, and I found someone who taught me Figma in exchange for React lessons. It's a brilliant concept!",
    name: "Emily Johnson",
    role: "Frontend Developer",
    initials: "EJ",
  },
  {
    quote:
      "SkillSwap helped me connect with people who share my passion for learning. I've gained skills and friendships.",
    name: "Michael Brown",
    role: "Product Designer",
    initials: "MB",
  },
  {
    quote:
      "The matching feature made finding the right learning partner incredibly easy. Learning has never been this collaborative.",
    name: "Olivia Davis",
    role: "Marketing Specialist",
    initials: "OD",
  },
];

const faqs = [
  {
    question: "What is SkillSwap?",
    answer:
      "SkillSwap is a platform where people exchange knowledge. You can teach skills you already know and learn new skills from other members.",
  },
  {
    question: "Is SkillSwap free to use?",
    answer:
      "SkillSwap is designed around skill exchange rather than traditional paid tutoring. You can connect with other learners and arrange exchanges.",
  },
  {
    question: "How does skill matching work?",
    answer:
      "Add the skills you can teach and the skills you want to learn. SkillSwap uses this information to recommend people with complementary learning goals.",
  },
  {
    question: "Can I schedule online sessions?",
    answer:
      "Yes. You can coordinate sessions with your exchange partners and use the meeting features available in the application.",
  },
  {
    question: "Do I need to be an expert to teach?",
    answer:
      "No. You can share skills at the level you are comfortable teaching. Be clear about your experience so partners can choose a suitable match.",
  },
];

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState(0);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="lp-page">
      {/* NAVBAR */}
      <header className="lp-navbar">
        <div className="lp-nav-container">
          <a href="/" className="lp-logo" onClick={closeMenu}>
            <span className="lp-logo-icon">
              <Sparkles size={22} />
            </span>
            <span>
              Skill<span> Exchanger</span>
            </span>
          </a>

          <button
            className="lp-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <nav className={`lp-nav-links ${menuOpen ? "lp-nav-open" : ""}`}>
            <a href="#how-it-works" onClick={closeMenu}>
              How it works
            </a>
            <a href="#categories" onClick={closeMenu}>
              Explore skills
            </a>
            <a href="#community" onClick={closeMenu}>
              Community
            </a>
            <a href="#features" onClick={closeMenu}>
              Features
            </a>
            <a href="#faq" onClick={closeMenu}>
              FAQ
            </a>
            <div className="lp-nav-actions">
              <a href="/signin" className="lp-login" onClick={closeMenu}>
                Log in
              </a>
              <a
                href="/signup"
                className="lp-btn lp-btn-primary lp-nav-cta"
                onClick={closeMenu}
              >
                Get started <ArrowUpRight size={16} />
              </a>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="lp-hero">
          <div className="lp-hero-bg lp-hero-bg-one" />
          <div className="lp-hero-bg lp-hero-bg-two" />

          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-content">
              <div className="lp-eyebrow">
                <span className="lp-eyebrow-dot" />
                LEARN TOGETHER. GROW TOGETHER.
              </div>

              <h1>
                Your skills are
                <span className="lp-gradient-text"> worth sharing.</span>
              </h1>

              <p className="lp-hero-description">
                Exchange knowledge, discover new passions, and connect with
                people who can teach you something amazing. No money needed —
                just skills and curiosity.
              </p>

              <div className="lp-hero-buttons">
                <a
                  href="/signup"
                  className="lp-btn lp-btn-primary lp-btn-large"
                >
                  Start exchanging <ArrowRight size={18} />
                </a>
                <a
                  href="#how-it-works"
                  className="lp-btn lp-btn-outline lp-btn-large"
                >
                  <span className="lp-play-icon">▶</span> See how it works
                </a>
              </div>

              <div className="lp-hero-social">
                <div className="lp-avatar-stack">
                  <span className="lp-mini-avatar avatar-purple">A</span>
                  <span className="lp-mini-avatar avatar-pink">S</span>
                  <span className="lp-mini-avatar avatar-blue">M</span>
                  <span className="lp-mini-avatar avatar-orange">J</span>
                </div>
                <div>
                  <div className="lp-social-stars">
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                  </div>
                  <p>Loved by curious learners everywhere</p>
                </div>
              </div>
            </div>

            <div className="lp-hero-visual">
              <div className="lp-hero-orbit lp-orbit-one" />
              <div className="lp-hero-orbit lp-orbit-two" />

              <div className="lp-hero-card lp-hero-main-card">
                <div className="lp-hero-card-top">
                  <span className="lp-online-indicator" />
                  <span>Perfect match found!</span>
                  <Sparkles size={18} />
                </div>

                <div className="lp-match-people">
                  <div className="lp-match-person">
                    <div className="lp-large-avatar avatar-purple">A</div>
                    <strong>Alex Morgan</strong>
                    <span>UI/UX Designer</span>
                    <small>Can teach Figma</small>
                  </div>

                  <div className="lp-match-center">
                    <div className="lp-match-arrow">
                      <ArrowRight size={22} />
                    </div>
                    <span>Skill exchange</span>
                  </div>

                  <div className="lp-match-person">
                    <div className="lp-large-avatar avatar-pink">S</div>
                    <strong>Sophia Chen</strong>
                    <span>Frontend Developer</span>
                    <small>Can teach React</small>
                  </div>
                </div>

                <div className="lp-match-percentage">
                  <div>
                    <span>Compatibility score</span>
                    <strong>96%</strong>
                  </div>
                  <div className="lp-progress-track">
                    <div className="lp-progress-fill" />
                  </div>
                </div>
              </div>

              <div className="lp-floating-card lp-floating-top">
                <span className="lp-floating-icon">
                  <Zap size={18} />
                </span>
                <div>
                  <strong>Smart matching</strong>
                  <small>Find your perfect partner</small>
                </div>
              </div>

              <div className="lp-floating-card lp-floating-bottom">
                <span className="lp-floating-icon lp-floating-green">
                  <Check size={18} />
                </span>
                <div>
                  <strong>Knowledge shared!</strong>
                  <small>Another successful exchange</small>
                </div>
              </div>

              <div className="lp-hero-decoration lp-decoration-one">
                <Sparkles size={25} />
              </div>
              <div className="lp-hero-decoration lp-decoration-two">
                <Star size={20} />
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="lp-stats">
          <div className="lp-container lp-stats-grid">
            <div className="lp-stat-item">
              <strong>
                10K<span>+</span>
              </strong>
              <p>Active learners</p>
            </div>
            <div className="lp-stat-item">
              <strong>
                500<span>+</span>
              </strong>
              <p>Skills to explore</p>
            </div>
            <div className="lp-stat-item">
              <strong>
                25K<span>+</span>
              </strong>
              <p>Skills exchanged</p>
            </div>
            <div className="lp-stat-item">
              <strong>
                95<span>%</span>
              </strong>
              <p>Happy connections</p>
            </div>
          </div>
          <p className="lp-stat-note">Illustrative community statistics</p>
        </section>

        {/* HOW IT WORKS */}
        <section className="lp-section lp-how" id="how-it-works">
          <div className="lp-container">
            <div className="lp-section-heading">
              <span className="lp-section-label">SIMPLE PROCESS</span>
              <h2>
                Learn something new in{" "}
                <span className="lp-gradient-text">3 easy steps.</span>
              </h2>
              <p>
                Sharing what you know has never been easier. Get started in
                minutes.
              </p>
            </div>

            <div className="lp-steps-grid">
              <div className="lp-step-card">
                <div className="lp-step-number">01</div>
                <div className="lp-step-icon step-purple">
                  <UserRound size={27} />
                </div>
                <h3>Create your profile</h3>
                <p>
                  Tell the community what you know, what you love, and what you
                  want to learn.
                </p>
                <span className="lp-step-link">
                  Showcase your skills <ArrowRight size={15} />
                </span>
              </div>

              <div className="lp-step-connector">
                <ArrowRight size={24} />
              </div>

              <div className="lp-step-card">
                <div className="lp-step-number">02</div>
                <div className="lp-step-icon step-pink">
                  <Search size={27} />
                </div>
                <h3>Find your match</h3>
                <p>
                  Discover people with complementary skills and connect with
                  your ideal learning partner.
                </p>
                <span className="lp-step-link">
                  Discover people <ArrowRight size={15} />
                </span>
              </div>

              <div className="lp-step-connector">
                <ArrowRight size={24} />
              </div>

              <div className="lp-step-card">
                <div className="lp-step-number">03</div>
                <div className="lp-step-icon step-blue">
                  <GraduationCap size={27} />
                </div>
                <h3>Exchange and grow</h3>
                <p>
                  Schedule sessions, share knowledge, and grow together through
                  mutual learning.
                </p>
                <span className="lp-step-link">
                  Start learning <ArrowRight size={15} />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="lp-section lp-categories" id="categories">
          <div className="lp-container">
            <div className="lp-section-heading lp-heading-row">
              <div>
                <span className="lp-section-label">EXPLORE POSSIBILITIES</span>
                <h2>
                  What would you like to{" "}
                  <span className="lp-gradient-text">learn?</span>
                </h2>
                <p>
                  From creative pursuits to technical expertise, find your next
                  skill.
                </p>
              </div>
              <a href="/discover-skills" className="lp-text-link">
                Explore all skills <ArrowUpRight size={17} />
              </a>
            </div>

            <div className="lp-category-grid">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <a
                    href="/discover-skills"
                    className="lp-category-card"
                    key={category.name}
                  >
                    <div className={`lp-category-icon ${category.color}`}>
                      <Icon size={25} />
                    </div>
                    <h3>{category.name}</h3>
                    <p>{category.description}</p>
                    <div className="lp-category-bottom">
                      <span>{category.skills}</span>
                      <ArrowUpRight size={17} />
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* COMMUNITY */}
        <section className="lp-section lp-community" id="community">
          <div className="lp-container">
            <div className="lp-section-heading">
              <span className="lp-section-label">MEET YOUR COMMUNITY</span>
              <h2>
                People make the{" "}
                <span className="lp-gradient-text">difference.</span>
              </h2>
              <p>
                Meet curious minds ready to share what they know and learn from
                you.
              </p>
            </div>

            <div className="lp-member-grid">
              {members.map((member) => (
                <article className="lp-member-card" key={member.name}>
                  <div className="lp-member-top">
                    <div className={`lp-member-avatar ${member.color}`}>
                      {member.initials}
                    </div>
                    <span className="lp-member-rating">
                      <Star size={14} fill="currentColor" /> {member.rating}
                    </span>
                  </div>
                  <h3>{member.name}</h3>
                  <p className="lp-member-role">{member.role}</p>
                  <div className="lp-member-skills">
                    <div>
                      <span>CAN TEACH</span>
                      <strong>{member.teaches}</strong>
                    </div>
                    <div>
                      <span>WANTS TO LEARN</span>
                      <strong>{member.learns}</strong>
                    </div>
                  </div>
                  <a href="/signup" className="lp-member-link">
                    Connect with {member.name.split(" ")[0]}{" "}
                    <ArrowRight size={15} />
                  </a>
                </article>
              ))}
            </div>

            <div className="lp-community-bottom">
              <a href="/signup" className="lp-btn lp-btn-outline">
                Meet the community <ArrowRight size={17} />
              </a>
            </div>
          </div>
        </section>

        {/* SMART MATCHING */}
        <section className="lp-section lp-matching">
          <div className="lp-container lp-matching-grid">
            <div className="lp-matching-content">
              <span className="lp-section-label">A SMARTER WAY TO CONNECT</span>
              <h2>
                Your perfect learning partner is{" "}
                <span className="lp-gradient-text">closer than you think.</span>
              </h2>
              <p>
                Our smart matching experience helps you discover people whose
                skills complement your learning goals. Spend less time searching
                and more time learning.
              </p>
              <ul className="lp-check-list">
                <li>
                  <Check size={17} /> Matches based on teach and learn skills
                </li>
                <li>
                  <Check size={17} /> Compatibility percentage
                </li>
                <li>
                  <Check size={17} /> Personalized partner recommendations
                </li>
                <li>
                  <Check size={17} /> Easy connection and exchange requests
                </li>
              </ul>
              <a href="/smart-matching" className="lp-btn lp-btn-primary">
                Discover your matches <ArrowRight size={17} />
              </a>
            </div>

            <div className="lp-matching-visual">
              <div className="lp-match-window">
                <div className="lp-window-header">
                  <div className="lp-window-dots">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span>Recommended matches</span>
                  <Sparkles size={17} />
                </div>
                <div className="lp-window-search">
                  <Search size={16} />
                  <span>Search learning partners...</span>
                </div>
                <div className="lp-recommendation">
                  <div className="lp-recommend-avatar avatar-purple">J</div>
                  <div className="lp-recommend-info">
                    <strong>Jordan Lee</strong>
                    <span>Python · Data Science</span>
                  </div>
                  <div className="lp-recommend-score">
                    <strong>98%</strong>
                    <small>Match</small>
                  </div>
                </div>
                <div className="lp-recommendation">
                  <div className="lp-recommend-avatar avatar-pink">M</div>
                  <div className="lp-recommend-info">
                    <strong>Maya Patel</strong>
                    <span>UI Design · Figma</span>
                  </div>
                  <div className="lp-recommend-score">
                    <strong>94%</strong>
                    <small>Match</small>
                  </div>
                </div>
                <div className="lp-recommendation">
                  <div className="lp-recommend-avatar avatar-blue">R</div>
                  <div className="lp-recommend-info">
                    <strong>Ryan Wilson</strong>
                    <span>JavaScript · React</span>
                  </div>
                  <div className="lp-recommend-score">
                    <strong>91%</strong>
                    <small>Match</small>
                  </div>
                </div>
                <div className="lp-window-footer">
                  <Sparkles size={15} /> Personalized for your learning goals
                </div>
              </div>
              <div className="lp-match-decoration">
                <Heart size={22} fill="currentColor" />
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="lp-section lp-features" id="features">
          <div className="lp-container">
            <div className="lp-section-heading">
              <span className="lp-section-label">MADE FOR LEARNING</span>
              <h2>
                Everything you need to{" "}
                <span className="lp-gradient-text">grow together.</span>
              </h2>
              <p>
                Tools that make exchanging knowledge simple, social, and
                effective.
              </p>
            </div>
            <div className="lp-features-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div className="lp-feature-card" key={feature.title}>
                    <div
                      className={`lp-feature-icon feature-color-${index + 1}`}
                    >
                      <Icon size={24} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="lp-section lp-testimonials">
          <div className="lp-container">
            <div className="lp-section-heading">
              <span className="lp-section-label">COMMUNITY STORIES</span>
              <h2>
                Real people.{" "}
                <span className="lp-gradient-text">Real growth.</span>
              </h2>
              <p>See how sharing skills can open doors to new opportunities.</p>
            </div>
            <div className="lp-testimonial-grid">
              {testimonials.map((item) => (
                <article className="lp-testimonial-card" key={item.name}>
                  <div className="lp-quote-mark">“</div>
                  <div className="lp-testimonial-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={15} fill="currentColor" />
                    ))}
                  </div>
                  <p className="lp-quote-text">{item.quote}</p>
                  <div className="lp-testimonial-user">
                    <div className="lp-testimonial-avatar">{item.initials}</div>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.role}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="lp-testimonial-note">
              Sample testimonials for demonstration.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="lp-section lp-faq" id="faq">
          <div className="lp-container lp-faq-grid">
            <div className="lp-faq-intro">
              <span className="lp-section-label">GOT QUESTIONS?</span>
              <h2>
                Frequently asked{" "}
                <span className="lp-gradient-text">questions.</span>
              </h2>
              <p>
                Everything you need to know before starting your skill exchange
                journey.
              </p>
              <div className="lp-faq-help">
                <MessageCircle size={21} />
                <div>
                  <strong>Still have questions?</strong>
                  <span>We are here to help.</span>
                </div>
                <a href="mailto:support@skillswap.com">
                  Contact us <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
            <div className="lp-faq-list">
              {faqs.map((faq, index) => (
                <div
                  className={`lp-faq-item ${activeFAQ === index ? "lp-faq-active" : ""}`}
                  key={faq.question}
                >
                  <button
                    className="lp-faq-question"
                    onClick={() =>
                      setActiveFAQ(activeFAQ === index ? -1 : index)
                    }
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={19} />
                  </button>
                  {activeFAQ === index && (
                    <p className="lp-faq-answer">{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="lp-cta">
          <div className="lp-cta-decoration lp-cta-decoration-one" />
          <div className="lp-cta-decoration lp-cta-decoration-two" />
          <div className="lp-container lp-cta-content">
            <span className="lp-cta-label">
              <Sparkles size={16} /> YOUR NEXT CHAPTER STARTS HERE
            </span>
            <h2>
              Know something.
              <br />
              Learn something. <span>Share everything.</span>
            </h2>
            <p>
              Join a community where everyone has something to teach and
              something to learn.
            </p>
            <a href="/signup" className="lp-btn lp-btn-white lp-btn-large">
              Join SkillSwap today <ArrowRight size={18} />
            </a>
            <div className="lp-cta-note">
              <Check size={15} /> Create your profile and start connecting
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-main">
            <div className="lp-footer-brand">
              <a href="/" className="lp-logo lp-footer-logo">
                <span className="lp-logo-icon">
                  <Sparkles size={22} />
                </span>
                <span>
                  Skill<span>Swap</span>
                </span>
              </a>
              <p>Share what you know. Learn what you love. Grow together.</p>
              <div className="lp-social-links">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                >
                  <Code2 size={18} />
                </a>
                <a href="mailto:hello@skillswap.com" aria-label="Email">
                  <MessageCircle size={18} />
                </a>
              </div>
            </div>

            <div className="lp-footer-column">
              <h4>Explore</h4>
              <a href="/discover-skills">Discover skills</a>
              <a href="/smart-matching">Smart matching</a>
              <a href="/community">Community</a>
            </div>
            <div className="lp-footer-column">
              <h4>Platform</h4>
              <a href="#how-it-works">How it works</a>
              <a href="#features">Features</a>
              <a href="/signup">Get started</a>
            </div>
            <div className="lp-footer-column">
              <h4>Support</h4>
              <a href="#faq">FAQs</a>
              <a href="mailto:support@skillswap.com">Contact us</a>
              <a href="/privacy">Privacy policy</a>
            </div>
          </div>

          <div className="lp-footer-bottom">
            <p>© {new Date().getFullYear()} SkillSwap. All rights reserved.</p>
            <p>
              Built for curious minds <Heart size={14} fill="currentColor" />
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
