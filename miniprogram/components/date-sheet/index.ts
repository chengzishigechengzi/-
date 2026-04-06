import { shiftDate, todayKey } from "../../utils/date";

Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    selectedDate: {
      type: String,
      value: ""
    }
  },
  data: {
    today: todayKey()
  },
  methods: {
    closeSheet() {
      this.triggerEvent("close");
    },
    handleMaskTap() {
      this.closeSheet();
    },
    stopBubble() {},
    choosePreset(event: any) {
      const offset = Number(event.currentTarget.dataset.offset);
      this.triggerEvent("choose", {
        date: shiftDate(todayKey(), offset)
      });
    },
    handlePickerChange(event: any) {
      this.triggerEvent("choose", {
        date: event.detail.value
      });
    }
  }
});
