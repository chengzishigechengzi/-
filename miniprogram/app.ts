import { ensureStorageMigrated } from "./utils/storage";

App({
  onLaunch() {
    ensureStorageMigrated();
  },
  globalData: {
    appName: "每日复盘"
  }
});
