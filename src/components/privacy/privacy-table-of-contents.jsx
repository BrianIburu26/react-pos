const privacyPageLinks = [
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

function PrivacyTableOfContents() {
  return (
    <nav className="privacy-toc" aria-label="Privacy notice sections">
      <p>ON THIS PAGE</p>
      {privacyPageLinks.map(([id, label]) => (
        <a href={"#" + id} key={id}>{label}</a>
      ))}
    </nav>
  );
}

export default PrivacyTableOfContents;
