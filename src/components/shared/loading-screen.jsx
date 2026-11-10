import { LoaderCircle, Store } from "lucide-react";
import StatusCard from "./status-card.jsx";

export default function LoadingScreen() {
  return (
    <div className="tw:grid tw:min-h-dvh tw:content-center tw:justify-items-center tw:gap-4 tw:bg-brayo-page tw:p-6" role="status">
      <StatusCard className="tw:max-w-sm">
        <div className="tw:mb-7 tw:flex tw:items-center tw:justify-center tw:gap-3 tw:text-left">
          <span className="tw:grid tw:size-11 tw:shrink-0 tw:place-items-center tw:rounded-xl tw:bg-brayo-primary tw:text-white">
            <Store size={22} aria-hidden="true" />
          </span>
          <span className="tw:grid tw:gap-0.5">
            <strong>Counter POS</strong>
            <small className="tw:text-xs tw:text-brayo-muted">Point of sale workspace</small>
          </span>
        </div>

        <LoaderCircle
          size={42}
          className="tw:mx-auto tw:mb-4 tw:block tw:text-brayo-muted tw:motion-safe:animate-spin"
          aria-hidden="true"
        />
        <h1 className="tw:m-0 tw:text-xl tw:font-semibold">Preparing your workspace</h1>
        <p className="tw:mt-2 tw:mb-0 tw:text-sm tw:leading-relaxed tw:text-brayo-muted">
          Loading your business tools. This will only take a moment.
        </p>
      </StatusCard>
      <p className="tw:m-0 tw:text-xs tw:text-brayo-muted">Your workspace is getting ready</p>
    </div>
  );
}
