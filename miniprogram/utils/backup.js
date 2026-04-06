const { formatDotDate, getShortWeekdayLabel } = require("./date");
const { getMoodMeta, normalizeReviewEntry } = require("./review");

function quoteCsvCell(value) {
  const safeValue = `${value ?? ""}`.replace(/"/g, '""');
  return `"${safeValue}"`;
}

function quoteTsvCell(value) {
  const text = `${value ?? ""}`;

  if (/["\t\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function parseCsvLine(line) {
  const result = [];
  let current = "";
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === '"' && insideQuotes && nextChar === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      insideQuotes = !insideQuotes;
      continue;
    }

    if (char === "," && !insideQuotes) {
      result.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  result.push(current);
  return result;
}

function hasFilledList(items) {
  return items.some((item) => item.trim());
}

function buildJsonBackup(entries) {
  return JSON.stringify(entries, null, 2);
}

function buildCsvBackup(entries) {
  const header = [
    "date",
    "status",
    "moodId",
    "moodLabel",
    "affirmations",
    "emotionMoments",
    "gratitudes",
    "improvement",
    "learned",
    "tomorrowTry",
    "notes",
    "createdAt",
    "updatedAt"
  ];

  const rows = entries.map((entry) => {
    const moodMeta = getMoodMeta(entry.mood);

    return [
      entry.date,
      entry.status,
      entry.mood || "",
      (moodMeta && moodMeta.label) || "",
      entry.affirmations.join(" | "),
      entry.emotionMoments.join(" | "),
      entry.gratitudes.join(" | "),
      entry.improvement,
      entry.learned,
      entry.tomorrowTry,
      entry.notes.join(" | "),
      `${entry.createdAt}`,
      `${entry.updatedAt}`
    ]
      .map(quoteCsvCell)
      .join(",");
  });

  return [header.join(","), ...rows].join("\n");
}

function buildExcelHeaders() {
  return [
    "日期",
    "星期",
    "心情",
    "自我肯定行动",
    "情绪瞬间",
    "3件幸福/感恩的事",
    "有待改进的地方",
    "我今日学到了",
    "明天想试试",
    "其他"
  ];
}

function buildExcelExportRows(entries) {
  return entries.map((entry) => {
    const moodMeta = getMoodMeta(entry.mood);

    return [
      formatDotDate(entry.date),
      getShortWeekdayLabel(entry.date),
      (moodMeta && moodMeta.label) || "",
      entry.affirmations.filter(Boolean).join("\n"),
      entry.emotionMoments.filter(Boolean).join("\n"),
      entry.gratitudes.filter(Boolean).join("\n"),
      entry.improvement || "",
      entry.learned || "",
      entry.tomorrowTry || "",
      entry.notes.filter(Boolean).join("\n")
    ];
  });
}

function buildExcelTsv(entries) {
  const header = buildExcelHeaders().join("\t");
  const rows = buildExcelExportRows(entries).map((row) => row.map(quoteTsvCell).join("\t"));
  return [header, ...rows].join("\r\n");
}

function buildExcelCsv(entries) {
  const header = buildExcelHeaders().map(quoteCsvCell).join(",");
  const rows = buildExcelExportRows(entries).map((row) => row.map(quoteCsvCell).join(","));
  return `\uFEFF${[header, ...rows].join("\r\n")}`;
}

function escapeHtml(value) {
  return `${value ?? ""}`
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatExcelHtmlCell(value) {
  return escapeHtml(value).replace(/\n/g, '<br style="mso-data-placement:same-cell;" />');
}

function buildExcelWorkbookHtml(entries) {
  const header = buildExcelHeaders()
    .map((item) => `<th>${escapeHtml(item)}</th>`)
    .join("");

  const rows = buildExcelExportRows(entries)
    .map(
      (row) =>
        `<tr>${row
          .map((cell) => `<td class="cell-wrap">${formatExcelHtmlCell(cell)}</td>`)
          .join("")}</tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Type" content="application/vnd.ms-excel; charset=UTF-8" />
  <style>
    table { border-collapse: collapse; width: 100%; }
    th, td {
      border: 1px solid #d7e1d8;
      padding: 8px 10px;
      font-size: 14px;
      line-height: 1.6;
      color: #1f2937;
      text-align: left;
      vertical-align: top;
      mso-number-format: "\\@";
    }
    th {
      background: #e7f7cf;
      font-weight: 700;
      color: #166534;
    }
    .cell-wrap {
      white-space: normal;
      word-break: break-word;
      mso-wrap-style: normal;
    }
  </style>
</head>
<body>
  <table>
    <thead>
      <tr>${header}</tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;
}

function parseImportedJson(content) {
  const rawValue = JSON.parse(content);

  if (!Array.isArray(rawValue)) {
    throw new Error("JSON 文件格式不正确");
  }

  return rawValue.map((item) => normalizeReviewEntry(item));
}

function parseImportedCsv(content) {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return [];
  }

  const headers = parseCsvLine(lines[0]);

  return lines.slice(1).map((line) => {
    const cells = parseCsvLine(line);
    const row = {};

    headers.forEach((header, index) => {
      row[header] = cells[index] || "";
    });

    return normalizeReviewEntry({
      date: row.date,
      status: row.status === "submitted" ? "submitted" : "draft",
      mood: row.moodId || null,
      affirmations: row.affirmations ? row.affirmations.split(" | ") : [],
      emotionMoments: row.emotionMoments ? row.emotionMoments.split(" | ") : [],
      gratitudes: row.gratitudes ? row.gratitudes.split(" | ") : [],
      improvement: row.improvement || "",
      learned: row.learned || "",
      tomorrowTry: row.tomorrowTry || "",
      notes: row.notes ? row.notes.split(" | ") : [],
      createdAt: Number(row.createdAt) || Date.now(),
      updatedAt: Number(row.updatedAt) || Date.now()
    });
  });
}

function mergeEntries(existingEntries, importedEntries) {
  const entryMap = new Map();

  existingEntries.forEach((entry) => {
    entryMap.set(entry.date, normalizeReviewEntry(entry));
  });

  importedEntries.forEach((incomingEntry) => {
    const normalizedIncoming = normalizeReviewEntry(incomingEntry);
    const existingEntry = entryMap.get(normalizedIncoming.date);

    if (!existingEntry) {
      entryMap.set(normalizedIncoming.date, normalizedIncoming);
      return;
    }

    if (normalizedIncoming.updatedAt >= existingEntry.updatedAt) {
      entryMap.set(normalizedIncoming.date, normalizedIncoming);
      return;
    }

    entryMap.set(
      normalizedIncoming.date,
      normalizeReviewEntry({
        ...existingEntry,
        affirmations: hasFilledList(existingEntry.affirmations) ? existingEntry.affirmations : normalizedIncoming.affirmations,
        emotionMoments: hasFilledList(existingEntry.emotionMoments)
          ? existingEntry.emotionMoments
          : normalizedIncoming.emotionMoments,
        gratitudes: hasFilledList(existingEntry.gratitudes) ? existingEntry.gratitudes : normalizedIncoming.gratitudes,
        notes: hasFilledList(existingEntry.notes) ? existingEntry.notes : normalizedIncoming.notes,
        improvement: existingEntry.improvement || normalizedIncoming.improvement,
        learned: existingEntry.learned || normalizedIncoming.learned,
        tomorrowTry: existingEntry.tomorrowTry || normalizedIncoming.tomorrowTry,
        mood: existingEntry.mood || normalizedIncoming.mood
      })
    );
  });

  return Array.from(entryMap.values()).sort((left, right) => right.date.localeCompare(left.date));
}

module.exports = {
  buildJsonBackup,
  buildCsvBackup,
  buildExcelCsv,
  buildExcelWorkbookHtml,
  buildExcelTsv,
  parseImportedJson,
  parseImportedCsv,
  mergeEntries
};
