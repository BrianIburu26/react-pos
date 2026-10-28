import { UsersRound, UserCheck, Mail } from "lucide-react";

function TeamAccessStats({ members }) {
  const activeCount = members.filter((member) => member.status === "active").length;
  const draftCount = members.filter((member) => member.status === "invited").length;
  const cards = [
    { label: "Team members", value: members.length, Icon: UsersRound, tone: "teal" },
    { label: "Active access", value: activeCount, Icon: UserCheck, tone: "green" },
    { label: "Invitations pending", value: draftCount, Icon: Mail, tone: "gold" },
  ];

  return (
    <section className="team-access-stats" aria-label="Team overview">
      {cards.map(({ label, value, Icon, tone }) => (
        <article className={"team-stat-card team-stat-" + tone} key={label}>
          <span><Icon size={19} aria-hidden="true" /></span>
          <div><small>{label}</small><strong>{value}</strong></div>
        </article>
      ))}
    </section>
  );
}

export default TeamAccessStats;
