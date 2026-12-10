# Charts

Read this file when you add or change a chart.

Docs: `/sdk/guides/using-charts`, `/sdk/components/charts/bar`, `/sdk/components/charts/line`, `/sdk/components/charts/pie`, `/sdk/components/charts/metric`, `/sdk/components/charts/funnel`, `/sdk/components/charts/loading`.

- `Chart` is a namespace: render `Chart.Bar`, `Chart.Line`, `Chart.Pie`, `Chart.Metric`, `Chart.Funnel` or `Chart.Loading`.
- **Charts render on pages, record tabs and in dialogs,** not in widgets. To show a chart from a widget, open a dialog via `onTrigger`, or use a record tab instead.
- **A chart takes the full width of its container.** Put it in a `Card` or a `Section` to size and title it, and in a `Grid` to place charts side by side.
- **Charts are read-only,** with no click or hover handlers. For drill-down, put an `AttioLink` or a `Table` next to the chart.
- **`format="percent"` takes a fraction:** `0.42` for 42%.
- **`format="currency"` needs `currency`,** an ISO 4217 code such as `"USD"`. No other format accepts the `currency` prop.
- **Dates are ISO strings or numbers,** never `Date` objects. `format="date"` displays the calendar date from the string regardless of timezone.
- **Use named colors** (`"blue"`, `"green"`) rather than hex so charts adapt to the member's theme. On bar and line charts, set the color on `series`, not on each point.
- **Aggregate on the server.** Every data point is serialized from the app to Attio, and 10,000 or more points can freeze the page.
- **Loading:** Render `Chart.Loading` with the same `height` as the chart to prevent layout shift.
- **Empty:** An empty `data` array renders "No data". If the surface has nothing at all to show, return an `EmptyState` instead.
- **Bad data:** If Attio can't render the chart, it shows "Something went wrong" at the same height. You can't customize that message, so validate the data before rendering.
