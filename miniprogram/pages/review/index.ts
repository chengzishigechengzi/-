import { MOODS } from "../../utils/constants";
import { formatDotDate, getWeekdayLabel, todayKey } from "../../utils/date";
import { createEmptyReviewEntry, getMoodMeta, ReviewEntry } from "../../utils/review";
import { getEntryByDate, saveEntry, saveUiState } from "../../utils/storage";

const affirmationExamples = [
  "我做到了按时吃三餐，说明今天我懂得好好照顾自己。",
  "我做到了出门晒10分钟太阳，说明今天我愿意主动调节心情。",
  "我做到了拒绝不必要的打扰，说明今天我懂得专注自己的节奏。"
];

const affirmationPlaceholders = [
  "例如我做到了按时吃三餐，说明今天我懂得好好照顾自己",
  "例如我做到了出门晒10分钟太阳，说明今天我愿意主动调节心情",
  "例如我做到了拒绝不必要的打扰，说明今天我懂得专注自己的节奏"
];

const gratitudeExamples = [
  "我感受到了同事的善意，这份温暖让我觉得很安心。",
  "我感受到了家人的陪伴，这份温暖让我充满力量。",
  "我感受到了生活的小美好，这份温暖让我心怀感恩。"
];

const gratitudePlaceholders = [
  "例如我感受到了同事的善意，这份温暖让我觉得很安心",
  "例如我感受到了家人的陪伴，这份温暖让我充满力量",
  "例如我感受到了生活的小美好，这份温暖让我心怀感恩"
];

Page({
  saveTimer: 0,

  data: {
    moods: MOODS,
    today: todayKey(),
    currentDate: "",
    currentDotDate: "",
    currentWeekday: "",
    topbarStuck: false,
    saveStatus: "saved",
    dateSheetVisible: false,
    selectedMoodLabel: "还没有选择心情",
    selectedMoodDescription: "先选一个心情，让今天的感受有个落点。",
    currentEntry: createEmptyReviewEntry(todayKey()),
    affirmationExamples,
    affirmationPlaceholders,
    gratitudeExamples,
    gratitudePlaceholders
  },

  onLoad(options: Record<string, string>) {
    const targetDate = options?.date || todayKey();
    this.loadEntry(targetDate);
  },

  onHide() {
    this.flushSave();
  },

  onUnload() {
    this.flushSave();
  },

  onPageScroll(event: { scrollTop: number }) {
    const nextStuck = event.scrollTop > 8;

    if (nextStuck === this.data.topbarStuck) {
      return;
    }

    this.setData({
      topbarStuck: nextStuck
    });
  },

  refreshMoodSummary(entry: ReviewEntry) {
    const moodMeta = getMoodMeta(entry.mood);

    this.setData({
      selectedMoodLabel: moodMeta?.label || "还没有选择心情",
      selectedMoodDescription: moodMeta?.description || "先选一个心情，让今天的感受有个落点。"
    });
  },

  loadEntry(date: string) {
    const storedEntry = getEntryByDate(date);
    const currentEntry = storedEntry || createEmptyReviewEntry(date);

    saveUiState({
      lastOpenedDate: date
    });

    this.setData({
      today: todayKey(),
      currentDate: date,
      currentDotDate: formatDotDate(date),
      currentWeekday: getWeekdayLabel(date),
      currentEntry,
      saveStatus: "saved",
      dateSheetVisible: false
    });

    this.refreshMoodSummary(currentEntry);
  },

  openDateSheet() {
    this.setData({
      dateSheetVisible: true
    });
  },

  handleDatePickerChange(event: any) {
    const nextDate = event.detail.value;

    if (!nextDate || nextDate === this.data.currentDate) {
      return;
    }

    this.flushSave();
    this.loadEntry(nextDate);
  },

  closeDateSheet() {
    this.setData({
      dateSheetVisible: false
    });
  },

  handleDateChoose(event: any) {
    const nextDate = event.detail.date;
    this.flushSave();
    this.loadEntry(nextDate);
  },

  openHistoryPage() {
    wx.navigateTo({
      url: "/pages/history/index"
    });
  },

  handleMoodSelect(event: any) {
    this.updateEntry((entry: ReviewEntry) => {
      entry.mood = event.detail.mood;
      return entry;
    });
  },

  handleListChange(event: any) {
    const { field, items } = event.detail;
    this.updateEntry((entry: ReviewEntry) => {
      entry[field] = items;
      return entry;
    });
  },

  handleTextInput(event: any) {
    const field = event.currentTarget.dataset.field;
    const value = event.detail.value;

    this.updateEntry((entry: ReviewEntry) => {
      entry[field] = value;
      return entry;
    });
  },

  handleSectionFocus(event: any) {
    const field = event.detail.field;

    if (!field) {
      return;
    }

    this.scrollSectionIntoView(`section-${field}`);
  },

  handleNativeFieldFocus(event: any) {
    const sectionId = event.currentTarget.dataset.sectionId;

    if (!sectionId) {
      return;
    }

    this.scrollSectionIntoView(sectionId);
  },

  scrollSectionIntoView(sectionId: string) {
    const syncScroll = () => {
      const query = wx.createSelectorQuery().in(this);

      query.select(`#${sectionId}`).boundingClientRect();
      query.selectViewport().scrollOffset();
      query.exec((result) => {
        const sectionRect = result?.[0];
        const viewport = result?.[1];

        if (!sectionRect || !viewport) {
          return;
        }

        const nextScrollTop = Math.max(viewport.scrollTop + sectionRect.top - 136, 0);

        wx.pageScrollTo({
          scrollTop: nextScrollTop,
          duration: 180
        });
      });
    };

    syncScroll();
    setTimeout(syncScroll, 160);
    setTimeout(syncScroll, 320);
  },

  updateEntry(mutator: (entry: ReviewEntry) => ReviewEntry) {
    const draftEntry = JSON.parse(JSON.stringify(this.data.currentEntry));
    const nextEntry = mutator(draftEntry);

    this.setData({
      currentEntry: nextEntry
    });

    this.refreshMoodSummary(nextEntry);
    this.scheduleSave();
  },

  scheduleSave() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }

    this.setData({
      saveStatus: "saving"
    });

    this.saveTimer = setTimeout(() => {
      this.persistEntry("draft", false);
      this.saveTimer = 0;
    }, 800);
  },

  flushSave() {
    if (!this.saveTimer) {
      return;
    }

    clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    this.persistEntry(this.data.currentEntry.status, true);
  },

  persistEntry(status: "draft" | "submitted", silent: boolean) {
    const savedEntry = saveEntry({
      ...this.data.currentEntry,
      status
    });

    this.setData({
      currentEntry: savedEntry,
      saveStatus: "saved"
    });

    this.refreshMoodSummary(savedEntry);

    if (!silent) {
      saveUiState({
        lastOpenedDate: savedEntry.date
      });
    }
  },

  submitReview() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = 0;
    }

    this.setData({
      saveStatus: "saving"
    });

    this.persistEntry("submitted", true);

    wx.showToast({
      title: "保存成功",
      icon: "success"
    });
  }
});
