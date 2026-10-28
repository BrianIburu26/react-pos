import { Router } from "express";
import { requireAuth } from "./auth.middleware.js";

const adminRouter = Router();
const applicationIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

adminRouter.use(requireAuth);

async function checkPlatformAdmin(request) {
  const { data, error } = await request.supabase.rpc("is_platform_admin");
  if (error) throw error;
  return data === true;
}

function isPermissionError(error) {
  return (
    error?.code === "42501" ||
    /platform administrator access required/i.test(error?.message ?? "")
  );
}

adminRouter.get("/access", async (request, response) => {
  try {
    return response.json({ isPlatformAdmin: await checkPlatformAdmin(request) });
  } catch (error) {
    console.error("Could not verify platform administrator access:", error.message);
    return response.status(500).json({ message: "We could not verify admin access." });
  }
});

adminRouter.get("/applications", async (request, response) => {
  try {
    if (!(await checkPlatformAdmin(request))) {
      return response.status(403).json({ message: "Platform administrator access required." });
    }

    const { data, error } = await request.supabase.rpc("get_business_review_queue");
    if (error) throw error;
    return response.json({ applications: data ?? [] });
  } catch (error) {
    if (isPermissionError(error)) {
      return response.status(403).json({ message: "Platform administrator access required." });
    }
    console.error("Could not load business applications for review:", error.message);
    return response.status(500).json({ message: "We could not load business applications." });
  }
});

adminRouter.post("/applications/:applicationId/review", async (request, response) => {
  const { applicationId } = request.params;
  const decision = request.body?.decision;
  const note = typeof request.body?.note === "string" ? request.body.note.trim().slice(0, 1000) : "";

  if (!applicationIdPattern.test(applicationId)) {
    return response.status(400).json({ message: "Choose a valid business application." });
  }
  if (!["approved", "rejected"].includes(decision)) {
    return response.status(400).json({ message: "Choose approve or reject." });
  }
  if (decision === "rejected" && !note) {
    return response.status(400).json({ message: "Add a reason before rejecting this application." });
  }

  try {
    if (!(await checkPlatformAdmin(request))) {
      return response.status(403).json({ message: "Platform administrator access required." });
    }

    const { error } = await request.supabase.rpc("review_business", {
      p_business_id: applicationId,
      p_decision: decision,
      p_note: note,
    });
    if (error) throw error;

    return response.json({ success: true, decision });
  } catch (error) {
    if (isPermissionError(error)) {
      return response.status(403).json({ message: "Platform administrator access required." });
    }
    if (/business application not found/i.test(error?.message ?? "")) {
      return response.status(404).json({ message: "This business application could not be found." });
    }
    console.error("Could not review the business application:", error.message);
    return response.status(500).json({ message: "We could not save this application decision." });
  }
});

export default adminRouter;
