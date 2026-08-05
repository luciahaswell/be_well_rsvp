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

function formatDietary(dietary: GuestDietary[]): string {
  return dietary
    .map((g) => {
      if (g.restrictions.includes("none")) return `${g.name}: no restrictions`;
      const labels = g.restrictions.map((r) =>
        r === "other" ? (g.otherText || "other") : r
      );
      return `${g.name}: ${labels.join(", ")}`;
    })
    .join(" | ");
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

  const attendingMembers = validMembers.filter((m) => m.attending);
  const notAttendingMembers = validMembers.filter((m) => !m.attending);
  const contact = validMembers[0];

  const params = new URLSearchParams();
  params.set("submitted_at", new Date().toISOString());
  params.set("leader_first_name", contact.firstName);
  params.set("leader_last_name", contact.lastName);
  params.set("leader_name", `${contact.firstName} ${contact.lastName}`.trim());
  params.set("attending", attendingMembers.length > 0 ? "yes" : "no");

  if (attendingMembers.length === 0) {
    params.set("decline_note", payload.declineNote ?? "");
  } else {
    params.set(
      "party_names",
      attendingMembers.map((m) => `${m.firstName} ${m.lastName}`.trim()).join(", ")
    );
    params.set("party_size", String(attendingMembers.length));
    params.set(
      "party_not_attending",
      notAttendingMembers.map((m) => `${m.firstName} ${m.lastName}`.trim()).join(", ")
    );
    params.set("accommodation", payload.accommodation ?? "");
    params.set("offsite_days", payload.accommodation === "offsite" ? (payload.offsiteDays ?? []).join(", ") : "");
    params.set("offsite_food_package", payload.accommodation === "offsite" ? String(payload.offsiteFoodPackage ?? false) : "");
    params.set("lodging_flexibility", payload.lodgingFlexibility ?? "");
    params.set("transport", payload.transport ?? "");
    params.set("carpool_capacity", payload.transport === "driving-space" ? (payload.carpoolCapacity ?? "") : "");
    params.set("dietary_notes", formatDietary(payload.dietary ?? []));
  }

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      redirect: "follow",
    });
    return Response.json({ ok: true });
  } catch (err) {
    console.error("RSVP webhook error:", err);
    return Response.json({ error: "Failed to submit." }, { status: 500 });
  }
}
