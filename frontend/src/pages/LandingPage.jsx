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
          <Link to="/login" className="btn btn-secondary btn-sm">Log In</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
        </div>
      </nav>

      <header className="landing-hero">
        <p className="landing-tag">Smart Food Ordering &amp; Waste Reduction 🌿</p>
        <h1>
          No more canteen queues.<br />Just grab your food and go!
        </h1>
        <p className="landing-hero-sub">
          Pre-order your meal, select a pickup slot, and skip the line with a digital
          token &mdash; designed to save time and eliminate food wastage at the canteen.
        </p>
        <div className="landing-hero-actions">
          <Link to="/register" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-secondary">I already have an account</Link>
        </div>
        <div className="landing-hero-doodle" aria-hidden="true">🍱 🥤 🍔 🥗</div>
      </header>

      <section id="about" className="landing-section landing-about">
        <h2>About Canteen Food Saver</h2>
        <div className="landing-about-grid">
          <div className="card landing-note">
            <p>
              Welcome to <strong>Canteen Food Saver</strong>, an intuitive food ordering
              and canteen operations platform built to solve busy mealtime rushes
              and help canteens run smoothly without food waste.
            </p>
            <p>
              Customers can view the day&apos;s menu, reserve items in advance, and collect
              their order at their scheduled pickup window using a fast token system.
              Canteen staff manage prep queues, monitor inventory, and track orders in real time.
            </p>
            <p className="landing-signature">
              Designed for quick counter pickup and efficient kitchen management 🍽️
            </p>
          </div>
          <div className="card landing-stat-card">
            <div className="landing-stat">
              <span className="landing-stat-num">2</span>
              <span>user roles<br />(student &amp; staff)</span>
            </div>
            <div className="landing-stat">
              <span className="landing-stat-num">100%</span>
              <span>digital order<br />tracking</span>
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

      <footer className="landing-footer">
        <p>
          Made with <Heart size={14} className="landing-heart" /> for Canteen Food Saver &middot; 2026
        </p>
      </footer>
    </div>
  );
}
