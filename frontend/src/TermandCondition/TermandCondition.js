import React from 'react' 
import '../Privacy/Privacy.css'

const TermandCondition = ({
    siteName = 'NovaLearn',
    companyName = 'NovaLearn Inc.',
    contactEmail = 'support@example.com',
    governingLaw = 'the laws of your state/country',
    effectiveDate = '2025-01-01'
  }) => {
    return (
        <>
            <main className="nlx-legal" role="main">
                <div className="nlx-legal-accent" />
                <div className="nlx-legal-inner">
                    <header className="nlx-legal-header">
                        <h1 className="nlx-legal-title">Terms & Conditions</h1>
                        <div className="nlx-legal-meta">
                            Effective date: {effectiveDate} • {siteName}
                        </div>
                    </header>

                    <div className="nlx-legal-grid">
                        <aside className="nlx-legal-card nlx-legal-toc" aria-label="Table of contents">
                            <div className="nlx-legal-toc-title">On this page</div>
                            <ul className="nlx-legal-toc-list">
                                <li><a className="nlx-legal-link" href="#tc-acceptance">Acceptance of terms</a></li>
                                <li><a className="nlx-legal-link" href="#tc-accounts">Accounts & security</a></li>
                                <li><a className="nlx-legal-link" href="#tc-subscriptions">Subscriptions & billing</a></li>
                                <li><a className="nlx-legal-link" href="#tc-content">Content & license</a></li>
                                <li><a className="nlx-legal-link" href="#tc-acceptable-use">Acceptable use</a></li>
                                <li><a className="nlx-legal-link" href="#tc-ip">Intellectual property</a></li>
                                <li><a className="nlx-legal-link" href="#tc-disclaimers">Disclaimers</a></li>
                                <li><a className="nlx-legal-link" href="#tc-liability">Limitation of liability</a></li>
                                <li><a className="nlx-legal-link" href="#tc-indemnity">Indemnification</a></li>
                                <li><a className="nlx-legal-link" href="#tc-termination">Termination</a></li>
                                <li><a className="nlx-legal-link" href="#tc-law">Governing law</a></li>
                                <li><a className="nlx-legal-link" href="#tc-changes">Changes to terms</a></li>
                                <li><a className="nlx-legal-link" href="#tc-contact">Contact</a></li>
                            </ul>
                        </aside>

                        <div className="nlx-legal-content">
                            <section className="nlx-legal-section" id="tc-acceptance">
                                <h3>Acceptance of terms</h3>
                                <p>
                                    By accessing or using the Services provided by {companyName} ("{siteName}", "we", "us"),
                                    you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree,
                                    do not use the Services.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-accounts">
                                <h3>Accounts & security</h3>
                                <ul className="nlx-legal-list">
                                    <li>You must provide accurate information and keep your credentials confidential.</li>
                                    <li>You are responsible for all activity under your account.</li>
                                    <li>Notify us immediately of any unauthorized use or security breach.</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="tc-subscriptions">
                                <h3>Subscriptions, billing, and refunds</h3>
                                <ul className="nlx-legal-list">
                                    <li>Paid plans renew automatically unless canceled before the renewal date.</li>
                                    <li>Fees are displayed at checkout and may be subject to taxes.</li>
                                    <li>Refunds: unless required by law, fees are non‑refundable once the billing period begins. Contact us for edge cases.</li>
                                    <li>Free trials (if offered) convert to paid unless canceled before the trial ends.</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="tc-content">
                                <h3>Content & license</h3>
                                <ul className="nlx-legal-list">
                                    <li>We grant you a limited, non‑exclusive, non‑transferable license to access the Services for personal, non‑commercial use.</li>
                                    <li>User content (posts, messages, files) remains yours, but by submitting it you grant us a worldwide, non‑exclusive license to host, store, display, and distribute it as needed to operate the Services.</li>
                                    <li>Do not copy, distribute, or create derivative works from our materials without permission.</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="tc-acceptable-use">
                                <h3>Acceptable use</h3>
                                <ul className="nlx-legal-list">
                                    <li>No illegal activity, harassment, or infringement of others’ rights.</li>
                                    <li>No reverse engineering, scraping, or interfering with security features.</li>
                                    <li>No uploading malware, spam, or content that is harmful, deceptive, or abusive.</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="tc-ip">
                                <h3>Intellectual property</h3>
                                <p>
                                    All materials, trademarks, logos, and content provided through the Services are owned by {companyName}
                                    or its licensors and protected by applicable laws.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-disclaimers">
                                <h3>Disclaimers</h3>
                                <p>
                                    The Services are provided "as is" and "as available" without warranties of any kind, express or implied,
                                    including implied warranties of merchantability, fitness for a particular purpose, and non‑infringement.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-liability">
                                <h3>Limitation of liability</h3>
                                <p>
                                    To the maximum extent permitted by law, {companyName} shall not be liable for indirect, incidental,
                                    special, consequential, or punitive damages, or for any loss of profits, data, or goodwill.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-indemnity">
                                <h3>Indemnification</h3>
                                <p>
                                    You agree to indemnify and hold harmless {companyName} and its affiliates from any claims, damages, or
                                    expenses arising from your use of the Services or violation of these Terms.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-termination">
                                <h3>Termination</h3>
                                <p>
                                    We may suspend or terminate access to the Services at any time for any reason, including violations of
                                    these Terms. You may stop using the Services at any time.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-law">
                                <h3>Governing law & disputes</h3>
                                <p>
                                    These Terms are governed by {governingLaw}. Any disputes will be resolved in the courts located in the
                                    applicable jurisdiction unless otherwise required by law.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-changes">
                                <h3>Changes to these Terms</h3>
                                <p>
                                    We may update these Terms from time to time. We’ll post updates with a new effective date and notify
                                    you of any material changes.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="tc-contact">
                                <h3>Contact</h3>
                                <p>
                                    Questions about these Terms? Contact us at{' '}
                                    <a className="nlx-legal-link" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                                </p>
                            </section>

                            <hr className="nlx-legal-hr" />
                            <p className="nlx-legal-muted">These Terms are provided for general information and do not constitute legal advice.</p>
                        </div>
                    </div>
                </div>
            </main>
        </>
    )
}

export default TermandCondition
