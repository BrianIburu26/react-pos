import "./privacy.css";
import PrivacyFooter from "./components/privacy/privacy-footer";
import PrivacyHeader from "./components/privacy/privacy-header";
import PrivacyHero from "./components/privacy/privacy-hero";
import PrivacyPolicyArticle from "./components/privacy/privacy-policy-article";
import PrivacySummary from "./components/privacy/privacy-summary";
import PrivacyTableOfContents from "./components/privacy/privacy-table-of-contents";

function PrivacyPage({ theme = "system", onThemeChange }) {
  return (
    <div className={`privacy-page theme-${theme}`}>
      <PrivacyHeader theme={theme} onThemeChange={onThemeChange} />

      <main className="privacy-main">
        <PrivacyHero />
        <PrivacySummary />

        <div className="privacy-layout" id="privacy-details">
          <PrivacyTableOfContents />
          <PrivacyPolicyArticle />
        </div>
      </main>

      <PrivacyFooter />
    </div>
  );
}

export default PrivacyPage;
