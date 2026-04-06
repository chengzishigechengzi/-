Component({
  properties: {
    title: {
      type: String,
      value: ""
    },
    hint: {
      type: String,
      value: ""
    },
    field: {
      type: String,
      value: ""
    },
    items: {
      type: Array,
      value: []
    },
    defaultCount: {
      type: Number,
      value: 1
    },
    placeholder: {
      type: String,
      value: ""
    },
    examples: {
      type: Array,
      value: []
    }
  },
  methods: {
    emitChange(nextItems: string[]) {
      this.triggerEvent("change", {
        field: this.data.field,
        items: nextItems
      });
    },
    handleInput(event: any) {
      const index = Number(event.currentTarget.dataset.index);
      const nextItems = [...this.data.items];
      nextItems[index] = event.detail.value;
      this.emitChange(nextItems);
    },
    handleAdd() {
      const nextItems = [...this.data.items, ""];
      this.emitChange(nextItems);
    },
    handleRemoveLast() {
      if (this.data.items.length <= this.data.defaultCount) {
        return;
      }

      const nextItems = this.data.items.slice(0, -1);
      this.emitChange(nextItems);
    }
  }
});
