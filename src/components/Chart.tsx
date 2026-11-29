import { useId, type ReactNode } from "react";
import type {
  ChartSpec,
  DivergingChart,
  Lang,
  Source,
  Sources,
  ValueChart,
} from "../data/types.ts";
import { sourceOf } from "../lib/claim.ts";
import { localizeNumbers } from "../lib/numbers.ts";

/** SVG user units. The chart scales with its box; CSS caps the box so text stays near body size. */
const WIDTH = 360;
const ROW = 46;
const TOP = 22;
const BOTTOM = 26;
const LABEL_Y = 13;
const MARK_Y = 26;
const BAR_HEIGHT = 12;
const VALUE_GAP = 6;
/** Room right of the longest bar for its value label. */
const VALUE_ROOM = 64;
/** A zero still gets a visible sliver, so "0 of 252" reads as measured, not missing. */
const MIN_BAR = 2;

interface MarkProps {
  readonly name: string;
  readonly source: Source;
  readonly row: number;
  readonly description: string;
  readonly children: ReactNode;
}

/** One row as a link to the file that proves it; hover or focus reveals that file's name. */
function Mark({ name, source, row, description, children }: MarkProps) {
  return (
    <a href={source.url} className="mark" aria-label={`${name}: ${description}. ${source.label}`}>
      <g transform={`translate(0 ${String(TOP + row * ROW)})`}>
        <rect className="mark-hit" x="0" y="0" width={WIDTH} height={ROW} />
        <text className="mark-name" x="0" y={LABEL_Y}>
          {name}
        </text>
        <text className="mark-source" x={WIDTH} y={LABEL_Y} textAnchor="end">
          {source.label}
        </text>
        {children}
      </g>
    </a>
  );
}

/** Maps a value to x. Log scales span whole decades, linear ones include zero. */
function scaleFor(spec: ValueChart): (value: number) => number {
  const values = spec.data.flatMap((d) => [d.value, d.low ?? d.value, d.high ?? d.value]);
  if (spec.reference) values.push(spec.reference.value);
  const right = WIDTH - VALUE_ROOM;
  if (spec.scale === "log") {
    const low = Math.floor(Math.log10(Math.min(...values)));
    const high = Math.ceil(Math.log10(Math.max(...values)));
    return (value) => ((Math.log10(value) - low) / (high - low)) * right;
  }
  const min = Math.min(0, ...values);
  const max = Math.max(...values);
  return (value) => ((value - min) / (max - min)) * right;
}

function ValueRows({ spec, lang, sources }: { spec: ValueChart; lang: Lang; sources: Sources }) {
  const x = scaleFor(spec);
  const origin = spec.scale === "log" ? 0 : x(0);
  return spec.data.map((datum, row) => {
    const name = typeof datum.name === "string" ? datum.name : datum.name[lang];
    const label = localizeNumbers(datum.label, lang);
    const interval =
      datum.low === undefined || datum.high === undefined
        ? undefined
        : { low: datum.low, high: datum.high };
    const description = interval
      ? `${label} (${localizeNumbers(`${String(interval.low)} to ${String(interval.high)}`, lang)})`
      : label;
    const valueAt = Math.max(x(interval?.high ?? datum.value), origin + MIN_BAR) + VALUE_GAP;
    return (
      <Mark
        key={typeof datum.name === "string" ? datum.name : datum.name.en}
        name={name}
        source={sourceOf(sources, datum.source)}
        row={row}
        description={description}
      >
        {spec.kind === "bars" ? (
          <rect
            className="bar"
            x={origin}
            y={MARK_Y - BAR_HEIGHT / 2}
            width={Math.max(x(datum.value) - origin, MIN_BAR)}
            height={BAR_HEIGHT}
          />
        ) : (
          <>
            {interval && (
              <line
                className="whisker"
                x1={x(interval.low)}
                x2={x(interval.high)}
                y1={MARK_Y}
                y2={MARK_Y}
              />
            )}
            <circle className="dot" cx={x(datum.value)} cy={MARK_Y} r="5" />
          </>
        )}
        <text className="mark-value" x={valueAt} y={MARK_Y + 4}>
          {label}
        </text>
      </Mark>
    );
  });
}

function Reference({ spec, lang, height }: { spec: ValueChart; lang: Lang; height: number }) {
  if (!spec.reference) return null;
  const at = scaleFor(spec)(spec.reference.value);
  return (
    <g className="reference">
      <line x1={at} x2={at} y1={TOP - 4} y2={height - BOTTOM + 4} />
      <text x={at} y={height - 6} textAnchor={at < WIDTH / 4 ? "start" : "middle"}>
        {spec.reference.label[lang]}
      </text>
    </g>
  );
}

function DivergingRows({
  spec,
  lang,
  sources,
}: {
  spec: DivergingChart;
  lang: Lang;
  sources: Sources;
}) {
  const centre = WIDTH / 2;
  const reach = centre - VALUE_ROOM / 2;
  const max = Math.max(...spec.data.flatMap((pair) => [pair.left, pair.right]));
  const length = (count: number) => (count / max) * reach;
  const [leftName, rightName] = spec.legend[lang];
  return (
    <>
      <text className="legend" x={centre - VALUE_GAP} y={LABEL_Y} textAnchor="end">
        {`← ${leftName}`}
      </text>
      <text className="legend" x={centre + VALUE_GAP} y={LABEL_Y}>
        {`${rightName} →`}
      </text>
      {spec.data.map((pair, row) => (
        <Mark
          key={pair.name}
          name={pair.name}
          source={sourceOf(sources, pair.source)}
          row={row}
          description={`${String(pair.left)} ${leftName}, ${String(pair.right)} ${rightName}`}
        >
          <rect
            className="bar bar-left"
            x={centre - length(pair.left)}
            y={MARK_Y - BAR_HEIGHT / 2}
            width={length(pair.left)}
            height={BAR_HEIGHT}
          />
          <rect
            className="bar"
            x={centre}
            y={MARK_Y - BAR_HEIGHT / 2}
            width={length(pair.right)}
            height={BAR_HEIGHT}
          />
          <text
            className="mark-value"
            x={centre - length(pair.left) - VALUE_GAP}
            y={MARK_Y + 4}
            textAnchor="end"
          >
            {pair.left}
          </text>
          <text className="mark-value" x={centre + length(pair.right) + VALUE_GAP} y={MARK_Y + 4}>
            {pair.right}
          </text>
        </Mark>
      ))}
    </>
  );
}

export function Chart({ spec, lang, sources }: { spec: ChartSpec; lang: Lang; sources: Sources }) {
  const captionId = useId();
  const height = TOP + spec.data.length * ROW + BOTTOM;
  return (
    <figure className="chart">
      <figcaption id={captionId}>
        <span className="chart-title">{spec.title[lang]}</span>{" "}
        <span className="chart-unit">({spec.unit[lang]})</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${String(WIDTH)} ${String(height)}`}
        role="group"
        aria-labelledby={captionId}
      >
        {spec.kind === "diverging" ? (
          <DivergingRows spec={spec} lang={lang} sources={sources} />
        ) : (
          <>
            <Reference spec={spec} lang={lang} height={height} />
            <ValueRows spec={spec} lang={lang} sources={sources} />
          </>
        )}
      </svg>
    </figure>
  );
}
