import { useState } from "react";

import { SIZE_ADVICE, SIZE_CHART, toCm, toKg } from "~/lib/lp-config";

import { FitFinder } from "./FitFinder";

/**
 * The supplier size chart (inches and lbs, with a cm/kg switch), plus the size to
 * order for each row when a size ships as a combined variant. Shared by the home page and the landing page.
 */
export function SizeTable() {
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const metric = unit === "cm";
  const length = ([low, high]: [number, number]) => (metric ? `${toCm(low)}–${toCm(high)}` : `${low}–${high}`);
  const weight = ([low, high]: [number, number]) => (metric ? `${toKg(low)}–${toKg(high)}` : `${low}–${high}`);
  const lengthUnit = metric ? "cm" : "in";
  // The "Order size" column only matters when a size ships as a combined variant
  // (e.g. L ordered as "M/L"); with one variant per size it would repeat the size.
  const showOrderSize = SIZE_CHART.some((row) => row.orderAs !== row.size);

  return (
    <>
      <div className="unit-toggle" role="radiogroup" aria-label="Units">
        {(["in", "cm"] as const).map((value) => (
          <label key={value}>
            <input type="radio" name="unit" value={value} checked={unit === value} onChange={() => setUnit(value)} />
            <span>{value === "in" ? "inches / lbs" : "cm / kg"}</span>
          </label>
        ))}
      </div>
      <FitFinder metric={metric} />
      <div className="table-box">
        <table className="size-table">
          <caption className="sr-only">Body measurements for each size, and the size to order</caption>
          <thead>
            <tr>
              <th scope="col">Size</th>
              <th scope="col">US</th>
              <th scope="col">
                Bust <small>({lengthUnit})</small>
              </th>
              <th scope="col">
                Waist <small>({lengthUnit})</small>
              </th>
              <th scope="col">
                Hip <small>({lengthUnit})</small>
              </th>
              <th scope="col">
                Weight <small>({metric ? "kg" : "lbs"})</small>
              </th>
              {showOrderSize ? <th scope="col">Order size</th> : null}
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
                    {row.orderAs ?? "Not available"}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="size-advice">
        <p>Fitting advice</p>
        <ol>
          {SIZE_ADVICE.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
    </>
  );
}
