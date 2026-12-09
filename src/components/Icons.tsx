import type { SVGProps } from "react";

type IconName =
  | "arrow"
  | "bag"
  | "clock"
  | "leaf"
  | "minus"
  | "pin"
  | "plus"
  | "spark"
  | "x";

export function Icon({
  name,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName }) {
  const shared = {
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      {...shared}
      {...props}
    >
      {name === "arrow" && (
        <>
          <path d="M5 19 19 5M7 5h12v12" />
        </>
      )}
      {name === "bag" && (
        <>
          <path d="M5 8h14l-1 12H6L5 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </>
      )}
      {name === "clock" && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7v5l3 2" />
        </>
      )}
      {name === "leaf" && (
        <>
          <path d="M19.5 4.5C10 4 5 7.5 5 13a5 5 0 0 0 5 5c5.5 0 9-5 9.5-13.5Z" />
          <path d="M4 21c2-5 6-8 12-11" />
        </>
      )}
      {name === "minus" && <path d="M5 12h14" />}
      {name === "pin" && (
        <>
          <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2.2" />
        </>
      )}
      {name === "plus" && <path d="M12 5v14m-7-7h14" />}
      {name === "spark" && (
        <>
          <path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6L12 3Z" />
          <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
        </>
      )}
      {name === "x" && <path d="m6 6 12 12M18 6 6 18" />}
    </svg>
  );
}
