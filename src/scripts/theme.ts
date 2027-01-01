// Constants
const THEME = "theme";
const LIGHT = "light";
const DARK = "dark";

// Initial color scheme
// Can be "light", "dark", or empty string for system's prefers-color-scheme
const initialColorScheme = "";

function getPreferTheme(): string {
  // get theme data from local storage (user's explicit choice)
  const currentTheme = localStorage.getItem(THEME);
  if (currentTheme) return currentTheme;

  // return initial color scheme if it is set (site default)
  if (initialColorScheme) return initialColorScheme;

  // return user device's prefer color scheme (system fallback)
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? DARK
    : LIGHT;
}

// Use existing theme value from inline script if available, otherwise detect
let themeValue = window.theme?.themeValue ?? getPreferTheme();
let themeSwitchTimer: number | undefined;

/**
 * 切主题时临时关闭颜色过渡。否则带 transition 的按钮/标签/输入框
 * 会各自用 0.15–0.3s 慢慢变色，看起来比页面慢半拍。
 * 主题图标自身的形变保留。
 */
function beginThemeSwitch(): void {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  if (themeSwitchTimer) window.clearTimeout(themeSwitchTimer);
  themeSwitchTimer = window.setTimeout(() => {
    root.classList.remove("theme-switching");
  }, 260);
}

function setPreference(): void {
  localStorage.setItem(THEME, themeValue);
  reflectPreference();
}

function applyThemePreference(nextTheme: string): void {
  beginThemeSwitch();
  themeValue = nextTheme;
  window.theme?.setTheme(themeValue);
  setPreference();
}

function toggleTheme(): void {
  const nextTheme = themeValue === LIGHT ? DARK : LIGHT;
  applyThemePreference(nextTheme);
}

function reflectPreference(): void {
  document.firstElementChild?.setAttribute("data-theme", themeValue);

  document
    .querySelectorAll("#theme-btn, #theme-btn-desktop")
    .forEach(button => button.setAttribute("aria-label", themeValue));

  // 移动端抽屉工具行里的文字项：显示的是「点一下会切到哪」
  document.querySelectorAll<HTMLElement>("[data-theme-label]").forEach(el => {
    const nextLabel =
      themeValue === DARK ? el.dataset.targetLight : el.dataset.targetDark;
    if (nextLabel) el.textContent = nextLabel;
  });

  // Get a reference to the body element
  const body = document.body;

  // Check if the body element exists before using getComputedStyle
  if (body) {
    // Get the computed styles for the body element
    const computedStyles = window.getComputedStyle(body);

    // Get the background color property
    const bgColor = computedStyles.backgroundColor;

    // Set the background color in <meta theme-color ... />
    document
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }

  document.dispatchEvent(
    new CustomEvent("theme-change", {
      detail: {
        theme: themeValue,
        isDark: themeValue === DARK,
      },
    })
  );
}

// Update the global theme API
if (window.theme) {
  window.theme.setPreference = setPreference;
  window.theme.reflectPreference = reflectPreference;
} else {
  window.theme = {
    themeValue,
    setPreference,
    reflectPreference,
    getTheme: () => themeValue,
    setTheme: (val: string) => {
      themeValue = val;
    },
  };
}

// Ensure theme is reflected (in case body wasn't ready when inline script ran)
reflectPreference();

function setThemeFeature(): void {
  // set on load so screen readers can get the latest value on the button
  reflectPreference();

  // now this script can find and listen for clicks on the control
  const themeButtons = Array.from(
    document.querySelectorAll("#theme-btn, #theme-btn-desktop")
  ) as HTMLButtonElement[];

  if (!themeButtons.length) return;

  for (const themeButton of themeButtons) {
    themeButton.onclick = () => {
      toggleTheme();
    };
  }
}

// Set up theme features after page load
setThemeFeature();

// Runs on view transitions navigation
document.addEventListener("astro:after-swap", setThemeFeature);

// Set theme-color value before page transition
// to avoid navigation bar color flickering in Android dark mode
document.addEventListener("astro:before-swap", event => {
  const astroEvent = event;
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const bgColor = document
    .querySelector("meta[name='theme-color']")
    ?.getAttribute("content");

  if (currentTheme) {
    astroEvent.newDocument.documentElement.setAttribute(
      "data-theme",
      currentTheme
    );
  }

  if (bgColor) {
    astroEvent.newDocument
      .querySelector("meta[name='theme-color']")
      ?.setAttribute("content", bgColor);
  }
});

// sync with system changes
window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", ({ matches: isDark }) => {
    if (localStorage.getItem(THEME)) return;

    beginThemeSwitch();
    themeValue = isDark ? DARK : LIGHT;
    window.theme?.setTheme(themeValue);
    reflectPreference();
  });
