# Frame Editor

A small design editor, with a canvas, a layers list and a properties panel with a fill colour picker, built with Next.js, React and Motion.

> [!IMPORTANT]
> This is really just a frame. You can move, resize and style the frame and try it in preview, but no other features work: the page and tiles can't be selected, you can't add or delete layers, and changes aren't saved.

![The editor: a frame selected on the canvas, with the properties panel and the fill picker open](docs/preview.jpg)

## Features

- **Canvas**: pan, zoom and zoom to fit. Drag the frame to move it, snapping to the page's edges and centre, or drag an edge or corner to resize it. The handles and labels follow any rotation, scale or skew.
- **Properties panel**: position and alignment, size, stack or grid layout, padding, gap and clipping, fill, opacity and corner radius. Add transforms, an effect, an overlay or a cursor with **+**, and remove them with **−**.
- **Number fields**: drag a field's label or icon to scrub, use the arrow keys, or type a sum such as `300 / 2`.
- **Fill**: a solid colour, a linear or radial gradient, or an image. Pick colours with the colour area, the hue and alpha sliders, HEX, RGB, HSL or HSB values, or the eyedropper in Chromium browsers. Gradient stops can be dragged, added and removed, and colour tokens can be searched, applied, renamed, recoloured and detached.
- **Preview**: try the frame as a prototype. Its overlay opens on tap, on hover or while pressed, and the frame shows the cursor you picked.
- **Safe edits**: every change can be undone. A drag, a scrub or a run of arrow presses undoes in one step.
- **Responsive**: the layers list hides on narrow screens, and on phones the panel and the fill picker become bottom sheets.
- **Motion**: sections fold open, panels slide aside and the canvas glides into preview, and reduced-motion settings are respected.
- **Keyboard**: every control is reachable without a mouse.

## Getting started

You'll need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command                | What it does                      |
| ---------------------- | --------------------------------- |
| `npm run dev`          | Start the dev server              |
| `npm run build`        | Build for production              |
| `npm run start`        | Serve the production build        |
| `npm run lint`         | Lint with ESLint                  |
| `npm run format`       | Format with Prettier              |
| `npm run format:check` | Check formatting without changing |

## Keyboard shortcuts

| Keys                                                                          | Action                                       |
| ----------------------------------------------------------------------------- | -------------------------------------------- |
| <kbd>Ctrl</kbd> <kbd>Z</kbd>                                                  | Undo                                         |
| <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>Z</kbd> or <kbd>Ctrl</kbd> <kbd>Y</kbd> | Redo                                         |
| Arrow keys                                                                    | Nudge the selected frame (with Shift: 10 px) |
| <kbd>Esc</kbd>                                                                | Close the fill picker, or deselect the frame |
| Hold <kbd>Space</kbd>                                                         | Pan by dragging                              |
| Scroll                                                                        | Pan (with Shift: sideways)                   |
| <kbd>Ctrl</kbd> + scroll, or pinch on a trackpad                              | Zoom                                         |
| <kbd>Ctrl</kbd> <kbd>+</kbd> / <kbd>Ctrl</kbd> <kbd>−</kbd>                   | Zoom in / out                                |
| <kbd>Ctrl</kbd> <kbd>0</kbd> or <kbd>Shift</kbd> <kbd>0</kbd>                 | Zoom to 100%                                 |
| <kbd>Shift</kbd> <kbd>1</kbd>                                                 | Zoom to fit                                  |
| Hold <kbd>Shift</kbd> while resizing                                          | Keep the frame's proportions                 |
| Hold <kbd>Ctrl</kbd> while moving                                             | Don't snap                                   |
| <kbd>Esc</kbd> in preview                                                     | Close the overlay, or leave the preview      |

On macOS, use <kbd>⌘</kbd> in place of <kbd>Ctrl</kbd>.

## Project structure

```
app/                     Layout, page, icon, and global styles and design tokens
lib/                     Geometry, camera maths, number-field sums and undo history
  color/                 Colour conversion and formatting
  frame/                 The document model: types, the starting document, placement and edits
components/
  frame-editor.tsx       The editor screen: layout, selection, preview and shortcuts
  editor/                Editor state, the toolbar, the layers list and the preview bar
    canvas/              Canvas, pan and zoom, the frame, selection handles and the overlay
    panel/               The properties panel, one file per section
    fill/                The fill picker: colour area, sliders, gradient stops, image and tokens
  ui/                    Number field, segmented control, select, dropdown menu and checkbox
  icons/                 Phosphor icons at the design's sizes, plus a few original glyphs
```

The model in `lib/frame` is plain data and pure functions with no React. Every edit returns a new document, so undo and redo are just a history of snapshots.

## Status

This is a front-end prototype. Changes live in the browser and reset on reload. The document is a single page holding one frame: only the frame can be selected, the tiles inside it are fixed, and the overlay shown in preview is a placeholder card.

## Built with

[Next.js](https://nextjs.org), [React](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Tailwind CSS](https://tailwindcss.com), [Motion](https://motion.dev), [Phosphor Icons](https://phosphoricons.com) and the [Figtree](https://fonts.google.com/specimen/Figtree) typeface. All interface icons are Phosphor (MIT) or drawn for this project, and Figtree is under the SIL Open Font License.

## License

[MIT](LICENSE)
