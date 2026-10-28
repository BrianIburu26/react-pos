import { useContext } from "react";
import { PosDataContext } from "./pos-data-context";

function usePosData() {
  const context = useContext(PosDataContext);

  if (!context) {
    throw new Error("usePosData must be used inside PosDataProvider.");
  }

  return context;
}

export default usePosData;
