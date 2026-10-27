const steps = ["Business", "Operations", "Account", "Review"];

function BusinessSetupProgress({ activeStep }) {
  return (
    <ol className="workspace-progress" aria-label="Workspace setup progress">
      {steps.map((label, index) => (
        <li
          className={
            index < activeStep ? "done" : index === activeStep ? "current" : ""
          }
          key={label}
          aria-current={index === activeStep ? "step" : undefined}
        >
          <span aria-hidden="true" />
          <small>{label}</small>
        </li>
      ))}
    </ol>
  );
}

export default BusinessSetupProgress;
