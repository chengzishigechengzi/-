const STORAGE_KEYS = {
  entries: "daily_review_entries_v1",
  uiState: "daily_review_ui_state_v1",
  meta: "daily_review_storage_meta_v1"
};

const STORAGE_SCHEMA_VERSION = 1;

const LEGACY_STORAGE_KEYS = {
  entries: ["daily_review_entries", "daily_review_entries_v0"],
  uiState: ["daily_review_ui_state", "daily_review_ui_state_v0"]
};

const DEFAULT_COUNTS = {
  affirmations: 3,
  emotionMoments: 2,
  gratitudes: 3,
  notes: 1
};

const MOODS = [
  { id: "joyful", emoji: "😊", label: "开心", image: "/assets/moods/开心.png", description: "今天有轻松开心的流动感。" },
  { id: "calm", emoji: "😌", label: "平静", image: "/assets/moods/无感.png", description: "今天整体安稳，心里比较放松。" },
  { id: "fulfilled", emoji: "🥰", label: "满足", image: "/assets/moods/满足.png", description: "今天有被填满的感觉，很值得记下。" },
  { id: "anxious", emoji: "😰", label: "焦虑", image: "/assets/moods/焦虑.png", description: "今天心里有点绷着，想要喘口气。" },
  { id: "irritable", emoji: "😣", label: "烦躁", image: "/assets/moods/烦躁.png", description: "今天容易被打断，需要一点空间。" },
  { id: "down", emoji: "😔", label: "失落", image: "/assets/moods/失落.png", description: "今天有点低落，想抱抱自己。" },
  { id: "tired", emoji: "😩", label: "疲惫", image: "/assets/moods/疲倦.png", description: "今天消耗偏多，需要好好休息。" },
  { id: "wronged", emoji: "🥺", label: "委屈", image: "/assets/moods/委屈.png", description: "今天有一点难受，想认真安放情绪。" }
];

const RANGE_OPTIONS = [
  { value: "7d", label: "近一周" },
  { value: "30d", label: "近一个月" },
  { value: "180d", label: "近半年" },
  { value: "365d", label: "近一年" }
];

module.exports = {
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  LEGACY_STORAGE_KEYS,
  DEFAULT_COUNTS,
  MOODS,
  RANGE_OPTIONS
};
