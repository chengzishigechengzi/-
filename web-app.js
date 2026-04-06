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

  const VOICE_ICON_URL = "https://www.figma.com/api/mcp/asset/cc2949b5-4ed0-40ef-ab57-db48fb3bfab0";
  const MOODS = [
    { id: "joyful", emoji: "😊", label: "开心", imageSrc: "./素材/开心.png", description: "今天有被点亮的轻快感。" },
    { id: "calm", emoji: "😌", label: "平静", imageSrc: "./素材/无感.png", description: "安稳柔和，心里比较松弛。" },
    { id: "fulfilled", emoji: "🥰", label: "满足", imageSrc: "./素材/满足.png", description: "今天有被填满的感觉。" },
    { id: "anxious", emoji: "😰", label: "焦虑", imageSrc: "./素材/焦虑.png", description: "心里有些绷着，想慢下来。" },
    { id: "irritable", emoji: "😣", label: "烦躁", imageSrc: "./素材/烦躁.png", description: "容易被打断，需要一点空间。" },
    { id: "down", emoji: "😔", label: "失落", imageSrc: "./素材/失落.png", description: "有一点低落，想抱抱自己。" },
    { id: "tired", emoji: "😩", label: "疲惫", imageSrc: "./素材/疲倦.png", description: "今天的能量消耗有点多。" },
    { id: "wronged", emoji: "🥺", label: "委屈", imageSrc: "./素材/委屈.png", description: "想认真安放今天的情绪。" }
  ];

  const RANGE_OPTIONS = [
    { value: "week", label: "近一周" },
    { value: "month", label: "近一个月" },
    { value: "halfYear", label: "近半年" },
    { value: "year", label: "近一年" }
  ];

  const HISTORY_MOOD_FILTERS = [
    { id: "joyful", emoji: "😊", label: "开心", imageSrc: "./素材/开心.png" },
    { id: "calm", emoji: "😌", label: "平静", imageSrc: "./素材/无感.png" },
    { id: "fulfilled", emoji: "🥰", label: "满足", imageSrc: "./素材/满足.png" },
    { id: "anxious", emoji: "😐", label: "焦虑", imageSrc: "./素材/焦虑.png" },
    { id: "down", emoji: "😔", label: "失落", imageSrc: "./素材/失落.png" },
    { id: "tired", emoji: "😩", label: "疲惫", imageSrc: "./素材/疲倦.png" },
    { id: "irritable", emoji: "😤", label: "烦躁", imageSrc: "./素材/烦躁.png" },
    { id: "wronged", emoji: "😤", label: "委屈", imageSrc: "./素材/委屈.png" }
  ];

  const DYNAMIC_SECTIONS = [
    {
      key: "affirmations",
      title: "自我肯定行动",
      hint: "",
      placeholders: [
        "例如我做到了按时吃三餐，说明今天我懂得好好照顾自己",
        "例如我做到了出门晒10分钟太阳，说明今天我愿意主动调节心情",
        "例如我做到了拒绝不必要的打扰，说明今天我懂得专注自己的节奏"
      ],
      defaultCount: DEFAULT_COUNTS.affirmations,
      allowAdd: true
    },
    {
      key: "emotionMoments",
      title: "情绪瞬间",
      hint: "",
      placeholder: "写下一个让你印象深刻的情绪片段，哪怕是一个眼神、一句对话、一个瞬间",
      defaultCount: DEFAULT_COUNTS.emotionMoments,
      allowAdd: true
    },
    {
      key: "gratitudes",
      title: "三件幸福/感恩的事",
      hint: "",
      placeholders: [
        "例如我感受到了同事的善意，这份温暖让我觉得很安心",
        "例如我感受到了家人的陪伴，这份温暖让我充满力量",
        "例如我感受到了生活的小美好，这份温暖让我心怀感恩"
      ],
      defaultCount: DEFAULT_COUNTS.gratitudes,
      allowAdd: true
    },
    {
      key: "notes",
      title: "其他",
      hint: "",
      placeholder: "填写当日额外备注、特殊提醒或临时想法",
      defaultCount: DEFAULT_COUNTS.notes,
      allowAdd: false
    }
  ];

  const TEXT_SECTIONS = [
    {
      key: "improvement",
      title: "有待改进的地方",
      hint: "",
      placeholder: "可从习惯、情绪、技能、沟通、节奏、注意力等方面思考"
    },
    {
      key: "learned",
      title: "我今日学到了",
      hint: "",
      placeholder: "记录今日其他的收获、观察或感悟，比如学到的小知识、看到的有趣现象、对生活的小思考等"
    },
    {
      key: "tomorrowTry",
      title: "明天想试试",
      placeholder: "写下明天想尝试的微小行动，不用宏大，哪怕只是一件小事，坚持就是进步"
    }
  ];

  const state = {
    currentDate: "",
    currentEntry: null,
    saveTimer: null,
    filters: {
      range: "week",
      keyword: "",
      mood: ""
    },
    exportRange: "week"
  };

  const elements = {
    saveStatus: document.getElementById("saveStatus"),
    appTopbar: document.getElementById("appTopbar"),
    openHistoryButton: document.getElementById("openHistoryButton"),
    closeHistoryButton: document.getElementById("closeHistoryButton"),
    historyOverlay: document.getElementById("historyOverlay"),
    openDateSheetButton: document.getElementById("openDateSheetButton"),
    datePrimary: document.getElementById("datePrimary"),
    dateWeekday: document.getElementById("dateWeekday"),
    dateValue: document.getElementById("dateValue"),
    reviewDateInput: document.getElementById("reviewDateInput"),
    moodGrid: document.getElementById("moodGrid"),
    moodSummaryCopy: document.getElementById("moodSummaryCopy"),
    reviewSections: document.getElementById("reviewSections"),
    historyList: document.getElementById("historyList"),
    historyEmpty: document.getElementById("historyEmpty"),
    keywordInput: document.getElementById("keywordInput"),
    rangeFilters: document.getElementById("rangeFilters"),
    historyMoodFilters: document.getElementById("historyMoodFilters"),
    exportJsonButton: document.getElementById("exportJsonButton"),
    exportOverlay: document.getElementById("exportOverlay"),
    exportRangeFilters: document.getElementById("exportRangeFilters"),
    copyExportButton: document.getElementById("copyExportButton"),
    downloadExportButton: document.getElementById("downloadExportButton"),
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
    const date = createDateFromKey(dateKey);
    date.setDate(date.getDate() + offset);
    return formatDateKey(date);
  }

  function formatDotDate(dateKey) {
    const date = createDateFromKey(dateKey);
    return `${date.getFullYear()}.${padNumber(date.getMonth() + 1)}.${padNumber(date.getDate())}`;
  }

  function weekdayLabel(dateKey) {
    return ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"][createDateFromKey(dateKey).getDay()];
  }

  function shortWeekdayLabel(dateKey) {
    return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][createDateFromKey(dateKey).getDay()];
  }

  function describeHistoryDate(dateKey) {
    return `${formatDotDate(dateKey)} | ${shortWeekdayLabel(dateKey)}`;
  }

  function diffDays(dateKey, baseDateKey) {
    return Math.floor((createDateFromKey(baseDateKey).getTime() - createDateFromKey(dateKey).getTime()) / 86400000);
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
    const list = Array.isArray(rawValue) ? rawValue.map(function (item) { return `${item == null ? "" : item}`; }) : [];

    while (list.length < minimumCount) {
      list.push("");
    }

    return list;
  }

  function createEmptyReviewEntry(date) {
    const now = Date.now();

    return {
      date: date,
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
    return MOODS.find(function (item) {
      return item.id === moodId;
    }) || null;
  }

  function getHistoryMoodMeta(moodId) {
    return HISTORY_MOOD_FILTERS.find(function (item) {
      return item.id === moodId;
    }) || null;
  }

  function getOrderedPreviewSections() {
    return [
      ...DYNAMIC_SECTIONS.map(function (section) {
        return { key: section.key, title: section.title, type: "list" };
      }),
      ...TEXT_SECTIONS.map(function (section) {
        return { key: section.key, title: section.title, type: "text" };
      })
    ];
  }

  function buildPreviewText(entry, keyword) {
    const orderedSections = getOrderedPreviewSections();
    const normalizedKeyword = `${keyword || ""}`.trim().toLowerCase();

    if (normalizedKeyword) {
      for (let index = 0; index < orderedSections.length; index += 1) {
        const section = orderedSections[index];

        if (section.type === "list") {
          const items = Array.isArray(entry[section.key]) ? entry[section.key] : [];
          const matchedItem = items.slice().reverse().find(function (item) {
            return `${item || ""}`.trim().toLowerCase().includes(normalizedKeyword);
          });

          if (matchedItem) {
            return `${section.title}：${matchedItem.trim()}`;
          }

          continue;
        }

        const value = `${entry[section.key] || ""}`.trim();

        if (value && value.toLowerCase().includes(normalizedKeyword)) {
          return `${section.title}：${value}`;
        }
      }
    }

    for (let index = 0; index < orderedSections.length; index += 1) {
      const section = orderedSections[index];

      if (section.type === "list") {
        const items = Array.isArray(entry[section.key]) ? entry[section.key] : [];
        const latestFilled = items.slice().reverse().find(function (item) {
          return `${item || ""}`.trim();
        });

        if (latestFilled) {
          return `${section.title}：${latestFilled.trim()}`;
        }

        continue;
      }

      const value = `${entry[section.key] || ""}`.trim();

      if (value) {
        return `${section.title}：${value}`;
      }
    }

    return "暂无复盘内容";
  }

  function escapeRegExp(value) {
    return `${value}`.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightHistoryKeyword(text, keyword) {
    const rawText = `${text || ""}`;
    const normalizedKeyword = `${keyword || ""}`.trim();

    if (!normalizedKeyword) {
      return escapeHtml(rawText);
    }

    const matcher = new RegExp(`(${escapeRegExp(normalizedKeyword)})`, "gi");
    const parts = rawText.split(matcher);

    return parts.map(function (part) {
      if (!part) {
        return "";
      }

      if (part.toLowerCase() === normalizedKeyword.toLowerCase()) {
        return `<mark class="history-highlight">${escapeHtml(part)}</mark>`;
      }

      return escapeHtml(part);
    }).join("");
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
    ].join(" ").toLowerCase();
  }

  function readEntries() {
    try {
      const rawValue = JSON.parse(localStorage.getItem(STORAGE_KEYS.entries) || "{}");
      const result = {};

      Object.keys(rawValue).forEach(function (dateKey) {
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
    return Object.values(readEntries()).sort(function (left, right) {
      return right.date.localeCompare(left.date);
    });
  }

  function saveEntry(entry) {
    const nextEntry = normalizeReviewEntry({
      ...entry,
      updatedAt: Date.now()
    }, entry.date);
    const entryMap = readEntries();
    const existingEntry = entryMap[entry.date];

    nextEntry.createdAt = existingEntry ? existingEntry.createdAt : nextEntry.createdAt;
    entryMap[entry.date] = nextEntry;
    writeEntries(entryMap);

    return cloneEntry(nextEntry);
  }

  function replaceAllEntries(entries) {
    const nextMap = {};

    entries.forEach(function (entry) {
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
    localStorage.setItem(STORAGE_KEYS.uiState, JSON.stringify({
      ...getUiState(),
      ...partialState
    }));
  }

  function toggleOverlay(element, visible) {
    if (!element) {
      return;
    }

    element.classList.toggle("hidden", !visible);
  }

  function openHistoryOverlay() {
    toggleOverlay(elements.historyOverlay, true);
    renderHistory();
  }

  function closeHistoryOverlay() {
    toggleOverlay(elements.historyOverlay, false);
  }

  function openExportOverlay() {
    state.exportRange = state.filters.range;
    renderExportRangeFilters();
    toggleOverlay(elements.exportOverlay, true);
  }

  function closeExportOverlay() {
    toggleOverlay(elements.exportOverlay, false);
  }

  function openNativeDatePicker() {
    elements.reviewDateInput.value = state.currentDate;

    if (typeof elements.reviewDateInput.showPicker === "function") {
      elements.reviewDateInput.showPicker();
      return;
    }

    elements.reviewDateInput.focus();
    elements.reviewDateInput.click();
  }

  function updateSaveStatus(status) {
    elements.saveStatus.textContent = status === "saving" ? "正在保存..." : "已自动保存";
    elements.saveStatus.classList.toggle("is-saving", status === "saving");
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      elements.toast.classList.remove("is-visible");
    }, 2200);
  }

  function syncTopbarState() {
    if (!elements.appTopbar) {
      return;
    }

    elements.appTopbar.classList.toggle("is-stuck", window.scrollY > 4);
  }

  function autoResizeTextarea(textarea) {
    textarea.style.height = "auto";
    textarea.style.height = `${Math.max(textarea.scrollHeight, 81)}px`;
  }

  function autoResizeAllTextareas() {
    elements.reviewSections.querySelectorAll("textarea").forEach(function (textarea) {
      autoResizeTextarea(textarea);
    });
  }

  function scrollFieldToTop(textarea) {
    if (!(textarea instanceof HTMLTextAreaElement)) {
      return;
    }

    if (!window.matchMedia("(max-width: 768px)").matches) {
      return;
    }

    const wrap = textarea.closest(".field-wrap");

    if (!wrap) {
      return;
    }

    const align = function () {
      const reviewSection = wrap.closest(".review-section");
      const anchor = reviewSection ? reviewSection.querySelector(".section-heading") || reviewSection : wrap;
      const rect = anchor.getBoundingClientRect();
      const targetTop = Math.max(0, window.scrollY + rect.top - 76);
      window.scrollTo({
        top: targetTop,
        behavior: "smooth"
      });
    };

    window.requestAnimationFrame(align);
    window.setTimeout(align, 180);
    window.setTimeout(align, 360);
  }

  function focusTextarea(textarea) {
    if (!(textarea instanceof HTMLTextAreaElement)) {
      return;
    }

    window.requestAnimationFrame(function () {
      textarea.focus();

      try {
        const cursor = textarea.value.length;
        textarea.setSelectionRange(cursor, cursor);
      } catch (error) {
        // Some mobile browsers may not support moving the cursor here.
      }

      scrollFieldToTop(textarea);
    });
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
      const active = state.currentEntry.mood === mood.id;
      const art = `<img class="mood-art" alt="${mood.label}" src="${mood.imageSrc}" />`;

      return `
        <button class="mood-button ${active ? "is-active" : ""}" type="button" data-mood="${mood.id}">
          ${art}
          <span class="mood-label">${mood.label}</span>
        </button>
      `;
    }).join("");

    const moodMeta = getMoodMeta(state.currentEntry.mood);
    elements.moodSummaryCopy.textContent = moodMeta ? moodMeta.description : "选一个最贴近今天状态的情绪，让这一天有个落点。";
  }

  function buildTextareaMarkup(section, item, index, kind, fieldKey) {
    const placeholder = Array.isArray(section.placeholders) && typeof index === "number"
      ? (section.placeholders[index] || section.placeholders[section.placeholders.length - 1] || "")
      : (section.placeholder || "");

    return `
      <div class="field-wrap">
        <textarea
          class="field-textarea"
          placeholder="${escapeHtml(placeholder)}"
          data-kind="${kind}"
          data-field="${fieldKey || section.key}"
          ${typeof index === "number" ? `data-index="${index}"` : ""}
        >${escapeHtml(item)}</textarea>
        <button class="voice-button" type="button" data-action="voice">
          <img alt="" src="${VOICE_ICON_URL}" />
        </button>
      </div>
    `;
  }

  function renderReviewSections() {
    const dynamicMarkup = DYNAMIC_SECTIONS.map(function (section) {
      const items = state.currentEntry[section.key];

      return `
        <section class="review-section">
          <div class="section-heading">
            <div class="section-heading-main">
              <h2>${section.title}</h2>
              ${section.hint ? `<p>${section.hint}</p>` : ""}
            </div>
            <div class="section-heading-actions">
              ${section.allowAdd ? `<button class="section-action" type="button" data-action="add-item" data-field="${section.key}">添加</button>` : ""}
            </div>
          </div>
          <div class="section-stack">
            ${items.map(function (item, index) {
              return buildTextareaMarkup(section, item, index, "list");
            }).join("")}
          </div>
        </section>
      `;
    }).join("");

    const textMarkup = TEXT_SECTIONS.map(function (section) {
      return `
        <section class="review-section">
          <div class="section-heading">
            <div class="section-heading-main">
              <h2>${section.title}</h2>
            </div>
            <div class="section-heading-actions"></div>
          </div>
          ${buildTextareaMarkup(section, state.currentEntry[section.key], null, "text", section.key)}
        </section>
      `;
    }).join("");

    elements.reviewSections.innerHTML = `${dynamicMarkup}${textMarkup}`;
    autoResizeAllTextareas();
  }

  function renderReview() {
    elements.datePrimary.textContent = state.currentDate === todayKey() ? "今天" : formatDotDate(state.currentDate);
    elements.dateWeekday.textContent = weekdayLabel(state.currentDate);
    elements.dateValue.textContent = formatDotDate(state.currentDate);
    elements.reviewDateInput.value = state.currentDate;
    renderMoodGrid();
    renderReviewSections();
    updateSaveStatus("saved");
  }

  function renderRangeFilters() {
    elements.rangeFilters.innerHTML = RANGE_OPTIONS.map(function (option) {
      return `<button class="filter-chip ${state.filters.range === option.value ? "is-active" : ""}" type="button" data-range="${option.value}">${option.label}</button>`;
    }).join("");
  }

  function renderExportRangeFilters() {
    elements.exportRangeFilters.innerHTML = RANGE_OPTIONS.map(function (option) {
      return `<button class="filter-chip ${state.exportRange === option.value ? "is-active" : ""}" type="button" data-export-range="${option.value}">${option.label}</button>`;
    }).join("");
  }

  function renderHistoryMoodFilters() {
    elements.historyMoodFilters.innerHTML = HISTORY_MOOD_FILTERS.map(function (mood) {
      return `
        <button class="filter-chip ${state.filters.mood === mood.id ? "is-active" : ""}" type="button" data-filter-mood="${mood.id}" aria-label="${mood.label}">
          <img class="history-filter-image" alt="" src="${mood.imageSrc}" />
        </button>
      `;
    }).join("");
  }

  function matchesRange(dateKey, range, baseDate) {
    const days = diffDays(dateKey, baseDate);

    if (range === "week") {
      return days <= 6;
    }

    if (range === "month") {
      return days <= 29;
    }

    if (range === "halfYear") {
      return days <= 182;
    }

    if (range === "year") {
      return days <= 364;
    }

    return true;
  }

  function filterEntries(entries, options) {
    const settings = options || {};
    const keyword = `${settings.keyword == null ? state.filters.keyword : settings.keyword}`.trim().toLowerCase();
    const baseDate = todayKey();
    const mood = settings.mood == null ? state.filters.mood : settings.mood;
    const range = settings.range || state.filters.range;

    return entries.filter(function (entry) {
      if (mood && entry.mood !== mood) {
        return false;
      }

      if (!matchesRange(entry.date, range, baseDate)) {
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
    elements.keywordInput.value = state.filters.keyword;

    const entries = filterEntries(getAllEntries());
    elements.historyEmpty.classList.toggle("hidden", entries.length > 0);

    elements.historyList.innerHTML = entries.map(function (entry) {
      const moodMeta = getHistoryMoodMeta(entry.mood) || getMoodMeta(entry.mood);
      const preview = buildPreviewText(entry, state.filters.keyword).replace(/\n+/g, " ");
      const previewHtml = highlightHistoryKeyword(preview, state.filters.keyword);

      return `
        <article class="history-item" data-date="${entry.date}" data-open="${entry.date}">
          <div class="history-item-head">
            <div>
              <h3 class="history-item-date">${describeHistoryDate(entry.date)}</h3>
            </div>
            <div class="history-actions">
              <span class="history-action" aria-hidden="true">
                <img class="history-card-mood-image" alt="" src="${moodMeta ? moodMeta.imageSrc : "./素材/开心.png"}" />
              </span>
            </div>
          </div>
          <p class="history-item-preview">${previewHtml}</p>
        </article>
      `;
    }).join("");
  }

  function quoteCsvCell(value) {
    return `"${`${value == null ? "" : value}`.replace(/"/g, '""')}"`;
  }

  function quoteTsvCell(value) {
    const text = `${value == null ? "" : value}`;

    if (/["\t\r\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }

    return text;
  }

  function buildExcelExportRows(entries) {
    return entries.map(function (entry) {
      const moodMeta = getMoodMeta(entry.mood);

      return {
        date: formatDotDate(entry.date),
        weekday: shortWeekdayLabel(entry.date),
        mood: moodMeta ? moodMeta.label : "",
        affirmations: entry.affirmations.filter(Boolean).join("\n"),
        emotionMoments: entry.emotionMoments.filter(Boolean).join("\n"),
        gratitudes: entry.gratitudes.filter(Boolean).join("\n"),
        improvement: entry.improvement || "",
        learned: entry.learned || "",
        tomorrowTry: entry.tomorrowTry || "",
        notes: entry.notes.filter(Boolean).join("\n")
      };
    });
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

  function buildExcelTsv(entries) {
    const headers = buildExcelHeaders();
    const rows = buildExcelExportRows(entries).map(function (row) {
      return [
        row.date,
        row.weekday,
        row.mood,
        row.affirmations,
        row.emotionMoments,
        row.gratitudes,
        row.improvement,
        row.learned,
        row.tomorrowTry,
        row.notes
      ].map(quoteTsvCell).join("\t");
    });

    return [headers.join("\t"), ...rows].join("\r\n");
  }

  function buildExcelCsv(entries) {
    const headers = buildExcelHeaders();
    const rows = buildExcelExportRows(entries).map(function (row) {
      return [
        row.date,
        row.weekday,
        row.mood,
        row.affirmations,
        row.emotionMoments,
        row.gratitudes,
        row.improvement,
        row.learned,
        row.tomorrowTry,
        row.notes
      ].map(quoteCsvCell).join(",");
    });

    return `\uFEFF${[headers.map(quoteCsvCell).join(","), ...rows].join("\r\n")}`;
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
      ].map(quoteCsvCell).join(",");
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
    const lines = content.split(/\r?\n/).map(function (line) {
      return line.trim();
    }).filter(Boolean);

    if (lines.length < 2) {
      return [];
    }

    const headers = parseCsvLine(lines[0]);

    return lines.slice(1).map(function (line) {
      const row = {};
      parseCsvLine(line).forEach(function (cell, index) {
        row[headers[index]] = cell || "";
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

    importedEntries.forEach(function (incoming) {
      const incomingEntry = normalizeReviewEntry(incoming);
      const existingEntry = entryMap.get(incomingEntry.date);

      if (!existingEntry || incomingEntry.updatedAt >= existingEntry.updatedAt) {
        entryMap.set(incomingEntry.date, incomingEntry);
        return;
      }

      entryMap.set(incomingEntry.date, normalizeReviewEntry({
        ...existingEntry,
        affirmations: hasFilledList(existingEntry.affirmations) ? existingEntry.affirmations : incomingEntry.affirmations,
        emotionMoments: hasFilledList(existingEntry.emotionMoments) ? existingEntry.emotionMoments : incomingEntry.emotionMoments,
        gratitudes: hasFilledList(existingEntry.gratitudes) ? existingEntry.gratitudes : incomingEntry.gratitudes,
        notes: hasFilledList(existingEntry.notes) ? existingEntry.notes : incomingEntry.notes,
        improvement: existingEntry.improvement || incomingEntry.improvement,
        learned: existingEntry.learned || incomingEntry.learned,
        tomorrowTry: existingEntry.tomorrowTry || incomingEntry.tomorrowTry,
        mood: existingEntry.mood || incomingEntry.mood
      }));
    });

    return Array.from(entryMap.values()).sort(function (left, right) {
      return right.date.localeCompare(left.date);
    });
  }

  function downloadText(content, fileName, mimeType) {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function buildExportPayload(range) {
    const entries = filterEntries(getAllEntries(), {
      range: range,
      keyword: "",
      mood: ""
    });

    return {
      range: RANGE_OPTIONS.find(function (item) { return item.value === range; })?.label || range,
      exportedAt: new Date().toISOString(),
      count: entries.length,
      entries: entries
    };
  }

  function exportBackup(type) {
    const dateStamp = formatDateKey(new Date());
    const entries = getAllEntries();

    if (type === "json") {
      downloadText(buildJsonBackup(entries), `daily-review-backup-${dateStamp}.json`, "application/json;charset=utf-8");
      showToast("JSON 备份已导出");
      return;
    }

    downloadText(buildCsvBackup(entries), `daily-review-backup-${dateStamp}.csv`, "text/csv;charset=utf-8");
    showToast("CSV 备份已导出");
  }

  async function copyExportContent() {
    const payload = buildExportPayload(state.exportRange);
    const text = buildExcelTsv(payload.entries);

    if (!payload.entries.length) {
      showToast("这个时间范围内暂无复盘记录");
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      showToast("已复制为可粘贴到 Excel 的表格内容");
      closeExportOverlay();
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "readonly");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    showToast("已复制为可粘贴到 Excel 的表格内容");
    closeExportOverlay();
  }

  function downloadExportContent() {
    const payload = buildExportPayload(state.exportRange);
    const rangeLabel = RANGE_OPTIONS.find(function (item) {
      return item.value === state.exportRange;
    });

    if (!payload.entries.length) {
      showToast("这个时间范围内暂无复盘记录");
      return;
    }

    downloadText(
      buildExcelCsv(payload.entries),
      `daily-review-${rangeLabel ? rangeLabel.label : state.exportRange}-${formatDateKey(new Date())}.csv`,
      "text/csv;charset=utf-8"
    );
    showToast("Excel 文件已导出");
    closeExportOverlay();
  }

  function importBackupFile(file) {
    const reader = new FileReader();

    reader.onload = function () {
      try {
        const content = `${reader.result || ""}`;
        const importedEntries = file.name.toLowerCase().endsWith(".csv") ? parseImportedCsv(content) : parseImportedJson(content);
        replaceAllEntries(mergeEntries(getAllEntries(), importedEntries));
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

  function handleReviewInput(event) {
    const target = event.target;

    if (!(target instanceof HTMLTextAreaElement)) {
      return;
    }

    autoResizeTextarea(target);

    if (target.dataset.kind === "list") {
      const field = target.dataset.field;
      const index = Number(target.dataset.index);
      updateCurrentEntry(function (entry) {
        entry[field][index] = target.value;
      });
      return;
    }

    if (target.dataset.kind === "text") {
      const field = target.dataset.field;
      updateCurrentEntry(function (entry) {
        entry[field] = target.value;
      });
    }
  }

  function handleReviewClick(event) {
    const trigger = event.target.closest("[data-action]");

    if (!trigger) {
      return;
    }

    const action = trigger.dataset.action;

    if (action === "voice") {
      showToast("网页预览版暂未接入语音输入");
      return;
    }

    if (action === "organize-notes") {
      showToast("网页预览版暂未接入 AI 梳理");
      return;
    }

    const field = trigger.dataset.field;
    const config = DYNAMIC_SECTIONS.find(function (section) {
      return section.key === field;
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

  function handleFieldWrapFocus(event) {
    if (event.target.closest("[data-action]")) {
      return;
    }

    const wrap = event.target.closest(".field-wrap");

    if (!wrap) {
      return;
    }

    const textarea = wrap.querySelector(".field-textarea");
    focusTextarea(textarea);
  }

  function handleTextareaFocusIn(event) {
    const target = event.target;

    if (!(target instanceof HTMLTextAreaElement)) {
      return;
    }

    scrollFieldToTop(target);
  }

  function attachEvents() {
    elements.openHistoryButton.addEventListener("click", openHistoryOverlay);
    elements.closeHistoryButton.addEventListener("click", closeHistoryOverlay);
    elements.exportJsonButton.addEventListener("click", openExportOverlay);

    elements.openDateSheetButton.addEventListener("click", function () {
      openNativeDatePicker();
    });

    document.querySelectorAll("[data-close-overlay='export']").forEach(function (button) {
      button.addEventListener("click", function () {
        closeExportOverlay();
      });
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

    elements.reviewSections.addEventListener("input", handleReviewInput);
    elements.reviewSections.addEventListener("click", handleReviewClick);
    elements.reviewSections.addEventListener("click", handleFieldWrapFocus);
    elements.reviewSections.addEventListener("touchend", handleFieldWrapFocus, { passive: true });
    elements.reviewSections.addEventListener("focusin", handleTextareaFocusIn);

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

    elements.exportRangeFilters.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-export-range]");

      if (!trigger) {
        return;
      }

      state.exportRange = trigger.dataset.exportRange;
      renderExportRangeFilters();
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
        closeHistoryOverlay();
      }
    });

    elements.copyExportButton.addEventListener("click", function () {
      copyExportContent().catch(function () {
        window.alert("复制失败，请稍后重试。");
      });
    });

    elements.downloadExportButton.addEventListener("click", function () {
      downloadExportContent();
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
        importBackupFile(file);
      }
      elements.importFileInput.value = "";
    });

    window.addEventListener("scroll", syncTopbarState, { passive: true });
    window.addEventListener("beforeunload", flushSave);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        flushSave();
      }
    });
  }

  function init() {
    const lastOpenedDate = getUiState().lastOpenedDate || todayKey();
    elements.reviewDateInput.max = todayKey();
    attachEvents();
    setCurrentDate(lastOpenedDate);
    syncTopbarState();
  }

  init();
})();
