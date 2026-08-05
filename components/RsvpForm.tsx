"use client";

import { useState } from "react";
import { Plus, X, ChevronLeft } from "lucide-react";

const BURGUNDY   = "#591e2a";
const GOLD       = "#C4A870";
const OLIVE      = "#464719";
const MAUVE      = "#DDD5BF";

// ── Types ────────────────────────────────────────────────────────────────────

type DietaryOption =
  | "vegetarian" | "pescatarian" | "vegan"
  | "gluten-free" | "dairy-free" | "nut-allergy"
  | "other" | "none";

type GuestDietary = {
  name: string;
  restrictions: DietaryOption[];
  otherText: string;
};

type Accommodation = "cabin" | "camping" | "offsite" | null;
type OffsiteDay = "thursday" | "friday" | "saturday" | "sunday";
type Transport = "driving-space" | "driving-nospace" | "need-ride" | "unsure" | null;
type LodgingFlexibility = "firm" | "flexible" | null;

type PartyMember = {
  firstName: string;
  lastName: string;
  attending: boolean;
};

type FormState = {
  declineNote: string;
  partyMembers: PartyMember[];
  accommodation: Accommodation;
  offsiteDays: OffsiteDay[];
  offsiteFoodPackage: boolean;
  lodgingFlexibility: LodgingFlexibility;
  transport: Transport;
  carpoolCapacity: string;
  dietary: GuestDietary[];
};

type Step =
  | "party"
  | "accom"
  | "transport"
  | "dietary"
  | "review"
  | "decline"
  | "thankyou"
  | "declined";

const DIETARY_OPTIONS: { value: DietaryOption; label: string }[] = [
  { value: "vegetarian",  label: "Vegetarian" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "vegan",       label: "Vegan" },
  { value: "gluten-free", label: "Gluten-free" },
  { value: "dairy-free",  label: "Dairy-free" },
  { value: "nut-allergy", label: "Nut allergy" },
  { value: "other",       label: "Other" },
  { value: "none",        label: "No dietary restrictions" },
];

const ACCOM_OPTIONS = [
  {
    value: "cabin" as const,
    label: "On-Site Cabin / Lodge Room",
    description:
      "Private cabin or lodge room on the property for all three nights (Thursday–Sunday), with full access to the grounds and the onsen. If you stay on-site, the venue will reach out directly with coordination and booking links. You don't need to contact Beyul yourself.",
    priceLine: "Lodging: approx. $500/person. Food package: approx. $250/person (see below for what's covered). Anyone with their own bed or sleeping space is counted as a full person for lodging pricing.",
  },
  {
    value: "camping" as const,
    label: "On-Site Camping",
    description:
      "Pitch a tent on the property for all three nights (Thursday–Sunday). No RVs or campers allowed on-site. Includes access to on-site showers and restrooms, plus the same full access to common spaces and the onsen. If you stay on-site, the venue will reach out directly with coordination links. You don't need to contact Beyul yourself.",
    priceLine: "Lodging: approx. $50/person. Food package: approx. $250/person (see below for what's covered). Anyone with their own bed or sleeping space is counted as a full person for lodging pricing.",
  },
  {
    value: "offsite" as const,
    label: "Off-Site / Day Guest",
    description:
      "Stay nearby (hotel, Airbnb, or with family/friends) and join us for the wedding events. The closest hotels are in Basalt, a minimum 45-minute drive. Guests staying off-site aren't permitted to drive themselves to and from the property — this is a county law that Beyul is required to enforce. A shuttle service will run between hotels and the venue instead. If you choose this option, we'll reach out with hotel recommendations and shuttle details.",
    priceLine: "Lodging: booked and paid for on your own. Food package: optional add-on, see below.",
  },
];

const OFFSITE_DAYS: { value: OffsiteDay; label: string }[] = [
  { value: "thursday", label: "Thursday, July 29 (Arrival Day / Welcome Dinner)" },
  { value: "friday",   label: "Friday, July 30 (The Wedding)" },
  { value: "saturday", label: "Saturday, July 31 (Rest & Recovery)" },
  { value: "sunday",   label: "Sunday, August 1 (Departure)" },
];

const TRANSPORT_OPTIONS = [
  {
    value: "driving-space" as const,
    label: "Driving: I have room for passengers from Denver",
  },
  {
    value: "driving-nospace" as const,
    label: "Driving: no room for extra passengers",
  },
  {
    value: "need-ride" as const,
    label: "I'd like a ride from Denver",
  },
  {
    value: "unsure" as const,
    label: "Not sure yet",
  },
];

// ── Tabs ─────────────────────────────────────────────────────────────────────

const TABS: { id: Step; label: string }[] = [
  { id: "party",     label: "Party" },
  { id: "accom",     label: "Stay" },
  { id: "transport", label: "Getting There" },
  { id: "dietary",   label: "Dietary" },
  { id: "review",    label: "Review" },
];

function nextTab(current: Step): Step {
  const idx = TABS.findIndex((t) => t.id === current);
  return TABS[Math.min(idx + 1, TABS.length - 1)].id;
}

function TabBar({
  current,
  onSelect,
  incomplete,
}: {
  current: Step;
  onSelect: (id: Step) => void;
  incomplete: Set<Step>;
}) {
  return (
    <div
      className="flex gap-1 mb-8 overflow-x-auto"
      style={{ borderBottom: "1px solid rgba(89,30,42,0.15)" }}
    >
      {TABS.map((t) => {
        const active = t.id === current;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onSelect(t.id)}
            className="relative flex-shrink-0 px-3 py-2.5 font-syne text-[11px] tracking-[0.14em] uppercase whitespace-nowrap transition-colors"
            style={{
              color: active ? BURGUNDY : "rgba(70,71,25,0.55)",
              borderBottom: active ? `2px solid ${BURGUNDY}` : "2px solid transparent",
            }}
          >
            {t.label}
            {incomplete.has(t.id) && (
              <span
                className="absolute top-1.5 right-0.5 w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: GOLD }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

// ── Shared validity checks ──────────────────────────────────────────────────

function isPartyValid(state: FormState): boolean {
  return (
    state.partyMembers.length > 0 &&
    state.partyMembers.every((m) => m.firstName.trim() !== "" && m.lastName.trim() !== "")
  );
}

function isAccomValid(state: FormState): boolean {
  return (
    state.accommodation !== null &&
    (state.accommodation !== "offsite" || state.offsiteDays.length > 0) &&
    state.lodgingFlexibility !== null
  );
}

function isTransportValid(state: FormState): boolean {
  return (
    state.transport !== null &&
    (state.transport !== "driving-space" || state.carpoolCapacity.trim() !== "")
  );
}

function isDietaryValid(state: FormState): boolean {
  const attendingMembers = state.partyMembers.filter((m) => m.attending);
  return attendingMembers.every((m) => {
    const name = `${m.firstName} ${m.lastName}`.trim();
    const guest = state.dietary.find((d) => d.name === name);
    return !!guest && guest.restrictions.length > 0;
  });
}

// ── Shared UI pieces ──────────────────────────────────────────────────────────

function FormLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="font-syne text-[13px] tracking-[0.22em] uppercase mb-1"
      style={{ color: OLIVE, opacity: 0.65 }}
    >
      {children}
    </p>
  );
}

function FormInput({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div>
      <FormLabel>{label}</FormLabel>
      <input
        {...props}
        className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-colors"
        style={{
          backgroundColor: "rgba(255,255,255,0.3)",
          border: "1px solid rgba(255,255,255,0.45)",
          color: OLIVE,
          fontFamily: "inherit",
        }}
        onFocus={(e) => {
          e.currentTarget.style.border = `1px solid ${BURGUNDY}`;
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          e.currentTarget.style.border = "1px solid rgba(255,255,255,0.45)";
          props.onBlur?.(e);
        }}
      />
    </div>
  );
}

function NextButton({
  onClick,
  disabled,
  children = "Continue",
}: {
  onClick: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full font-syne text-[13px] tracking-[0.2em] uppercase py-4 transition-opacity disabled:opacity-40"
      style={{ backgroundColor: BURGUNDY, color: MAUVE }}
    >
      {children}
    </button>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1 font-body text-sm transition-opacity hover:opacity-70"
      style={{ color: OLIVE, opacity: 0.55 }}
    >
      <ChevronLeft size={14} />
      Back
    </button>
  );
}

function OptionCard({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left rounded-xl px-4 py-4 transition-all"
      style={{
        backgroundColor: selected ? "rgba(89,30,42,0.12)" : "rgba(255,255,255,0.18)",
        border: selected ? `2px solid ${BURGUNDY}` : "1px solid rgba(255,255,255,0.35)",
      }}
    >
      {children}
    </button>
  );
}

// ── Steps ────────────────────────────────────────────────────────────────────

function StepParty({
  state,
  update,
  onContinue,
}: {
  state: FormState;
  update: (patch: Partial<FormState>) => void;
  onContinue: () => void;
}) {
  const setMember = (idx: number, patch: Partial<PartyMember>) => {
    const next = [...state.partyMembers];
    next[idx] = { ...next[idx], ...patch };
    update({ partyMembers: next });
  };

  const addGuest = () =>
    update({
      partyMembers: [...state.partyMembers, { firstName: "", lastName: "", attending: true }],
    });

  const removeGuest = (idx: number) => {
    update({ partyMembers: state.partyMembers.filter((_, i) => i !== idx) });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="font-heading mb-1"
          style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
        >
          Who&apos;s in your party?
        </h2>
        <p className="font-body text-sm" style={{ color: OLIVE, opacity: 0.65 }}>
          Add everyone in your group and check off who&apos;ll actually be joining — it&apos;s okay if it&apos;s a mix.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {state.partyMembers.map((member, idx) => (
          <div
            key={idx}
            className="rounded-xl px-4 py-4"
            style={{
              backgroundColor: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.3)",
            }}
          >
            <div className="flex items-start gap-2">
              <div className="flex-1 flex gap-2">
                <div className="flex-1">
                  <FormInput
                    label="First name"
                    type="text"
                    placeholder="First name"
                    value={member.firstName}
                    onChange={(e) => setMember(idx, { firstName: e.target.value })}
                    autoComplete={idx === 0 ? "given-name" : "off"}
                  />
                </div>
                <div className="flex-1">
                  <FormInput
                    label="Last name"
                    type="text"
                    placeholder="Last name"
                    value={member.lastName}
                    onChange={(e) => setMember(idx, { lastName: e.target.value })}
                    autoComplete={idx === 0 ? "family-name" : "off"}
                  />
                </div>
              </div>
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => removeGuest(idx)}
                  className="mt-5 flex-shrink-0 rounded-full p-1 transition-opacity hover:opacity-70"
                  style={{ backgroundColor: "rgba(89,30,42,0.15)", color: BURGUNDY }}
                  aria-label="Remove guest"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <label className="flex items-center gap-3 mt-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={member.attending}
                onChange={() => setMember(idx, { attending: !member.attending })}
                className="w-4 h-4 rounded flex-shrink-0"
                style={{ accentColor: BURGUNDY }}
              />
              <span className="font-body text-sm" style={{ color: OLIVE, opacity: 0.85 }}>
                {member.attending ? "Will be joining us" : "Won't be able to make it"}
              </span>
            </label>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addGuest}
        className="flex items-center gap-2 font-body text-sm transition-opacity hover:opacity-70"
        style={{ color: BURGUNDY }}
      >
        <Plus size={15} />
        Add another guest
      </button>

      <NextButton onClick={onContinue} disabled={!isPartyValid(state)} />
    </div>
  );
}

function StepDecline({
  state,
  update,
  onBack,
  onSubmit,
  submitting,
}: {
  state: FormState;
  update: (patch: Partial<FormState>) => void;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      <BackButton onClick={onBack} />
      <div>
        <h2
          className="font-heading mb-2"
          style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
        >
          We&apos;ll miss you.
        </h2>
        <p className="font-body text-sm leading-relaxed" style={{ color: OLIVE, opacity: 0.7 }}>
          Completely understood. Thank you for letting us know.
        </p>
      </div>

      <div>
        <FormLabel>Leave a note for the couple (optional)</FormLabel>
        <textarea
          value={state.declineNote}
          onChange={(e) => update({ declineNote: e.target.value })}
          placeholder="Anything you'd like to say..."
          rows={4}
          className="w-full rounded-lg px-3 py-2.5 text-sm outline-none resize-none transition-colors"
          style={{
            backgroundColor: "rgba(255,255,255,0.3)",
            border: "1px solid rgba(255,255,255,0.45)",
            color: OLIVE,
            fontFamily: "inherit",
          }}
          onFocus={(e) => { e.currentTarget.style.border = `1px solid ${BURGUNDY}`; }}
          onBlur={(e) => { e.currentTarget.style.border = "1px solid rgba(255,255,255,0.45)"; }}
        />
      </div>

      <NextButton onClick={onSubmit} disabled={submitting}>
        {submitting ? "Sending..." : "Submit"}
      </NextButton>
    </div>
  );
}

function StepAccom({
  state,
  update,
  onNext,
}: {
  state: FormState;
  update: (patch: Partial<FormState>) => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="font-heading mb-1"
          style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
        >
          Choose your stay
        </h2>
        <p className="font-body text-sm leading-relaxed" style={{ color: OLIVE, opacity: 0.65 }}>
          Beyul has limited on-site lodging. Pricing below is approximate and paid directly to the venue, separate from anything on this site.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {ACCOM_OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            selected={state.accommodation === opt.value}
            onClick={() => update({ accommodation: opt.value, offsiteDays: [] })}
          >
            <p
              className="font-heading text-sm font-semibold mb-1"
              style={{ color: BURGUNDY }}
            >
              {opt.label}
            </p>
            <p className="font-body text-xs leading-relaxed mb-2" style={{ color: OLIVE, opacity: 0.75 }}>
              {opt.description}
            </p>
            <p className="font-body text-xs font-semibold leading-relaxed" style={{ color: BURGUNDY, opacity: 0.85 }}>
              {opt.priceLine}
            </p>
          </OptionCard>
        ))}
      </div>

      {(state.accommodation === "cabin" || state.accommodation === "camping") && (
        <div
          className="rounded-xl p-4"
          style={{ border: "1px solid rgba(89,30,42,0.2)", backgroundColor: "rgba(89,30,42,0.04)" }}
        >
          <p
            className="font-heading text-sm font-semibold mb-1"
            style={{ color: BURGUNDY }}
          >
            Food package included
          </p>
          <p className="font-body text-xs leading-relaxed" style={{ color: OLIVE, opacity: 0.75 }}>
            Covers Friday breakfast and lunch, Saturday breakfast, lunch, and dinner, and Sunday breakfast. Babies under 2 eat free, and kids ages 3-9 are half off the food package portion.
          </p>
        </div>
      )}

      {state.accommodation === "offsite" && (
        <div>
          <FormLabel>Which days will you be in the area? (select all that apply)</FormLabel>
          <div className="flex flex-col gap-2 mt-2">
            {OFFSITE_DAYS.map((opt) => (
              <OptionCard
                key={opt.value}
                selected={state.offsiteDays.includes(opt.value)}
                onClick={() =>
                  update({
                    offsiteDays: state.offsiteDays.includes(opt.value)
                      ? state.offsiteDays.filter((d) => d !== opt.value)
                      : [...state.offsiteDays, opt.value],
                  })
                }
              >
                <span className="font-body text-sm" style={{ color: OLIVE }}>{opt.label}</span>
              </OptionCard>
            ))}
          </div>

          <div className="mt-3">
            <OptionCard
              selected={state.offsiteFoodPackage}
              onClick={() => update({ offsiteFoodPackage: !state.offsiteFoodPackage })}
            >
              <p
                className="font-heading text-sm font-semibold mb-1"
                style={{ color: BURGUNDY }}
              >
                Add the food package: approx. $250 per person
              </p>
              <p className="font-body text-xs leading-relaxed" style={{ color: OLIVE, opacity: 0.75 }}>
                Covers Friday breakfast and lunch, Saturday breakfast, lunch, and dinner, and Sunday breakfast. Babies under 2 eat free, and kids ages 3-9 are half off. Want to join us for any group meal? You'll need to add this. Individual meals aren't available on their own.
              </p>
            </OptionCard>
          </div>
        </div>
      )}

      <div>
        <FormLabel>Are you firm on your lodging choice, or flexible?</FormLabel>
        <div className="flex flex-col gap-2 mt-2">
          {[
            { value: "firm" as const,     label: "I'm firm with my lodging choice" },
            { value: "flexible" as const, label: "I'm flexible and will stay at a nearby hotel if there are any issues with space" },
          ].map((opt) => (
            <OptionCard
              key={opt.value}
              selected={state.lodgingFlexibility === opt.value}
              onClick={() => update({ lodgingFlexibility: opt.value })}
            >
              <span className="font-body text-sm" style={{ color: OLIVE }}>{opt.label}</span>
            </OptionCard>
          ))}
        </div>
      </div>

      <NextButton onClick={onNext} disabled={!isAccomValid(state)} />
    </div>
  );
}

function StepTransport({
  state,
  update,
  onNext,
}: {
  state: FormState;
  update: (patch: Partial<FormState>) => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="font-heading mb-1"
          style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
        >
          Getting there
        </h2>
        <p className="font-body text-sm leading-relaxed" style={{ color: OLIVE, opacity: 0.65 }}>
          Beyul is remote. Denver Airport is about a 4-hour drive. We&apos;re working to set up carpools so no one has to rent a car they won&apos;t need all weekend. We&apos;ll reach out in a few months to help coordinate rides to and from the airport and venue.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {TRANSPORT_OPTIONS.map((opt) => (
          <OptionCard
            key={opt.value}
            selected={state.transport === opt.value}
            onClick={() => update({ transport: opt.value, carpoolCapacity: "" })}
          >
            <span className="font-body text-sm" style={{ color: OLIVE }}>{opt.label}</span>
          </OptionCard>
        ))}
      </div>

      {state.transport === "driving-space" && (
        <FormInput
          label="How many passengers can you fit (from Denver)?"
          type="number"
          placeholder="e.g. 3"
          min="1"
          max="8"
          value={state.carpoolCapacity}
          onChange={(e) => update({ carpoolCapacity: e.target.value })}
        />
      )}

      <NextButton onClick={onNext} disabled={!isTransportValid(state)} />
    </div>
  );
}

function GuestDietaryCard({
  guest,
  onChange,
}: {
  guest: GuestDietary;
  onChange: (updated: GuestDietary) => void;
}) {
  const toggle = (opt: DietaryOption) => {
    if (opt === "none") {
      onChange({ ...guest, restrictions: ["none"], otherText: "" });
      return;
    }
    const current = guest.restrictions.filter((r) => r !== "none");
    const next = current.includes(opt)
      ? current.filter((r) => r !== opt)
      : [...current, opt];
    onChange({ ...guest, restrictions: next });
  };

  return (
    <div
      className="rounded-xl px-4 py-4"
      style={{
        backgroundColor: "rgba(255,255,255,0.15)",
        border: "1px solid rgba(255,255,255,0.3)",
      }}
    >
      <p
        className="font-heading text-sm font-semibold mb-3"
        style={{ color: BURGUNDY }}
      >
        {guest.name}
      </p>
      <div className="flex flex-col gap-2">
        {DIETARY_OPTIONS.map((opt) => {
          const checked = guest.restrictions.includes(opt.value);
          return (
            <label
              key={opt.value}
              className="flex items-center gap-3 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(opt.value)}
                className="w-4 h-4 rounded flex-shrink-0"
                style={{ accentColor: BURGUNDY }}
              />
              <span
                className="font-body text-sm"
                style={{
                  color: OLIVE,
                  fontWeight: opt.value === "none" ? 500 : 400,
                  opacity: opt.value === "none" ? 0.9 : 0.8,
                }}
              >
                {opt.label}
              </span>
            </label>
          );
        })}
      </div>

      {guest.restrictions.includes("other") && (
        <div className="mt-3">
          <input
            type="text"
            placeholder="Please describe..."
            value={guest.otherText}
            onChange={(e) => onChange({ ...guest, otherText: e.target.value })}
            className="w-full rounded-lg px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: "rgba(255,255,255,0.3)",
              border: "1px solid rgba(255,255,255,0.45)",
              color: OLIVE,
              fontFamily: "inherit",
            }}
            onFocus={(e) => { e.currentTarget.style.border = `1px solid ${BURGUNDY}`; }}
            onBlur={(e) => { e.currentTarget.style.border = "1px solid rgba(255,255,255,0.45)"; }}
          />
        </div>
      )}

      {guest.restrictions.length === 0 && (
        <p className="font-body text-xs mt-2" style={{ color: BURGUNDY, opacity: 0.7 }}>
          Please select at least one option.
        </p>
      )}
    </div>
  );
}

function StepDietary({
  state,
  update,
  onNext,
}: {
  state: FormState;
  update: (patch: Partial<FormState>) => void;
  onNext: () => void;
}) {
  const attendingMembers = state.partyMembers.filter((m) => m.attending);

  const syncedDietary: GuestDietary[] = attendingMembers.map((m) => {
    const name = `${m.firstName} ${m.lastName}`.trim();
    const existing = state.dietary.find((d) => d.name === name);
    return existing ?? { name, restrictions: [], otherText: "" };
  });

  const updateGuest = (idx: number, updated: GuestDietary) => {
    const next = [...syncedDietary];
    next[idx] = updated;
    update({ dietary: next });
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2
          className="font-heading mb-1"
          style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
        >
          Dietary needs
        </h2>
        <p className="font-body text-sm" style={{ color: OLIVE, opacity: 0.65 }}>
          Select all that apply for each member of your party who&apos;ll be joining.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {syncedDietary.map((guest, idx) => (
          <GuestDietaryCard
            key={guest.name + idx}
            guest={guest}
            onChange={(updated) => updateGuest(idx, updated)}
          />
        ))}
      </div>

      <NextButton onClick={onNext} disabled={!isDietaryValid(state)} />
    </div>
  );
}

function accomLabel(a: Accommodation): string {
  if (a === "cabin")   return "On-site cabin / lodge room";
  if (a === "camping") return "On-site camping";
  if (a === "offsite") return "Off-site / day guest";
  return "N/A";
}

function transportLabel(t: Transport): string {
  if (t === "driving-space")  return "Driving: have room for passengers";
  if (t === "driving-nospace") return "Driving: no room for extra passengers";
  if (t === "need-ride")       return "Would like a ride from Denver";
  if (t === "unsure")          return "Not sure yet";
  return "N/A";
}

function dietaryLabel(g: GuestDietary): string {
  if (g.restrictions.includes("none")) return "No dietary restrictions";
  const labels = g.restrictions.map((r) => {
    if (r === "other") return g.otherText || "Other";
    return DIETARY_OPTIONS.find((o) => o.value === r)?.label ?? r;
  });
  return labels.join(", ");
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="flex flex-col gap-0.5 py-3"
      style={{ borderBottom: "1px solid rgba(89,30,42,0.12)" }}
    >
      <p
        className="font-syne text-[11px] tracking-[0.2em] uppercase"
        style={{ color: OLIVE, opacity: 0.5 }}
      >
        {label}
      </p>
      <p className="font-body text-sm" style={{ color: OLIVE }}>
        {value}
      </p>
    </div>
  );
}

function StepReview({
  state,
  onSubmit,
  submitting,
  canSubmit,
  missingTabs,
  onSelectTab,
}: {
  state: FormState;
  onSubmit: () => void;
  submitting: boolean;
  canSubmit: boolean;
  missingTabs: { id: Step; label: string }[];
  onSelectTab: (id: Step) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <h2
        className="font-heading"
        style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
      >
        Review &amp; submit
      </h2>

      <div
        className="rounded-xl px-4"
        style={{
          backgroundColor: "rgba(255,255,255,0.15)",
          border: "1px solid rgba(255,255,255,0.3)",
        }}
      >
        <ReviewRow
          label="Party — joining"
          value={
            state.partyMembers
              .filter((m) => m.attending)
              .map((m) => `${m.firstName} ${m.lastName}`.trim())
              .join(", ") || "None"
          }
        />
        {state.partyMembers.some((m) => !m.attending) && (
          <ReviewRow
            label="Party — not joining"
            value={state.partyMembers
              .filter((m) => !m.attending)
              .map((m) => `${m.firstName} ${m.lastName}`.trim())
              .join(", ")}
          />
        )}
        <ReviewRow label="Accommodation" value={accomLabel(state.accommodation)} />
        {state.accommodation === "offsite" && (
          <ReviewRow
            label="Days in the area"
            value={OFFSITE_DAYS.filter((d) => state.offsiteDays.includes(d.value)).map((d) => d.label).join(", ")}
          />
        )}
        {state.accommodation === "offsite" && (
          <ReviewRow
            label="Food package"
            value={state.offsiteFoodPackage ? "Added (approx. $250/person)" : "Not added"}
          />
        )}
        <ReviewRow
          label="Lodging flexibility"
          value={state.lodgingFlexibility === "firm" ? "Firm on choice" : "Flexible, will move to a hotel if needed"}
        />
        <ReviewRow label="Transportation" value={transportLabel(state.transport)} />
        {state.transport === "driving-space" && (
          <ReviewRow label="Carpool capacity" value={`${state.carpoolCapacity} passenger(s)`} />
        )}
        {state.dietary.map((g) => (
          <ReviewRow key={g.name} label={`${g.name}: dietary`} value={dietaryLabel(g)} />
        ))}
      </div>

      {missingTabs.length > 0 && (
        <p className="font-body text-xs text-center" style={{ color: BURGUNDY, opacity: 0.75 }}>
          Please finish:{" "}
          {missingTabs.map((t, i) => (
            <span key={t.id}>
              <button
                type="button"
                onClick={() => onSelectTab(t.id)}
                className="underline underline-offset-2"
                style={{ color: BURGUNDY }}
              >
                {t.label}
              </button>
              {i < missingTabs.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      )}

      <NextButton onClick={onSubmit} disabled={submitting || !canSubmit}>
        {submitting ? "Submitting..." : "Submit RSVP"}
      </NextButton>
    </div>
  );
}

// ── Thank-you states ──────────────────────────────────────────────────────────

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

function ThankyouAttending({ names }: { names: string[] }) {
  return (
    <div className="text-center flex flex-col gap-4 py-4">
      <p
        className="font-display text-5xl"
        style={{ color: BURGUNDY }}
      >
        {joinNames(names)}!
      </p>
      <h2
        className="font-heading"
        style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
      >
        You&apos;re {names.length > 1 ? "all " : ""}on the list.
      </h2>
      <p className="font-body text-sm leading-relaxed" style={{ color: OLIVE, opacity: 0.75 }}>
        We&apos;re so excited to celebrate with you at Beyul. We&apos;ll be in touch with
        booking details and logistics as we get closer.
      </p>
      <p className="font-body text-sm" style={{ color: OLIVE, opacity: 0.5 }}>
        July 29 – August 1, 2027
      </p>
    </div>
  );
}

function ThankyouDecline() {
  return (
    <div className="text-center flex flex-col gap-4 py-4">
      <h2
        className="font-heading"
        style={{ color: BURGUNDY, fontSize: "clamp(1.4rem,5vw,1.9rem)", fontWeight: 700 }}
      >
        We&apos;ll miss you.
      </h2>
      <p className="font-body text-sm leading-relaxed" style={{ color: OLIVE, opacity: 0.75 }}>
        Thank you for letting us know. If anything changes, reach out and we&apos;ll see what we can do.
      </p>
    </div>
  );
}

// ── Main form component ───────────────────────────────────────────────────────

const INITIAL_STATE: FormState = {
  declineNote: "",
  partyMembers: [{ firstName: "", lastName: "", attending: true }],
  accommodation: null,
  offsiteDays: [],
  offsiteFoodPackage: false,
  lodgingFlexibility: null,
  transport: null,
  carpoolCapacity: "",
  dietary: [],
};

export default function RsvpForm() {
  const [step, setStep] = useState<Step>("party");
  const [state, setState] = useState<FormState>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (patch: Partial<FormState>) =>
    setState((prev) => ({ ...prev, ...patch }));

  const submit = async (payload: FormState) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Submission failed");
      const anyAttending = payload.partyMembers.some((m) => m.attending);
      setStep(anyAttending ? "thankyou" : "declined");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const anyAttending = state.partyMembers.some((m) => m.attending);

  const handlePartyContinue = () => {
    setStep(anyAttending ? "accom" : "decline");
  };

  const partyValid = isPartyValid(state);
  const accomValid = isAccomValid(state);
  const transportValid = isTransportValid(state);
  const dietaryValid = isDietaryValid(state);

  const incompleteTabs = new Set<Step>();
  if (!partyValid) incompleteTabs.add("party");
  if (anyAttending) {
    if (!accomValid) incompleteTabs.add("accom");
    if (!transportValid) incompleteTabs.add("transport");
    if (!dietaryValid) incompleteTabs.add("dietary");
  }

  const canSubmit = anyAttending
    ? partyValid && accomValid && transportValid && dietaryValid
    : partyValid;

  const missingTabs = TABS.filter((t) => incompleteTabs.has(t.id));

  const isTabStep = step !== "decline" && step !== "thankyou" && step !== "declined";

  return (
    <div className="w-full max-w-md mx-auto">
      {error && (
        <div
          className="mb-4 rounded-lg px-4 py-3 font-body text-sm"
          style={{ backgroundColor: "rgba(89,30,42,0.15)", color: BURGUNDY }}
        >
          {error}
        </div>
      )}

      {isTabStep && (
        <TabBar current={step} onSelect={setStep} incomplete={incompleteTabs} />
      )}

      {step === "party" && (
        <StepParty
          state={state}
          update={update}
          onContinue={handlePartyContinue}
        />
      )}

      {step === "decline" && (
        <StepDecline
          state={state}
          update={update}
          onBack={() => setStep("party")}
          onSubmit={() => submit(state)}
          submitting={submitting}
        />
      )}

      {step === "accom" && (
        <StepAccom
          state={state}
          update={update}
          onNext={() => setStep(nextTab("accom"))}
        />
      )}

      {step === "transport" && (
        <StepTransport
          state={state}
          update={update}
          onNext={() => setStep(nextTab("transport"))}
        />
      )}

      {step === "dietary" && (
        <StepDietary
          state={state}
          update={update}
          onNext={() => setStep(nextTab("dietary"))}
        />
      )}

      {step === "review" && (
        <StepReview
          state={state}
          onSubmit={() => submit(state)}
          submitting={submitting}
          canSubmit={canSubmit}
          missingTabs={missingTabs}
          onSelectTab={setStep}
        />
      )}

      {step === "thankyou" && (
        <ThankyouAttending
          names={state.partyMembers.filter((m) => m.attending).map((m) => m.firstName)}
        />
      )}
      {step === "declined" && <ThankyouDecline />}
    </div>
  );
}
