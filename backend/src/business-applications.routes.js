import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "./auth.middleware.js";

const applicationRouter = Router();
const applicationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many workspace applications. Please wait and try again." },
});

const businessTypes = new Set([
  "retail",
  "wholesale",
  "food-beverage",
  "electronics",
  "clothing-fashion",
  "beauty-personal-care",
  "health-pharmacy",
  "repair-maintenance",
  "professional-services",
  "other",
]);
const offerings = new Set(["products", "services", "both"]);
const currencies = { KES: "KSh", USD: "$", EUR: "€" };
const timezones = new Set([
  "Africa/Nairobi",
  "Africa/Kampala",
  "Africa/Dar_es_Salaam",
]);

function readText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

applicationRouter.post("/", applicationLimiter, requireAuth, async (request, response) => {
  const businessName = readText(request.body?.businessName, 120);
  const businessType = readText(request.body?.businessType, 64);
  const registrationNumber = readText(request.body?.registrationNumber, 80);
  const taxPin = readText(request.body?.taxPin, 80);
  const offering = readText(request.body?.offering, 32);
  const location = readText(request.body?.location, 250);
  const phone = readText(request.body?.phone, 40);
  const businessEmail = readText(request.body?.businessEmail, 254).toLowerCase();
  const currency = readText(request.body?.currency, 3);
  const timezone = readText(request.body?.timezone, 64);
  const ownerEmail = readText(request.body?.ownerEmail, 254).toLowerCase();

  const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if (
    businessName.length < 2 ||
    !businessTypes.has(businessType) ||
    !offerings.has(offering) ||
    !location ||
    !phone ||
    !validEmail(businessEmail) ||
    !currencies[currency] ||
    !timezones.has(timezone) ||
    !request.user.email ||
    ownerEmail !== request.user.email.toLowerCase()
  ) {
    return response.status(400).json({
      message: "Check the business details and make sure the sign-in email matches your account.",
    });
  }

  if (!request.user.email_confirmed_at) {
    return response.status(403).json({
      message: "Confirm your sign-in email before submitting the workspace application.",
    });
  }

  try {
    const { data: existingPending, error: pendingLookupError } = await request.supabase
      .from("businesses")
      .select("id, name")
      .eq("created_by", request.user.id)
      .eq("verification_status", "pending")
      .limit(1)
      .maybeSingle();

    if (pendingLookupError) {
      console.error("Could not check for an existing business application:", pendingLookupError.message);
      return response.status(500).json({
        message: "We could not check your existing workspace applications. Please try again.",
      });
    }

    if (existingPending) {
      return response.status(409).json({
        message: `${existingPending.name} is already waiting for administrator approval.`,
      });
    }

    const { data, error } = await request.supabase.rpc(
      "submit_business_application",
      {
        p_name: businessName,
        p_business_type: businessType,
        p_registration_number: registrationNumber,
        p_tax_pin: taxPin,
        p_business_offering: offering,
        p_address: location,
        p_phone: phone,
        p_contact_email: businessEmail,
        p_currency_symbol: currencies[currency],
        p_timezone: timezone,
      },
    );

    if (error || !data) {
      console.error("Could not submit a business application:", error?.message);
      return response.status(500).json({
        message: "We could not submit your workspace application. Please try again.",
      });
    }

    return response.status(201).json({
      application: {
        id: data,
        businessName,
        status: "pending",
      },
    });
  } catch (error) {
    console.error("Could not submit a business application:", error.message);
    return response.status(500).json({
      message: "We could not submit your workspace application. Please try again.",
    });
  }
});

export default applicationRouter;
