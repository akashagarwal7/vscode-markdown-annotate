# Changelog

## Unreleased

- Up to ten previews can be open at a time, instead of two. Opening one more closes the one you used least recently, a background tab if there is one.
- **Duplicate Annotatable Preview** always opens another preview, and `Cmd+Alt+click` (`Ctrl+Alt+click`) on a link goes to a preview already showing that file or opens a new one, instead of changing the file in the other preview. They open as tabs in the pane beside.
- Picking a highlight in the sidebar goes to it also when the file's preview is in a background tab.

## 0.12.0

- When the preview is wide enough (820 px or more), notes show in a margin beside the text, each level with its highlight, like comments in a word processor. Click a note, or its highlight, to edit it, recolour or delete the highlight in the popover that opens over the note. Turn it off with the `markdownAnnotate.marginNotes` setting.

## 0.11.2

- The Marketplace page has a **Sponsor** link, and the README a **Support** section, pointing to [Markdown Annotate for iPhone and iPad](https://markdownannotate.a7builds.xyz/): buying it supports this extension and brings the same highlights to mobile.

## 0.11.1

- Heading numbers read `1. `, `2.1. ` and so on, with a space after the dot, in the preview, the table of contents, link completions and link previews.
- With **Git diff** on, a changed heading's number no longer slips under the change bar.

## 0.11.0

- The colour picker that appears on a selection has a link box: type a path or `#` a section, with completions of the workspace's files and the file's headings, and press **Link** to make the selected text a Markdown link. Works in link previews too, linking in the linked file.
- **Undo** and **Redo** buttons in the preview header take back, or do again, the highlights, colour changes, notes, deletions and links made in that preview, stored or written into the file. Also `Cmd/Ctrl+Z` and `Cmd+Shift+Z` (`Ctrl+Y`). A step isn't undone over a file that has been edited in the editor since.
- Text that is already a link, spans several blocks or is in a code block can't be linked.

## 0.10.0

- Link previews show the linked file's highlights, and you can annotate in them: select text to highlight it, or click a highlight to recolour it, add a note or delete it. Changes go to the linked file. The card stays open while you select text in it or edit one of its highlights.

## 0.9.0

- The numbered-list button in the preview header numbers the headings (1., 1.1., 1.2.1. and so on), in the preview, the table of contents and link previews. A lone top heading, the document's title, is left unnumbered, and skipped heading levels are collapsed. It's kept for every file, in the `markdownAnnotate.numberHeadings` setting.

## 0.8.0

- Hovering a link to a heading, a line or another Markdown file shows where it points in a floating card, like the editor's hovers: the heading's section, or the start of the file. Click the card's title to follow the link.
- The **☰** button at the top left of the preview opens a table of contents of the document's headings, with the section you're reading marked. Click a heading, or use the arrow keys and Enter, to go there; **Back** returns.
- Jumping to a heading no longer leaves it hidden under the preview header.

## 0.7.0

- **Sync scroll** is set separately for each preview, so turning it off in one no longer turns it off in the other. The `markdownAnnotate.scrollSync` setting now sets it for newly opened previews. A second preview opened beside the first starts with it off.

## 0.6.0

- **Duplicate Annotatable Preview** (the split icon in a preview's title bar) opens a second preview of the file beside the first, at the same place, to read two parts of a long file side by side.
- `Cmd+Alt+click` (`Ctrl+Alt+click`) on a link shows it in the other preview, at the heading it points to, switching files if needed. The focus stays where you clicked.
- Up to two previews are open at a time. Opening a preview for a third file replaces the one you looked at least recently.
- With **Sync scroll** on, the editor follows the preview you last scrolled or focused.
- Clicking a link to a heading no longer also lets VS Code scroll the preview to the `#fragment` itself.

## 0.5.0

- **← →** buttons in the preview header go back and forward through jumps within the preview: links to headings, highlights picked in the sidebar, and clicks on the scrollbar. Also `Cmd/Ctrl+[` and `]`, `Alt+←` and `→`, and the mouse's back and forward buttons. A place is restored exactly while the document is unchanged, and by source line after edits.

## 0.4.0

- Scrolling the preview scrolls the editor too. The **Sync scroll** checkbox in the preview header turns syncing on and off in both directions (on by default).
- Scroll sync keeps your place within long paragraphs instead of jumping to their first line.

## 0.3.0

- **Git diff** marks tables row by row: editing one row no longer marks the whole table, and removed rows show in place.
- **Git diff** marks the words that changed within an edited paragraph or row in a stronger colour, as the editor's inline diff does. A rewrite with too little in common with the old text isn't word-marked.

## 0.2.0

- **Git diff** button in the preview header, on by default: show changes since the last commit (`HEAD`) as a rendered diff, with change marks on the scrollbar. It refreshes as you type and as the repository changes. Outside a git repository the button is dimmed and its tooltip says why. Removed text can't be highlighted.
- Highlights are marked on the preview's scrollbar in their colours; highlights with a note are outlined.
- The preview draws its own scrollbar, so the marks show in VS Code and Cursor alike.
- The README carries a few real highlights to try the preview on.

## 0.1.0

- Annotatable Markdown preview: select text and pick a colour to highlight it.
- Click a highlight to recolour it, add a note, jump to the source, or delete it.
- Optional write-back: store highlights separately (default) or write them into the Markdown file as `<mark data-hl="…">` tags; move existing highlights either way.
- Storage in VS Code workspace storage or a shareable `.annotations.json` sidecar.
- Highlights tinted in the source editor, listed in the Explorer's **Markdown Highlights** view, and exportable as Markdown.
- Syntax highlighting for fenced code blocks (GitHub light/dark colours), with language auto-detection for untagged fences. Shell blocks also colour command names and flags.
- Code uses the text colour rather than VS Code's yellow preformatted-text colour.
- Auto / Light / Dark switch in the preview header, independent of the VS Code theme.
- Configurable palette; keys `1`–`9` apply a colour to the current selection.
- `Cmd/Ctrl+click` in the preview jumps to that line in the source; `Cmd+Alt+H` / `Ctrl+Alt+H` opens the preview to the side.
- Settings to turn off editor tinting (`markdownAnnotate.showInEditor`) and inline colours on written `<mark>` tags (`markdownAnnotate.fileMarks.inlineStyle`).
