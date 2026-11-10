import AppRoutes from "./app/app-routes.jsx";
import useAppTheme from "./app/use-app-theme.js";
import useAuthActions from "./app/use-auth-actions.js";
import { useAuth } from "./auth/auth-context.js";
import IdleSessionTimeout from "./auth/idle-session-timeout.jsx";
import SeoMeta from "./components/seo/seo-meta.jsx";
import { ActionStatus } from "./components/shared/action-status.jsx";
import useActionStatus from "./components/shared/use-action-status.js";
import { PosDataProvider } from "./contexts/pos-data-provider";

export default function App() {
  const { user } = useAuth();
  const { theme, setTheme } = useAppTheme();
  const { notice, runAction, setNotice } = useActionStatus();
  const { handleSignIn, handleSignOut } = useAuthActions(runAction);

  return (
    <main className="app-shell" data-theme={theme}>
      <SeoMeta />
      <ActionStatus notice={notice} setNotice={setNotice} />
      <PosDataProvider key={user?.id ?? "anonymous"}>
        {user && <IdleSessionTimeout />}
        <AppRoutes
          theme={theme}
          setTheme={setTheme}
          handleSignIn={handleSignIn}
          handleSignOut={handleSignOut}
          isSigningIn={notice?.type === "pending"}
        />
      </PosDataProvider>
    </main>
  );
}
