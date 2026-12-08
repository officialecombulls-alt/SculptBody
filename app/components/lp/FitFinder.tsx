import { useId, useState } from "react";

import { SIZE_CHART, recommendSize } from "~/lib/lp-config";
import { useCopy } from "~/lib/lp-copy";

/**
 * Weight + usual US size → a suggested size from the chart. The chart has no
 * height column, so height isn't asked for: it would not change the answer.
 */
export function FitFinder({ metric }: { metric: boolean }) {
  const id = useId();
  const [weight, setWeight] = useState("");
  const [usual, setUsual] = useState("");
  const { fitFinder: t, sizeTable } = useCopy();
  const value = Number.parseFloat(weight);
  const weightLbs = Number.isFinite(value) && value > 0 ? (metric ? value / 0.4536 : value) : null;
  const result = recommendSize(weightLbs, usual || null);

  return (
    <div className="fit-finder">
      <p className="fit-finder__title">{t.title}</p>
      <div className="fit-finder__fields">
        <label htmlFor={`${id}-w`}>
          {t.weight(metric ? "kg" : "lbs")}
          <input
            id={`${id}-w`}
            type="number"
            inputMode="decimal"
            min={1}
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
          />
        </label>
        <label htmlFor={`${id}-us`}>
          {t.usual}
          <select id={`${id}-us`} value={usual} onChange={(event) => setUsual(event.target.value)}>
            <option value="">{t.select}</option>
            {SIZE_CHART.map((row) => (
              <option key={row.size} value={row.us}>
                {sizeTable.us} {row.us}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="fit-finder__result" aria-live="polite">
        {!result ? (
          t.empty
        ) : result.aboveChart ? (
          t.above
        ) : result.row ? (
          <>
            {t.suggest}
            <strong>{result.row.size}</strong>.
            {result.byWeight && result.byUs && result.byWeight.size !== result.byUs.size
              ? t.disagree(result.byWeight.size, result.byUs.size)
              : ""}{" "}
            {t.tail}
          </>
        ) : null}
      </p>
    </div>
  );
}
