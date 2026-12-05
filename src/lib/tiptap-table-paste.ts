import type { EditorView } from "@tiptap/pm/view";

function splitMarkdownRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isMarkdownSeparator(line: string): boolean {
  const cells = splitMarkdownRow(line);
  return cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function buildTableRows(view: EditorView, rows: string[][]) {
  const schema = view.state.schema;
  const rowType = schema.nodes.tableRow;
  const headerType = schema.nodes.tableHeader;
  const cellType = schema.nodes.tableCell;
  const paragraphType = schema.nodes.paragraph;

  if (!rowType || !headerType || !cellType || !paragraphType) return null;

  const columnCount = Math.max(...rows.map((row) => row.length));
  if (columnCount < 2) return null;

  return rows.map((row, rowIndex) => {
    const cells = Array.from({ length: columnCount }, (_, columnIndex) => {
      const value = row[columnIndex] ?? "";
      const paragraph = paragraphType.create(
        null,
        value ? schema.text(value) : undefined
      );
      const cellTypeForRow = rowIndex === 0 ? headerType : cellType;
      return cellTypeForRow.create(null, paragraph);
    });

    return rowType.create(null, cells);
  });
}

export function handleTablePaste(view: EditorView, event: ClipboardEvent): boolean {
  const clipboard = event.clipboardData;
  if (!clipboard) return false;

  const html = clipboard.getData("text/html");

  // Let Tiptap handle genuine HTML tables.
  if (html && /<table[\s>]/i.test(html)) return false;

  const plainText = clipboard.getData("text/plain");
  if (!plainText) return false;

  const lines = plainText
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return false;

  let rows: string[][] | null = null;

  // Standard Markdown table.
  if (
    lines.length >= 3 &&
    lines[0].includes("|") &&
    isMarkdownSeparator(lines[1])
  ) {
    rows = [
      splitMarkdownRow(lines[0]),
      ...lines.slice(2).map(splitMarkdownRow),
    ];
  }

  // Tab-separated rows copied from spreadsheets.
  if (!rows && plainText.includes("\t")) {
    rows = lines.map((line) => line.split("\t").map((cell) => cell.trim()));
  }

  // Flattened table format: each cell is separated by "|   |" and "| - |".
  if (
    !rows &&
    lines.some((line) => /^\|\s*\|$/.test(line)) &&
    lines.some((line) => /^\|\s*-+\s*\|$/.test(line))
  ) {
    const cells = lines.filter(
      (line) =>
        !/^\|\s*\|$/.test(line) &&
        !/^\|\s*-+\s*\|$/.test(line)
    );

    // The supplied format contains three columns.
    if (cells.length >= 6 && cells.length % 3 === 0) {
      rows = [];

      for (let index = 0; index < cells.length; index += 3) {
        rows.push(cells.slice(index, index + 3));
      }
    }
  }

  if (!rows || rows.length < 2) return false;

  const tableType = view.state.schema.nodes.table;
  if (!tableType) return false;

  const tableRows = buildTableRows(view, rows);
  if (!tableRows) return false;

  const table = tableType.create(null, tableRows);

  event.preventDefault();
  view.dispatch(view.state.tr.replaceSelectionWith(table).scrollIntoView());

  return true;
}