// The confirm before a block, photo or moment is deleted from its form.
// It names what will go, offers the choices (a moment: heading only, or
// the moment with all its text — the safer one first and highlighted),
// and only then cuts. The cut is one editor transaction, so one undo
// brings the text back. Photo files stay in the folder unless the switch
// is turned on, and a file still used elsewhere can't be switched on.

import { App, Editor, Modal, Notice, Setting } from "obsidian";
import { Span } from "./deletion";

/** One way to delete: the button, what it means, and the span it cuts. */
export interface DeleteOption {
  label: string;
  desc?: string;
  /** Red button: the choice that takes more with it. */
  warning?: boolean;
  /** Highlighted as the safer default. */
  cta?: boolean;
  span: Span;
}

/** A photo file that could go with the deletion. `blocked` says why it
 *  must stay (still used elsewhere); without it, the switch may take it. */
export interface DeleteFile {
  name: string;
  blocked?: string;
}

export interface ConfirmDelete {
  title: string;
  /** What will go, in plain words. */
  lines: string[];
  options: DeleteOption[];
  /** Photo files in the post's folder named by the piece being deleted. */
  files?: DeleteFile[];
  /** Moves the given files to the trash; only called for unblocked ones. */
  trash?: (names: string[]) => Promise<void>;
  /** Is the piece still where the form found it? Checked again at the cut. */
  stillThere: (text: string) => boolean;
  /** Said in a notice once it's gone, e.g. "Deleted the tldr." */
  done: string;
  /** Closes the form underneath, once the deletion has happened. */
  closeForm: () => void;
}

export class ConfirmDeleteModal extends Modal {
  private alsoFiles = false;

  constructor(app: App, private editor: Editor, private ask: ConfirmDelete) { super(app); }

  onOpen() {
    this.setTitle(this.ask.title);
    this.modalEl.addClass("hs-modal", "hs-delete");
    const el = this.contentEl;
    for (const line of this.ask.lines) el.createDiv({ cls: "hs-hint", text: line });

    const files = this.ask.files ?? [];
    const free = files.filter(f => !f.blocked);
    if (files.length) {
      const kept = files.filter(f => f.blocked);
      const desc = [
        free.length ? `${free.map(f => f.name).join(", ")} — to the trash, not gone for good.` : "",
        ...kept.map(f => `${f.name} stays: ${f.blocked}.`),
      ].filter(Boolean).join(" ");
      new Setting(el)
        .setName(files.length > 1 ? "Also delete the photo files" : "Also delete the photo file")
        .setDesc(desc)
        .addToggle(t => t.setValue(false).setDisabled(!free.length)
          .onChange(v => (this.alsoFiles = v)));
    }

    for (const option of this.ask.options) {
      const row = el.createDiv("hs-delete-option");
      const button = row.createEl("button", {
        text: option.label,
        cls: option.warning ? "mod-warning" : option.cta ? "mod-cta" : "",
        attr: { type: "button" },
      });
      button.onclick = () => void this.cut(option);
      if (option.desc) row.createDiv({ cls: "hs-hint", text: option.desc });
    }
    new Setting(el).addButton(b => b.setButtonText("Keep it").onClick(() => this.close()));
  }

  private async cut(option: DeleteOption) {
    const text = this.editor.getValue();
    if (!this.ask.stillThere(text)) {
      new Notice("The note changed while the form was open: tap ✎ again.");
      this.close();
      this.ask.closeForm();
      return;
    }
    const { from, to } = option.span;
    this.editor.transaction({
      changes: [{ from: this.editor.offsetToPos(from), to: this.editor.offsetToPos(to), text: "" }],
    });
    this.editor.setCursor(this.editor.offsetToPos(Math.min(from, this.editor.getValue().length)));
    this.close();
    this.ask.closeForm();
    this.editor.focus();

    let note = `${this.ask.done} Undo brings it back.`;
    const free = (this.ask.files ?? []).filter(f => !f.blocked).map(f => f.name);
    if (this.alsoFiles && free.length && this.ask.trash) {
      try {
        await this.ask.trash(free);
        note += ` ${free.length > 1 ? `${free.length} photo files` : free[0]} went to the trash.`;
      } catch (e) {
        note += ` The photo file couldn't be moved to the trash: ${(e as Error).message}`;
      }
    }
    new Notice(note);
  }

  onClose() { this.contentEl.empty(); }
}
