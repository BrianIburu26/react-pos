export async function findUserBusiness(supabase, userId) {
  const { data: memberships, error: membershipError } = await supabase
    .from("business_members")
    .select("business_id, role")
    .eq("user_id", userId);

  if (membershipError) throw membershipError;

  let businessIds = (memberships ?? []).map((membership) => membership.business_id);
  if (businessIds.length === 0) {
    const { data: createdBusinesses, error: createdError } = await supabase
      .from("businesses")
      .select("id")
      .eq("created_by", userId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (createdError) throw createdError;
    businessIds = (createdBusinesses ?? []).map((business) => business.id);
  }

  if (businessIds.length === 0) return null;

  const { data: businesses, error: businessError } = await supabase
    .from("businesses")
    .select("*")
    .in("id", businessIds);

  if (businessError) throw businessError;

  const business =
    businesses?.find((item) => item.verification_status === "approved") ??
    businesses?.find((item) => item.verification_status === "pending") ??
    businesses?.[0] ??
    null;

  if (!business) return null;

  return {
    business,
    role:
      memberships?.find((membership) => membership.business_id === business.id)
        ?.role ?? "owner",
  };
}

export function businessStatusResponse(context) {
  if (!context) return { status: "not_started", business: null };

  const { business, role } = context;
  return {
    status: business.verification_status,
    business: {
      id: business.id,
      name: business.name,
      status: business.verification_status,
      verificationNote: business.verification_note || "",
      role,
    },
  };
}
