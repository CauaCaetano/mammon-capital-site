/* Languages of the Mammon site: the same list as the app (frontend/locales/index.js). "ready" ones appear in the
   language selector; "planned" ones are known to the architecture and wait for their dictionary
   (locales/<code>.js: English text -> translation, registered in window.MAMMON_SITE_DICT). */
window.MAMMON_LOCALES = [
  { code: "pt-BR", short: "pt", name: "Português", flag: "\u{1F1E7}\u{1F1F7}", status: "ready" },
  { code: "en-US", short: "en", name: "English", flag: "\u{1F1FA}\u{1F1F8}", status: "ready" },
  { code: "es-419", short: "es", name: "Español (Latinoamérica)", flag: "\u{1F30E}", status: "planned" },
  { code: "es-ES", short: "es", name: "Español", flag: "\u{1F1EA}\u{1F1F8}", status: "planned" },
  { code: "fr-FR", short: "fr", name: "Français", flag: "\u{1F1EB}\u{1F1F7}", status: "planned" },
  { code: "fr-CA", short: "fr", name: "Français (Canada)", flag: "\u{1F1E8}\u{1F1E6}", status: "planned" },
  { code: "de-DE", short: "de", name: "Deutsch", flag: "\u{1F1E9}\u{1F1EA}", status: "planned" },
  { code: "it-IT", short: "it", name: "Italiano", flag: "\u{1F1EE}\u{1F1F9}", status: "planned" },
  { code: "pt-PT", short: "pt", name: "Português (Portugal)", flag: "\u{1F1F5}\u{1F1F9}", status: "planned" },
  { code: "nl-NL", short: "nl", name: "Nederlands", flag: "\u{1F1F3}\u{1F1F1}", status: "planned" },
  { code: "ja-JP", short: "ja", name: "日本語", flag: "\u{1F1EF}\u{1F1F5}", status: "planned" },
  { code: "ko-KR", short: "ko", name: "한국어", flag: "\u{1F1F0}\u{1F1F7}", status: "planned" },
  { code: "zh-Hans", short: "zh", name: "简体中文", flag: "\u{1F1E8}\u{1F1F3}", status: "planned" },
  { code: "zh-Hant", short: "zh", name: "繁體中文", flag: "\u{1F1F9}\u{1F1FC}", status: "planned" },
  { code: "hi-IN", short: "hi", name: "हिन्दी", flag: "\u{1F1EE}\u{1F1F3}", status: "planned" },
  { code: "id-ID", short: "id", name: "Bahasa Indonesia", flag: "\u{1F1EE}\u{1F1E9}", status: "planned" },
];
window.MAMMON_SITE_DICT = window.MAMMON_SITE_DICT || {};
