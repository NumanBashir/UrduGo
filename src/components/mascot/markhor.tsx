import { cn } from "@/lib/cn";

export type MarkhorState =
  "welcome" | "celebrate" | "encourage" | "thinking" | "sad";

type MarkhorProps = {
  state?: MarkhorState;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const stateLabels: Record<MarkhorState, string> = {
  welcome: "Miro the Markhor welcoming the learner",
  celebrate: "Miro the Markhor celebrating",
  encourage: "Miro the Markhor offering encouragement",
  thinking: "Miro the Markhor thinking",
  sad: "Miro the Markhor looking disappointed",
};

const sizeClasses = {
  sm: "size-20",
  md: "size-32",
  lg: "size-44 sm:size-52",
};

export function Markhor({
  state = "welcome",
  size = "md",
  className,
}: MarkhorProps) {
  const isHappy = state === "welcome" || state === "celebrate";
  const isSad = state === "sad";
  const eyesClosed = state === "celebrate";

  return (
    <svg
      role="img"
      aria-label={stateLabels[state]}
      viewBox="0 0 180 180"
      className={cn(
        "drop-shadow-[0_12px_20px_rgb(5_36_26_/_18%)]",
        state === "celebrate" && "mascot-celebrate",
        sizeClasses[size],
        className,
      )}
    >
      <path
        d="M58 57C35 49 28 25 38 8c8 21 23 18 31 34M122 57c23-8 30-32 20-49-8 21-23 18-31 34"
        fill="none"
        stroke="#d99a18"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M61 48C44 37 43 21 49 12M119 48c17-11 18-27 12-36"
        fill="none"
        stroke="#fff0c2"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M38 79 18 67c-5 20 5 32 25 31M142 79l20-12c5 20-5 32-25 31"
        fill="#9a5f0b"
        stroke="#05241a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M45 85c0-34 20-52 45-52s45 18 45 52v25c0 35-20 56-45 56s-45-21-45-56z"
        fill="#f5c981"
        stroke="#05241a"
        strokeWidth="5"
      />
      <path
        d="M58 63c10-18 54-18 64 0l-7-23c-15-12-35-12-50 0z"
        fill="#0d4c35"
      />
      <path
        d="m90 76-13 40 13 11 13-11z"
        fill="#fff8e6"
        stroke="#05241a"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {eyesClosed ? (
        <>
          <path
            d="m62 89 8 5 8-5"
            fill="none"
            stroke="#05241a"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="m102 89 8 5 8-5"
            fill="none"
            stroke="#05241a"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="70" cy="91" r="5" fill="#05241a" />
          <circle cx="110" cy="91" r="5" fill="#05241a" />
          {state === "thinking" ? (
            <circle cx="112" cy="89" r="1.5" fill="white" />
          ) : null}
        </>
      )}
      <path
        d={
          isHappy
            ? "M73 132c9 10 25 10 34 0"
            : isSad
              ? "M74 143c8-9 24-9 32 0"
              : "M79 137h22"
        }
        fill="none"
        stroke="#05241a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="m78 115 12 6 12-6"
        fill="none"
        stroke="#05241a"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {state === "encourage" ? (
        <path d="m137 42 4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#d99a18" />
      ) : null}
      {state === "thinking" ? (
        <>
          <circle
            cx="145"
            cy="77"
            r="5"
            fill="#effaf3"
            stroke="#105f41"
            strokeWidth="2"
          />
          <circle
            cx="157"
            cy="62"
            r="8"
            fill="#effaf3"
            stroke="#105f41"
            strokeWidth="2"
          />
        </>
      ) : null}
      {state === "sad" ? (
        <path d="M118 102c7 8 2 15-3 17-4-5-5-11 3-17Z" fill="#1769aa" />
      ) : null}
    </svg>
  );
}
