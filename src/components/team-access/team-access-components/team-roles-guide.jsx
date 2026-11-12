import { ClipboardCheck, ShieldCheck, ShoppingCart } from "lucide-react";

const roles = [
  { name: "Administrator", Icon: ShieldCheck, description: "Manage workspace members and day-to-day business operations." },
  { name: "Supervisor", Icon: ClipboardCheck, description: "Run checkout, review shift activity, and record refunds." },
  { name: "Cashier", Icon: ShoppingCart, description: "Create checkouts and serve customers at the point of sale." },
];

function TeamRolesGuide() {
  return (
    <section className="team-roles-section" aria-labelledby="team-roles-title">
      <div className="team-section-heading">
        <div>
          <p className="team-access-eyebrow">ROLE GUIDE</p>
          <h3 id="team-roles-title">Choose access that fits the job</h3>
        </div>
        <span>Owner access is reserved for you.</span>
      </div>
      <div className="team-role-grid">
        {roles.map(({ name, Icon, description }) => (
          <article className="team-role-card" key={name}>
            <span className="team-role-icon"><Icon size={18} aria-hidden="true" /></span>
            <h4>{name}</h4>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default TeamRolesGuide;
