import React from 'react'
import './Home.css'
import { Link } from 'react-router-dom'

const Home = () => {

    const user = localStorage.getItem('user');
    return (
        <>
            <div className="nlx-page">
                {/* Background layers */}
                <div className="nlx-bg-mesh" />
                <div className="nlx-orb nlx-orb-1" />
                <div className="nlx-orb nlx-orb-2" />
                <div className="nlx-orb nlx-orb-3" />

                {/* NAV */}
                <header className="nlx-nav-wrap">
                    <nav className="nlx-nav nlx-container">
                        <div className="nlx-brand">
                            <span className="nlx-logo">✦</span>
                            <span>StudyBuzz</span>
                        </div>
                        <ul className="nlx-nav-links">
                            <li><a href="#nlx-tracks">Tracks</a></li>
                            <li><a href="#nlx-community">Community</a></li>
                            <li><a href="#nlx-pricing">Video categories</a></li>
                        </ul>
                        <div className="nlx-nav-cta">
                            {user ?
                                <Link className="nlx-btn nlx-primary" to={'/dashboard'} style={{ textDecoration: 'none' }}>Dashboard</Link>
                                :
                                <Link className="nlx-btn nlx-primary" to={'/login'} style={{ textDecoration: 'none' }}>Sign in</Link>
                            }
                        </div>
                    </nav>
                </header>

                {/* HERO */}
                <section className="nlx-hero nlx-container">
                    <div className="nlx-badge">New • Project‑based learning</div>
                    <h1 className="nlx-headline">
                        Learn boldly.<br />
                        <span className="nlx-gradient">Build what matters.</span>
                    </h1>
                    <p className="nlx-subhead">
                        Master modern skills through short lessons and hands‑on projects.
                        No fluff — just practical learning that sticks.
                    </p>
                    <div className="nlx-cta-row">
                        <Link className="nlx-btn nlx-xl nlx-primary" to={'/dashboard'} style={{ textDecoration: 'none' }}>Start learning — free</Link>
                    </div>
                    <div className="nlx-stats">
                        <div><strong>250k+</strong><span>Learners</span></div>
                        <div><strong>1,200+</strong><span>Lessons</span></div>
                        <div><strong>96%</strong><span>Completion rate</span></div>
                    </div>

                    {/* Hero Art */}
                    <div className="nlx-hero-art">
                        <div className="nlx-stack-card nlx-card-1">
                            <div className="nlx-code-header">
                                <span className="nlx-dot nlx-red" />
                                <span className="nlx-dot nlx-yellow" />
                                <span className="nlx-dot nlx-green" />
                            </div>
                            <pre className="nlx-code">
                                {`function useInterval(cb, delay) {
  React.useEffect(() => {
    const id = setInterval(cb, delay);
    return () => clearInterval(id);
  }, [cb, delay]);
}`}
                            </pre>
                        </div>
                        <div className="nlx-stack-card nlx-card-2">
                            <div className="nlx-chip" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>React</div>
                            <div className="nlx-chip" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>TypeScript</div>
                            <div className="nlx-chip" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Tailwind</div>
                            <div className="nlx-chip" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Node</div>
                        </div>
                        <div className="nlx-stack-card nlx-card-3">
                            <div className="nlx-progress">
                                <span style={{ width: "78%" }} />
                            </div>
                            <p className="nlx-progress-label">Web Fundamentals — 78%</p>
                        </div>
                    </div>
                </section>

                {/* TRACKS */}
                <section id="nlx-tracks" className="nlx-section nlx-container">
                    <div className="nlx-section-head">
                        <h2>Choose a learning track</h2>
                        <a className="nlx-link" href="#nlx-tracks">Explore all →</a>
                    </div>

                    <div className="nlx-track-grid">
                        <article className="nlx-track-card">
                            <div className="nlx-track-border" />
                            <div className="nlx-track-body">
                                <div className="nlx-icon" aria-hidden>🌐</div>
                                <h3>Web Wizard</h3>
                                <p>HTML, CSS, JavaScript and React — everything you need to ship modern, fast websites.</p>
                                <div className="nlx-chips">
                                    <span>HTML</span><span>CSS</span><span>JS</span><span>React</span>
                                </div>
                                <button className="nlx-btn nlx-small nlx-primary">Start track</button>
                            </div>
                        </article>

                        <article className="nlx-track-card">
                            <div className="nlx-track-border nlx-alt" />
                            <div className="nlx-track-body">
                                <div className="nlx-icon" aria-hidden>🧠</div>
                                <h3>AI & ML Explorer</h3>
                                <p>From Python basics to training models and deploying smart apps.</p>
                                <div className="nlx-chips">
                                    <span>Python</span><span>NumPy</span><span>Scikit</span><span>LLMs</span>
                                </div>
                                <button className="nlx-btn nlx-small nlx-primary">Start track</button>
                            </div>
                        </article>

                        <article className="nlx-track-card">
                            <div className="nlx-track-border nlx-neon" />
                            <div className="nlx-track-body">
                                <div className="nlx-icon" aria-hidden>🎨</div>
                                <h3>Product Design</h3>
                                <p>Design intuitive experiences and prototypes that delight users.</p>
                                <div className="nlx-chips">
                                    <span>Figma</span><span>UX</span><span>UI</span><span>Systems</span>
                                </div>
                                <button className="nlx-btn nlx-small nlx-primary">Start track</button>
                            </div>
                        </article>
                    </div>
                </section>

                {/* FEATURED COURSES */}
                <section id="nlx-pricing" className="nlx-section nlx-container">
                    <div className="nlx-section-head">
                        <h2>Video categories</h2>
                        <a className="nlx-link" href="#nlx-videos">Browse all →</a>
                    </div>

                    <div className="nlx-course-grid">
                        {[
                            {
                                title: "Mechanical Engineering",
                                count: 128,
                                badge: "Hot",
                                color: "#7c3aed",
                                desc: ""
                            },
                            {
                                title: "Medicine",
                                count: 84,
                                badge: "New",
                                color: "#06b6d4",
                                desc: ""
                            },
                            {
                                title: "Information Technology",
                                count: 64,
                                badge: "Trending",
                                color: "#22c55e",
                                desc: ""
                            },
                            {
                                title: "Computer Science",
                                count: 91,
                                badge: "Updated",
                                color: "#f59e0b",
                                desc: ""
                            },
                            {
                                title: "Commerce",
                                count: 122,
                                badge: "Updated",
                                color: "#f59e0b",
                                desc: ""
                            },

                            {
                                title: "Other",
                                count: 122,
                                badge: "Updated",
                                color: "#f59e0b",
                                desc: ""
                            }
                        ].map((c, i) => (
                            <article key={i} className="nlx-course-card">
                                <div className="nlx-course-accent" style={{ background: c.color }} />
                                <div className="nlx-course-badge">{c.badge}</div>
                                <h3>{c.title}</h3>
                                <p className="nlx-muted">{c.desc}</p>
                                <div className="nlx-course-meta">
                                    <span>{c.count} videos</span>
                                    <button className="nlx-btn nlx-tiny nlx-outline">Explore</button>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* TESTIMONIALS */}
                <section id="nlx-community" className="nlx-section nlx-container">
                    <div className="nlx-section-head">
                        <h2>Learners are shipping</h2>
                    </div>
                    <div className="nlx-testimonials">
                        <blockquote className="nlx-quote">
                            <p>StudyBuzz turned my notes into working projects. I landed my first paid client!</p>
                            <footer>— Aria, Frontend Dev</footer>
                        </blockquote>
                        <blockquote className="nlx-quote">
                            <p>The bite‑size lessons plus practice tasks are perfect. Zero overwhelm.</p>
                            <footer>— Malik, Student</footer>
                        </blockquote>
                        <blockquote className="nlx-quote">
                            <p>Built a dashboard in a weekend. The design track made it actually usable.</p>
                            <footer>— Priya, Product Designer</footer>
                        </blockquote>
                    </div>
                </section>

                {/* CTA STRIP */}
                <section className="nlx-cta nlx-container">
                    <div className="nlx-cta-inner">
                        <div className="nlx-cta-bg" />
                        <h3>Join 250,000+ learners leveling up</h3>
                        <p>Start free. Cancel anytime.</p>
                        <div className="nlx-cta-actions">
                            <Link className="nlx-btn nlx-xl nlx-primary nlx-glow" style={{ textDecoration: 'none' }} to={'/register'}>Create free account</Link>
                        </div>
                    </div>
                </section>

                {/* FOOTER */}
                <footer className="nlx-footer nlx-container">
                    <div className="nlx-brand">
                        <span className="nlx-logo">✦</span>
                        <span>StudyBuzz</span>
                    </div>
                    <ul className="nlx-footer-links">
                        <li><a href="#nlx-tracks">Tracks</a></li>
                        <li><a href="#nlx-pricing">Video categories</a></li>
                        <li><a href="#nlx-community">Community</a></li>
                    </ul>
                    <p className="nlx-muted nlx-tiny">© {new Date().getFullYear()} StudyBuzz. All rights reserved.</p>
                </footer>
            </div>
        </>
    )
}

export default Home
