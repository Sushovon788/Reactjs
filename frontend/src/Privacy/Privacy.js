import React from 'react'
import './Privacy.css';

const Privacy = ({
    siteName = 'NovaLearn',
    companyName = 'NovaLearn Inc.',
    contactEmail = 'privacy@example.com',
    effectiveDate = '2025-01-01'
}) => {
    return (
        <>
            <main className="nlx-legal" role="main">
                <div className="nlx-legal-accent" />
                <div className="nlx-legal-inner">
                    <header className="nlx-legal-header">
                        <h1 className="nlx-legal-title">Privacy Policy</h1>
                        <div className="nlx-legal-meta">
                            Effective date: {effectiveDate} • {siteName}
                        </div>
                    </header>

                    <div className="nlx-legal-grid">
                        <aside className="nlx-legal-card nlx-legal-toc" aria-label="Table of contents">
                            <div className="nlx-legal-toc-title">On this page</div>
                            <ul className="nlx-legal-toc-list">
                                <li><a className="nlx-legal-link" href="#pp-what-we-collect">Information we collect</a></li>
                                <li><a className="nlx-legal-link" href="#pp-how-we-use">How we use information</a></li>
                                <li><a className="nlx-legal-link" href="#pp-legal-bases">Legal bases (EEA/UK)</a></li>
                                <li><a className="nlx-legal-link" href="#pp-sharing">How we share information</a></li>
                                <li><a className="nlx-legal-link" href="#pp-cookies">Cookies & tracking</a></li>
                                <li><a className="nlx-legal-link" href="#pp-retention">Data retention</a></li>
                                <li><a className="nlx-legal-link" href="#pp-rights">Your rights</a></li>
                                <li><a className="nlx-legal-link" href="#pp-children">Children’s privacy</a></li>
                                <li><a className="nlx-legal-link" href="#pp-transfers">International transfers</a></li>
                                <li><a className="nlx-legal-link" href="#pp-security">Security</a></li>
                                <li><a className="nlx-legal-link" href="#pp-changes">Changes to this policy</a></li>
                                <li><a className="nlx-legal-link" href="#pp-contact">Contact us</a></li>
                            </ul>
                        </aside>

                        <div className="nlx-legal-content">
                            <section className="nlx-legal-section" id="pp-intro">
                                <p>
                                    This Privacy Policy describes how {companyName} ("{siteName}", "we", "us") collects,
                                    uses, and shares your information when you use our website, apps, and services
                                    (collectively, the "Services").
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-what-we-collect">
                                <h3>Information we collect</h3>
                                <ul className="nlx-legal-list">
                                    <li><strong>Information you provide</strong>: account details (name, email, password), profile info, course progress, messages, feedback, and support requests.</li>
                                    <li><strong>Automatically collected</strong>: device and usage data (IP, browser, device type), pages viewed, time on page, referring URLs, approximate location, crash logs, and cookies.</li>
                                    <li><strong>From third parties</strong>: sign‑in providers, analytics partners, or payment processors (limited billing info and transaction IDs).</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="pp-how-we-use">
                                <h3>How we use information</h3>
                                <ul className="nlx-legal-list">
                                    <li>Provide, maintain, and improve the Services</li>
                                    <li>Personalize content, recommendations, and notifications</li>
                                    <li>Process payments and manage subscriptions</li>
                                    <li>Communicate with you about updates, security, and support</li>
                                    <li>Monitor usage, prevent fraud, and enforce policies</li>
                                    <li>Comply with legal obligations</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="pp-legal-bases">
                                <h3>Legal bases (EEA/UK users)</h3>
                                <p>We process personal data under these bases:</p>
                                <ul className="nlx-legal-list">
                                    <li><strong>Contract</strong>: to provide the Services you request.</li>
                                    <li><strong>Legitimate interests</strong>: to improve and secure our Services.</li>
                                    <li><strong>Consent</strong>: for optional features like marketing emails and certain cookies.</li>
                                    <li><strong>Legal obligation</strong>: to meet compliance and regulatory requirements.</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="pp-sharing">
                                <h3>How we share information</h3>
                                <ul className="nlx-legal-list">
                                    <li><strong>Vendors</strong> that help deliver our Services (hosting, analytics, email, payments) under contracts that protect your data.</li>
                                    <li><strong>Business transfers</strong> in connection with mergers, acquisitions, or asset sales.</li>
                                    <li><strong>Legal reasons</strong> to comply with law, enforce terms, or protect rights, safety, and security.</li>
                                    <li><strong>With your consent</strong> or at your direction.</li>
                                </ul>
                            </section>

                            <section className="nlx-legal-section" id="pp-cookies">
                                <h3>Cookies & tracking</h3>
                                <p>
                                    We use cookies and similar technologies to operate the site, remember preferences, and analyze traffic.
                                    You can manage cookies in your browser settings. Where required, we’ll request consent.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-retention">
                                <h3>Data retention</h3>
                                <p>
                                    We keep information while your account is active or as needed to provide the Services.
                                    We may retain certain data for legal, security, and billing purposes after account closure.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-rights">
                                <h3>Your rights</h3>
                                <p>Depending on your location, you may have rights to:</p>
                                <ul className="nlx-legal-list">
                                    <li>Access, correct, or delete your information</li>
                                    <li>Object to or restrict certain processing</li>
                                    <li>Data portability</li>
                                    <li>Withdraw consent where processing is based on consent</li>
                                </ul>
                                <p className="nlx-legal-muted">
                                    California residents may have additional rights under the CCPA/CPRA.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-children">
                                <h3>Children’s privacy</h3>
                                <p>
                                    Our Services are not directed to children under 13 (or older minimum age in your country).
                                    We do not knowingly collect data from children without appropriate consent.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-transfers">
                                <h3>International data transfers</h3>
                                <p>
                                    Your information may be transferred and processed outside your country. We use appropriate safeguards,
                                    such as Standard Contractual Clauses, where applicable.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-security">
                                <h3>Security</h3>
                                <p>
                                    We implement technical and organizational measures to protect your data. No method of transmission or
                                    storage is 100% secure, so we cannot guarantee absolute security.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-changes">
                                <h3>Changes to this policy</h3>
                                <p>
                                    We may update this policy. We’ll post the new version with an updated effective date,
                                    and notify you if changes are material.
                                </p>
                            </section>

                            <section className="nlx-legal-section" id="pp-contact">
                                <h3>Contact us</h3>
                                <p>
                                    If you have questions about this policy or your data, contact us at
                                    {' '}<a className="nlx-legal-link" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
                                </p>
                            </section>

                            <hr className="nlx-legal-hr" />
                            <p className="nlx-legal-muted">This policy is provided for your convenience and does not constitute legal advice.</p>
                        </div>
                    </div>
                </div>
            </main>
        </>
    )
}

export default Privacy
