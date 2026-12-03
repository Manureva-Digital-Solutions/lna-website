import { cn } from "@/lib/utils";

export interface ExcelGridProps {
  /** En-têtes de colonnes. La première est la colonne des garanties. */
  columns: readonly string[];
  rows: ReadonlyArray<{ label: string; values: readonly string[] }>;
  /** Masque toutes les valeurs : état « avant remplissage ». */
  empty?: boolean;
  /** Nombre de cellules déjà révélées, pour le remplissage progressif. */
  revealed?: number;
  className?: string;
  /** Nom de fichier affiché dans la barre de titre (pass i18n `home.hero.excel.filename`). */
  caption: string;
  /** Hide the green Excel filename chrome (LNAW-123 how-it-works cards). */
  hideCaption?: boolean;
  /** Row-label weight; default semibold. */
  rowLabelClassName?: string;
  /** Override thead row background (default sheet-header). */
  headerClassName?: string;
  /** Extra classes on numeric cell values. */
  valueClassName?: string;
  /**
   * Fit table to container with no horizontal scrollbar.
   * - `true` — always (mini cards, LNAW-127)
   * - `"narrow"` — only below `sm` (marketing sheets, LNAW-115); wider viewports scroll
   */
  compact?: boolean | "narrow";
}

/** Label column share so row titles stay readable; issuers split the rest evenly. */
function compactColumnWidths(columnCount: number): number[] {
  if (columnCount <= 1) return [100];
  const labelPct =
    columnCount === 2
      ? 42
      : columnCount === 3
        ? 34
        : columnCount === 4
          ? 30
          : 28;
  const rest = (100 - labelPct) / (columnCount - 1);
  return [labelPct, ...Array.from({ length: columnCount - 1 }, () => rest)];
}

/**
 * Mini sheet (lna-v4-fr.html `.file` / `.ms`):
 * gray-30 border · Excel green filename · header navy · 30px rows.
 * LNAW-115 / home @390 — compact cells wrap at words, values stay on one line.
 */
export function ExcelGrid({
  columns,
  rows,
  empty = false,
  revealed,
  className,
  caption,
  hideCaption = false,
  rowLabelClassName,
  headerClassName,
  valueClassName,
  compact = false,
}: ExcelGridProps) {
  const compactAlways = compact === true;
  const compactNarrow = compact === "narrow";
  const usesCompact = compactAlways || compactNarrow;
  const widths = usesCompact ? compactColumnWidths(columns.length) : null;

  const headerCell = (i: number) =>
    cn(
      "border-gray-30 border align-middle font-semibold text-white",
      compactAlways
        ? "h-auto max-w-0 px-1 py-1.5 text-[10px] leading-tight break-normal hyphens-none whitespace-normal sm:px-2 sm:text-[12.5px]"
        : compactNarrow
          ? "h-[30px] px-2 whitespace-nowrap max-sm:h-auto max-sm:max-w-0 max-sm:px-1 max-sm:py-1.5 max-sm:text-[10px] max-sm:leading-tight max-sm:break-normal max-sm:hyphens-none max-sm:whitespace-normal"
          : "h-[30px] px-2 whitespace-nowrap",
      i > 0 && "text-right"
    );

  const labelCell = cn(
    "border-gray-30 text-foreground border align-middle text-left font-semibold",
    compactAlways
      ? "h-auto max-w-0 px-1 py-1.5 text-[10px] leading-tight break-normal hyphens-none whitespace-normal sm:px-2 sm:text-[12.5px]"
      : compactNarrow
        ? "h-[30px] px-2 whitespace-nowrap max-sm:h-auto max-sm:max-w-0 max-sm:px-1 max-sm:py-1.5 max-sm:text-[10px] max-sm:leading-tight max-sm:break-normal max-sm:hyphens-none max-sm:whitespace-normal"
        : "h-[30px] px-2 whitespace-nowrap",
    rowLabelClassName
  );

  const valueCell = cn(
    "border-gray-30 border align-middle text-right",
    compactAlways
      ? // Desktop: keep amounts on one line. @390: wrap long text (e.g. condo item).
        "h-auto max-w-0 px-1 py-1.5 text-[10px] leading-tight break-normal hyphens-none whitespace-normal sm:px-2 sm:text-[12.5px] sm:leading-none sm:whitespace-nowrap"
      : compactNarrow
        ? "h-[30px] px-2 whitespace-nowrap max-sm:h-auto max-sm:max-w-0 max-sm:px-1 max-sm:py-1.5 max-sm:text-[10px] max-sm:leading-tight max-sm:break-normal max-sm:hyphens-none max-sm:whitespace-normal"
        : "h-[30px] px-2 whitespace-nowrap"
  );

  return (
    <div
      className={cn(
        // min-w-0 keeps nowrap cells from expanding flex/grid ancestors (LNAW-115).
        "bg-background border-gray-30 w-full max-w-full min-w-0 overflow-hidden rounded-none border shadow-none",
        className
      )}
    >
      {!hideCaption ? (
        <div
          title={caption}
          className="bg-excel-green truncate px-2 py-1 font-mono text-[11.5px] text-white"
        >
          {caption}
        </div>
      ) : null}
      <div
        className={cn(
          "w-full max-w-full min-w-0",
          compactAlways
            ? "overflow-hidden"
            : compactNarrow
              ? "overflow-x-auto max-sm:overflow-hidden"
              : "overflow-x-auto"
        )}
      >
        <table
          className={cn(
            "w-full min-w-0 border-collapse text-left text-[12.5px] tabular-nums",
            compactAlways && "table-fixed",
            compactNarrow && "max-sm:table-fixed"
          )}
        >
          {widths ? (
            <colgroup>
              {columns.map((col, i) => (
                <col key={col} style={{ width: `${widths[i]}%` }} />
              ))}
            </colgroup>
          ) : null}
          <thead>
            <tr className={cn("bg-sheet-header", headerClassName)}>
              {columns.map((col, i) => (
                <th key={col} scope="col" title={col} className={headerCell(i)}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={row.label}>
                <th scope="row" title={row.label} className={labelCell}>
                  {row.label}
                </th>
                {row.values.map((value, i) => {
                  const cellIndex = rowIdx * row.values.length + i;
                  const hidden =
                    empty ||
                    (typeof revealed === "number" && cellIndex >= revealed);
                  return (
                    <td
                      key={row.label + "-" + i}
                      title={value}
                      className={valueCell}
                    >
                      <span
                        className={cn(
                          "inline transition-opacity duration-200",
                          valueClassName,
                          hidden ? "opacity-0" : "opacity-100"
                        )}
                      >
                        {value}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
