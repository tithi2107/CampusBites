import { Link } from "react-router-dom";
import {
  UtensilsCrossed,
  Clock,
  QrCode,
  Boxes,
  BarChart3,
  Trash2,
  Heart,
} from "lucide-react";
import "../styles/landing.css";

const STUDENT_FEATURES = [
  { icon: UtensilsCrossed, text: "Browse the daily menu and add items to your cart" },
  { icon: Clock, text: "Pick a pickup slot so you never wait in the lunch line" },
  { icon: QrCode, text: "Get a unique token and show it at the counter" },
];

const STAFF_FEATURES = [
  { icon: Boxes, text: "Manage menu, stock and pickup slot capacity" },
  { icon: BarChart3, text: "Track daily sales and completed orders" },
  { icon: Trash2, text: "Log food wastage and keep an eye on no-shows" },
];

const TECH_STACK = [
  "React", "Vite", "React Router", "Axios", "FastAPI", "Python", "MongoDB", "JWT",
];

export default function LandingPage() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <span className="landing-emoji">🍽️</span> Canteen Food Saver
        </div>
        <div className="landing-nav-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#stack">Tech Stack</a>
          <Link to="/login" className="btn btn-secondary btn-sm">Log In</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
        </div>
      </nav>

      <header className="landing-hero">
        <p className="landing-tag">// a college mini-project 📚</p>
        <h1>
          No more canteen queues.<br />Just grab your food and go!
        </h1>
        <p className="landing-hero-sub">
          Pre-order your lunch, pick a pickup slot, and skip the line with a digital
          token &mdash; built to cut down food wastage at the campus canteen too.
        </p>
        <div className="landing-hero-actions">
          <Link to="/register" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-secondary">I already have an account</Link>
        </div>
        <div className="landing-hero-doodle" aria-hidden="true">🍱 🥤 🍔 🥗</div>
      </header>

      <section id="about" className="landing-section landing-about">
        <h2>About this project</h2>
        <div className="landing-about-grid">
          <div className="card landing-note">
            <p>
              Hey! 👋 This is <strong>Campus Food Ordering &amp; Canteen Operations
              System</strong>, a project built to solve a very real problem on
              campus &mdash; the lunch break queue is way too long. Students can
              pre-order food and pick it up with a token, and the canteen staff get a
              dashboard to manage everything from the kitchen side.
            </p>
            <p>
              Kept it simple on purpose: no online payments (pay at the counter), no
              fancy real-time sockets &mdash; just the core flow working end to end.
            </p>
            <p className="landing-signature">
              Built for a college course project 🎓
            </p>
          </div>
          <div className="card landing-stat-card">
            <div className="landing-stat">
              <span className="landing-stat-num">2</span>
              <span>user roles<br />(student &amp; staff)</span>
            </div>
            <div className="landing-stat">
              <span className="landing-stat-num">11+</span>
              <span>staff dashboard<br />screens</span>
            </div>
            <div className="landing-stat">
              <span className="landing-stat-num">0</span>
              <span>queues to<br />stand in 🎉</span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="landing-section">
        <h2>What it does</h2>
        <div className="landing-features-grid">
          <div className="card landing-feature-col">
            <h3>🎒 For Students</h3>
            <ul className="landing-feature-list">
              {STUDENT_FEATURES.map(({ icon: Icon, text }) => (
                <li key={text}>
                  <Icon size={18} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card landing-feature-col">
            <h3>👨‍🍳 For Canteen Staff</h3>
            <ul className="landing-feature-list">
              {STAFF_FEATURES.map(({ icon: Icon, text }) => (
                <li key={text}>
                  <Icon size={18} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="stack" className="landing-section landing-stack">
        <h2>Built with</h2>
        <div className="landing-badges">
          {TECH_STACK.map((tech) => (
            <span key={tech} className="landing-badge">{tech}</span>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <p>
          Made with <Heart size={14} className="landing-heart" /> for a college project
          &middot; 2026
        </p>
      </footer>
    </div>
  );
}
