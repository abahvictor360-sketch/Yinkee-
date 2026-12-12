const dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthFmt = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

/** Month view with the event day marked by a beating heart. */
export function MonthCalendar({ date }: { date: string }) {
  const [y, m, d] = date.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return (
    <div className="rounded-[1.75rem] bg-white p-6 shadow-sm ring-1 ring-plum-900/5 sm:p-8">
      <p className="heading-display text-center text-2xl tracking-[0.08em] text-plum-900 uppercase">{monthFmt.format(new Date(Date.UTC(y, m - 1, 1)))}</p>
      <div className="mt-5 grid grid-cols-7 gap-y-1 text-center">
        {dows.map((w) => (
          <div key={w} className="pb-2 text-[0.62rem] font-semibold tracking-[0.12em] text-ink/65 uppercase" aria-hidden="true">
            {w}
          </div>
        ))}
        {Array.from({ length: first }, (_, i) => (
          <div key={`b${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = i + 1;
          const isDay = day === d;
          return (
            <div key={day} className="relative grid h-9 place-items-center font-display text-lg text-ink">
              {isDay ? (
                <>
                  <span className="ev-beat absolute text-3xl leading-none text-plum-700" aria-hidden="true">♥</span>
                  <span className="relative text-sm font-semibold text-cream-50">{day}</span>
                </>
              ) : (
                <span aria-hidden="true">{day}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
