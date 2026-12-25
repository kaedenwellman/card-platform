// Covers the whole "Your business card" box until the project is Live: the box underneath is
// greyed out and one grey band reads "Not yet live". The band is sticky, so on a tall box (phones)
// it stays in view while the box scrolls past. Place it inside the `relative @container` box, next
// to the greyed-out content. Clients can't use the box under it (the parent makes that content
// inert); Kaeden can, so for him the cover lets clicks through.
export function NotLiveBanner({ admin }: { admin: boolean }) {
  return (
    <div className={`absolute inset-0 overflow-clip rounded-[24px] ${admin ? "pointer-events-none" : ""}`}>
      <div className="sticky top-[calc(50svh-56px)] mt-[clamp(110px,22cqw,190px)] mb-16">
        <div className="relative left-[-30%] w-[160%] -rotate-[14deg] bg-[rgba(72,69,66,0.9)] px-[30%] py-4 text-center text-white shadow-[0_14px_30px_-18px_rgba(0,0,0,0.6)]">
          <p className="text-[clamp(26px,7cqw,42px)] leading-tight font-bold">Not yet live</p>
          <p className="mt-1 text-sm text-white/85">
            {admin ? "Clients see this until you set the project to Live. You can still use it." : "Your business card opens up when your site goes live."}
          </p>
        </div>
      </div>
    </div>
  );
}
