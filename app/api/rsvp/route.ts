type DietaryOption =
  | "vegetarian" | "pescatarian" | "vegan"
  | "gluten-free" | "dairy-free" | "nut-allergy"
  | "other" | "none";

type GuestDietary = {
  name: string;
  restrictions: DietaryOption[];
  otherText: string;
};

type PartyMember = {
  firstName: string;
  lastName: string;
  attending: boolean;
};

type RsvpPayload = {
  declineNote?: string;
  partyMembers: PartyMember[];
  accommodation?: string;
  offsiteDays?: string[];
  offsiteFoodPackage?: boolean;
  lodgingFlexibility?: string;
  transport?: string;
  carpoolCapacity?: string;
  dietary?: GuestDietary[];
};

function formatDietary(g: GuestDietary | undefined): string {
  if (!g) return "";
  if (g.restrictions.includes("none")) return "no restrictions";
  return g.restrictions
    .map((r) => (r === "other" ? (g.otherText || "other") : r))
    .join(", ");
}

export async function POST(req: Request) {
  let payload: RsvpPayload;
  try {
    payload = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const partyMembers = payload.partyMembers ?? [];
  const validMembers = partyMembers.filter((m) => m.firstName && m.lastName);
  if (validMembers.length === 0) {
    return Response.json({ error: "Missing required fields." }, { status: 400 });
  }

  const webhookUrl = process.env.RSVP_WEBHOOK_URL;
  if (!webhookUrl) {
    // No webhook configured yet, log and succeed silently
    console.log("[RSVP submission]", JSON.stringify(payload, null, 2));
    return Response.json({ ok: true });
  }

  const submittedAt = new Date().toISOString();
  const partyNames = validMembers
    .map((m) => `${m.firstName} ${m.lastName}`.trim())
    .join(", ");

  // One webhook call per party member, so each guest lands as their own
  // row with their own attending status instead of being collapsed into
  // a single grouped submission.
  const rows = validMembers.map((member) => {
    const fullName = `${member.firstName} ${member.lastName}`.trim();
    const params = new URLSearchParams();
    params.set("submitted_at", submittedAt);
    params.set("leader_first_name", member.firstName);
    params.set("leader_last_name", member.lastName);
    params.set("leader_name", fullName);
    params.set("attending", member.attending ? "yes" : "no");
    params.set("party_names", partyNames);
    params.set("party_size", String(validMembers.length));

    if (member.attending) {
      params.set("accommodation", payload.accommodation ?? "");
      params.set("offsite_days", payload.accommodation === "offsite" ? (payload.offsiteDays ?? []).join(", ") : "");
      params.set("offsite_food_package", payload.accommodation === "offsite" ? String(payload.offsiteFoodPackage ?? false) : "");
      params.set("lodging_flexibility", payload.lodgingFlexibility ?? "");
      params.set("transport", payload.transport ?? "");
      params.set("carpool_capacity", payload.transport === "driving-space" ? (payload.carpoolCapacity ?? "") : "");
      params.set("dietary_notes", formatDietary((payload.dietary ?? []).find((g) => g.name === fullName)));
      params.set("decline_note", "");
    } else {
      params.set("accommodation", "");
      params.set("offsite_days", "");
      params.set("offsite_food_package", "");
      params.set("lodging_flexibility", "");
      params.set("transport", "");
      params.set("carpool_capacity", "");
      params.set("dietary_notes", "");
      params.set("decline_note", payload.declineNote ?? "");
    }

    return params;
  });

  try {
    await Promise.all(
      rows.map((params) =>
        fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params.toString(),
          redirect: "follow",
        })
      )
    );
    return Response.json({ ok: true });
  } catch (err) {
    console.error("RSVP webhook error:", err);
    return Response.json({ error: "Failed to submit." }, { status: 500 });
  }
}
