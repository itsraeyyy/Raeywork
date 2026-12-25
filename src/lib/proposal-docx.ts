/**
 * Client-side DOCX export for the campaign proposal.
 *
 * `docx` is loaded lazily when the client clicks "Download DOCX" so it stays
 * out of the initial proposal bundle.
 */

import type {
  Paragraph as DocxParagraph,
  Table as DocxTable,
  TableCell as DocxTableCell,
  TableRow as DocxTableRow,
  TextRun as DocxTextRun,
} from "docx";
import {
  CONTACT,
  INCLUDED_ITEMS,
  NEXT_STEPS,
  PLATFORM_LABELS,
  buildPlanNarrative,
  buildShareUrl,
  formatBirrRange,
  formatEstimate,
  formatEstimateCompact,
  formatEtb,
  type ProposalCalc,
  type ProposalState,
} from "@/lib/ads-proposal";

const FONT = "Calibri";
const CONTENT_WIDTH = 9638; // A4 width minus 20mm side margins, in twips.

const COLOR = {
  text: "141413",
  muted: "5F5C56",
  accent: "0F766E",
  border: "D9D6CD",
  borderSoft: "E9E6DF",
  surface: "F6F5F1",
} as const;

type RunOptions = Exclude<ConstructorParameters<typeof DocxTextRun>[0], string>;

type CellOptions = {
  width: number;
  fill?: string;
  top?: boolean;
  bottom?: boolean;
  left?: boolean;
  right?: boolean;
  borderColor?: string;
  padded?: boolean;
};

export function buildProposalDocxFileName(
  state: ProposalState,
  calc: ProposalCalc
): string {
  const client = state.clientName
    .trim()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 40);

  return [
    "Raey-Tesfaye",
    calc.pkg.name,
    "Proposal",
    client || undefined,
  ]
    .filter(Boolean)
    .join("-")
    .concat(".docx");
}

export async function buildProposalDocx(
  state: ProposalState,
  calc: ProposalCalc
): Promise<Blob> {
  const {
    AlignmentType,
    BorderStyle,
    Document,
    Footer,
    LineRuleType,
    Packer,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableRow,
    TextRun,
    VerticalAlign,
    WidthType,
  } = await import("docx");

  const pkg = calc.pkg;
  const primary = calc.primaryRow;
  const primaryPlatform = PLATFORM_LABELS[primary.metric.platform];
  const planNarrative = buildPlanNarrative(state, calc);
  const clientName = state.clientName.trim();

  const border = (color: string = COLOR.border, size = 4) => ({
    style: BorderStyle.SINGLE,
    size,
    color,
  });
  const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

  const run = (text: string, options: Partial<RunOptions> = {}) =>
    new TextRun({
      text,
      font: FONT,
      size: 21,
      color: COLOR.text,
      ...options,
    });

  const bodyLine = (value: number) => ({
    line: value,
    lineRule: LineRuleType.AUTO,
  });

  const sectionLabel = (label: string) =>
    new Paragraph({
      spacing: { before: 320, after: 140 },
      keepNext: true,
      children: [
        run(label.toUpperCase(), {
          bold: true,
          size: 19,
          color: COLOR.muted,
          characterSpacing: 24,
        }),
      ],
    });

  const note = (text: string, options: { after?: number } = {}) =>
    new Paragraph({
      spacing: { after: options.after ?? 60, ...bodyLine(280) },
      children: [run(text, { size: 17, color: COLOR.muted })],
    });

  const cell = (children: DocxParagraph[], options: CellOptions) =>
    new TableCell({
      children,
      width: { size: options.width, type: WidthType.DXA },
      margins: options.padded === false
        ? { top: 0, bottom: 0, left: 0, right: 0 }
        : { top: 110, bottom: 110, left: 150, right: 150 },
      shading: options.fill
        ? { type: ShadingType.CLEAR, color: "auto", fill: options.fill }
        : undefined,
      verticalAlign: VerticalAlign.TOP,
      borders: {
        top: options.top ? border(options.borderColor) : noBorder,
        bottom: options.bottom ? border(options.borderColor) : noBorder,
        left: options.left ? border(options.borderColor) : noBorder,
        right: options.right ? border(options.borderColor) : noBorder,
      },
    });

  const table = (rows: DocxTableRow[], widths: number[]) =>
    new Table({
      rows,
      width: { size: CONTENT_WIDTH, type: WidthType.DXA },
      columnWidths: widths,
      borders: {
        top: noBorder,
        bottom: noBorder,
        left: noBorder,
        right: noBorder,
        insideHorizontal: noBorder,
        insideVertical: noBorder,
      },
    });

  const row = (cells: DocxTableCell[]) =>
    new TableRow({ children: cells, cantSplit: true });

  const children: (DocxParagraph | DocxTable)[] = [];

  /* ------------------------------ Header ------------------------------ */

  children.push(
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 30 },
      children: [
        run("RAEY TESFAYE", {
          bold: true,
          size: 20,
          characterSpacing: 30,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 280 },
      children: [
        run("raey.work · Addis Ababa, Ethiopia", {
          size: 18,
          color: COLOR.muted,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 70 },
      children: [run(`${pkg.name} campaign`, { bold: true, size: 44 })],
    }),
    new Paragraph({
      spacing: { after: clientName ? 200 : 300 },
      children: [
        run("TikTok · Facebook + Instagram", {
          size: 19,
          color: COLOR.muted,
        }),
      ],
    })
  );

  if (clientName) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [run("Prepared for", { size: 17, color: COLOR.muted })],
      }),
      new Paragraph({
        spacing: { after: 300 },
        children: [run(clientName, { bold: true, size: 24 })],
      })
    );
  }

  /* --------------------------- Summary strip -------------------------- */

  const summaryCell = (
    label: string,
    value: string,
    hint: string,
    right: boolean
  ) =>
    cell(
      [
        new Paragraph({
          spacing: { after: 60 },
          children: [run(label, { size: 16, color: COLOR.muted })],
        }),
        new Paragraph({
          spacing: { after: hint ? 50 : 0 },
          children: [run(value, { bold: true, size: 22 })],
        }),
        ...(hint
          ? [
              new Paragraph({
                spacing: { after: 0 },
                children: [run(hint, { size: 16, color: COLOR.muted })],
              }),
            ]
          : []),
      ],
      { width: 2409, top: true, bottom: true, right }
    );

  children.push(
    table(
      [
        row([
          summaryCell("Package", pkg.name, "TikTok + Meta", true),
          summaryCell(
            "Focus",
            calc.goalOption.label,
            calc.goalOption.hint,
            true
          ),
          summaryCell(
            "You save",
            formatEtb(calc.savingsEtb),
            `${calc.savingsPct}% off standard`,
            true
          ),
          summaryCell(
            "Total",
            formatEtb(calc.totalEtb),
            "One-time · all-inclusive",
            false
          ),
        ]),
      ],
      [2409, 2409, 2409, 2411]
    )
  );

  /* ------------------------------ The plan ---------------------------- */

  children.push(sectionLabel("The plan"));
  children.push(
    new Paragraph({
      spacing: { after: 100, ...bodyLine(320) },
      children: [run(planNarrative, { size: 22 })],
    })
  );

  /* ------------------------- Projected results ------------------------ */

  children.push(sectionLabel("What you can expect"));

  children.push(
    table(
      [
        row([
          cell(
            [
              new Paragraph({
                spacing: { after: 70 },
                children: [
                  run(`Your focus · ${calc.goalOption.label}`, {
                    size: 18,
                    color: COLOR.muted,
                  }),
                ],
              }),
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  run(
                    `${formatEstimateCompact(primary)} ${primary.metric.unit}`,
                    { bold: true, size: 40 }
                  ),
                ],
              }),
              new Paragraph({
                spacing: { after: 120, ...bodyLine(280) },
                children: [
                  run(
                    `${primary.metric.description} — estimated from your ${primaryPlatform.fullName} campaign.`,
                    { size: 18, color: COLOR.muted }
                  ),
                ],
              }),
              new Paragraph({
                spacing: { after: 0 },
                children: [
                  run(`Cost ${primary.metric.costLabel}: `, {
                    size: 20,
                    color: COLOR.muted,
                  }),
                  run(
                    `${formatBirrRange(primary.costLowEtb, primary.costHighEtb)} ETB`,
                    { bold: true, size: 20 }
                  ),
                  run(" (estimated range)", {
                    size: 17,
                    color: COLOR.muted,
                  }),
                ],
              }),
            ],
            {
              width: CONTENT_WIDTH,
              fill: COLOR.surface,
              top: true,
              bottom: true,
              left: true,
              right: true,
            }
          ),
        ]),
      ],
      [CONTENT_WIDTH]
    )
  );

  children.push(
    new Paragraph({ spacing: { after: 80 }, children: [] })
  );

  const resultsWidths = [4300, 2900, 2438];
  const resultsRows: DocxTableRow[] = [
    row([
      cell(
        [
          new Paragraph({
            spacing: { after: 0 },
            children: [
              run("Result", { bold: true, size: 17, color: COLOR.muted }),
            ],
          }),
        ],
        { width: 4300, bottom: true, borderColor: COLOR.borderSoft }
      ),
      cell(
        [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 0 },
            children: [
              run("Estimated results", {
                bold: true,
                size: 17,
                color: COLOR.muted,
              }),
            ],
          }),
        ],
        { width: 2900, bottom: true, borderColor: COLOR.borderSoft }
      ),
      cell(
        [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 0 },
            children: [
              run("Cost per result", {
                bold: true,
                size: 17,
                color: COLOR.muted,
              }),
            ],
          }),
        ],
        { width: 2438, bottom: true, borderColor: COLOR.borderSoft }
      ),
    ]),
  ];

  for (const projection of calc.rows) {
    const platform = PLATFORM_LABELS[projection.metric.platform];
    resultsRows.push(
      row([
        cell(
          [
            new Paragraph({
              spacing: { after: 30 },
              children: [
                run(projection.metric.label, {
                  bold: true,
                  size: 21,
                  color: projection.isPrimary ? COLOR.accent : COLOR.text,
                }),
                run(`  ·  ${platform.shortName}`, {
                  size: 17,
                  color: COLOR.muted,
                }),
              ],
            }),
            new Paragraph({
              spacing: { after: 0, ...bodyLine(260) },
              children: [
                run(projection.metric.description, {
                  size: 17,
                  color: COLOR.muted,
                }),
              ],
            }),
          ],
          {
            width: 4300,
            bottom: true,
            borderColor: COLOR.borderSoft,
          }
        ),
        cell(
          [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 0 },
              children: [
                run(
                  `${formatEstimate(projection)} ${projection.metric.unit}`,
                  {
                    bold: projection.isPrimary,
                    size: 21,
                    color: projection.isPrimary ? COLOR.accent : COLOR.text,
                  }
                ),
              ],
            }),
          ],
          {
            width: 2900,
            bottom: true,
            borderColor: COLOR.borderSoft,
          }
        ),
        cell(
          [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 30 },
              children: [
                run(
                  `${formatBirrRange(projection.costLowEtb, projection.costHighEtb)} ETB`,
                  { bold: true, size: 21 }
                ),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { after: 0 },
              children: [
                run(projection.metric.costLabel, {
                  size: 17,
                  color: COLOR.muted,
                }),
              ],
            }),
          ],
          {
            width: 2438,
            bottom: true,
            borderColor: COLOR.borderSoft,
          }
        ),
      ])
    );
  }

  children.push(table(resultsRows, resultsWidths));
  children.push(new Paragraph({ spacing: { after: 160 }, children: [] }));
  children.push(
    note(
      "Estimates are based on current campaign benchmarks and are projections, not guarantees. Actual results depend on your creative, audience and competition.",
      { after: 40 }
    )
  );
  children.push(
    note(
      "Link clicks aren't included in these estimates — ask for a custom number."
    )
  );

  /* --------------------------- What's included ------------------------ */

  children.push(sectionLabel("What's included"));

  for (const item of INCLUDED_ITEMS) {
    children.push(
      new Paragraph({
        bullet: { level: 0 },
        spacing: { after: 80, ...bodyLine(280) },
        children: [
          run(item.title, { bold: true, size: 21 }),
          run(` — ${item.detail}`, { size: 21, color: COLOR.muted }),
        ],
      })
    );
  }

  children.push(new Paragraph({ spacing: { after: 80 }, children: [] }));

  children.push(
    table(
      [
        row([
          cell(
            [
              new Paragraph({
                spacing: { after: 0, ...bodyLine(280) },
                children: [
                  run(
                    "You bring the photos and videos — I handle everything else. Raw assets and account access are all I need from you.",
                    { size: 18, color: COLOR.muted }
                  ),
                ],
              }),
            ],
            { width: CONTENT_WIDTH, fill: COLOR.surface }
          ),
        ]),
      ],
      [CONTENT_WIDTH]
    )
  );

  /* ----------------------------- Investment --------------------------- */

  children.push(sectionLabel("Investment"));

  const investmentRows: DocxTableRow[] = [
    row([
      cell(
        [
          new Paragraph({
            spacing: { after: 40 },
            children: [run(`${pkg.name} package`, { bold: true, size: 21 })],
          }),
          new Paragraph({
            spacing: { after: 0 },
            children: [
              run("TikTok, Facebook & Instagram · fully managed", {
                size: 17,
                color: COLOR.muted,
              }),
            ],
          }),
        ],
        { width: 7000, bottom: true, borderColor: COLOR.borderSoft }
      ),
      cell(
        [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 0 },
            children: [
              run(formatEtb(pkg.standardPriceEtb), {
                bold: true,
                size: 21,
              }),
            ],
          }),
        ],
        { width: 2638, bottom: true, borderColor: COLOR.borderSoft }
      ),
    ]),
    row([
      cell(
        [
          new Paragraph({
            spacing: { after: 0 },
            children: [
              run(`Package discount (${calc.savingsPct}% off)`, {
                size: 21,
                color: COLOR.muted,
              }),
            ],
          }),
        ],
        { width: 7000, bottom: true }
      ),
      cell(
        [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 0 },
            children: [
              run(`− ${formatEtb(calc.savingsEtb)}`, {
                bold: true,
                size: 21,
              }),
            ],
          }),
        ],
        { width: 2638, bottom: true }
      ),
    ]),
    row([
      cell(
        [
          new Paragraph({
            spacing: { after: 0 },
            children: [run("Total", { bold: true, size: 22 })],
          }),
        ],
        { width: 7000 }
      ),
      cell(
        [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            spacing: { after: 0 },
            children: [
              run(formatEtb(calc.totalEtb), { bold: true, size: 34 }),
            ],
          }),
        ],
        { width: 2638 }
      ),
    ]),
  ];

  children.push(table(investmentRows, [7000, 2638]));
  children.push(
    new Paragraph({
      spacing: { before: 180, after: 60 },
      children: [
        run("✓  ", { bold: true, size: 18, color: COLOR.accent }),
        run("One-time payment", { size: 18, color: COLOR.muted }),
        run("     ", { size: 18 }),
        run("✓  ", { bold: true, size: 18, color: COLOR.accent }),
        run("No hidden fees", { size: 18, color: COLOR.muted }),
        run("     ", { size: 18 }),
        run("✓  ", { bold: true, size: 18, color: COLOR.accent }),
        run("Everything above included", {
          size: 18,
          color: COLOR.muted,
        }),
      ],
    })
  );

  /* ----------------------------- Next steps --------------------------- */

  children.push(sectionLabel("Next steps"));

  NEXT_STEPS.forEach((step, index) => {
    children.push(
      new Paragraph({
        spacing: { before: index === 0 ? 0 : 120, after: 30 },
        keepNext: true,
        children: [
          run(`0${index + 1}   `, {
            bold: true,
            size: 18,
            color: COLOR.accent,
            characterSpacing: 16,
          }),
          run(step.title, { bold: true, size: 21 }),
        ],
      }),
      new Paragraph({
        spacing: { after: 40, ...bodyLine(280) },
        indent: { left: 430 },
        children: [run(step.detail, { size: 19, color: COLOR.muted })],
      })
    );
  });

  children.push(
    note(
      "Projected results are estimates, not guarantees. Package price is one-time and all-inclusive. Link clicks and creative production are quoted separately if needed.",
      { after: 0 }
    )
  );

  /* --------------------------- Contact footer ------------------------- */

  children.push(
    new Paragraph({
      spacing: { before: 320, after: 140 },
      border: { top: border(COLOR.border, 4) },
      children: [],
    }),
    new Paragraph({
      spacing: { after: 60 },
      children: [
        run("Raey Tesfaye · raey.work", { bold: true, size: 19 }),
      ],
    }),
    new Paragraph({
      spacing: { after: 50 },
      children: [
        run(
          `${CONTACT.email} · Telegram ${CONTACT.telegramHandle} · ${CONTACT.phoneDisplay}`,
          { size: 18, color: COLOR.muted }
        ),
      ],
    }),
    new Paragraph({
      spacing: { after: 0 },
      children: [
        run(`View the live plan: ${buildShareUrl(state)}`, {
          size: 17,
          color: COLOR.muted,
        }),
      ],
    })
  );

  const doc = new Document({
    creator: "Raey Tesfaye",
    title: `${pkg.name} campaign proposal`,
    description: "Campaign proposal from Raey Tesfaye",
    styles: {
      default: {
        document: {
          run: { font: FONT, size: 21, color: COLOR.text },
          paragraph: { spacing: bodyLine(280) },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: {
              top: 1134,
              right: 1134,
              bottom: 1134,
              left: 1134,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  run("Raey Tesfaye · Campaign proposal · raey.work", {
                    size: 16,
                    color: COLOR.muted,
                  }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function downloadProposalDocx(
  state: ProposalState,
  calc: ProposalCalc
): Promise<void> {
  const blob = await buildProposalDocx(state, calc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = buildProposalDocxFileName(state, calc);
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
