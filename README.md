<br>

<p align="center">
<img src="https://yoyoscore.cc/YoYoScoreNew.webp" style="width:100px;" />
</p>

<h1 align="center">YoYoScore</h1>

<p align="center">
A more elegant and beautiful Clicker that supports PWA offline use
</p>

<br>
<p align="center">
<a href="https://yoyoscore.cc/">🪀 Preview the YoYoScore</a>

</p>
<br>

## Development

Use Node 20.19.0 and pnpm 9.15.9 to reproduce the CI environment.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm check` for lint, contract tests and the production build. Install the browser once with `pnpm exec playwright-core install --only-shell chromium`, then run `pnpm test:browser` to exercise scoring, Excel download and offline navigation against that build.

Module ownership, storage keys and change history are documented in the [architecture map](docs/architecture.md) and [governance record](docs/governance.md).

## Features
1.3.2 is released !
  1. Added timer feature.
  2. Optimize styles of homepage.
  3. Use radash to replace native method.

1.3.1 is released !
  1. Fix some bugs.
  2. Stop propagation to solve the next page of click if overlap.
  3. Optimize some interactions.
  4. Added start page.
  5. Added install-button and adapted android device to install directly.

1.3 is released ! (A number of improvements have been included)
  1. Added remark feature in record page.
  2. Result page can display remark info if exists.
  3. Fixed some bugs about display. 
  4. The item of game result can be toggled.
  5. All deletions are supported in results page.
  6. Full support github actions to make deploying much easier.
  
1.2.2 is released !
  1. The tag of repeat contestants will be marked.
  2. Service worker config updated.
  3. Result page has been adapted for full-screen mode now.

1.2.1 is released !
features:
  1. Results page layout has been optimized.
  2. The audio of +/- button will be preload before enter the homepage.
  3. Keyboard event trigger has been debounced.

1.2 is released !
features:
  1. Results can be exported to xlsx.
  2. The method of audioPlay was optimized.
  3. Nginx config updated (about cache-control).
  
1.1.1 is released !
features:
  1. Keyboard(+/-) trigger has been supported.
  2. fixed keyboard-support button status on desktop.

1.1 is released !
features:
  1. Added PWA independent application support, which can run without network environment
  2. Added confirmation prompt for deleting grade group
  3. Added night mode switching feature.
  4. Added home page button layout switching function
  5. Adapt to mobile horizontal screen and home page layout
  6. Add static resources such as high-definition icons

1.0 is released !
features:
  1. Implement scoring and recording functions
  2. Implement the function of grouping by competition
  3. Implement local persistence of data
  4. Implement the function of sorting scores in ascending and descending order
  5. Added sound effects and vibration functions

Inspired by [YoClicker] A WeChat mini Program.

## Thanks for the support of these open source projects 
- [Vue.js](https://vuejs.org/) - The Progressive JavaScript Framework.
- [UnoCSS](https://unocss.dev/) - Aliasing utilities, dynamically.
- [Vant 4](https://github.com/youzan/vant/) - A lightweight, customizable Vue UI library for mobile web apps.
- [Iconify](https://iconify.design/) - All popular icon sets, one framework.
- [Vite](https://github.com/vitejs/vite) - Next Generation Frontend Tooling.
- [vite-plugin-pwa](https://github.com/vite-pwa/vite-plugin-pwa) - Zero-config PWA Framework-agnostic Plugin for Vite.
- [VS Code extension](https://marketplace.visualstudio.com/items?itemName=antfu.unocss)

## License

[MIT](./LICENSE) License &copy; 2023-PRESENT [Xiaoming](https://github.com/coderlxm)
