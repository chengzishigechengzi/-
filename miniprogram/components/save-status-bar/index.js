Component({
  properties: {
    status: {
      type: String,
      value: "saved"
    },
    stuck: {
      type: Boolean,
      value: false
    }
  },
  methods: {
    openHistory() {
      this.triggerEvent("history");
    }
  }
});
