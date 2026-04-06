Component({
  properties: {
    moods: {
      type: Array,
      value: []
    },
    selectedMood: {
      type: String,
      value: ""
    }
  },
  methods: {
    handleSelect(event: any) {
      const moodId = event.currentTarget.dataset.id;
      this.triggerEvent("select", {
        mood: moodId
      });
    }
  }
});
