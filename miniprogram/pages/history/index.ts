import { MOODS } from "../../utils/constants";
import { buildExcelTsv, buildExcelWorkbookHtml, buildJsonBackup, mergeEntries, parseImportedCsv, parseImportedJson } from "../../utils/backup";
import { describeHistoryDate, todayKey } from "../../utils/date";
import { filterHistoryEntries, HistoryFilters } from "../../utils/history";
import { buildPreviewText, ReviewEntry } from "../../utils/review";
import { deleteEntry, getAllEntries, replaceAllEntries } from "../../utils/storage";

const PREVIEW_SECTIONS = [
  { key: "affirmations", title: "自我肯定行动", type: "list" },
  { key: "emotionMoments", title: "情绪瞬间", type: "list" },
  { key: "gratitudes", title: "3件幸福/感恩的事", type: "list" },
  { key: "improvement", title: "有待改进的地方", type: "text" },
  { key: "learned", title: "我今日学到了", type: "text" },
  { key: "tomorrowTry", title: "明天想试试", type: "text" },
  { key: "notes", title: "其他", type: "list" }
] as const;

const RANGE_OPTIONS = [
  { value: "7d", label: "近一周" },
  { value: "30d", label: "近一个月" },
  { value: "180d", label: "近半年" },
  { value: "365d", label: "近一年" }
] as const;

const PREVIEW_MAX_UNITS = 136;

function getCharWidthUnit(char: string) {
  if (!char) {
    return 0;
  }

  if (/\s/.test(char)) {
    return 0.45;
  }

  if (/[A-Za-z0-9]/.test(char)) {
    return 0.62;
  }

  if (/[.,!?;:'"()\[\]{}\\/|+\-_=<>@#$%^&*~`]/.test(char)) {
    return 0.48;
  }

  return 1;
}

function truncatePreviewText(text: string, maxUnits = PREVIEW_MAX_UNITS) {
  const normalizedText = `${text || ""}`.replace(/\n+/g, " ").replace(/\s+/g, " ").trim();

  if (!normalizedText) {
    return "";
  }

  let consumedUnits = 0;
  let truncatedText = "";

  for (let index = 0; index < normalizedText.length; index += 1) {
    const char = normalizedText[index];
    const nextUnits = consumedUnits + getCharWidthUnit(char);

    if (nextUnits > maxUnits) {
      return `${truncatedText.trimEnd()}...`;
    }

    truncatedText += char;
    consumedUnits = nextUnits;
  }

  return truncatedText;
}

function buildHistoryPreviewText(entry: ReviewEntry, keyword: string) {
  const normalizedKeyword = `${keyword || ""}`.trim().toLowerCase();

  if (normalizedKeyword) {
    for (let index = 0; index < PREVIEW_SECTIONS.length; index += 1) {
      const section = PREVIEW_SECTIONS[index];

      if (section.type === "list") {
        const items = Array.isArray((entry as any)[section.key]) ? (entry as any)[section.key] : [];
        const matchedItem = items
          .slice()
          .reverse()
          .find((item: string) => `${item || ""}`.trim().toLowerCase().includes(normalizedKeyword));

        if (matchedItem) {
          return `${section.title}：${matchedItem.trim()}`;
        }

        continue;
      }

      const value = `${(entry as any)[section.key] || ""}`.trim();

      if (value && value.toLowerCase().includes(normalizedKeyword)) {
        return `${section.title}：${value}`;
      }
    }
  }

  return buildPreviewText(entry);
}

function buildPreviewSegments(text: string, keyword: string) {
  const rawText = `${text || ""}`;
  const normalizedKeyword = `${keyword || ""}`.trim();

  if (!normalizedKeyword) {
    return [{ text: rawText, matched: false }];
  }

  const matcher = new RegExp(`(${normalizedKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = rawText.split(matcher).filter(Boolean);

  return parts.map((part) => ({
    text: part,
    matched: part.toLowerCase() === normalizedKeyword.toLowerCase()
  }));
}

function defaultFilters(): HistoryFilters {
  return {
    range: "7d",
    keyword: "",
    mood: ""
  };
}

Page({
  data: {
    moods: MOODS,
    rangeOptions: RANGE_OPTIONS,
    today: todayKey(),
    filters: defaultFilters(),
    exportRange: "7d",
    exportVisible: false,
    entries: [] as ReviewEntry[],
    filteredEntries: [] as ReviewEntry[]
  },

  onShow() {
    this.loadEntries();
  },

  onPullDownRefresh() {
    this.loadEntries();
    wx.stopPullDownRefresh();
  },

  loadEntries() {
    const entries = getAllEntries().map((entry) => ({
      ...entry,
      displayDate: describeHistoryDate(entry.date),
      moodImage: MOODS.find((item) => item.id === entry.mood)?.image || "/assets/moods/无感.png"
    }));

    this.setData({
      entries
    });

    this.applyFilters();
  },

  applyFilters() {
    const filteredEntries = filterHistoryEntries(this.data.entries, this.data.filters).map((entry: ReviewEntry) => {
      const previewText = truncatePreviewText(buildHistoryPreviewText(entry, this.data.filters.keyword));

      return {
        ...entry,
        previewText,
        previewSegments: buildPreviewSegments(previewText, this.data.filters.keyword)
      };
    });

    this.setData({
      filteredEntries
    });
  },

  handleKeywordInput(event: any) {
    this.setData({
      "filters.keyword": event.detail.value
    });

    this.applyFilters();
  },

  handleRangeSelect(event: any) {
    const range = event.currentTarget.dataset.range;
    this.setData({
      "filters.range": range
    });

    this.applyFilters();
  },

  handleMoodToggle(event: any) {
    const mood = event.currentTarget.dataset.mood;
    const nextMood = this.data.filters.mood === mood ? "" : mood;

    this.setData({
      "filters.mood": nextMood
    });

    this.applyFilters();
  },

  openEntry(event: any) {
    const date = event.currentTarget.dataset.date;
    wx.navigateTo({
      url: `/pages/review/index?date=${date}`
    });
  },

  goBack() {
    wx.navigateBack({
      fail: () => {
        wx.redirectTo({
          url: "/pages/review/index"
        });
      }
    });
  },

  openExportModal() {
    this.setData({
      exportVisible: true
    });
  },

  closeExportModal() {
    this.setData({
      exportVisible: false
    });
  },

  handleExportRangeSelect(event: any) {
    this.setData({
      exportRange: event.currentTarget.dataset.range
    });
  },

  getEntriesForRange(range: HistoryFilters["range"]) {
    return filterHistoryEntries(this.data.entries, {
      range,
      keyword: "",
      mood: ""
    });
  },

  copyExport() {
    const entries = this.getEntriesForRange(this.data.exportRange);
    const content = buildExcelTsv(entries);

    if (!entries.length) {
      wx.showToast({
        title: "这个时间范围内暂无复盘记录",
        icon: "none"
      });
      return;
    }

    wx.setClipboardData({
      data: content,
      success: () => {
        wx.showToast({
          title: "已复制表格内容",
          icon: "success"
        });
        this.closeExportModal();
      }
    });
  },

  downloadExport() {
    this.exportFile("excel", this.data.exportRange);
  },

  handleDelete(event: any) {
    const date = event.currentTarget.dataset.date;

    wx.showModal({
      title: "删除复盘",
      content: "删除后将无法恢复，确定要删除这一天的复盘吗？",
      success: (result: any) => {
        if (!result.confirm) {
          return;
        }

        deleteEntry(date);
        wx.showToast({
          title: "已删除",
          icon: "success"
        });
        this.loadEntries();
      }
    });
  },

  exportJson() {
    this.exportFile("json", this.data.exportRange);
  },

  exportCsv() {
    this.exportFile("csv", this.data.exportRange);
  },

  exportFile(type: "json" | "excel", range?: HistoryFilters["range"]) {
    const entries = range ? this.getEntriesForRange(range) : getAllEntries();
    const rangeLabel = RANGE_OPTIONS.find((item) => item.value === range)?.label || "全部";
    const fileName = type === "json" ? "daily-review-backup.json" : `daily-review-${rangeLabel}-${todayKey()}.xls`;
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`;
    const content = type === "json" ? buildJsonBackup(entries) : buildExcelWorkbookHtml(entries);

    if (!entries.length) {
      wx.showToast({
        title: "这个时间范围内暂无复盘记录",
        icon: "none"
      });
      return;
    }

    wx.showLoading({
      title: "正在导出"
    });

    try {
      const fileSystem = wx.getFileSystemManager();
      fileSystem.writeFileSync(filePath, content, "utf8");
      wx.hideLoading();

      wx.showModal({
        title: "导出成功",
        content: `文件已生成：${fileName}\n可继续在开发者工具或真机中打开该文件。`,
        showCancel: false,
        confirmText: "打开文件",
        success: () => {
          this.closeExportModal();
          wx.openDocument({
            filePath,
            showMenu: true
          });
        }
      });
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: "导出失败",
        icon: "error"
      });
    }
  },

  importBackup() {
    wx.chooseMessageFile({
      count: 1,
      type: "file",
      extension: ["json", "csv"],
      success: (result: any) => {
        const file = result.tempFiles?.[0];

        if (!file?.path) {
          return;
        }

        wx.showLoading({
          title: "正在导入"
        });

        try {
          const fileSystem = wx.getFileSystemManager();
          const content = fileSystem.readFileSync(file.path, "utf8");
          const lowerName = (file.name || "").toLowerCase();
          const importedEntries = lowerName.endsWith(".csv")
            ? parseImportedCsv(content)
            : parseImportedJson(content);
          const mergedEntries = mergeEntries(getAllEntries(), importedEntries);

          replaceAllEntries(mergedEntries);
          wx.hideLoading();
          wx.showToast({
            title: `已导入${importedEntries.length}条`,
            icon: "success"
          });
          this.loadEntries();
        } catch (error: any) {
          wx.hideLoading();
          wx.showModal({
            title: "导入失败",
            content: error?.message || "文件格式错误，请上传 JSON 或 CSV 文件。",
            showCancel: false
          });
        }
      }
    });
  }
});
