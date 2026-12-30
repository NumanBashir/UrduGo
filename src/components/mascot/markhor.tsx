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

const ink = "#392723";

function Horn() {
  return (
    <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
      <path
        fill="#704834"
        d="M75 91Q49 81 57 59C44 49 43 40 49 29Q39 18 47 5Q53 17 64 21Q76 26 70 39Q88 46 83 60Q102 68 94 87Z"
      />
      <path
        fill="#bc8a59"
        d="M49 29Q62 29 70 39Q62 38 49 46Q44 38 49 29ZM57 59Q76 59 83 48Q90 62 77 69L59 77Q53 72 57 59Z"
        strokeWidth="3"
      />
      <path
        fill="#f3c885"
        stroke="none"
        d="M49 39Q49 33 51 31L61 33ZM59 70L60 62L74 60Z"
      />
    </g>
  );
}

function Ear({ droop }: { droop: boolean }) {
  return (
    <g transform={droop ? "rotate(-40 60 115)" : undefined}>
      <path
        d="M68 100Q43 73 12 78Q4 80 7 91Q16 133 59 133Z"
        stroke={ink}
        strokeWidth="5"
        fill="#dc9659"
      />
      <path d="M13 85Q42 83 60 108Q29 88 17 97Z" fill="#ffe2a8" />
      <path d="M19 97Q41 91 61 118L54 127Q28 127 19 97Z" fill="#a9543e" />
      <path d="M24 106Q41 102 56 122Q36 125 24 106Z" fill="#fcab8a" />
    </g>
  );
}

function Eye({ state, right }: { state: MarkhorState; right: boolean }) {
  const closed = state === "celebrate" || (state === "encourage" && right);
  const sad = state === "sad";
  const thinking = state === "thinking";
  return (
    <g transform={right ? "translate(240 0) scale(-1 1)" : undefined}>
      <path
        d={
          sad
            ? "M70 116Q83 115 89 107"
            : thinking && right
              ? "M70 102Q77 96 87 101"
              : "M71 110Q78 104 86 107"
        }
        fill="none"
        stroke="#79432c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {closed ? (
        <path
          d="M65 136Q77 115 91 134"
          stroke={ink}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <g
          transform={
            thinking
              ? right
                ? "translate(-4 -5)"
                : "translate(4 -5)"
              : sad
                ? "translate(0 4)"
                : undefined
          }
        >
          <ellipse cx="79" cy="133" rx="14" ry="17" fill="#fff5da" />
          <ellipse cx="80" cy="132" rx="13.5" ry="16.5" fill="#2a201e" />
          <path d="M71 137Q78 144 89 136Q81 153 71 137Z" fill="#976043" />
          <circle cx={right ? 85 : 75} cy="126" r="5" fill="white" />
          <circle cx={right ? 75 : 85} cy="135" r="2" fill="white" />
        </g>
      )}
      <ellipse cx="68" cy="155" rx="11" ry="5.5" fill="#ee8e72" />
    </g>
  );
}

function Spark({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 -16Q3 -3 13 0Q3 3 0 16Q-3 3 -13 0Q-3 -3 0 -16Z"
      fill="#ffca48"
      stroke="#cf7b17"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  );
}

export function Markhor({
  state = "welcome",
  size = "md",
  className,
}: MarkhorProps) {
  const sad = state === "sad";
  const thinking = state === "thinking";
  const celebrate = state === "celebrate";
  const tilt = thinking
    ? 9
    : state === "encourage"
      ? -6
      : state === "welcome"
        ? -3
        : 0;
  return (
    <svg
      role="img"
      aria-label={stateLabels[state]}
      viewBox="-12 -12 264 264"
      className={cn(
        "drop-shadow-[0_6px_7px_rgb(5_36_26_/_12%)]",
        celebrate && "mascot-celebrate",
        sizeClasses[size],
        className,
      )}
    >
      {/* Green neckerchief behind the chin. */}
      <path
        d="M66 180Q45 194 51 211Q71 234 120 231Q169 234 189 211Q195 194 174 180Z"
        fill="#076047"
        stroke="#103e33"
        strokeWidth="5"
      />
      <path
        d="M57 202Q72 220 107 222M183 202Q168 220 133 222"
        stroke="#32b481"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <g transform={`rotate(${tilt} 120 132)`}>
        <Horn />
        <Ear droop={sad} />
        <g transform="translate(240 0) scale(-1 1)">
          <Horn />
          <Ear droop={sad} />
        </g>
        {/* Chin tuft and fluffy cheeks. */}
        <path
          d="M88 184Q83 212 103 225L103 213Q107 233 122 243Q138 229 138 214L142 225Q161 207 152 184Z"
          fill="#69402c"
          stroke={ink}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path d="M109 200Q110 219 122 231Q132 217 131 200Z" fill="#ac7044" />
        <path
          d="M42 135Q39 90 84 73L77 66Q92 61 104 65Q101 57 107 51Q116 61 130 61Q151 60 159 75Q200 91 198 135L205 133Q207 153 195 163L202 164Q187 194 150 198Q120 222 90 198Q53 194 38 164L45 163Q33 153 35 133Z"
          fill="#cf8047"
          stroke={ink}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M50 132Q51 93 86 82Q120 66 154 82Q189 93 190 132L179 160H61Z"
          fill="#eda961"
        />
        <path
          d="M48 132Q61 112 90 117L110 149H130L150 117Q179 112 192 132Q187 150 180 153L193 151Q185 162 178 165L192 166Q182 189 148 193L92 193Q58 189 48 166L62 165Q55 162 47 151L60 153Q53 150 48 132Z"
          fill="#ffdda5"
        />
        <path
          d="M98 88Q120 102 142 88Q126 108 139 155H101Q114 108 98 88Z"
          fill="#fff1cd"
        />
        <path
          d="M88 74Q103 70 114 78L110 63Q122 72 132 69Q143 68 151 80Q137 75 125 85Q106 75 88 74Z"
          fill="#ffce88"
        />
        <Eye state={state} right={false} />
        <Eye state={state} right />
        <path
          d="M84 175C84 158 101 139 120 139C139 139 156 158 156 175C156 193 141 205 120 205C99 205 84 193 84 175Z"
          fill="#fff3d7"
        />
        {celebrate && (
          <>
            <path
              d="M99 175Q120 182 141 175Q139 198 120 198Q101 198 99 175Z"
              fill="#522627"
            />
            <path
              d="M107 191Q120 181 133 191Q121 202 107 191Z"
              fill="#fe8781"
            />
          </>
        )}
        <path
          d={
            sad
              ? "M106 185Q120 172 134 185"
              : thinking
                ? "M116 181Q124 186 131 179"
                : "M99 173Q106 185 120 174Q134 185 141 173"
          }
          fill="none"
          stroke={ink}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d={sad ? "M120 165V179" : "M120 165V174"}
          stroke={ink}
          strokeWidth="4"
        />
        <path
          d="M105 157C106 150 134 150 135 157Q136 163 120 169Q104 163 105 157Z"
          fill={ink}
        />
        <path
          d="M111 156Q116 154 121 156"
          stroke="#97695a"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {sad && (
          <path
            d="M66 149Q49 167 64 170Q78 170 66 149Z"
            fill="#8adeff"
            stroke="#306d88"
            strokeWidth="3"
          />
        )}
      </g>
      {celebrate && (
        <>
          <Spark x={17} y={49} />
          <Spark x={219} y={41} />
          <Spark x={214} y={181} scale={0.65} />
          <Spark x={22} y={176} scale={0.7} />
        </>
      )}
      {state === "encourage" && (
        <>
          <Spark x={211} y={49} />
          <Spark x={226} y={23} scale={0.55} />
        </>
      )}
      {thinking && (
        <g fill="#e1fff0" stroke="#106345" strokeWidth="4">
          <circle cx="209" cy="80" r="5" />
          <circle cx="227" cy="61" r="10" />
          <circle cx="228" cy="26" r="19" />
          <path
            d="M222 21C224 13 237 15 234 23L228 29M228 36v.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}
    </svg>
  );
}
