import { useState } from "react";

import { SIZE_CHART, toCm, toKg } from "~/lib/lp-config";
import { useCopy } from "~/lib/lp-copy";

import { FitFinder } from "./FitFinder";

/**
 * The supplier size chart (inches and lbs, with a cm/kg switch), plus the size to
 * order for each row when a size ships as a combined variant. Shared by the home page and the landing page.
 */
export function SizeTable() {
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const copy = useCopy();
  const t = copy.sizeTable;
  const metric = unit === "cm";
  const length = ([low, high]: [number, number]) => (metric ? `${toCm(low)}–${toCm(high)}` : `${low}–${high}`);
  const weight = ([low, high]: [number, number]) => (metric ? `${toKg(low)}–${toKg(high)}` : `${low}–${high}`);
  const lengthUnit = metric ? "cm" : "in";
  // The "Order size" column only matters when a size ships as a combined variant
  // (e.g. L ordered as "M/L"); with one variant per size it would repeat the size.
  const showOrderSize = SIZE_CHART.some((row) => row.orderAs !== row.size);

  return (
    <>
      <div className="unit-toggle" role="radiogroup" aria-label={t.units}>
        {(["in", "cm"] as const).map((value) => (
          <label key={value}>
            <input type="radio" name="unit" value={value} checked={unit === value} onChange={() => setUnit(value)} />
            <span>{value === "in" ? t.inches : t.metric}</span>
          </label>
        ))}
      </div>
      <FitFinder metric={metric} />
      <div className="table-box">
        <table className="size-table">
          <caption className="sr-only">{t.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{t.size}</th>
              <th scope="col">{t.us}</th>
              <th scope="col">
                {t.bust} <small>({lengthUnit})</small>
              </th>
              <th scope="col">
                {t.waist} <small>({lengthUnit})</small>
              </th>
              <th scope="col">
                {t.hip} <small>({lengthUnit})</small>
              </th>
              <th scope="col">
                {t.weight} <small>({metric ? "kg" : copy.lang === "es" ? "lb" : "lbs"})</small>
              </th>
              {showOrderSize ? <th scope="col">{t.orderSize}</th> : null}
            </tr>
          </thead>
          <tbody>
            {SIZE_CHART.map((row) => (
              <tr key={row.size}>
                <th scope="row">{row.size}</th>
                <td>{row.us}</td>
                <td>{length(row.bust)}</td>
                <td>{length(row.waist)}</td>
                <td>{length(row.hip)}</td>
                <td>{weight(row.weight)}</td>
                {showOrderSize ? (
                  <td className={row.orderAs ? "order-size" : "order-size order-size--none"}>
                    {row.orderAs ?? t.notAvailable}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="size-advice">
        <p>{t.advice}</p>
        <ol>
          {copy.sizeAdvice.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
    </>
  );
}
