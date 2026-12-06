const platforms = [
  "YouTube  ·  Integrations & Shorts",
  "Instagram  ·  Reels & Stories",
  "X / Twitter  ·  Threads",
  "LinkedIn  ·  B2B campaigns",
];

export default function PlatformMarquee() {
  return (
    <div
      id="platforms"
      data-ambient
      data-tone="night"
      data-section="partnerships"
    >
      <div className="animate-marquee micro">
        {[...platforms, ...platforms].map((label, i) => (
          <span key={i} aria-hidden={i >= platforms.length}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
