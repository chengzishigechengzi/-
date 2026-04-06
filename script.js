(function () {
  const STORAGE_KEYS = {
    entries: "daily_review_web_entries_v1",
    uiState: "daily_review_web_ui_state_v1"
  };

  const DEFAULT_COUNTS = {
    affirmations: 3,
    emotionMoments: 2,
    gratitudes: 3,
    notes: 1
  };

  const MOODS = [
    { id: "joyful", emoji: "😊", label: "愉悦", description: "今天有轻松开心的流动感。" },
    { id: "calm", emoji: "😌", label: "平静", description: "今天整体安稳，心里比较放松。" },
    { id: "tired", emoji: "😩", label: "疲惫", description: "今天消耗偏多，需要好好休息。" },
    { id: "anxious", emoji: "😰", label: "焦虑", description: "今天心里有点绷着，想要喘口气。" },
    { id: "irritable", emoji: "😣", label: "烦躁", description: "今天容易被打断，需要一点空间。" },
    { id: "down", emoji: "😔", label: "失落", description: "今天有点低落，想抱抱自己。" },
    { id: "fulfilled", emoji: "🥰", label: "满足", description: "今天有被填满的感觉，很值得记下。" },
    { id: "wronged", emoji: "🥺", label: "委屈", description: "今天有一点难受，想认真安放情绪。" }
  ];

  const RANGE_OPTIONS = [
    { value: "7d", label: "近7天" },
    { value: "30d", label: "近30天" },
    { value: "custom", label: "指定日期" },
    { value: "all", label: "全部" }
  ];

  const DYNAMIC_SECTIONS = [
    {
      key: "affirmations",
      title: "自我肯定行动",
      hint: "记录今天做得好的事情，哪怕只是很小的一步。",
      placeholder: "我做到了x'x'x，说明今天我x'x'x，例如我做到了出门晒10分钟太阳，说明今天我愿意主动调节心情",
      defaultCount: DEFAULT_COUNTS.affirmations,
      examples: [
        "我做到了按时吃三餐，说明今天我懂得好好照顾自己。",
        "我做到了出门晒10分钟太阳，说明今天我愿意主动调节心情。",
        "我做到了拒绝不必要的打扰，说明今天我懂得专注自己的节奏。"
      ]
    },
    {
      key: "emotionMoments",
      title: "情绪瞬间",
      hint: "写下一个让你印象深刻的情绪片段，哪怕是一个眼神、一句对话、一个瞬间。",
      placeholder: "写下一个让你印象深刻的情绪片段，哪怕是一个眼神、一句对话、一个瞬间",
      defaultCount: DEFAULT_COUNTS.emotionMoments,
      examples: []
    },
    {
      key: "gratitudes",
      title: "三件幸福/感恩的事",
      hint: "把今天那些温柔的小美好留下来，明天回看时会很有力量。",
      placeholder: "我感受到了x'x'x，这份温暖让我xxx，例如我感受到了家人的陪伴，这份温暖让我充满力量",
      defaultCount: DEFAULT_COUNTS.gratitudes,
      examples: [
        "我感受到了同事的善意，这份温暖让我觉得很安心。",
        "我感受到了家人的陪伴，这份温暖让我充满力量。",
        "我感受到了生活的小美好，这份温暖让我心怀感恩。"
      ]
    },
    {
      key: "notes",
      title: "其他",
      hint: "用于记录今天额外的备注、提醒或临时想法。",
      placeholder: "填写当日额外备注、特殊提醒或临时想法",
      defaultCount: DEFAULT_COUNTS.notes,
      examples: []
    }
  ];

  const TEXT_SECTIONS = [
    {
      key: "improvement",
      title: "有待改进的地方",
      hint: "可从习惯、情绪、技能、沟通、节奏、注意力等方面思考。",
      placeholder: "可从习惯、情绪、技能、沟通、节奏、注意力等方面思考"
    },
    {
      key: "learned",
      title: "我今日学到了",
      hint: "记录今日其他的收获、观察或感悟，比如学到的小知识、看到的有趣现象、对生活的小思考等。",
      placeholder: "记录今日其他的收获、观察或感悟，比如学到的小知识、看到的有趣现象、对生活的小思考等"
    },
    {
      key: "tomorrowTry",
      title: "明天想试试",
      hint: "给明天留一个门槛很低的小行动，轻一点也没关系。",
      placeholder: "写下明天想尝试的微小行动，不用宏大，哪怕只是一件小事，坚持就是进步，例如明天想试试早起5分钟，喝一杯温水"
    }
  ];

  const state = {
    currentDate: "",
    currentEntry: null,
    saveTimer: null,
    saveStatus: "saved",
    filters: {
      range: "7d",
      keyword: "",
      mood: "",
      customDate: todayKey()
    }
  };

  const elements = {
    saveStatus: document.getElementById("saveStatus"),
    dateSummary: document.getElementById("dateSummary"),
    reviewDateInput: document.getElementById("reviewDateInput"),
    jumpTodayButton: document.getElementById("jumpTodayButton"),
    moodGrid: document.getElementById("moodGrid"),
    moodSummaryTitle: document.getElementById("moodSummaryTitle"),
    moodSummaryCopy: document.getElementById("moodSummaryCopy"),
    reviewSections: document.getElementById("reviewSections"),
    submitReviewButton: document.getElementById("submitReviewButton"),
    historyList: document.getElementById("historyList"),
    historyEmpty: document.getElementById("historyEmpty"),
    keywordInput: document.getElementById("keywordInput"),
    rangeFilters: document.getElementById("rangeFilters"),
    customDateInput: document.getElementById("customDateInput"),
    historyMoodFilters: document.getElementById("historyMoodFilters"),
    exportJsonButton: document.getElementById("exportJsonButton"),
    exportCsvButton: document.getElementById("exportCsvButton"),
    importButton: document.getElementById("importButton"),
    importFileInput: document.getElementById("importFileInput"),
    toast: document.getElementById("toast")
  };

  function padNumber(value) {
    return value < 10 ? `0${value}` : `${value}`;
  }

  function createDateFromKey(dateKey) {
    const parts = dateKey.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  }

  function formatDateKey(date) {
    return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}`;
  }

  function todayKey() {
    return formatDateKey(new Date());
  }

  function shiftDate(dateKey, offset) {
    const nextDate = createDateFromKey(dateKey);
    nextDate.setDate(nextDate.getDate() + offset);
    return formatDateKey(nextDate);
  }

  function getWeekdayLabel(dateKey) {
    return ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"][createDateFromKey(dateKey).getDay()];
  }

  function formatDotDate(dateKey) {
    const date = createDateFromKey(dateKey);
    return `${date.getFullYear()}.${padNumber(date.getMonth() + 1)}.${padNumber(date.getDate())}`;
  }

  function describeReviewDate(dateKey) {
    if (dateKey === todayKey()) {
      return `今天｜${getWeekdayLabel(dateKey)}｜${formatDotDate(dateKey)}`;
    }

    return `${formatDotDate(dateKey)}｜${getWeekdayLabel(dateKey)}`;
  }

  function describeHistoryDate(dateKey) {
    return `${formatDotDate(dateKey)}｜${getWeekdayLabel(dateKey)}`;
  }

  function getDiffDays(dateKey, baseDateKey) {
    return Math.floor((createDateFromKey(baseDateKey).getTime() - createDateFromKey(dateKey).getTime()) / (24 * 60 * 60 * 1000));
  }

  function escapeHtml(value) {
    return `${value == null ? "" : value}`
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function ensureList(rawValue, minimumCount) {
    const result = Array.isArray(rawValue) ? rawValue.map((item) => `${item == null ? "" : item}`) : [];

    while (result.length < minimumCount) {
      result.push("");
    }

    return result;
  }

  function createEmptyReviewEntry(date) {
    const now = Date.now();

    return {
      date,
      status: "draft",
      mood: null,
      affirmations: ensureList([], DEFAULT_COUNTS.affirmations),
      emotionMoments: ensureList([], DEFAULT_COUNTS.emotionMoments),
      gratitudes: ensureList([], DEFAULT_COUNTS.gratitudes),
      improvement: "",
      learned: "",
      tomorrowTry: "",
      notes: ensureList([], DEFAULT_COUNTS.notes),
      createdAt: now,
      updatedAt: now,
      version: 1
    };
  }

  function normalizeReviewEntry(rawValue, date) {
    const base = createEmptyReviewEntry(date || (rawValue && rawValue.date) || todayKey());

    return {
      ...base,
      ...rawValue,
      date: date || (rawValue && rawValue.date) || base.date,
      status: rawValue && rawValue.status === "submitted" ? "submitted" : "draft",
      mood: (rawValue && rawValue.mood) || null,
      affirmations: ensureList(rawValue && rawValue.affirmations, DEFAULT_COUNTS.affirmations),
      emotionMoments: ensureList(rawValue && rawValue.emotionMoments, DEFAULT_COUNTS.emotionMoments),
      gratitudes: ensureList(rawValue && rawValue.gratitudes, DEFAULT_COUNTS.gratitudes),
      notes: ensureList(rawValue && rawValue.notes, DEFAULT_COUNTS.notes),
      improvement: (rawValue && rawValue.improvement) || "",
      learned: (rawValue && rawValue.learned) || "",
      tomorrowTry: (rawValue && rawValue.tomorrowTry) || "",
      createdAt: (rawValue && rawValue.createdAt) || base.createdAt,
      updatedAt: (rawValue && rawValue.updatedAt) || base.updatedAt,
      version: 1
    };
  }

  function cloneEntry(entry) {
    return JSON.parse(JSON.stringify(entry));
  }

  function getMoodMeta(moodId) {
    return MOODS.find((item) => item.id === moodId) || null;
  }

  function buildPreviewText(entry) {
    const preview = entry.affirmations.filter(Boolean);
    return preview.length ? preview.join("\n") : "这一天还没有填写自我肯定行动，留一点空白也没关系。";
  }

  function flattenReviewText(entry) {
    return [
      getMoodMeta(entry.mood) ? getMoodMeta(entry.mood).label : "",
      ...entry.affirmations,
      ...entry.emotionMoments,
      ...entry.gratitudes,
      entry.improvement,
      entry.learned,
      entry.tomorrowTry,
      ...entry.notes
    ]
      .join(" ")
      .toLowerCase();
  }

  function readEntries() {
    try {
      const rawValue = JSON.parse(localStorage.getItem(STORAGE_KEYS.entries) || "{}");
      const result = {};

      Object.keys(rawValue).forEach((dateKey) => {
        result[dateKey] = normalizeReviewEntry(rawValue[dateKey], dateKey);
      });

      return result;
    } catch (error) {
      return {};
    }
  }

  function writeEntries(entryMap) {
    localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entryMap));
  }

  function getEntryByDate(date) {
    const entryMap = readEntries();
    return entryMap[date] ? cloneEntry(entryMap[date]) : null;
  }

  function getAllEntries() {
    return Object.values(readEntries()).sort((left, right) => right.date.localeCompare(left.date));
  }

  function saveEntry(entry) {
    const entryMap = readEntries();
    const nextEntry = normalizeReviewEntry(
      {
        ...entry,
        updatedAt: Date.now()
      },
      entry.date
    );
    const existingEntry = entryMap[entry.date];

    nextEntry.createdAt = existingEntry ? existingEntry.createdAt : nextEntry.createdAt;
    entryMap[entry.date] = nextEntry;
    writeEntries(entryMap);

    return cloneEntry(nextEntry);
  }

  function replaceAllEntries(entries) {
    const nextMap = {};

    entries.forEach((entry) => {
      nextMap[entry.date] = normalizeReviewEntry(entry, entry.date);
    });

    writeEntries(nextMap);
  }

  function deleteEntry(date) {
    const entryMap = readEntries();
    delete entryMap[date];
    writeEntries(entryMap);
  }

  function getUiState() {
    try {
      const rawValue = JSON.parse(localStorage.getItem(STORAGE_KEYS.uiState) || "{}");
      return {
        lastOpenedDate: rawValue.lastOpenedDate || ""
      };
    } catch (error) {
      return {
        lastOpenedDate: ""
      };
    }
  }

  function saveUiState(partialState) {
    const currentState = getUiState();
    localStorage.setItem(
      STORAGE_KEYS.uiState,
      JSON.stringify({
        ...currentState,
        ...partialState
      })
    );
  }

  function updateSaveStatus(nextStatus) {
    state.saveStatus = nextStatus;
    elements.saveStatus.textContent = nextStatus === "saving" ? "正在保存..." : "已保存当前内容";
    elements.saveStatus.classList.toggle("is-saving", nextStatus === "saving");
    elements.saveStatus.classList.toggle("is-saved", nextStatus !== "saving");
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      elements.toast.classList.remove("is-visible");
    }, 2200);
  }

  function scheduleSave() {
    window.clearTimeout(state.saveTimer);
    updateSaveStatus("saving");
    state.saveTimer = window.setTimeout(function () {
      persistEntry("draft");
      state.saveTimer = null;
    }, 800);
  }

  function flushSave() {
    if (!state.saveTimer) {
      return;
    }

    window.clearTimeout(state.saveTimer);
    state.saveTimer = null;
    persistEntry(state.currentEntry.status);
  }

  function persistEntry(status) {
    state.currentEntry.status = status;
    state.currentEntry = saveEntry(state.currentEntry);
    updateSaveStatus("saved");
    renderHistory();
  }

  function setCurrentDate(date) {
    flushSave();
    state.currentDate = date;
    state.currentEntry = getEntryByDate(date) || createEmptyReviewEntry(date);
    saveUiState({
      lastOpenedDate: date
    });
    renderReview();
    renderHistory();
  }

  function updateCurrentEntry(mutator) {
    mutator(state.currentEntry);
    scheduleSave();
  }

  function renderMoodGrid() {
    elements.moodGrid.innerHTML = MOODS.map(function (mood) {
      const isActive = state.currentEntry.mood === mood.id;

      return `
        <button class="mood-card ${isActive ? "is-active" : ""}" type="button" data-mood="${mood.id}">
          <span class="mood-emoji">${mood.emoji}</span>
          <span class="mood-label">${mood.label}</span>
          <span class="mood-desc">${escapeHtml(mood.description)}</span>
        </button>
      `;
    }).join("");

    const moodMeta = getMoodMeta(state.currentEntry.mood);
    elements.moodSummaryTitle.textContent = `当前心情：${moodMeta ? moodMeta.label : "还没有选择心情"}`;
    elements.moodSummaryCopy.textContent = moodMeta ? moodMeta.description : "先选一个心情，让今天的感受有个落点。";
  }

  function renderReviewSections() {
    const dynamicMarkup = DYNAMIC_SECTIONS.map(function (section) {
      const items = state.currentEntry[section.key];
      const examplesMarkup = section.examples.length
        ? `
          <div class="examples">
            ${section.examples
              .map(function (item) {
                return `<span class="example-chip">${escapeHtml(item)}</span>`;
              })
              .join("")}
          </div>
        `
        : "";

      return `
        <article class="panel">
          <div class="panel-header">
            <div>
              <h2>${section.title}</h2>
              <p class="panel-hint">${section.hint}</p>
            </div>
            <div class="tool-actions">
              ${items.length > section.defaultCount ? `<button class="ghost-button danger" type="button" data-action="remove-item" data-field="${section.key}">删除</button>` : ""}
              <button class="ghost-button" type="button" data-action="add-item" data-field="${section.key}">添加</button>
            </div>
          </div>
          <div class="section-stack">
            ${items
              .map(function (item, index) {
                return `
                  <textarea
                    class="field-textarea"
                    placeholder="${escapeHtml(section.placeholder)}"
                    data-kind="list"
                    data-field="${section.key}"
                    data-index="${index}"
                  >${escapeHtml(item)}</textarea>
                `;
              })
              .join("")}
          </div>
          ${examplesMarkup}
        </article>
      `;
    }).join("");

    const textMarkup = TEXT_SECTIONS.map(function (section) {
      return `
        <article class="panel">
          <div class="panel-header">
            <div>
              <h2>${section.title}</h2>
              <p class="panel-hint">${section.hint}</p>
            </div>
          </div>
          <textarea
            class="field-textarea"
            placeholder="${escapeHtml(section.placeholder)}"
            data-kind="text"
            data-field="${section.key}"
          >${escapeHtml(state.currentEntry[section.key])}</textarea>
        </article>
      `;
    }).join("");

    elements.reviewSections.innerHTML = `${dynamicMarkup}${textMarkup}`;
  }

  function renderReview() {
    elements.reviewDateInput.value = state.currentDate;
    elements.dateSummary.textContent = describeReviewDate(state.currentDate);
    renderMoodGrid();
    renderReviewSections();
    updateSaveStatus("saved");
  }

  function renderRangeFilters() {
    elements.rangeFilters.innerHTML = RANGE_OPTIONS.map(function (option) {
      return `<button class="filter-chip ${state.filters.range === option.value ? "is-active" : ""}" type="button" data-range="${option.value}">${option.label}</button>`;
    }).join("");
  }

  function renderHistoryMoodFilters() {
    elements.historyMoodFilters.innerHTML = MOODS.map(function (mood) {
      const active = state.filters.mood === mood.id;
      return `<button class="filter-chip ${active ? "is-active" : ""}" type="button" data-filter-mood="${mood.id}">${mood.emoji} ${mood.label}</button>`;
    }).join("");
  }

  function filterEntries(entries) {
    const keyword = state.filters.keyword.trim().toLowerCase();
    const baseDate = todayKey();

    return entries.filter(function (entry) {
      if (state.filters.mood && entry.mood !== state.filters.mood) {
        return false;
      }

      if (state.filters.range === "7d" && getDiffDays(entry.date, baseDate) > 6) {
        return false;
      }

      if (state.filters.range === "30d" && getDiffDays(entry.date, baseDate) > 29) {
        return false;
      }

      if (state.filters.range === "custom" && state.filters.customDate && entry.date !== state.filters.customDate) {
        return false;
      }

      if (keyword && !flattenReviewText(entry).includes(keyword)) {
        return false;
      }

      return true;
    });
  }

  function renderHistory() {
    renderRangeFilters();
    renderHistoryMoodFilters();

    const entries = filterEntries(getAllEntries());
    elements.customDateInput.value = state.filters.customDate;
    elements.keywordInput.value = state.filters.keyword;
    elements.historyEmpty.classList.toggle("hidden", entries.length > 0);

    elements.historyList.innerHTML = entries
      .map(function (entry) {
        const moodMeta = getMoodMeta(entry.mood);

        return `
          <article class="history-card" data-date="${entry.date}">
            <div class="history-card-header">
              <div>
                <h3 class="history-card-date">${describeHistoryDate(entry.date)}</h3>
                <p class="history-card-mood">${moodMeta ? `${moodMeta.emoji} ${moodMeta.label}` : "· 未记录"}</p>
              </div>
              <div class="history-meta">
                <button class="history-action" type="button" data-open="${entry.date}">查看</button>
                <button class="history-action danger" type="button" data-delete="${entry.date}">删除</button>
              </div>
            </div>
            <p class="history-preview">${escapeHtml(buildPreviewText(entry))}</p>
          </article>
        `;
      })
      .join("");
  }

  function quoteCsvCell(value) {
    return `"${`${value == null ? "" : value}`.replace(/"/g, '""')}"`;
  }

  function buildJsonBackup(entries) {
    return JSON.stringify(entries, null, 2);
  }

  function buildCsvBackup(entries) {
    const headers = [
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

    const rows = entries.map(function (entry) {
      const moodMeta = getMoodMeta(entry.mood);

      return [
        entry.date,
        entry.status,
        entry.mood || "",
        moodMeta ? moodMeta.label : "",
        entry.affirmations.join(" | "),
        entry.emotionMoments.join(" | "),
        entry.gratitudes.join(" | "),
        entry.improvement,
        entry.learned,
        entry.tomorrowTry,
        entry.notes.join(" | "),
        entry.createdAt,
        entry.updatedAt
      ]
        .map(quoteCsvCell)
        .join(",");
    });

    return [headers.join(","), ...rows].join("\n");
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

  function parseImportedJson(content) {
    const rawValue = JSON.parse(content);

    if (!Array.isArray(rawValue)) {
      throw new Error("JSON 文件格式不正确");
    }

    return rawValue.map(function (item) {
      return normalizeReviewEntry(item);
    });
  }

  function parseImportedCsv(content) {
    const lines = content
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(Boolean);

    if (lines.length < 2) {
      return [];
    }

    const headers = parseCsvLine(lines[0]);

    return lines.slice(1).map(function (line) {
      const cells = parseCsvLine(line);
      const row = {};

      headers.forEach(function (header, index) {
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

  function hasFilledList(items) {
    return items.some(function (item) {
      return item.trim();
    });
  }

  function mergeEntries(existingEntries, importedEntries) {
    const entryMap = new Map();

    existingEntries.forEach(function (entry) {
      entryMap.set(entry.date, normalizeReviewEntry(entry));
    });

    importedEntries.forEach(function (incomingEntry) {
      const normalizedIncoming = normalizeReviewEntry(incomingEntry);
      const existingEntry = entryMap.get(normalizedIncoming.date);

      if (!existingEntry || normalizedIncoming.updatedAt >= existingEntry.updatedAt) {
        entryMap.set(normalizedIncoming.date, normalizedIncoming);
        return;
      }

      entryMap.set(
        normalizedIncoming.date,
        normalizeReviewEntry({
          ...existingEntry,
          affirmations: hasFilledList(existingEntry.affirmations) ? existingEntry.affirmations : normalizedIncoming.affirmations,
          emotionMoments: hasFilledList(existingEntry.emotionMoments) ? existingEntry.emotionMoments : normalizedIncoming.emotionMoments,
          gratitudes: hasFilledList(existingEntry.gratitudes) ? existingEntry.gratitudes : normalizedIncoming.gratitudes,
          notes: hasFilledList(existingEntry.notes) ? existingEntry.notes : normalizedIncoming.notes,
          improvement: existingEntry.improvement || normalizedIncoming.improvement,
          learned: existingEntry.learned || normalizedIncoming.learned,
          tomorrowTry: existingEntry.tomorrowTry || normalizedIncoming.tomorrowTry,
          mood: existingEntry.mood || normalizedIncoming.mood
        })
      );
    });

    return Array.from(entryMap.values()).sort(function (left, right) {
      return right.date.localeCompare(left.date);
    });
  }

  function downloadTextFile(content, fileName, mimeType) {
    const blob = new Blob([content], {
      type: mimeType
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function exportBackup(type) {
    const entries = getAllEntries();
    const dateStamp = formatDateKey(new Date());

    if (type === "json") {
      downloadTextFile(buildJsonBackup(entries), `daily-review-backup-${dateStamp}.json`, "application/json;charset=utf-8");
      showToast("JSON 备份已导出");
      return;
    }

    downloadTextFile(buildCsvBackup(entries), `daily-review-backup-${dateStamp}.csv`, "text/csv;charset=utf-8");
    showToast("CSV 备份已导出");
  }

  function handleImportedFile(file) {
    const reader = new FileReader();

    reader.onload = function () {
      try {
        const content = `${reader.result || ""}`;
        const importedEntries = file.name.toLowerCase().endsWith(".csv") ? parseImportedCsv(content) : parseImportedJson(content);
        const mergedEntries = mergeEntries(getAllEntries(), importedEntries);

        replaceAllEntries(mergedEntries);
        state.currentEntry = getEntryByDate(state.currentDate) || createEmptyReviewEntry(state.currentDate);
        renderReview();
        renderHistory();
        showToast(`已导入 ${importedEntries.length} 条记录`);
      } catch (error) {
        window.alert(error && error.message ? error.message : "文件格式错误，请上传 JSON 或 CSV 文件。");
      }
    };

    reader.readAsText(file, "utf-8");
  }

  function handleReviewSectionInput(event) {
    const target = event.target;

    if (!(target instanceof HTMLTextAreaElement)) {
      return;
    }

    const field = target.dataset.field;
    const kind = target.dataset.kind;

    if (kind === "list") {
      const index = Number(target.dataset.index);
      updateCurrentEntry(function (entry) {
        entry[field][index] = target.value;
      });
      return;
    }

    if (kind === "text") {
      updateCurrentEntry(function (entry) {
        entry[field] = target.value;
      });
    }
  }

  function handleReviewSectionClick(event) {
    const trigger = event.target.closest("[data-action]");

    if (!trigger) {
      return;
    }

    const action = trigger.dataset.action;
    const field = trigger.dataset.field;
    const config = DYNAMIC_SECTIONS.find(function (item) {
      return item.key === field;
    });

    if (!config) {
      return;
    }

    if (action === "add-item") {
      updateCurrentEntry(function (entry) {
        entry[field].push("");
      });
      renderReviewSections();
      return;
    }

    if (action === "remove-item" && state.currentEntry[field].length > config.defaultCount) {
      updateCurrentEntry(function (entry) {
        entry[field].pop();
      });
      renderReviewSections();
    }
  }

  function attachEvents() {
    document.querySelectorAll("[data-shift]").forEach(function (button) {
      button.addEventListener("click", function () {
        setCurrentDate(shiftDate(state.currentDate, Number(button.dataset.shift)));
      });
    });

    elements.jumpTodayButton.addEventListener("click", function () {
      setCurrentDate(todayKey());
    });

    elements.reviewDateInput.addEventListener("change", function () {
      if (elements.reviewDateInput.value) {
        setCurrentDate(elements.reviewDateInput.value);
      }
    });

    elements.moodGrid.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-mood]");

      if (!trigger) {
        return;
      }

      updateCurrentEntry(function (entry) {
        entry.mood = trigger.dataset.mood;
      });
      renderMoodGrid();
    });

    elements.reviewSections.addEventListener("input", handleReviewSectionInput);
    elements.reviewSections.addEventListener("click", handleReviewSectionClick);

    elements.submitReviewButton.addEventListener("click", function () {
      window.clearTimeout(state.saveTimer);
      state.saveTimer = null;
      updateSaveStatus("saving");
      persistEntry("submitted");
      showToast("保存成功");
    });

    elements.keywordInput.addEventListener("input", function () {
      state.filters.keyword = elements.keywordInput.value;
      renderHistory();
    });

    elements.rangeFilters.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-range]");

      if (!trigger) {
        return;
      }

      state.filters.range = trigger.dataset.range;
      renderHistory();
    });

    elements.customDateInput.max = todayKey();
    elements.customDateInput.addEventListener("change", function () {
      state.filters.customDate = elements.customDateInput.value;
      state.filters.range = "custom";
      renderHistory();
    });

    elements.historyMoodFilters.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-filter-mood]");

      if (!trigger) {
        return;
      }

      state.filters.mood = state.filters.mood === trigger.dataset.filterMood ? "" : trigger.dataset.filterMood;
      renderHistory();
    });

    elements.historyList.addEventListener("click", function (event) {
      const deleteTrigger = event.target.closest("[data-delete]");
      const openTrigger = event.target.closest("[data-open]");
      const cardTrigger = event.target.closest("[data-date]");

      if (deleteTrigger) {
        const date = deleteTrigger.dataset.delete;

        if (window.confirm("删除后将无法恢复，确定要删除这一天的复盘吗？")) {
          deleteEntry(date);

          if (state.currentDate === date) {
            state.currentEntry = createEmptyReviewEntry(date);
            renderReview();
          }

          renderHistory();
          showToast("已删除");
        }
        return;
      }

      const targetDate = (openTrigger && openTrigger.dataset.open) || (cardTrigger && cardTrigger.dataset.date);

      if (targetDate) {
        setCurrentDate(targetDate);
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      }
    });

    elements.exportJsonButton.addEventListener("click", function () {
      exportBackup("json");
    });

    elements.exportCsvButton.addEventListener("click", function () {
      exportBackup("csv");
    });

    elements.importButton.addEventListener("click", function () {
      elements.importFileInput.click();
    });

    elements.importFileInput.addEventListener("change", function () {
      const file = elements.importFileInput.files && elements.importFileInput.files[0];

      if (file) {
        handleImportedFile(file);
      }

      elements.importFileInput.value = "";
    });

    window.addEventListener("beforeunload", flushSave);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        flushSave();
      }
    });
  }

  function init() {
    const uiState = getUiState();
    const targetDate = uiState.lastOpenedDate || todayKey();

    elements.reviewDateInput.max = todayKey();
    state.filters.customDate = todayKey();
    attachEvents();
    setCurrentDate(targetDate);
  }

  init();
})();
