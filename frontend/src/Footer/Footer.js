import React from 'react';
import './Footer.css';
import { Link } from 'react-router-dom';

const Footer = () => {
  const year = new Date().getFullYear();

  const handleSubscribe = (e) => {
    e.preventDefault();
    // TODO: wire up your subscribe logic here
    alert('Subscribed!');
  };


  const user = localStorage.getItem('user');

  return (
    <footer className="cbt-footer">
      <div className="cbt-footer-accent" />

      <div className="cbt-footer-inner">
        <div className="cbt-footer-grid">
          {/* Brand */}
          <div className="cbt-col cbt-brand-col">
            <div className="cbt-brand">
              <div className="cbt-logo" aria-hidden>
                <i className="fa-solid fa-graduation-cap" />
              </div>
              <div>
                <div className="cbt-title">StudyBot</div>
                <div className="cbt-tagline">Learn faster. Build smarter.</div>
              </div>
            </div>

            <div className="cbt-socials">
              <a className="cbt-social-btn" href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <i className="fa-brands fa-twitter" />
              </a>
              <a className="cbt-social-btn" href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
                <i className="fa-brands fa-github" />
              </a>
              <a className="cbt-social-btn" href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <i className="fa-brands fa-linkedin-in" />
              </a>
              <a className="cbt-social-btn" href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <i className="fa-brands fa-youtube" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div className="cbt-col">
            <div className="cbt-col-title">Explore</div>
            <ul className="cbt-links">
              <li><a className="cbt-link" href="/#nlx-tracks">Tracks</a></li>
              <li><a className="cbt-link" href="/#nlx-pricing">Video categories</a></li>
              <li><a className="cbt-link" href="/#nlx-community">Community</a></li>
            </ul>
          </div>

          <div className="cbt-col">
            <div className="cbt-col-title">Pages</div>
            <ul className="cbt-links">
              <li><Link className="cbt-link" to="/privacy">Privacy</Link></li>
              <li><Link className="cbt-link" to="/terms-and-condition">Terms</Link></li>
              {user ?
                <li><Link className="cbt-link" to="/dashboard">Dashboard</Link></li>
                :
                (
                  <>
                    <li><Link className="cbt-link" to="/login">Sign In</Link></li>
                    <li><Link className="cbt-link" to="/register">Register</Link></li>
                  </>
                )
              }
            </ul>
          </div>

          {/* Newsletter */}
          <div className="cbt-col">
            <div className="cbt-col-title">Newsletter</div>
            <p className="cbt-note">Get tips and updates in your inbox.</p>

            <form className="cbt-newsletter" onSubmit={handleSubscribe}>
              <div className="cbt-input-wrap">
                <i className="fa-regular fa-envelope cbt-input-icon" aria-hidden />
                <input
                  className="cbt-input"
                  type="email"
                  placeholder="Email address"
                  required
                  aria-label="Email address"
                />
              </div>
              <button className="cbt-sub-btn" type="submit">Subscribe</button>
            </form>

            <small className="cbt-small">
              We care about your privacy. Unsubscribe any time.
            </small>
          </div>
        </div>

        <div className="cbt-bottom">
          <div>© {year} StudyBot. All rights reserved.</div>
          <ul className="cbt-bottom-links">
            <li><Link className="cbt-link" to="/privacy">Privacy</Link></li>
            <li><Link className="cbt-link" to="/terms-and-condition">Terms</Link></li>
            <li><a className="cbt-link" href="/cookies">Cookies</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;