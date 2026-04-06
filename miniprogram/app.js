const { ensureStorageMigrated } = require("./utils/storage");

App({
  onLaunch() {
    ensureStorageMigrated();
  },
  globalData: {
    appName: "每日复盘"
  }
});
