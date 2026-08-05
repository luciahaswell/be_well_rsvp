"use client";

import RsvpForm from "./RsvpForm";

const SAGE       = "#7A8A42";
const BURGUNDY   = "#591e2a";
const GOLD       = "#C4A870";
const ORANGE     = "#B87448";
const PERIWINKLE = "#8899AB";
const OLIVE      = "#464719";
const MAUVE      = "#DDD5BF";

const schedule = [
  {
    day: "Thursday",
    date: "July 29",
    title: "Arrival Day",
    body: "Check-in begins at 4PM. Everyone arrives and settles into cabins, tents, or their room for the weekend. Welcome dinner that evening at 7PM.",
  },
  {
    day: "Friday",
    date: "July 30",
    title: "The Wedding",
    body: "Ceremony and reception at Beyul.",
  },
  {
    day: "Saturday",
    date: "July 31",
    title: "Rest & Recovery",
    body: "A slower day to relax, explore the property, and spend time together: the onsen, hikes, and a few planned activities. The formal schedule will be posted on the wedding site when we finish planning.",
  },
  {
    day: "Sunday",
    date: "August 1",
    title: "Departure",
    body: "Brunch, then checkout at 10:30AM. Goodbyes.",
  },
];

export default function MainContent() {
  return (
    <div style={{ backgroundColor: SAGE, color: OLIVE }}>

      {/* ── Welcome ── sage green */}
      <section
        className="px-6 py-16 md:py-24"
        style={{ backgroundColor: SAGE }}
      >
        <div className="max-w-2xl mx-auto relative">
          {/* Decorative stars */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
            overflow="visible"
          >
            <g fill={BURGUNDY} opacity="0.3">
              <path d="M0,-9 L2.2,-2.2 L9,0 L2.2,2.2 L0,9 L-2.2,2.2 L-9,0 L-2.2,-2.2Z" transform="translate(3%, 15%)" />
              <path d="M0,-7 L1.7,-1.7 L7,0 L1.7,1.7 L0,7 L-1.7,1.7 L-7,0 L-1.7,-1.7Z" transform="translate(97%, 12%)" />
              <path d="M0,-5 L1.2,-1.2 L5,0 L1.2,1.2 L0,5 L-1.2,1.2 L-5,0 L-1.2,-1.2Z" transform="translate(5%, 80%)" />
              <path d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2Z" transform="translate(95%, 75%)" />
            </g>
            <g fill={GOLD} opacity="0.4">
              <circle cx="2%" cy="50%" r="3" />
              <circle cx="98%" cy="45%" r="4" />
            </g>
          </svg>

          <p
            className="font-syne text-[13px] tracking-[0.3em] uppercase mb-5"
            style={{ color: OLIVE, opacity: 0.55 }}
          >
            Welcome
          </p>
          <h1
            className="font-heading leading-tight mb-6"
            style={{
              color: OLIVE,
              fontSize: "clamp(2.2rem, 8vw, 4rem)",
              fontWeight: 800,
            }}
          >
            Welcome to our wedding weekend!
          </h1>
          <p
            className="font-body text-base leading-relaxed mb-4"
            style={{ color: OLIVE, opacity: 0.8 }}
          >
            We are getting married, and we want you there for the whole weekend, not just the ceremony.
          </p>
          <p
            className="font-body text-base leading-relaxed mb-4"
            style={{ color: OLIVE, opacity: 0.75 }}
          >
            We&apos;re gathering at{" "}
            <strong style={{ opacity: 1 }}>Beyul Retreat in Meredith, Colorado</strong>{" "}
            for three nights: Thursday, July 29 through Sunday, August 1, 2027. Most everyone
            will be staying together on-site, which is the whole point: a rare chance for the
            people from all the different parts of our lives.
          </p>
          <p
            className="font-body text-base leading-relaxed"
            style={{ color: OLIVE, opacity: 0.75 }}
          >
            Family, childhood friends, college friends, Denver friends — people from every part
            of our lives. Having everyone together for the whole weekend means real time to
            catch up.
          </p>
        </div>
      </section>

      {/* Wave divider sage → burgundy */}
      <div style={{ backgroundColor: BURGUNDY, lineHeight: 0, marginBottom: "-1px" }} aria-hidden="true">
        <svg viewBox="0 0 1200 80" preserveAspectRatio="none" style={{ width: "100%", display: "block", height: "60px" }}>
          <path d="M0,0 L0,30 C200,80 400,10 600,55 C800,90 1000,15 1200,45 L1200,0 Z" fill={SAGE} />
        </svg>
      </div>

      {/* ── Weekend Shape ── burgundy */}
      <section
        className="px-6 py-16 md:py-24"
        style={{
          backgroundColor: BURGUNDY,
          backgroundImage: `repeating-linear-gradient(-45deg, transparent 0px, transparent 22px, rgba(180,166,75,0.07) 22px, rgba(180,166,75,0.07) 23px)`,
        }}
      >
        <div className="max-w-2xl mx-auto">
          <p
            className="font-syne text-[13px] tracking-[0.3em] uppercase mb-8"
            style={{ color: GOLD, opacity: 0.85 }}
          >
            The shape of the weekend
          </p>

          <div className="flex flex-col gap-4">
            {schedule.map((item) => (
              <div
                key={item.day}
                className="rounded-xl px-5 py-5"
                style={{
                  backgroundColor: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.14)",
                }}
              >
                <div className="flex items-baseline gap-3 mb-2">
                  <span
                    className="font-syne text-[11px] tracking-[0.25em] uppercase flex-shrink-0"
                    style={{ color: GOLD, opacity: 0.8 }}
                  >
                    {item.day}, {item.date}
                  </span>
                </div>
                <p
                  className="font-heading text-base mb-1"
                  style={{ color: MAUVE, fontWeight: 700 }}
                >
                  {item.title}
                </p>
                <p
                  className="font-body text-sm leading-relaxed"
                  style={{ color: MAUVE, opacity: 0.65 }}
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wave divider burgundy → periwinkle */}
      <div style={{ backgroundColor: PERIWINKLE, lineHeight: 0, marginBottom: "-1px" }} aria-hidden="true">
        <svg viewBox="0 0 1200 80" preserveAspectRatio="none" style={{ width: "100%", display: "block", height: "60px" }}>
          <path d="M0,0 L0,25 C350,78 750,15 1200,60 L1200,0 Z" fill={BURGUNDY} />
        </svg>
      </div>

      {/* ── RSVP ── periwinkle */}
      <section
        className="px-6 py-16 md:py-24"
        style={{ backgroundColor: PERIWINKLE }}
      >
        <div className="max-w-md mx-auto">
          <p
            className="font-syne text-[13px] tracking-[0.3em] uppercase mb-5"
            style={{ color: BURGUNDY, opacity: 0.7 }}
          >
            RSVP
          </p>
          <h2
            className="font-heading leading-tight mb-4"
            style={{ color: BURGUNDY, fontSize: "clamp(1.8rem,6vw,2.6rem)", fontWeight: 700 }}
          >
            We can&apos;t wait to celebrate with you.
          </h2>
          <p
            className="font-body text-base leading-relaxed mb-10"
            style={{ color: OLIVE, opacity: 0.75 }}
          >
            Beyul Retreat: 32 acres of Colorado wilderness, our home base for three nights
            from July 29 to August 1, 2027. It&apos;s remote — plan on a few hours&apos; drive
            from Denver — but we&apos;re organizing carpools and shuttles, so you won&apos;t
            need to rent a car for the weekend. Space is genuinely limited and guests book their
            stay directly with the venue. The venue will reach out to you when it&apos;s time
            to book — no need to reach out to them. Please respond by{" "}
            <strong>October 31, 2026</strong> so we can finalize rooming and catering.
          </p>
          <RsvpForm />
        </div>
      </section>

      {/* Wave divider periwinkle → mauve */}
      <div style={{ backgroundColor: MAUVE, lineHeight: 0, marginBottom: "-1px" }} aria-hidden="true">
        <svg viewBox="0 0 1200 80" preserveAspectRatio="none" style={{ width: "100%", display: "block", height: "60px" }}>
          <path d="M0,0 L0,35 C200,78 400,20 600,58 C800,85 1000,25 1200,50 L1200,0 Z" fill={PERIWINKLE} />
        </svg>
      </div>

      {/* ── Footer ── periwinkle */}
      <footer
        className="flex flex-col items-center"
        style={{ backgroundColor: PERIWINKLE }}
      >
        {/* Mountain + treeline illustration */}
        <svg
          viewBox="0 0 800 160"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "100%", display: "block" }}
          aria-hidden="true"
        >
          <polygon
            points="0,160 0,95 130,32 280,80 430,22 580,70 720,28 800,55 800,160"
            fill={MAUVE}
            opacity="0.45"
          />
          <polygon
            points="0,160 0,118 180,58 350,108 510,52 670,100 800,72 800,160"
            fill={BURGUNDY}
            opacity="0.65"
          />
          <path
            d="M0,160 L0,132 L18,108 L36,132 L58,104 L76,132 L96,106 L114,132 L134,102 L152,132 L172,107 L190,132 L210,103 L228,132 L248,100 L266,132 L286,105 L304,132 L324,101 L342,132 L362,106 L380,132 L400,102 L418,132 L438,107 L456,132 L476,103 L494,132 L514,100 L532,132 L552,106 L570,132 L590,102 L608,132 L628,107 L646,132 L666,103 L684,132 L704,100 L722,132 L742,106 L760,132 L780,102 L800,132 L800,160 Z"
            fill={OLIVE}
          />
        </svg>

        <div className="flex flex-col items-center gap-1 px-6 py-8">
          <p
            className="font-display text-xl"
            style={{ color: BURGUNDY, opacity: 0.7 }}
          >
            Etienne &amp; Lucia
          </p>
          <p
            className="font-syne text-[13px] tracking-[0.25em] uppercase"
            style={{ color: OLIVE, opacity: 0.55 }}
          >
            July 29 – August 1, 2027
          </p>
        </div>
      </footer>
    </div>
  );
}
