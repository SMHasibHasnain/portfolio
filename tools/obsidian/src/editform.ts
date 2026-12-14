// The ✎ form for any shortcode that has no form of its own (tldr, quote, map, yt, terminal …):
// its options as fields, what's inside it as text, and Save or Delete.
import { App, Editor, Modal, Notice, Setting } from "obsidian";
import { BLOCKS } from "./catalog";
import { Arg, Shortcode } from "./shortcodes";

const ORDINAL = ["First value", "Second value", "Third value", "Fourth value", "Fifth value"];

/** A value as the tag writes it: bare when it's one plain word, quoted otherwise. */
function value(v: string): string {
  const clean = v.replace(/"/g, "”").replace(/\s*\n\s*/g, " ");
  return /^[\w.+\-/:#@%]+$/.test(clean) ? clean : `"${clean}"`;
}

export function writeShortcode(name: string, args: Arg[], content: string | null): string {
  const parts = args.filter(a => a.key || a.value.trim()).map(a => (a.key ? `${a.key}="${a.value.replace(/"/g, "”").replace(/\s*\n\s*/g, " ")}"` : value(a.value)));
  const open = `<?! ${name}${parts.length ? " " + parts.join(" ") : ""}`;
  return content === null ? `${open} /?>` : `${open} ?>\n${content.replace(/\s+$/, "")}\n<?!/ ${name} ?>`;
}

export class ShortcodeModal extends Modal {
  private args: Arg[];
  private content: string | null;

  constructor(app: App, private editor: Editor, private s: Shortcode) {
    super(app);
    this.args = s.args.map(a => ({ ...a }));
    this.content = s.content;
  }

  onOpen() {
    this.setTitle(`Change: ${this.s.name}`);
    this.modalEl.addClass("hs-modal");
    this.draw();
  }

  private draw() {
    const el = this.contentEl;
    el.empty();
    const about = BLOCKS.find(b => b.id === this.s.name)?.name.split(": ")[1];
    if (about) el.createDiv({ cls: "hs-hint", text: about });

    let n = 0;
    for (const a of this.args) {
      const label = a.key || (this.args.filter(x => !x.key).length === 1 ? "Value" : ORDINAL[n] ?? `Value ${n + 1}`);
      if (!a.key) n++;
      const row = new Setting(el).setName(label);
      if (a.value.length > 50) row.addTextArea(t => { t.setValue(a.value).onChange(v => (a.value = v)); t.inputEl.rows = 2; });
      else row.addText(t => t.setValue(a.value).onChange(v => (a.value = v)));
      row.addExtraButton(b => b.setIcon("x").setTooltip("Remove").onClick(() => { this.args.splice(this.args.indexOf(a), 1); this.draw(); }));
    }

    // A new option: name and value.
    let key = "", val = "";
    new Setting(el).setName("Add an option").setDesc("name and value, e.g. title and the words")
      .addText(t => t.setPlaceholder("name").onChange(v => (key = v.trim().toLowerCase())))
      .addText(t => t.setPlaceholder("value").onChange(v => (val = v)))
      .addButton(b => b.setButtonText("Add").onClick(() => {
        if (!/^[a-z][\w-]*$/.test(key)) return new Notice("The name is one English word.");
        this.args.push({ key, value: val });
        this.draw();
      }));

    if (this.content !== null) {
      el.createEl("h4", { text: "Inside it" });
      const area = el.createEl("textarea", { cls: "hs-sc-content" });
      area.value = this.content;
      area.rows = Math.min(18, Math.max(4, this.content.split("\n").length + 1));
      area.oninput = () => (this.content = area.value);
    }

    new Setting(el)
      .addButton(b => b.setButtonText("Delete").setWarning().onClick(() => {
        if (!confirm(`Delete this ${this.s.name} from the post?`)) return;
        this.replace("");
      }))
      .addButton(b => b.setButtonText("Save").setCta().onClick(() => this.replace(writeShortcode(this.s.name, this.args, this.content))));
  }

  private replace(text: string) {
    // The note may have changed while the form was open.
    const at = this.editor.getValue().slice(this.s.from, this.s.from + this.s.name.length + 10);
    if (!new RegExp(`^<\\?!\\s*${this.s.name}(?![\\w-])`).test(at)) {
      new Notice("The note changed while the form was open: tap ✎ again.");
      return this.close();
    }
    const from = this.editor.offsetToPos(this.s.from), to = this.editor.offsetToPos(this.s.to);
    this.editor.replaceRange(text, from, to);
    this.editor.setCursor(this.editor.offsetToPos(this.s.from + text.length));
    this.close();
    this.editor.focus();
  }

  onClose() { this.contentEl.empty(); }
}
