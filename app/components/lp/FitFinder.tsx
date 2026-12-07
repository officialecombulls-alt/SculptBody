import { useId, useState } from "react";

import { SIZE_CHART, recommendSize } from "~/lib/lp-config";

/**
 * Weight + usual US size → a suggested size from the chart. The chart has no
 * height column, so height isn't asked for: it would not change the answer.
 */
export function FitFinder({ metric }: { metric: boolean }) {
  const id = useId();
  const [weight, setWeight] = useState("");
  const [usual, setUsual] = useState("");
  const value = Number.parseFloat(weight);
  const weightLbs = Number.isFinite(value) && value > 0 ? (metric ? value / 0.4536 : value) : null;
  const result = recommendSize(weightLbs, usual || null);

  return (
    <div className="fit-finder">
      <p className="fit-finder__title">Fit finder</p>
      <div className="fit-finder__fields">
        <label htmlFor={`${id}-w`}>
          Your weight ({metric ? "kg" : "lbs"})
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
          Your usual US size
          <select id={`${id}-us`} value={usual} onChange={(event) => setUsual(event.target.value)}>
            <option value="">Select</option>
            {SIZE_CHART.map((row) => (
              <option key={row.size} value={row.us}>
                US {row.us}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="fit-finder__result" aria-live="polite">
        {!result ? (
          "Enter your weight, your usual size, or both."
        ) : result.aboveChart ? (
          "Our sizes go up to 3XL. Email us and we'll help you find the best fit."
        ) : result.row ? (
          <>
            We suggest <strong>{result.row.size}</strong>.
            {result.byWeight && result.byUs && result.byWeight.size !== result.byUs.size
              ? ` Your weight points to ${result.byWeight.size} and your usual size to ${result.byUs.size}, so we picked the larger one.`
              : ""}{" "}
            Prefer a softer hold? Go one size up. If you're unsure, the bust, waist and hip measurements below are the
            best guide.
          </>
        ) : null}
      </p>
    </div>
  );
}
