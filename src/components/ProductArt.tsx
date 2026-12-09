export function ProductArt({
  kind,
  large = false,
}: {
  kind: string;
  large?: boolean;
}) {
  return (
    <div
      className={`product-art art-${kind}${large ? " product-art-large" : ""}`}
      aria-hidden="true"
    >
      <span className="art-sun" />
      <span className="art-orbit" />
      {kind === "cookie" || kind === "macadamia" ? (
        <span className="art-cookie">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : kind === "roll" ||
        kind === "shortcake" ||
        kind === "cheesecake" ? (
        <span className={`art-cake art-cake-${kind}`}>
          <i />
          <i />
          <i />
        </span>
      ) : kind === "softserve" ? (
        <span className="art-serve">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <span className="art-cup">
          <i className="art-liquid art-liquid-bottom" />
          <i className="art-liquid art-liquid-middle" />
          <i className="art-liquid art-liquid-top" />
          <i className="art-ice art-ice-one" />
          <i className="art-ice art-ice-two" />
          <i className="art-straw" />
        </span>
      )}
      <span className="art-caption">UJI · JAPAN</span>
    </div>
  );
}
