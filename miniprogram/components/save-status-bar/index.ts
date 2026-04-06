Component({
  properties: {
    status: {
      type: String,
      value: "saved"
    }
  },
  methods: {
    openHistory() {
      this.triggerEvent("history");
    }
  }
});
