import { useState } from "react";
import "./privacy.css";

const pageLinks = [
  ["information", "Information we handle"],
  ["purposes", "How we use information"],
  ["workspace-data", "Business and customer data"],
  ["providers", "Service providers"],
  ["browser-storage", "Browser storage"],
  ["sharing-retention", "Sharing and retention"],
  ["security", "Security"],
  ["your-rights", "Your privacy choices"],
  ["locations", "Processing locations"],
  ["contact", "Contact us"],
];

function PrivacySection({ number, title, id, children }) {
  return (
    <section className="privacy-section" id={id}>
      <span className="privacy-section-number" aria-hidden="true">
        {number}
      </span>
      <div>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

function PrivacyPage() {
  const [theme, setTheme] = useState("system");

  return (
    <div className={`privacy-page theme-${theme}`}>
      <header className="privacy-header">
        <a className="privacy-brand" href="/" aria-label="Counter POS home">
          <span className="privacy-brand-mark" aria-hidden="true">
            C
          </span>
          <span>
            Counter <strong>POS</strong>
          </span>
        </a>

        <nav className="privacy-header-nav" aria-label="Page navigation">
          <a href="#privacy-details">Privacy details</a>
          <label className="privacy-theme-picker">
            <span>Theme</span>
            <select
              value={theme}
              onChange={(event) => setTheme(event.target.value)}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <a className="privacy-sign-in" href="/">
            Back to POS <span aria-hidden="true">→</span>
          </a>
        </nav>
      </header>

      <main className="privacy-main">
        <section className="privacy-hero" aria-labelledby="privacy-title">
          <div className="privacy-hero-copy">
            <p className="privacy-eyebrow">PRIVACY AT COUNTER POS</p>
            <h1 id="privacy-title">
              Your business data deserves a clear explanation.
            </h1>
            <p className="privacy-lede">
              Here’s what information the POS handles, why it is used, which
              providers help run the service, and how to contact us about
              privacy.
            </p>
            <p className="privacy-updated">
              <span aria-hidden="true">✓</span> Last updated{" "}
              <strong>27 October 2026</strong>
            </p>
          </div>

          <aside className="privacy-hero-card" aria-label="Privacy summary">
            <span className="privacy-card-icon" aria-hidden="true">
              ⌑
            </span>
            <p className="privacy-card-kicker">AT A GLANCE</p>
            <h2>Business records stay in their workspace.</h2>
            <p>
              Signed-in users with access to a business can use its records.
              Workspace owners manage staff access.
            </p>
          </aside>
        </section>

        <section className="privacy-summary" aria-label="Privacy overview">
          <article>
            <span>01</span>
            <div>
              <h2>What we handle</h2>
              <p>Account, business, and POS records you provide.</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h2>Why we use it</h2>
              <p>To sign you in and run your workspace.</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h2>Your choices</h2>
              <p>Ask questions, access, or request a correction.</p>
            </div>
          </article>
        </section>

        <div className="privacy-layout" id="privacy-details">
          <nav className="privacy-toc" aria-label="Privacy notice sections">
            <p>ON THIS PAGE</p>
            {pageLinks.map(([id, label]) => (
              <a href={`#${id}`} key={id}>
                {label}
              </a>
            ))}
          </nav>

          <article className="privacy-article">
            <PrivacySection
              number="01"
              title="Information we handle"
              id="information"
            >
              <p>
                What is collected depends on the features you use. It can
                include:
              </p>
              <ul>
                <li>
                  <strong>Account details:</strong> your name, sign-in email,
                  authentication, and account-security events.
                </li>
                <li>
                  <strong>Business setup details:</strong> business name, type,
                  location, phone, contact email, and any registration or tax
                  details you submit.
                </li>
                <li>
                  <strong>Workspace records:</strong> products and services,
                  categories, prices, stock, sales, receipts, customer contacts
                  and balances, expenses, staff access, and activity records.
                </li>
                <li>
                  <strong>Payment references:</strong> payment methods, amounts,
                  and optional M-Pesa transaction references entered when
                  recording a sale or debt payment. Counter POS does not ask for
                  an M-Pesa PIN.
                </li>
                <li>
                  <strong>Basic technical data:</strong> information needed to
                  load and secure the website, such as browser requests, device
                  and browser details, and service error or access records.
                </li>
              </ul>
            </PrivacySection>

            <PrivacySection
              number="02"
              title="How we use information"
              id="purposes"
            >
              <p>
                We use information to provide and secure the service, including
                to:
              </p>
              <ul>
                <li>
                  create accounts, sign users in, and help with password
                  recovery;
                </li>
                <li>set up and review business workspace requests;</li>
                <li>
                  record sales, stock, customer balances, expenses, and reports;
                </li>
                <li>
                  apply workspace roles, keep activity records, and investigate
                  security or service problems; and
                </li>
                <li>
                  send essential account or business-review messages when email
                  delivery is configured.
                </li>
              </ul>
              <p>
                We do not sell personal information or use workspace records to
                serve advertising.
              </p>
            </PrivacySection>

            <PrivacySection
              number="03"
              title="Business and customer data"
              id="workspace-data"
            >
              <p>
                When you enter information about your customers or staff, your
                business decides why it is collected and how it should be used.
                Counter POS processes those records to provide the workspace
                features you use. Your business should give those people any
                notices required for the information it collects.
              </p>
              <p>
                Workspace owners and administrators are responsible for
                assigning staff access appropriately and handling requests about
                records held in their business workspace. Contact the business
                that collected your information for help with its customer or
                staff records.
              </p>
            </PrivacySection>

            <PrivacySection
              number="04"
              title="Service providers"
              id="providers"
            >
              <p>
                Some providers process information for us so the POS can
                operate:
              </p>
              <div className="privacy-provider-list">
                <div>
                  <strong>Supabase</strong>
                  <span>
                    Account authentication, database services, and configured
                    server-side functions.
                  </span>
                </div>
                <div>
                  <strong>Vercel</strong>
                  <span>Website hosting and delivery.</span>
                </div>
                <div>
                  <strong>Resend</strong>
                  <span>
                    Business-review email delivery only when the email
                    integration is configured.
                  </span>
                </div>
                <div>
                  <strong>CDN and font services</strong>
                  <span>
                    Some pages load software libraries or fonts from external
                    providers. Their servers receive standard connection
                    information when your browser requests those resources.
                  </span>
                </div>
              </div>
              <p>
                Providers may process information under their own service terms
                and security practices.
              </p>
            </PrivacySection>

            <PrivacySection
              number="05"
              title="Browser storage"
              id="browser-storage"
            >
              <p>
                Counter POS uses browser storage for a local working copy of app
                data and preferences such as your theme, current workspace page,
                and session activity. Supabase also stores the sign-in session
                in browser storage so you can stay signed in.
              </p>
              <aside className="privacy-note-box">
                <strong>
                  Clearing browser data does not delete your account.
                </strong>
                <span>
                  It removes local copies and preferences from that browser. It
                  does not, by itself, delete records stored in the Supabase
                  workspace database.
                </span>
              </aside>
              <p>
                Sign out on shared devices. You can clear site data in your
                browser settings.
              </p>
            </PrivacySection>

            <PrivacySection
              number="06"
              title="Sharing and retention"
              id="sharing-retention"
            >
              <p>
                We share information with the service providers described above,
                with people you authorize in your workspace, or when disclosure
                is required by law. We do not sell personal information.
              </p>
              <p>
                Records are kept for as long as needed to provide the service,
                maintain business and security records, resolve disputes, and
                meet applicable legal requirements. The appropriate period can
                differ by record type. Ask your workspace administrator about
                business records, or contact us about account information.
              </p>
            </PrivacySection>

            <PrivacySection number="07" title="Security" id="security">
              <p>
                The service uses account sign-in and workspace permissions to
                control access. Keep your password private, use a device you
                trust, sign out of shared devices, and tell us promptly if you
                suspect someone has accessed your account without permission. No
                website or storage system can be guaranteed completely secure.
              </p>
            </PrivacySection>

            <PrivacySection
              number="08"
              title="Your privacy choices"
              id="your-rights"
            >
              <p>
                Kenya’s{" "}
                <a
                  href="https://kenyalaw.org/kl/fileadmin/pdfdownloads/Acts/2019/TheDataProtectionAct__No24of2019.pdf"
                  target="_blank"
                  rel="noreferrer"
                >
                  Data Protection Act
                </a>{" "}
                provides rights that include being informed about the use of
                personal data, access, objection to processing, correction of
                false or misleading data, and deletion of false or misleading
                data. The exact response can depend on the request and
                applicable legal requirements.
              </p>
              <p>
                Email us to ask about your account data or make a privacy
                request. For customer or staff records entered by a business,
                contact that business first. We may need to verify your identity
                before responding.
              </p>
              <p>
                You may also{" "}
                <a
                  href="https://www.odpc.go.ke/file-a-complaint/"
                  target="_blank"
                  rel="noreferrer"
                >
                  contact Kenya’s Office of the Data Protection Commissioner
                </a>{" "}
                if you wish to lodge a complaint.
              </p>
            </PrivacySection>

            <PrivacySection
              number="09"
              title="Processing locations"
              id="locations"
            >
              <p>
                Cloud and email providers may process information in countries
                outside Kenya. Provider locations can depend on the service and
                its configuration. Where personal data is transferred across
                borders, we will handle that transfer in line with applicable
                data-protection requirements. Contact us if you need details
                about a particular provider or transfer.
              </p>
            </PrivacySection>

            <section className="privacy-contact" id="contact">
              <span className="privacy-contact-icon" aria-hidden="true">
                ✉
              </span>
              <div>
                <p className="privacy-eyebrow">QUESTIONS OR A REQUEST?</p>
                <h2>We’re here to help.</h2>
                <p>
                  For privacy, account, or security questions, contact the
                  Counter POS team.
                </p>
              </div>
              <a
                className="privacy-contact-button"
                href="mailto:brianiburu2024@gmail.com"
              >
                Email the privacy contact <span aria-hidden="true">→</span>
              </a>
            </section>

            <p className="privacy-legal-note">
              This notice describes the current service in plain language and is
              not legal advice. It may change as Counter POS features or
              providers change. The latest update date appears at the top of
              this page.
            </p>
          </article>
        </div>
      </main>

      <footer className="privacy-footer">
        <a className="privacy-brand" href="/" aria-label="Counter POS home">
          <span className="privacy-brand-mark" aria-hidden="true">
            C
          </span>
          <span>
            Counter <strong>POS</strong>
          </span>
        </a>
        <span>Point of sale and business workspace</span>
        <a href="mailto:brianiburu2024@gmail.com">Contact support</a>
        <small>© 2026 Counter POS</small>
      </footer>
    </div>
  );
}

export default PrivacyPage;
