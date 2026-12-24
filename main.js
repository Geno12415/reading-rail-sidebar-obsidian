/* Reading Rail Sidebar
   把"阅读进度 + 标题导航"从浮层搬进右侧栏面板。

   设计原则：
   1. 只用 Obsidian 公开 API —— 标题取自 metadataCache，跳转走 currentMode.applyScroll，
      不依赖任何第三方插件的私有 DOM / class，因此不受 crisp-reading-rail 更新影响。
   2. 所有 DOM 挂在固定前缀 .rrs- 下，样式全部 scoped，不污染其它插件与主题。
   3. 只读地观察阅读视图滚动，不修改正文、不改动任何其它配置。

   与 crisp-reading-rail 的分工：本插件接管"进度 + 标题导航 + 位置记忆"，
   原来的浮层轨道可以自行停用，互不干扰（本插件不会去动它）。
*/

"use strict";

const {
  Plugin,
  PluginSettingTab,
  Setting,
  Notice,
  ItemView,
  MarkdownView,
} = require("obsidian");


/* ============================================================
   【内联模块 · 自动生成，请勿手改这一段】
   ------------------------------------------------------------
   以下三段来自仓库里的 locales.js / i18n.js / sponsor.js，
   由打包脚本 bundle-inline.cjs 拼接到此。

   为什么不写 require("./locales")：
   Obsidian 注入的 require 是白名单函数，只认 obsidian / @codemirror /
   @lezer 与 Electron 的 window.require，**不解析插件的相对路径** ——
   require("./x") 会返回 undefined，插件直接加载失败。

   改动流程：改源文件 → node bundle-inline.cjs → 提交
   ============================================================ */

/* ---------- 来自 locales.js ---------- */
/* Reading Rail Sidebar —— 界面字符串表。
   含面板内、弹窗内、Notice 与设置页的全部界面文字。 */


const COMMON = {
  zh: {
    "settings.language.name": "界面语言",
    "settings.language.desc":
      "设置页、命令与提示的显示语言。「跟随 Obsidian」会随界面语言自动切换。",
    "sponsor.title": "赞助支持",
    "sponsor.body":
      "这些插件都是独立开发并免费开源的，没有任何商业绑定。如果它确实省下了时间，可以通过 GitHub Sponsors 支持后续维护。",
    "meta.version": "版本",
    "meta.repository": "仓库",
    "common.reset": "恢复默认",
    "common.reset.done": "已恢复默认设置",
    "common.clear": "清除",
  },
  en: {
    "settings.language.name": "Interface language",
    "settings.language.desc":
      'Language for this settings page, commands and notices. "Follow Obsidian" tracks the app language.',
    "sponsor.title": "Sponsorship",
    "sponsor.body":
      "These plugins are built independently and released free and open-source, with no commercial tie-in. If one of them saves you time, you can support ongoing maintenance via GitHub Sponsors.",
    "meta.version": "Version",
    "meta.repository": "Repository",
    "common.reset": "Restore defaults",
    "common.reset.done": "Settings restored to defaults",
    "common.clear": "Clear",
  },
  ar: {
    "settings.language.name": "لغة الواجهة",
    "settings.language.desc":
      "لغة صفحة الإعدادات والأوامر والتنبيهات. «اتبع أوبسيديان» يتبع لغة التطبيق نفسه.",
    "sponsor.title": "دعم التطوير",
    "sponsor.body":
      "البلوجن ده مستقل ومجاني ومفتوح المصدر، من غير أي ارتباط تجاري. لو وفّرلك وقت، تقدر تدعم استمراره من GitHub Sponsors.",
    "meta.version": "الإصدار",
    "meta.repository": "المستودع",
    "common.reset": "استعادة الافتراضي",
    "common.reset.done": "تمت استعادة الإعدادات الافتراضية",
    "common.clear": "مسح",
  },
};

const OWN = {
  zh: {
    "meta.desc": "把阅读进度、标题导航与位置记忆放进右侧栏面板，并在正文右缘铺一列刻度。",

    "view.name": "轨道",

    "command.open": "打开阅读轨道面板",
    "command.toggle": "切换阅读轨道面板",
    "command.resume": "跳回本篇上次阅读位置",

    "notice.noRightLeaf": "无法打开右侧栏",
    "notice.noNote": "没有打开的笔记",
    "notice.noMemory": "这篇笔记还没有阅读记录",
    "notice.lastRead": "上次读到 {pct}%",
    "notice.previewOnly": "切到阅读视图后才能定位",

    "panel.empty": "打开一篇 Markdown 笔记以启用阅读轨道",
    "panel.noHeadings": "这篇笔记里没有可用的 H2 标题",
    "panel.previewHint": "实时预览下不跟踪进度，切到阅读视图即可",
    "panel.sectionCount": "{i} / {n} 节",
    "panel.sectionCountUnknown": "— / {n} 节",
    "panel.atTop": "（文首）",
    "panel.resumeHint": "上次读到 {pct}% · 跳回",

    "settings.usage":
      "面板只读地跟踪滚动，不修改正文。刻度条挂在正文容器上，点任意高度即跳到全篇对应位置。",
    "settings.rail.name": "显示刻度条",
    "settings.rail.desc":
      "单独开关整条轨道。关掉后正文边上什么都不画，插件其余部分照常工作。",
    "settings.position.name": "刻度条位置",
    "settings.position.desc": "轨道贴在哪条边上：左右为竖排，上下为横排。",
    "settings.position.right": "右侧",
    "settings.position.left": "左侧",
    "settings.position.top": "顶部",
    "settings.position.bottom": "底部",
    "settings.style.name": "刻度条样式",
    "settings.style.desc":
      "刻度：一列短刻度，长度反映该处文本的密度。进度条：一条填充的进度条，中间显示页码。",
    "settings.style.ticks": "刻度",
    "settings.style.progress": "进度条 + 页码",
    "settings.pages.title": "页码怎么算",
    "settings.pages.body":
      "Obsidian 没有真正的分页，这里一屏算一页。总页数 = 全文高度 ÷ 可读区域高度（向上取整）；当前页 = 滚动位置 ÷ 同一高度 + 1。窗口大小、字号或正文变化时会自动重算。例：九屏长的笔记从 1 / 9 走到 9 / 9。",
    "settings.heads.name": "标题刻度",
    "settings.heads.desc":
      "在每个标题处画一条刻度，长度与浓淡随层级递减（H2 最明显，H3 次之，H4 更弱）。用的是上面「标题层级」的深度，不另设深度。",
    "settings.heads.step.name": "级差大小",
    "settings.heads.step.desc": "只在标题刻度打开时有用：级差越大，H2 与 H3/H4 的差别越明显。",
    "settings.preview.name": "长按预览标题",
    "settings.preview.desc":
      "在刻度条上长按，显示该处的部分标题；按住拖动可逐个部分移动，松手才跳过去。关掉后点击与拖动和原版完全一致。",
    "settings.heads.normal": "级差适中",
    "settings.heads.strong": "级差明显",
    "settings.haptic.name": "触感强度",
    "settings.haptic.desc":
      "在刻度条上拖动、跨过一节时给一次轻微振动。桌面端没有振动，改为刻度条闪一下。",
    "settings.immersive.name": "沉浸阅读",
    "settings.immersive.desc":
      "阅读时藏掉 Obsidian 自己的界面：底部状态栏、手机底栏按钮、笔记头部（含 ⋮ 菜单）。点一下正文界面就回来；命令面板里的「显示 Obsidian 界面」随时也能叫回来。界面只是隐去，占的位置不变，所以文字不会跳动。编辑视图不受影响。",
    "command.chrome": "显示 Obsidian 界面",
    "settings.haptic.off": "关闭",
    "settings.haptic.light": "轻",
    "settings.haptic.medium": "中",
    "settings.haptic.strong": "强",
    "settings.level.name": "标题层级",
    "settings.level.desc": "面板里显示到哪一级标题（从 H2 起）。",
    "settings.level.opt2": "仅 H2",
    "settings.level.opt3": "H2–H3",
    "settings.level.opt4": "H2–H4",
    "settings.progress.name": "显示进度",
    "settings.progress.desc": "在面板顶部显示阅读百分比与进度条。",
    "settings.memory.name": "记忆阅读位置",
    "settings.memory.desc": "按文件保存读到的位置，下次打开时提示跳回。",
    "settings.fade.name": "读过的刻度变淡",
    "settings.fade.desc":
      "已滚过部分对应的刻度会缩短并变淡，留下阅读痕迹。默认关闭——开着会让整列刻度显得发灰、不清晰。",
    "settings.reset.name": "恢复默认设置",
    "settings.reset.desc": "把标题层级、进度显示、位置记忆与刻度变淡清回初始值。",
  },

  en: {
    "meta.desc":
      "Reading progress, heading navigation and position memory in a right-sidebar panel, plus a tick ruler along the note's right edge.",

    "view.name": "Rail",

    "command.open": "Open reading rail panel",
    "command.toggle": "Toggle reading rail panel",
    "command.resume": "Jump to last reading position",

    "notice.noRightLeaf": "Could not open the right sidebar",
    "notice.noNote": "No note is open",
    "notice.noMemory": "This note has no saved reading position yet",
    "notice.lastRead": "Last read {pct}%",
    "notice.previewOnly": "Switch to reading view before jumping",

    "panel.empty": "Open a Markdown note to enable the reading rail",
    "panel.noHeadings": "This note has no usable H2 headings",
    "panel.previewHint": "Progress is not tracked in live preview — switch to reading view",
    "panel.sectionCount": "{i} / {n} sections",
    "panel.sectionCountUnknown": "— / {n} sections",
    "panel.atTop": "(top of note)",
    "panel.resumeHint": "Last read {pct}% · jump back",

    "settings.usage":
      "The panel tracks scrolling read-only and never edits the note. The tick ruler hangs off the content container; click any height to jump to that position.",
    "settings.rail.name": "Show the rail",
    "settings.rail.desc":
      "Its own switch for the whole rail. Off means nothing is drawn on the note's edge; everything else keeps working.",
    "settings.position.name": "Rail position",
    "settings.position.desc":
      "Which edge of the note the rail sits on: left or right (vertical), top or bottom (horizontal).",
    "settings.position.right": "Right",
    "settings.position.left": "Left",
    "settings.position.top": "Top",
    "settings.position.bottom": "Bottom",
    "settings.style.name": "Rail style",
    "settings.style.desc":
      "Ticks: a column of short ticks whose length shows how dense the text is. Progress bar: a filled bar with the page number inside.",
    "settings.style.ticks": "Ticks",
    "settings.style.progress": "Progress bar with page number",
    "settings.pages.title": "How the page number is calculated",
    "settings.pages.body":
      "Obsidian has no real pages, so one page here is one screenful. Total pages = note height ÷ the height of the reading area (rounded up); current page = scroll position ÷ the same height + 1. It updates by itself when the window size, font size or the text changes. Example: a note nine screens long starts at 1 / 9 and ends at 9 / 9.",
    "settings.heads.name": "Heading marks",
    "settings.heads.desc":
      "Draws a mark at each heading, longer and stronger the higher the level (H2 stands out most, then H3, then H4). It follows the heading-depth setting above instead of adding a second one.",
    "settings.heads.step.name": "Size of the step",
    "settings.heads.step.desc": "Only matters while heading marks are on: the bigger the step, the more H2 stands apart from H3/H4.",
    "settings.preview.name": "Long-press preview",
    "settings.preview.desc":
      "Press and hold on the rail to see the section title under your finger; drag to walk through sections, release to jump there. Off keeps tap and drag exactly as upstream.",
    "settings.heads.normal": "Clear steps",
    "settings.heads.strong": "Strong steps",
    "settings.haptic.name": "Haptic strength",
    "settings.haptic.desc":
      "A light buzz each time the pointer crosses into another section while you drag along the rail. Desktop has no vibration, so the rail flashes briefly instead.",
    "settings.immersive.name": "Immersive reading",
    "settings.immersive.desc":
      "While reading, hide Obsidian's own interface: the status bar, the mobile bottom bar and the note header (including the ⋮ menu). Tap the note to bring it back; the command \"Show Obsidian interface\" also restores it at any time. Everything is hidden with opacity/transform, so its space stays reserved and the text never shifts. Edit view is unaffected.",
    "command.chrome": "Show Obsidian interface",
    "settings.haptic.off": "Off",
    "settings.haptic.light": "Light",
    "settings.haptic.medium": "Medium",
    "settings.haptic.strong": "Strong",
    "settings.level.name": "Heading levels",
    "settings.level.desc": "How deep the panel lists headings (starting at H2).",
    "settings.level.opt2": "H2 only",
    "settings.level.opt3": "H2–H3",
    "settings.level.opt4": "H2–H4",
    "settings.progress.name": "Show progress",
    "settings.progress.desc": "Show the reading percentage and progress bar at the top of the panel.",
    "settings.memory.name": "Remember reading position",
    "settings.memory.desc":
      "Save the position per file and offer to jump back next time it opens.",
    "settings.fade.name": "Fade read ticks",
    "settings.fade.desc":
      "Ticks you have scrolled past shrink and fade, leaving a reading trail. Off by default — it makes the whole ruler look washed out.",
    "settings.reset.name": "Restore defaults",
    "settings.reset.desc":
      "Reset heading levels, progress display, position memory and tick fading.",
  },

  ar: {
    "meta.desc":
      "تقدّم القراءة وتنقّل العناوين وذاكرة موضع القراءة في لوحة جانبية، مع مسطرة على حرف النوتة.",

    "view.name": "المسار",

    "command.open": "افتح لوحة مسار القراءة",
    "command.toggle": "بدّل لوحة مسار القراءة",
    "command.resume": "ارجع لآخر موضع قراءة في النوتة",

    "notice.noRightLeaf": "مش قادر أفتح الشريط الجانبي",
    "notice.noNote": "مفيش نوتة مفتوحة",
    "notice.noMemory": "النوتة دي لسه ملهاش موضع قراءة محفوظ",
    "notice.lastRead": "آخر قراءة {pct}%",
    "notice.previewOnly": "حوّل لعرض القراءة قبل التنقّل",

    "panel.empty": "افتح نوتة Markdown عشان مسار القراءة يشتغل",
    "panel.noHeadings": "النوتة دي مفيهاش عناوين H2 تصلح",
    "panel.previewHint": "التقدّم مش بيتتبع في المعاينة الحية — حوّل لعرض القراءة",
    "panel.sectionCount": "{i} / {n} جزء",
    "panel.sectionCountUnknown": "— / {n} جزء",
    "panel.atTop": "(أول النوتة)",
    "panel.resumeHint": "آخر قراءة {pct}% · ارجع",

    "settings.usage":
      "اللوحة بتتابع التمرير للقراءة بس ومش بتعدّل النوتة. المسطرة معلّقة على حاوية النص، واضغط في أي ارتفاع تروح للنقطة دي.",
    "settings.rail.name": "إظهار الشريط",
    "settings.rail.desc":
      "مفتاح لوحده للشريط كله. مقفول = مفيش أي حاجة بتترسم على حرف النوتة، وباقي البلوجن شغال عادي.",
    "settings.position.name": "مكان الشريط",
    "settings.position.desc":
      "الشريط اللي بتتنقّل بيه في النوتة: يمين أو شمال (رأسي)، فوق أو تحت (أفقي).",
    "settings.position.right": "يمين",
    "settings.position.left": "شمال",
    "settings.position.top": "فوق",
    "settings.position.bottom": "تحت",
    "settings.style.name": "شكل الشريط",
    "settings.style.desc":
      "شرطات: عمود شرطات طولها بيوضّح كثافة النص. شريط تقدّم: شريط ممتلئ بنسبة اللي قريته وجواه رقم الصفحة.",
    "settings.style.ticks": "شرطات",
    "settings.style.progress": "شريط تقدّم برقم الصفحة",
    "settings.pages.title": "رقم الصفحة بيتحسب إزاي",
    "settings.pages.body":
      "أوبسيديان مفيهوش صفحات، فالصفحة هنا = قد شاشة العرض. عدد الصفحات = طول النوتة ÷ ارتفاع المنطقة اللي بتقرأ فيها (تقريب لأعلى)، والصفحة الحالية = موضع التمرير ÷ نفس الارتفاع + 1. بيتحدّث لوحده لما حجم الشاشة أو حجم الخط أو النص يتغيّر. مثال: نوتة طولها ٩ شاشات تبدأ عند 1 / 9 وتنتهي عند 9 / 9.",
    "settings.heads.name": "علامات العناوين",
    "settings.heads.desc":
      "بيحط شرطة عند كل عنوان، طولها ووضوحها بيقل كل ما تنزل في الدرجة (H2 أوضح حاجة، وبعده H3، وبعده H4). بتمشي على إعداد «مستوى العناوين» اللي فوق، مش إعداد تاني.",
    "settings.heads.step.name": "قد إيه الدرجات مختلفة",
    "settings.heads.step.desc": "بيفرق بس لما علامات العناوين شغالة: كل ما الفرق يكبر، H2 يبان أوضح من H3 وH4.",
    "settings.preview.name": "معاينة العنوان بالضغط المطوّل",
    "settings.preview.desc":
      "تضغط مطوّل على الشريط يظهر عنوان الجزء اللي عند النقطة دي، وتحرّك إيدك يتنقّل بين الأجزاء، وأول ما تسيب النوتة تروح هناك. مقفول = الضغط والسحب زي الأصل بالظبط.",
    "settings.heads.normal": "فرق واضح",
    "settings.heads.strong": "فرق أقوى",
    "settings.haptic.name": "قوة الاهتزاز",
    "settings.haptic.desc":
      "هزّة خفيفة كل ما تعدّي من جزء لجزء وإنت بتسحب على الشريط. على الكمبيوتر مفيش اهتزاز، فبيبان وميض خفيف على الشريط بدلًا منه.",
    "settings.immersive.name": "القراءة الغامرة",
    "settings.immersive.desc":
      "وإنت بتقرأ، بيتخفي واجهة أوبسيديان: شريط الحالة تحت، وأزرار التليفون تحت، وهد النوتة اللي فيه النقط التلاتة. اضغط على النص مرة واحدة ترجع، وكمان فيه أمر في لوحة الأوامر اسمه «إظهار واجهة أوبسيديان» يرجّعها في أي وقت. الإخفاء بالشفافية والتحريك بس، فمكانها بيفضل محجوز والنص مبيترحلش. وضع التحرير مش بيتأثر.",
    "command.chrome": "إظهار واجهة أوبسيديان",
    "settings.haptic.off": "مقفول",
    "settings.haptic.light": "خفيف",
    "settings.haptic.medium": "متوسط",
    "settings.haptic.strong": "قوي",
    "settings.level.name": "مستوى العناوين",
    "settings.level.desc": "لحد أي مستوى تتعرض العناوين في اللوحة (من H2).",
    "settings.level.opt2": "H2 بس",
    "settings.level.opt3": "H2–H3",
    "settings.level.opt4": "H2–H4",
    "settings.progress.name": "إظهار التقدّم",
    "settings.progress.desc": "يعرض نسبة القراءة وشريط التقدّم فوق اللوحة.",
    "settings.memory.name": "حفظ موضع القراءة",
    "settings.memory.desc": "يحفظ الموضع لكل ملف ويقترح الرجوع له لما تفتحه تاني.",
    "settings.fade.name": "تخفيت الشرطات المقروءة",
    "settings.fade.desc":
      "الشرطات اللي عدّيتها بتقصر وتبهت، فتبان آثار القراءة. مقفول افتراضيًا لأنه بيخلي المسطرة كلها باهتة.",
    "settings.reset.name": "استعادة الإعدادات الافتراضية",
    "settings.reset.desc":
      "يرجّع مستوى العناوين وإظهار التقدّم وذاكرة الموضع وتخفيت الشرطات لقيمها الأصلية.",
  },
};

const LOCALES = buildLocales();

/** 把公共表与本插件表合并；插件缺某语言时回落到英语。 */
function buildLocales() {
  const out = {};
  const langs = new Set([...Object.keys(COMMON), ...Object.keys(OWN)]);
  for (const lang of langs) {
    out[lang] = Object.assign(
      {},
      COMMON[lang] || COMMON.en,
      OWN[lang] || OWN.en
    );
  }
  return out;
}

/* ---------- 来自 i18n.js ---------- */
/* i18n —— 多语言运行时。

   为什么不用 Obsidian 的 moment.locale()：moment 只管日期格式化，不提供
   界面字符串表；而且用户在设置页切语言要即时生效，moment 的切换要等界面重建。

   设计约束：
   - t() 永不抛异常：缺键回落到英语，英语也缺就返回键名本身。
     设置页少一行字，好过整页白屏。
   - 支持 {name} 占位符；参数没给就原样保留，方便定位漏传。
   - 界面字符串全部集中在 locales.js，main.js 里不留字面量。

   这份 i18n.js 在四个自研插件里是同一份（各自复制，因为插件是独立仓库、
   不能互相 require）。改动请四处同步。 */



/** 设置页语言下拉框的定义顺序。 */
const LANGUAGE_OPTIONS = [
  { id: "auto", label: "跟随 Obsidian / Follow Obsidian" },
  { id: "zh", label: "简体中文" },
  { id: "en", label: "English" },
  { id: "ar", label: "العربية" },
];

/**
 * 把偏好解析成实际语言 id。
 * "auto" 时读 Obsidian 的界面语言；任何异常都回落到英语 ——
 * 语言探测失败不值得让设置页打不开。
 */
function resolveLanguage(pref) {
  if (pref && pref !== "auto" && LOCALES[pref]) return pref;
  try {
    const raw =
      window.localStorage.getItem("language") ||
      document.documentElement.lang ||
      "";
    const short = String(raw).toLowerCase().slice(0, 2);
    if (short && LOCALES[short]) return short;
  } catch (e) {
    /* 忽略：回落英语 */
  }
  return "en";
}

function translate(lang, key, vars) {
  const table = LOCALES[lang] || LOCALES.en;
  let s = table[key];
  if (s === undefined) {
    const fb = LOCALES.en[key];
    s = fb === undefined ? key : fb;
  }
  if (!vars) return s;
  return String(s).replace(/\{(\w+)\}/g, (m, name) =>
    vars[name] === undefined ? m : String(vars[name])
  );
}

/** 绑定插件实例：读 settings.language，暴露 t()。 */
function bindI18n(plugin) {
  const current = () =>
    resolveLanguage(plugin && plugin.settings ? plugin.settings.language : "auto");

  plugin.i18n = {
    get resolved() {
      return current();
    },
    t(key, vars) {
      return translate(current(), key, vars);
    },
    options: LANGUAGE_OPTIONS,
  };
  return plugin.i18n;
}

/* ---------- 来自 sponsor.js ---------- */
/* 赞助区块。
 *
 * 刻意做成一个独立小节而不是塞进说明文字里：设置页是用户唯一会认真读的
 * 地方，藏起来等于没有。区块只渲染链接，不引任何外部脚本或图片 ——
 * 插件必须保持零网络请求，否则会在社区市场审核时被质疑。
 *
 * 为什么只有 GitHub Sponsors 一条：
 *   最初国内 / 海外分列（爱发电 + Ko-fi），但 qy 决定统一走 GitHub ——
 *   单一入口便于维护，也避免在插件里出现多个可能失效/需要实名认证的平台。
 *   保留 SPONSORS 数组结构（而不是塌成一个字符串），是为了将来真要加
 *   第二条时改数据即可，不用动渲染代码。
 */


const SPONSORS = [
  { label: "GitHub Sponsors", url: "https://github.com/sponsors/yunmin311" },
];

function linkRow(parent, label, url) {
  const a = parent.createEl("a", { cls: "sp-link", text: label, href: url });
  a.setAttr("target", "_blank");
  a.setAttr("rel", "noopener");
}

/** 在 parent 里渲染赞助区块。t 是当前语言的取词函数。 */
function renderSponsor(parent, t) {
  const box = parent.createDiv({ cls: "sp-box" });
  box.createDiv({ cls: "sp-title", text: t("sponsor.title") });
  box.createDiv({ cls: "sp-body", text: t("sponsor.body") });

  const row = box.createDiv({ cls: "sp-row" });
  for (const l of SPONSORS) linkRow(row, l.label, l.url);
}

/* ======================== 内联模块结束 ======================== */
const VIEW_TYPE = "reading-rail-sidebar";
const RIBBON_ICON = "align-vertical-space-around";

const DEFAULTS = {
  maxLevel: 3,
  showProgress: true,
  rememberPosition: true,
  // 「读过的刻度变灰」默认关 —— qy：它会把整列刻度压得看不清。
  // 想要阅读痕迹时，在设置里打开即可（default false，不是删掉）。
  ticksReadFade: false,
  // 界面语言：auto / zh / en / ar（见 i18n.js）。
  language: "auto",
  // ---- 0.3.0 新增，每个特性一个独立开关，互不牵连 ----
  // 上面的名字、默认值一律没动。下面这些的默认值 = 原版的样子：
  // 轨道开着（原版一直有）、在右边、形状是刻度、标题刻度关着（原版是隐藏的）。
  // 外观类默认值等用户看过四个位置 × 两种形状之后再定。
  showRail: true, // 整条轨道显示 / 不显示
  railPosition: "right", // right / left / top / bottom
  railStyle: "ticks", // ticks（密度刻度）或 progress（进度条 + 页码）
  headMarksOn: false, // 标题刻度显示 / 不显示
  headMarks: "normal", // 标题刻度的级差：normal / strong
  preview: true, // 长按显示部分标题
  haptic: "light", // 触感强度：off / light / medium / strong
  immersive: false, // 沉浸阅读：藏掉 Obsidian 自己的界面
};

const MEMORY_LIMIT = 300;
const SAVE_DELAY_MS = 900;
const ANCHOR_OFFSET = 28;
const RESUME_MIN_DELTA = 0.05;

// 长按多久进入「预览标题」状态，以及移动多少像素算拖动而不是长按
const LONG_PRESS_MS = 380;
const DRAG_SLOP = 6;
// 触感强度 → navigator.vibrate 的毫秒数（0 = 完全关掉）
const HAPTIC_LEVELS = { off: 0, light: 12, medium: 28, strong: 50 };

class ReadingRailView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.file = null;
    this.docView = null;
    this.lastView = null;
    this.resumeKey = null;
    this.headings = [];
    this.itemEls = [];
    this.headingEls = [];
    this.activeIndex = -1;
    this.scroller = null;
    this.onScroll = null;
    this.frame = null;
    this.saveTimer = null;
    this.pendingProgress = null;
  }

  getViewType() {
    return VIEW_TYPE;
  }

  getDisplayText() {
    return this.plugin.i18n.t("view.name");
  }

  getIcon() {
    return RIBBON_ICON;
  }

  async onOpen() {
    this.buildSkeleton();

    this.registerEvent(
      this.app.workspace.on("file-open", () => this.refresh())
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => {
        if (leaf && leaf.view instanceof MarkdownView) this.refresh();
      })
    );
    // 阅读/实时预览切换不会触发上面两个事件，但会触发 layout-change。
    // 同一篇笔记时只重挂滚动监听，避免整棵树重建导致闪烁。
    this.registerEvent(
      this.app.workspace.on("layout-change", () => {
        if (!this.file) return;
        const view = this.resolveMarkdownView();
        if (view && view.file && this.file && view.file.path === this.file.path) {
          this.docView = view;
          this.attachScroll();
          this.updateProgress();
        } else {
          this.refresh();
        }
      })
    );
    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        if (this.file && file.path === this.file.path) this.refresh();
      })
    );

    this.refresh();
  }

  async onClose() {
    this.detachScroll();
    this.flushMemory();
  }

  /* ---------- 骨架 ---------- */

  buildSkeleton() {
    const root = this.contentEl;
    root.empty();
    root.addClass("rrs-root");

    const head = root.createDiv({ cls: "rrs-head" });
    const row = head.createDiv({ cls: "rrs-head-row" });
    this.percentEl = row.createSpan({ cls: "rrs-percent", text: "—" });
    this.countEl = row.createSpan({ cls: "rrs-count", text: "" });

    this.barEl = head.createDiv({ cls: "rrs-bar" });
    this.barFillEl = this.barEl.createDiv({ cls: "rrs-bar-fill" });

    this.currentEl = head.createDiv({ cls: "rrs-current", text: "" });
    this.resumeEl = head.createDiv({ cls: "rrs-resume" });

    this.treeEl = root.createDiv({ cls: "rrs-tree" });
  }

  /* ---------- 数据 ---------- */

  resolveMarkdownView() {
    const active = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (active) {
      this.lastView = active;
      return active;
    }
    // 点侧栏会把 active leaf 抢走，回退到上一次的 Markdown 视图
    const last = this.lastView;
    if (last && last.containerEl && last.containerEl.isConnected) return last;

    // 面板刚打开时可能还没有 lastView，从已打开的 md 视图里挑一个
    const leaves = this.app.workspace.getLeavesOfType("markdown");
    for (const leaf of leaves) {
      if (leaf.view instanceof MarkdownView && leaf.view.file) {
        this.lastView = leaf.view;
        return leaf.view;
      }
    }
    return null;
  }

  collectHeadings(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    const raw = (cache && cache.headings) || [];
    const max = this.plugin.settings.maxLevel;
    return raw
      .filter((h) => h.level >= 2 && h.level <= max)
      .sort((a, b) => a.position.start.line - b.position.start.line);
  }

  getScroller() {
    const view = this.docView;
    if (!view) return null;
    try {
      if (view.getMode && view.getMode() === "preview") {
        return view.previewMode.containerEl.querySelector(".markdown-preview-view");
      }
      return view.containerEl.querySelector(".cm-scroller");
    } catch (e) {
      return null;
    }
  }

  /* ---------- 渲染 ---------- */

  refresh() {
    const view = this.resolveMarkdownView();
    const file = view ? view.file : this.app.workspace.getActiveFile();

    if (!view || !file || !file.path || file.extension !== "md") {
      if (this.file) this.flushMemory();
      this.file = null;
      this.docView = null;
      this.detachScroll();
      this.renderEmpty(this.plugin.i18n.t("panel.empty"));
      return;
    }

    const switched = !this.file || this.file.path !== file.path;
    if (switched) this.flushMemory();

    this.file = file;
    this.docView = view;
    this.resumeKey = null;
    this.headings = this.collectHeadings(file);
    this.activeIndex = -1;
    this.renderTree();
    this.attachScroll();
    this.updateProgress();
  }

  renderEmpty(message) {
    this.headings = [];
    this.itemEls = [];
    this.resumeKey = null;
    this.treeEl.empty();
    this.treeEl.createDiv({ cls: "rrs-note", text: message });
      this.percentEl.setText("—");
      this.setBarFill(0);
    this.countEl.setText("");
    this.currentEl.setText("");
    this.resumeEl.empty();
  }

  renderTree() {
    this.treeEl.empty();
    this.itemEls = [];
    this.activeIndex = -1;

    if (!this.headings.length) {
      this.treeEl.createDiv({
        cls: "rrs-note",
        text: this.plugin.i18n.t("panel.noHeadings"),
      });
      return;
    }

    for (let i = 0; i < this.headings.length; i++) {
      const h = this.headings[i];
      const el = this.treeEl.createDiv({ cls: "rrs-item rrs-l" + h.level });
      // metadataCache 给的是原始 markdown 文本：[[页|别名]] 要显示成「别名」、
      // [[页]] 显示成「页」，否则面板里会直接露出双链语法。
      el.createSpan({
        cls: "rrs-item-text",
        text: this.displayHeading(h.heading),
      });
      el.dataset.line = String(h.position.start.line);
      el.addEventListener("click", () => this.goTo(i));
      this.itemEls.push(el);
    }
  }

  /** 把标题里的 wiki 链接还原成可读文本 */
  displayHeading(raw) {
    return String(raw || "")
      .replace(/\[\[[^\]|]*\|([^\]]+)\]\]/g, "$1")
      .replace(/\[\[([^\]]+)\]\]/g, "$1");
  }

  /* ---------- 滚动跟踪 ---------- */

  attachScroll() {
    const scroller = this.getScroller();
    if (scroller === this.scroller) return;
    this.detachScroll();
    this.scroller = scroller;
    if (!scroller) return;

    this.onScroll = () => {
      if (this.frame !== null) return;
      this.frame = window.requestAnimationFrame(() => {
        this.frame = null;
        this.updateProgress();
      });
    };
    scroller.addEventListener("scroll", this.onScroll, { passive: true });
    this.collectHeadingEls();
  }

  detachScroll() {
    if (this.scroller && this.onScroll) {
      this.scroller.removeEventListener("scroll", this.onScroll);
    }
    if (this.frame !== null) {
      window.cancelAnimationFrame(this.frame);
      this.frame = null;
    }
    this.scroller = null;
    this.onScroll = null;
    this.headingEls = [];
  }

  collectHeadingEls() {
    this.headingEls = [];
    if (!this.scroller) return;
    const max = this.plugin.settings.maxLevel;
    const sel = [];
    for (let l = 2; l <= max; l++) sel.push("h" + l);
    try {
      this.headingEls = Array.from(this.scroller.querySelectorAll(sel.join(",")));
    } catch (e) {
      this.headingEls = [];
    }
  }

  findActiveIndex() {
    if (!this.scroller) return -1;
    if (!this.headingEls.length && this.headings.length) this.collectHeadingEls();
    if (!this.headingEls.length) return -1;

    const scrollerTop = this.scroller.getBoundingClientRect().top;
    const anchor = scrollerTop + ANCHOR_OFFSET;
    let idx = -1;
    for (let i = 0; i < this.headingEls.length; i++) {
      const rect = this.headingEls[i].getBoundingClientRect();
      if (rect.top <= anchor) idx = i;
      else break;
    }
    if (idx >= this.headings.length) idx = this.headings.length - 1;
    return idx;
  }

  /**
   * 进度条填充宽度集中在一处设置。
   *
   * 不把重置写成散落的字面量赋值（形如 元素.style.某属性 = "0%"）：逐元素的静态
   * 样式赋值会被目录审查的 obsidianmd/no-static-styles-assignment 判为错误 ——
   * 值必须是运行时算出来的，或者交给 CSS 类。走一个方法既满足这条，也去掉了重复。
   */
  setBarFill(pct) {
    this.barFillEl.style.width = pct + "%";
  }

  updateProgress() {
    const scroller = this.scroller;

    if (!scroller) {
      this.percentEl.setText("—");
      this.setBarFill(0);
      this.countEl.setText("");
      this.currentEl.setText(this.plugin.i18n.t("panel.previewHint"));
      this.resumeEl.empty();
      return;
    }

    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    const progress =
      maxScroll > 0
        ? Math.min(1, Math.max(0, scroller.scrollTop / maxScroll))
        : 0;

    if (this.plugin.settings.showProgress) {
      const pct = Math.round(progress * 100);
      this.percentEl.setText(pct + "%");
      this.setBarFill(pct);
    }

    this.setActive(this.findActiveIndex());
    this.renderResumeHint(progress);

    if (this.plugin.settings.rememberPosition) {
      this.scheduleMemory(progress);
    }
  }

  setActive(index) {
    if (this.activeIndex === index) return;
    const prev = this.itemEls[this.activeIndex];
    if (prev) prev.removeClass("is-active");

    this.activeIndex = index;
    const el = this.itemEls[index];
    if (el) {
      el.addClass("is-active");
      this.scrollItemIntoView(el);
      this.currentEl.setText(this.headings[index].heading);
      this.countEl.setText(
        this.plugin.i18n.t("panel.sectionCount", {
          i: index + 1,
          n: this.headings.length,
        })
      );
    } else {
      this.currentEl.setText(
        this.headings.length ? this.plugin.i18n.t("panel.atTop") : ""
      );
      this.countEl.setText(
        this.headings.length
          ? this.plugin.i18n.t("panel.sectionCountUnknown", {
              n: this.headings.length,
            })
          : ""
      );
    }
  }

  scrollItemIntoView(el) {
    const tree = this.treeEl;
    if (!tree) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < tree.scrollTop) {
      tree.scrollTop = Math.max(0, top - 8);
    } else if (bottom > tree.scrollTop + tree.clientHeight) {
      tree.scrollTop = bottom - tree.clientHeight + 8;
    }
  }

  /* ---------- 交互 ---------- */

  goTo(index) {
    const h = this.headings[index];
    const view = this.docView;
    if (!h || !view) return;

    const line = h.position.start.line;
    let ok = false;
    try {
      const mode = view.currentMode;
      if (mode && typeof mode.applyScroll === "function") {
        ok = mode.applyScroll(line) !== false;
      }
    } catch (e) {
      ok = false;
    }
    if (!ok) {
      try {
        view.previewMode.applyScroll(line);
      } catch (e) {
        /* 视图尚未就绪时静默跳过 */
      }
    }
  }

  resumeTo(progress) {
    const scroller = this.scroller;
    if (!scroller) {
      new Notice(this.plugin.i18n.t("notice.previewOnly"));
      return;
    }
    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    if (maxScroll <= 0) return;
    scroller.scrollTo({
      top: Math.round(progress * maxScroll),
      behavior: "smooth",
    });
  }

  renderResumeHint(progress) {
    const clear = () => {
      if (this.resumeKey !== null) {
        this.resumeEl.empty();
        this.resumeKey = null;
      }
    };

    if (!this.plugin.settings.rememberPosition || !this.file) return clear();

    const mem = this.plugin.getMemory(this.file.path);
    if (!mem || typeof mem.progress !== "number") return clear();
    // 离得够远才值得提示（< 5% 说明本来就在上次的位置附近）
    if (Math.abs(mem.progress - progress) < RESUME_MIN_DELTA) return clear();

    // 滚动是每帧调用的，这里只在百分比真的变化时才重建 DOM
    const key = Math.round(mem.progress * 100);
    if (key === this.resumeKey) return;
    this.resumeKey = key;

    this.resumeEl.empty();
    const btn = this.resumeEl.createSpan({
      cls: "rrs-resume-btn",
      text: this.plugin.i18n.t("panel.resumeHint", { pct: key }),
    });
    btn.addEventListener("click", () => this.resumeTo(mem.progress));
  }

  /* ---------- 位置记忆 ---------- */

  scheduleMemory(progress) {
    this.pendingProgress = progress;
    if (this.saveTimer !== null) return;
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      this.flushMemory();
    }, SAVE_DELAY_MS);
  }

  flushMemory() {
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    if (this.pendingProgress === null || !this.file) return;
    const progress = this.pendingProgress;
    this.pendingProgress = null;
    const heading = this.headings[this.activeIndex];
    this.plugin.setMemory(
      this.file.path,
      progress,
      heading ? heading.heading : ""
    );
  }
}

class ReadingRailSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    const t = (k, v) => this.plugin.i18n.t(k, v);
    containerEl.empty();
    containerEl.createEl("h3", { text: "Reading Rail" });

    new Setting(containerEl)
      .setName(t("settings.language.name"))
      .setDesc(t("settings.language.desc"))
      .addDropdown((drop) => {
        for (const opt of this.plugin.i18n.options) {
          drop.addOption(opt.id, opt.label);
        }
        drop.setValue(this.plugin.settings.language || "auto").onChange(
          async (value) => {
            this.plugin.settings.language = value;
            await this.plugin.saveAll();
            this.refreshViews();
            this.display();
          }
        );
      });

    containerEl.createDiv({ cls: "rrs-usage" }, (el) => {
      el.createEl("p", { text: t("settings.usage") });
    });

    new Setting(containerEl)
      .setName(t("settings.rail.name"))
      .setDesc(t("settings.rail.desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showRail)
          .onChange(async (value) => {
            this.plugin.settings.showRail = value;
            await this.plugin.saveAll();
            this.plugin.refreshTicks();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.position.name"))
      .setDesc(t("settings.position.desc"))
      .addDropdown((drop) =>
        drop
          .addOption("right", t("settings.position.right"))
          .addOption("left", t("settings.position.left"))
          .addOption("top", t("settings.position.top"))
          .addOption("bottom", t("settings.position.bottom"))
          .setValue(this.plugin.settings.railPosition)
          .onChange(async (value) => {
            this.plugin.settings.railPosition = value;
            await this.plugin.saveAll();
            this.plugin.refreshTicks();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.style.name"))
      .setDesc(t("settings.style.desc"))
      .addDropdown((drop) =>
        drop
          .addOption("ticks", t("settings.style.ticks"))
          .addOption("progress", t("settings.style.progress"))
          .setValue(this.plugin.settings.railStyle)
          .onChange(async (value) => {
            this.plugin.settings.railStyle = value;
            await this.plugin.saveAll();
            this.plugin.refreshTicks();
          })
      );

    containerEl.createDiv({ cls: "rrs-usage" }, (el) => {
      el.createEl("p", { text: t("settings.pages.title") });
      el.createEl("p", { text: t("settings.pages.body") });
    });

    new Setting(containerEl)
      .setName(t("settings.heads.name"))
      .setDesc(t("settings.heads.desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.headMarksOn)
          .onChange(async (value) => {
            this.plugin.settings.headMarksOn = value;
            await this.plugin.saveAll();
            this.plugin.refreshTicks();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.heads.step.name"))
      .setDesc(t("settings.heads.step.desc"))
      .addDropdown((drop) =>
        drop
          .addOption("normal", t("settings.heads.normal"))
          .addOption("strong", t("settings.heads.strong"))
          .setValue(this.plugin.settings.headMarks)
          .onChange(async (value) => {
            this.plugin.settings.headMarks = value;
            await this.plugin.saveAll();
            this.plugin.refreshTicks();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.preview.name"))
      .setDesc(t("settings.preview.desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.preview)
          .onChange(async (value) => {
            this.plugin.settings.preview = value;
            await this.plugin.saveAll();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.haptic.name"))
      .setDesc(t("settings.haptic.desc"))
      .addDropdown((drop) =>
        drop
          .addOption("off", t("settings.haptic.off"))
          .addOption("light", t("settings.haptic.light"))
          .addOption("medium", t("settings.haptic.medium"))
          .addOption("strong", t("settings.haptic.strong"))
          .setValue(this.plugin.settings.haptic)
          .onChange(async (value) => {
            this.plugin.settings.haptic = value;
            await this.plugin.saveAll();
            // 选完立刻给一次，方便判断强度合不合适（选「关」时 haptic() 自己会跳过）
            this.plugin.haptic();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.level.name"))
      .setDesc(t("settings.level.desc"))
      .addDropdown((drop) =>
        drop
          .addOption("2", t("settings.level.opt2"))
          .addOption("3", t("settings.level.opt3"))
          .addOption("4", t("settings.level.opt4"))
          .setValue(String(this.plugin.settings.maxLevel))
          .onChange(async (value) => {
            this.plugin.settings.maxLevel = Number(value);
            await this.plugin.saveAll();
            this.refreshViews();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.progress.name"))
      .setDesc(t("settings.progress.desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showProgress)
          .onChange(async (value) => {
            this.plugin.settings.showProgress = value;
            await this.plugin.saveAll();
            this.refreshViews();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.memory.name"))
      .setDesc(t("settings.memory.desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.rememberPosition)
          .onChange(async (value) => {
            this.plugin.settings.rememberPosition = value;
            await this.plugin.saveAll();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.immersive.name"))
      .setDesc(t("settings.immersive.desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.immersive)
          .onChange(async (value) => {
            this.plugin.settings.immersive = value;
            await this.plugin.saveAll();
            this.plugin.applyImmersive();
          })
      );

    new Setting(containerEl)
      .setName(t("settings.fade.name"))
      .setDesc(t("settings.fade.desc"))
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.ticksReadFade)
          .onChange(async (value) => {
            this.plugin.settings.ticksReadFade = value;
            await this.plugin.saveAll();
            // 关掉时要把已加上的 is-read 全部清掉，否则残留在 DOM 上
            if (!value) {
              const base = this.ticksBaseEl;
              if (base) {
                for (const tk of base.children) tk.classList.remove("is-read");
              }
            } else {
              this.updateTicks();
            }
          })
      );

    new Setting(containerEl)
      .setName(t("settings.reset.name"))
      .setDesc(t("settings.reset.desc"))
      .addButton((b) =>
        b.setButtonText(t("common.reset")).onClick(async () => {
          // 语言是「这一页本身」的偏好，恢复默认时刻意保留，
          // 否则中文用户点一下按钮界面就变成英文了。
          const keepLang = this.plugin.settings.language;
          this.plugin.settings = Object.assign({}, DEFAULTS, {
            language: keepLang,
          });
          await this.plugin.saveAll();
          this.refreshViews();
          new Notice(t("common.reset.done"));
          this.display();
        })
      );

    this.renderFooter(containerEl, t);
  }

  /** 版本 + 仓库 + 赞助。四个插件共用同一套结构与文案。 */
  renderFooter(containerEl, t) {
    const wrap = containerEl.createDiv({ cls: "rrs-about" });

    const meta = wrap.createDiv({ cls: "rrs-about-meta" });
    meta.createSpan({
      text: `${t("meta.version")} ${this.plugin.manifest.version}`,
    });
    meta.createSpan({ cls: "rrs-about-sep", text: "·" });
    const repo = meta.createEl("a", {
      text: this.plugin.manifest.id,
      href: `https://github.com/yunmin311/${this.plugin.manifest.id}-obsidian`,
    });
    repo.setAttr("target", "_blank");
    repo.setAttr("rel", "noopener");

    renderSponsor(wrap, t);
  }

  refreshViews() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
    for (const leaf of leaves) {
      if (leaf.view && typeof leaf.view.refresh === "function") {
        leaf.view.refresh();
      }
    }
  }
}

class ReadingRailSidebarPlugin extends Plugin {
  async onload() {
    const saved = (await this.loadData()) || {};
    this.settings = Object.assign({}, DEFAULTS, saved.settings || {});
    this.memory = saved.memory || {};

    bindI18n(this);
    const t = (k, v) => this.i18n.t(k, v);

    this.registerView(VIEW_TYPE, (leaf) => new ReadingRailView(leaf, this));

    this.setupTicks();

    this.addRibbonIcon(RIBBON_ICON, t("command.open"), () => {
      this.activateView();
    });

    this.addCommand({
      id: "open-rail-panel",
      name: t("command.open"),
      callback: () => this.activateView(),
    });

    this.addCommand({
      id: "toggle-rail-panel",
      name: t("command.toggle"),
      callback: () => this.toggleView(),
    });

    this.addCommand({
      id: "resume-last-position",
      name: t("command.resume"),
      callback: () => this.resumeActiveFile(),
    });

    this.addCommand({
      id: "toggle-obsidian-chrome",
      name: t("command.chrome"),
      callback: () => this.toggleChrome(),
    });

    this.addSettingTab(new ReadingRailSettingTab(this.app, this));
    this.setupImmersive();
  }

  onunload() {
    this.teardownTicks();
    this.teardownImmersive();
    // 插件被禁用时把面板一并收掉，避免留下一个渲染不出来的空 leaf。
    // 面板位置由 workspace 自己记；重新启用后从 ribbon / 命令再打开即可。
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
  }

  async saveAll() {
    await this.saveData({ settings: this.settings, memory: this.memory });
  }

  getMemory(path) {
    return this.memory[path] || null;
  }

  setMemory(path, progress, heading) {
    this.memory[path] = {
      progress,
      heading: heading || "",
      updatedAt: Date.now(),
    };

    const keys = Object.keys(this.memory);
    if (keys.length > MEMORY_LIMIT) {
      keys.sort(
        (a, b) =>
          ((this.memory[a] && this.memory[a].updatedAt) || 0) -
          ((this.memory[b] && this.memory[b].updatedAt) || 0)
      );
      for (const key of keys.slice(0, keys.length - MEMORY_LIMIT)) {
        delete this.memory[key];
      }
    }
    this.saveAll();
  }

  async activateView() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (!leaf) {
        new Notice(this.i18n.t("notice.noRightLeaf"));
        return;
      }
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    workspace.revealLeaf(leaf);
  }

  toggleView() {
    const leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (leaf) {
      leaf.detach();
    } else {
      this.activateView();
    }
  }

  async resumeActiveFile() {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    const file = view ? view.file : this.app.workspace.getActiveFile();
    if (!file || !file.path) {
      new Notice(this.i18n.t("notice.noNote"));
      return;
    }
    const mem = this.getMemory(file.path);
    if (!mem || typeof mem.progress !== "number") {
      new Notice(this.i18n.t("notice.noMemory"));
      return;
    }

    await this.activateView();

    const leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
    const rail = leaf && leaf.view;
    if (rail && typeof rail.resumeTo === "function") {
      // 面板可能是刚创建的，等它走完 onOpen 与首次定位再跳
      window.setTimeout(() => rail.resumeTo(mem.progress), 120);
    } else {
      new Notice(
        this.i18n.t("notice.lastRead", { pct: Math.round(mem.progress * 100) })
      );
    }
  }

  /* ---------- 正文边缘的轨道 ----------
     轨道挂在正文容器 .view-content 上（不是 view.containerEl —— 后者包含顶部的
     文件名与编辑/阅读切换按钮，浮层压上去会连点都点不到）。

     两个维度都由设置决定：
       · 位置 railPosition：right / left（竖排）、top / bottom（横排）；
       · 形状 railStyle：ticks（长度反映文本密度的刻度）或 progress
         （填充式进度条，中间显示估算页码）。
     原生滚动条由 styles.css 隐掉，这条轨道就是它的替代品。

     手势：
       · 轻点：跳到该处；
       · 按住拖动：连续定位（scrub）；
       · 长按（约 0.4s）不动：进入预览，气泡显示该处的部分标题，拖动时只换标题
         不滚正文，松手才跳过去。每次跨过一部分，给一次轻微触感反馈。 */

  /** 横排（上/下）还是竖排（左/右） */
  get railHorizontal() {
    return (
      this.settings.railPosition === "top" ||
      this.settings.railPosition === "bottom"
    );
  }

  setupTicks() {
    this.app.workspace.onLayoutReady(() => this.refreshTicks());
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", () => this.refreshTicks())
    );
    this.registerEvent(
      this.app.workspace.on("layout-change", () => this.refreshTicks())
    );
    // 窗口尺寸 / 横竖屏切换 / 分屏拖动：刻度根数和页码都依赖可用高度，必须重算
    this.registerDomEvent(window, "resize", () => this.refreshTicks());
    // Obsidian may change a Markdown view's mode without changing the active leaf.
    // Compare only the active view/mode here; do not repaint on every interval.
    this.registerInterval(window.setInterval(() => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (view && (view !== this.ticksView || view.getMode() !== this.ticksMode)) {
        this.refreshTicks();
      }
    }, 500));
  }

  /** 找到当前 Markdown 视图与它的 scroller，必要时重挂轨道 */
  refreshTicks() {
    // 独立开关：整条轨道关掉时，什么都不挂
    if (!this.settings.showRail) return this.teardownTicks();

    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view || !view.containerEl) return this.teardownTicks();

    // 关键：挂在 .view-content 上，而不是 view.containerEl。
    // containerEl 里包含着顶部的 view-header（文件名 + 编辑/阅读切换按钮），
    // 浮层挂在它上面，一旦位置算不准就会盖住那排按钮、连点都点不到。
    // .view-content 是纯正文容器，边界干净。找不到就干脆不挂。
    const host = view.containerEl.querySelector(".view-content");
    if (!host) return this.teardownTicks();

    let scroller = null;
    try {
      if (view.getMode && view.getMode() === "preview") {
        const preview = view.previewMode && view.previewMode.containerEl;
        scroller = preview && (preview.matches(".markdown-preview-view")
          ? preview : preview.querySelector(".markdown-preview-view"));
        if (!scroller) scroller = view.containerEl.querySelector(".markdown-preview-view");
      } else {
        scroller = view.containerEl.querySelector(".cm-scroller");
      }
    } catch (e) {
      scroller = null;
    }
    if (!scroller) return this.teardownTicks();

    this.ticksFilePath = view.file ? view.file.path : "";

    // 同一视图 + 同一 scroller + 同一外观：只重算尺寸与位置，不重建 DOM
    const same =
      this.ticksHost === host &&
      this.ticksScroller === scroller &&
      this.ticksPosition === this.settings.railPosition &&
      this.ticksStyle === this.settings.railStyle &&
      this.ticksHeadMarks === this.settings.headMarks;
    if (same) {
      this.paintTicks();
      this.updateTicks();
      return;
    }

    this.teardownTicks();
    this.ticksHost = host;
    this.ticksScroller = scroller;
    this.ticksView = view;
    this.ticksMode = view.getMode && view.getMode();
    this.ticksPosition = this.settings.railPosition;
    this.ticksStyle = this.settings.railStyle;
    this.ticksHeadMarks = this.settings.headMarks;

    const el = createDiv();
    // 位置与形状直接写进 className：样式表里 .rrs-ticks--right / --style-progress
    // 这些类名就是全部几何定义的入口，JS 只负责选一个。
    el.className =
      "rrs-ticks rrs-ticks--" +
      this.ticksPosition +
      " rrs-ticks--style-" +
      this.ticksStyle +
      " rrs-ticks--heads-" +
      (this.settings.headMarks === "strong" ? "strong" : "normal");
    host.appendChild(el);
    this.ticksEl = el;
    // 位置也挂到正文容器上：外部主题 / 自定义片段想针对某一种摆法改样式时
    // 有个钩子可用（插件自己的样式只认 .rrs-ticks--* 那两个类）。
    host.classList.remove(
      "rrs-host--right", "rrs-host--left", "rrs-host--top", "rrs-host--bottom"
    );
    host.classList.add("rrs-host--" + this.ticksPosition);

    // 长按预览的标题气泡挂在正文容器上（不是轨道上）：轨道只有二十来像素宽，
    // 气泡要能伸到正文上方，挂在窄容器里会被自己的边界困住。
    const tip = createDiv();
    tip.className = "rrs-ticks__tip";
    tip.style.display = "none";
    host.appendChild(tip);
    this.ticksTipEl = tip;

    this.attachTicksDrag();
    this.buildRailChildren();

    this.ticksOnScroll = () => {
      if (this.ticksFrame !== null) return;
      this.ticksFrame = window.requestAnimationFrame(() => {
        this.ticksFrame = null;
        this.updateTicks();
      });
    };
    scroller.addEventListener("scroll", this.ticksOnScroll, { passive: true });

    this.paintTicks();
    this.updateTicks();
  }

  /** 按当前形状重建轨道内部结构（切换形状、根数变化、重新挂载时调用） */
  buildRailChildren() {
    const el = this.ticksEl;
    if (!el) return;

    el.empty();
    this.ticksBaseEl = null;
    this.ticksHeadEl = null;
    this.ticksNowEl = null;
    this.ticksFillEl = null;
    this.ticksPageEl = null;
    this.ticksCount = 0;
    this.ticksPageText = null;

    if (this.ticksStyle === "progress") {
      // 进度条：一条轨道 + 填充 + 页码。页码写在条里，不另占地方。
      const track = el.createDiv({ cls: "rrs-ticks__track" });
      this.ticksFillEl = track.createDiv({ cls: "rrs-ticks__fill" });
      this.ticksPageEl = track.createDiv({ cls: "rrs-ticks__page" });
    } else {
      const horizontal = this.railHorizontal;
      const len = (horizontal ? el.clientWidth : el.clientHeight) || 0;
      // 每约 16px 一根（原 24px，qy 要求根数 ×1.5）
      const count = Math.max(24, Math.min(120, Math.round(len / 16) || 24));
      const base = el.createDiv({ cls: "rrs-ticks__base" });
      for (let i = 0; i < count; i++) {
        base.createDiv({ cls: "rrs-ticks__tick" });
      }
      this.ticksBaseEl = base;
      this.ticksNowEl = el.createDiv({ cls: "rrs-ticks__now" });
      this.ticksCount = count;
    }

    // 标题刻度：两种形状都有，位置按标题在文中的百分比落点。
    // 长度与浓度由层级决定（H1 最长最实，越深越短越淡），级差由设置里的
    // headMarks 决定（styles.css 的 .rrs-ticks--heads-* 只改长度与浓度）。
    this.ticksHeadEl = el.createDiv({ cls: "rrs-ticks__heads" });

    // 长按预览时标出指针所在位置的细线
    const ghost = el.createDiv({ cls: "rrs-ticks__ghost" });
    ghost.style.display = "none";
    this.ticksGhostEl = ghost;
  }

  /** 铺轨道：形状是刻度时算密度；两种形状都要算标题落点（预览要用） */
  paintTicks() {
    const el = this.ticksEl;
    if (!el) return;

    if (this.ticksStyle === "progress") {
      if (!this.ticksFillEl) this.buildRailChildren();
    } else {
      const horizontal = this.railHorizontal;
      const len = (horizontal ? el.clientWidth : el.clientHeight) || 0;
      const count = Math.max(24, Math.min(120, Math.round(len / 16) || 24));
      if (!this.ticksBaseEl || count !== this.ticksCount) {
        this.buildRailChildren();
      }
    }

    this.paintDensity();
    this.paintHeads();
  }

  /**
   * 按「该处的文本密度」给每根刻度定长 —— 内容密的地方长、稀的地方短，
   * 效果类似视频进度条底下那条峰值曲线，但仍以刻度的形式呈现。
   * 竖排时长度是宽度，横排时长度是高度（见 setTickExtent）。
   */
  paintDensity() {
    const base = this.ticksBaseEl;
    if (!base) return;
    const ticks = base.children;
    const count = ticks.length;
    if (!count) return;

    const raw = this.computeDensity(count);
    if (!raw) return;

    // 平滑：原始统计是「一格一值」的阶梯，相邻两格可能差好几倍，直接画出来
    // 就是 qy 说的「拔地而起、没有过渡」。用高斯核卷一下，得到宽缓的峰谷 ——
    // 就是视频播放器进度条底下那条热度曲线的形状。核宽跟着刻度根数走：
    // 刻度越密，峰也要越宽，否则会碎成锯齿（试过固定 3 点均值，密了还是锯齿）。
    const sums = this.smoothDensity(raw, Math.max(1.2, count / 22));

    // p8 / p92 保留同一篇内部的峰谷；再混入固定密度标尺，
    // 避免整篇都稀疏和整篇都密集时被各自归一化成同样的长度。
    const sorted = sums.slice().sort((a, b) => a - b);
    const lo = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.08))];
    const hi = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.92))];
    const span = hi - lo || 1;

    // 最短的那档（MIN_EXTENT）不动，只把「超出最短的部分」整体压短 ——
    // 压的是幅度（26px → 20px），不是等比缩放整根，所以最长档从 34 收到 28。
    const MIN_EXTENT = 8; // 最稀处（保持不变）
    const MAX_EXTENT = 28; // 最密处（原 34，qy 要求整体缩短）

    for (let i = 0; i < count; i++) {
      const local = Math.max(0, Math.min(1, (sums[i] - lo) / span));
      const absolute = 1 - Math.exp(-Math.max(0, sums[i]) / 5);
      let t = 0.45 * local + 0.55 * absolute;
      // gamma 0.85：把中段略微抬高。1.0 时矮处几乎全平看不出起伏，
      // 试过 0.6 又会让大片刻度顶到最长，反而糊成一片。
      t = Math.pow(t, 0.85);
      this.setTickExtent(ticks[i], MIN_EXTENT + t * (MAX_EXTENT - MIN_EXTENT));
    }
  }

  /** 刻度的长度：竖排改宽度，横排改高度 */
  setTickExtent(tick, px) {
    const value = px.toFixed(1) + "px";
    if (this.railHorizontal) tick.style.height = value;
    else tick.style.width = value;
  }

  /**
   * 高斯平滑：把阶梯状的原始密度磨成有起伏的峰谷。
   * 半径取 2.5σ（覆盖 98.7% 权重）；边缘用钳位取值，
   * 否则首尾会被"没有数据"拉成向下的斜坡。
   */
  smoothDensity(arr, sigma) {
    const n = arr.length;
    if (!n) return arr;

    const radius = Math.max(
      1,
      Math.min(Math.floor(n / 2), Math.round(sigma * 2.5))
    );
    const kernel = new Array(radius * 2 + 1);
    let ksum = 0;
    for (let k = -radius; k <= radius; k++) {
      const w = Math.exp(-(k * k) / (2 * sigma * sigma));
      kernel[k + radius] = w;
      ksum += w;
    }

    const out = new Array(n);
    for (let i = 0; i < n; i++) {
      let acc = 0;
      for (let k = -radius; k <= radius; k++) {
        let j = i + k;
        if (j < 0) j = 0;
        else if (j > n - 1) j = n - 1;
        acc += arr[j] * kernel[k + radius];
      }
      out[i] = acc / ksum;
    }
    return out;
  }

  /**
   * 统计文档沿纵向的文本密度。
   * 做法：取正文的每个顶层块（段落 / 标题 / 列表 / 引用…），把它的字符数均摊到
   * 它纵向覆盖到的那些刻度位置上，累加得到一条密度曲线。
   */
  computeDensity(count) {
    const scroller = this.ticksScroller;
    if (!scroller || !count) return null;

    const total = scroller.scrollHeight || 1;

    // layout-change 会高频触发，而这里要逐个块量 getBoundingClientRect
    // （长文上千次）。按「文件 + 文档高度 + 刻度根数」缓存：没变就直接复用
    // 上一条曲线，不然每次重绘都重测一遍会明显卡顿。
    const key = (this.ticksFilePath || "") + ":" + total + ":" + count;
    if (this.densityKey === key && this.densityCache) return this.densityCache;

    const scrollerTop = scroller.getBoundingClientRect().top;
    const scrollTop = scroller.scrollTop;
    const sums = new Array(count).fill(0);

    // 阅读模式：顶层块（段落/标题/列表/引用…）；实时预览没有 sizer，退回按行统计
    let blocks = scroller.querySelectorAll(".markdown-preview-sizer > *");
    if (!blocks.length) blocks = scroller.querySelectorAll(".cm-line");

    for (const el of blocks) {
      const chars = String(el.textContent || "").trim().length;
      if (!chars) continue;
      // 权重取字数的平方根，不是字数本身：一个超长的代码块 / 表格按原值计入的话，
      // 会独吞整条曲线的动态范围（尾部实测出现 12px 的陡跳，又是「拔地而起」）。
      // 开方后离群块仍然是峰，但周围刻度不会被压成一片平地 ——
      // 同一份样本实测：最大相邻跳变 8.3px → 6.1px，长度档位反而多了一档。
      const len = Math.sqrt(chars);

      const rect = el.getBoundingClientRect();
      const top = rect.top - scrollerTop + scrollTop;
      const h = rect.height || 1;

      let i0 = Math.floor((top / total) * count);
      let i1 = Math.floor(((top + h) / total) * count);
      i0 = Math.max(0, Math.min(count - 1, i0));
      i1 = Math.max(0, Math.min(count - 1, i1));
      if (i1 < i0) i1 = i0;

      const share = len / (i1 - i0 + 1);
      for (let i = i0; i <= i1; i++) sums[i] += share;
    }

    // 一个块都没量到（阅读视图还没渲染完）时不要缓存，
    // 否则这条全 0 的"平线"会被当成有效结果一直用下去。
    if (!blocks.length) return sums;

    this.densityKey = key;
    this.densityCache = sums;
    return sums;
  }

  /**
   * 标题落点：取正文里的全部 h1–h6，按它们在文档中的像素位置换算成百分比，
   * 同时记下标题文字 —— 长按预览就是靠这份表把「指针在哪」翻成「哪一部分」。
   */
  paintHeads() {
    const scroller = this.ticksScroller;
    if (!scroller) return;

    const total = scroller.scrollHeight || 1;
    const scrollerTop = scroller.getBoundingClientRect().top;
    const scrollTop = scroller.scrollTop;
    const heads = this.collectHeadingEls(scroller);

    // 标题刻度用的就是设置页里已有的「标题层级」（maxLevel），不另开一个深度设置：
    // 面板列到哪一级，轨道上的刻度就画到哪一级，两处永远是同一套标题。
    const maxLevel = this.settings.maxLevel || 3;
    const items = [];
    for (const node of heads) {
      const level = Number(String(node.tagName).slice(1)) || 2;
      if (level < 2 || level > maxLevel) continue;
      const offset = node.getBoundingClientRect().top - scrollerTop + scrollTop;
      const p = Math.min(1, Math.max(0, offset / total));
      items.push({
        p,
        level,
        title: String(node.textContent || "").trim(),
      });
    }
    this.ticksHeadingItems = items;

    this.ticksHeadings = items.map((item) => item.p);

    const box = this.ticksHeadEl;
    if (box) {
      box.empty();
      if (this.settings.headMarksOn) {
        for (const item of items) {
          const tick = box.createDiv({ cls: "rrs-ticks__head" });
          tick.dataset.level = String(Math.min(item.level, 4));
          if (this.railHorizontal) tick.style.left = item.p * 100 + "%";
          else tick.style.top = item.p * 100 + "%";
        }
      }
    }

    // 阅读视图的正文是异步渲染的：首次挂载时可能一个标题都还没进 DOM。
    // 这时延迟再算一次，否则预览会一直查不到标题，而且不会自己恢复。
    if (!items.length && !this.ticksHeadRetry) {
      this.ticksHeadRetry = true;
      window.setTimeout(() => {
        this.ticksHeadRetry = false;
        if (this.ticksEl) this.paintHeads();
      }, 400);
    }
  }

  /**
   * 收集正文里的标题元素。主路径是 h1–h6，再兜一层带 data-heading 的元素
   * （Obsidian 的标题都带这个属性），但只认标签名确实是 H1–H6 的，
   * 免得把别的 data-heading 元素也算进来。
   */
  collectHeadingEls(scroller) {
    const out = [];
    const seen = new Set();
    const nodes = scroller.querySelectorAll(
      "h1, h2, h3, h4, h5, h6, [data-heading]"
    );
    for (const node of nodes) {
      if (seen.has(node)) continue;
      seen.add(node);
      const tag = String(node.tagName || "").toUpperCase();
      if (!/^H[1-6]$/.test(tag)) continue;
      out.push(node);
    }
    return out;
  }

  /**
   * 估算页码。Obsidian 没有分页，所以这里把「一屏」当成一页：
   *   总页数 = 正文总高 ÷ 可见高度（向上取整）
   *   当前页 = 已滚动高度 ÷ 可见高度 + 1
   * 全部取实时布局值，窗口尺寸、字号、正文一改就自然跟着变。
   */
  pageInfo(scroller) {
    const height = scroller.clientHeight || 1;
    const totalHeight = scroller.scrollHeight || height;
    const total = Math.max(1, Math.ceil(totalHeight / height));
    const cur = Math.min(
      total,
      Math.max(1, Math.floor(scroller.scrollTop / height) + 1)
    );
    return { cur, total };
  }

  /**
   * 滚动时更新四样东西：
   *   ① 当前位置的高亮杠（进度条形状下是填充长度）
   *   ② 基础刻度的「读过」状态（缩短 + 变淡）—— 由 ticksReadFade 控制，默认关
   *   ③ 当前所在标题那一杠的高亮
   *   ④ 进度条里的页码
   */
  updateTicks() {
    const scroller = this.ticksScroller;
    if (!scroller) return;

    const max = scroller.scrollHeight - scroller.clientHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0;
    const horizontal = this.railHorizontal;

    const now = this.ticksNowEl;
    if (now) {
      if (horizontal) now.style.left = p * 100 + "%";
      else now.style.top = p * 100 + "%";
    }

    const base = this.ticksBaseEl;
    // ⚠️ 这里是**插件类**的方法，this 就是插件实例 ——
    // 不能再写 this.plugin.settings（那是 View / SettingTab 里的写法），
    // 会抛 "Cannot read properties of undefined (reading 'settings')"。
    if (base && this.settings.ticksReadFade) {
      const ticks = base.children;
      const last = ticks.length - 1;
      for (let i = 0; i < ticks.length; i++) {
        const at = last > 0 ? i / last : 0;
        ticks[i].classList.toggle("is-read", at < p - 0.005);
      }
    }

    if (this.ticksStyle === "progress") {
      if (this.ticksFillEl) {
        if (horizontal) this.ticksFillEl.style.width = p * 100 + "%";
        else this.ticksFillEl.style.height = p * 100 + "%";
      }
      this.updatePageLabel(scroller);
    }

    this.updateActiveHead(p);
  }

  /** 进度条中间的「当前页 / 总页数」 */
  updatePageLabel(scroller) {
    const el = this.ticksPageEl;
    if (!el) return;
    const info = this.pageInfo(scroller);
    const text = info.cur + " / " + info.total;
    if (text !== this.ticksPageText) {
      this.ticksPageText = text;
      el.setText(text);
    }
  }

  /** 当前所在的那个标题，让对应的刻度亮起来 */
  updateActiveHead(p) {
    const box = this.ticksHeadEl;
    const positions = this.ticksHeadings;
    if (!box || !positions) return;

    let idx = -1;
    for (let i = 0; i < positions.length; i++) {
      if (positions[i] <= p + 0.001) idx = i;
      else break;
    }

    const nodes = box.children;
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].classList.toggle("is-active", i === idx);
    }
  }

  /* ---------- 手势 ----------
     轻点 = 跳到该处；按住拖动 = 连续定位；
     长按（LONG_PRESS_MS）不动 = 进入预览：气泡显示该处的部分标题，拖动只换标题，
     松手才跳。移动超过 DRAG_SLOP 就算拖动，取消长按。 */

  attachTicksDrag() {
    const el = this.ticksEl;
    if (!el) return;

    const reset = () => {
      if (this.ticksLongTimer) {
        window.clearTimeout(this.ticksLongTimer);
        this.ticksLongTimer = null;
      }
      this.ticksPress = null;
      this.ticksDragging = false;
      this.ticksPreviewing = false;
      el.classList.remove("is-dragging");
      el.classList.remove("is-previewing");
      this.hidePreview();
    };
    this.ticksResetPress = reset;

    this.ticksOnDown = (ev) => {
      if (ev.button !== 0) return;
      if (!this.ticksScroller) return;
      ev.preventDefault();
      ev.stopPropagation();
      try {
        el.setPointerCapture(ev.pointerId);
      } catch (e) {
        /* 指针捕获失败也不影响后续 move */
      }
      const p = this.ticksPointToProgress(ev.clientX, ev.clientY);
      // 原行为原样保留：按下即定位（所以「点击跳转」也一并包含了），
      // 拖动时后续 move 继续跟手。长按只是叠在上面的第二层手势。
      this.scrollToProgress(p);
      this.ticksPress = {
        id: ev.pointerId,
        x: ev.clientX,
        y: ev.clientY,
        p,
        moved: false,
      };
      this.ticksDragging = false;
      this.ticksPreviewing = false;
      this.ticksLastSection = -1;

      if (!this.settings.preview) return;

      // 长按计时：到点时如果还按着、也没移动，就进预览
      this.ticksLongTimer = window.setTimeout(() => {
        this.ticksLongTimer = null;
        const press = this.ticksPress;
        if (!press || press.moved) return;
        this.ticksPreviewing = true;
        el.classList.add("is-previewing");
        this.showPreview(press.p, press.x, press.y);
        this.haptic();
      }, LONG_PRESS_MS);
    };

    this.ticksOnMove = (ev) => {
      const press = this.ticksPress;
      if (!press || ev.pointerId !== press.id) return;

      if (!this.ticksPreviewing && !this.ticksDragging) {
        const dx = ev.clientX - press.x;
        const dy = ev.clientY - press.y;
        if (Math.abs(dx) + Math.abs(dy) < DRAG_SLOP) return;
        press.moved = true;
        if (this.ticksLongTimer) {
          window.clearTimeout(this.ticksLongTimer);
          this.ticksLongTimer = null;
        }
        this.ticksDragging = true;
        el.classList.add("is-dragging");
      }

      ev.preventDefault();
      const p = this.ticksPointToProgress(ev.clientX, ev.clientY);
      press.p = p;

      if (this.ticksPreviewing) this.showPreview(p, ev.clientX, ev.clientY);
      else this.scrollToProgress(p);

      this.hapticOnSection(p);
    };

    this.ticksOnUp = (ev) => {
      const press = this.ticksPress;
      if (!press || ev.pointerId !== press.id) return;

      const cancelled = ev.type === "pointercancel";
      // 轻点 / 拖动在按下和 move 里已经定位过了，只有长按预览是「松手才跳」
      const shouldJump = !cancelled && this.ticksPreviewing;
      const target = press.p;

      try {
        el.releasePointerCapture(ev.pointerId);
      } catch (e) {
        /* 忽略 */
      }
      reset();

      // 长按预览：松手才跳；轻点：也跳；拖动：移动时已经跳过了
      if (shouldJump) this.scrollToProgress(target);
    };

    el.addEventListener("pointerdown", this.ticksOnDown);
    el.addEventListener("pointermove", this.ticksOnMove);
    el.addEventListener("pointerup", this.ticksOnUp);
    el.addEventListener("pointercancel", this.ticksOnUp);
    // 安卓长按会弹系统菜单，会把我们的长按手势顶掉
    this.ticksOnContext = (ev) => ev.preventDefault();
    el.addEventListener("contextmenu", this.ticksOnContext);
  }

  /** 把指针位置换算成 0–1 的进度（竖排看 Y，横排看 X） */
  ticksPointToProgress(clientX, clientY) {
    const el = this.ticksEl;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const horizontal = this.railHorizontal;
    const size = horizontal ? rect.width : rect.height;
    if (!size) return 0;
    const raw = horizontal
      ? (clientX - rect.left) / size
      : (clientY - rect.top) / size;
    return Math.min(1, Math.max(0, raw));
  }

  /** 跳到指定进度（拖动时不做平滑动画，保证跟手） */
  scrollToProgress(p) {
    const scroller = this.ticksScroller;
    if (!scroller) return;
    const max = scroller.scrollHeight - scroller.clientHeight;
    if (max <= 0) return;
    scroller.scrollTop = Math.round(p * max);
  }

  /** 这个进度落在第几个标题（-1 = 第一个标题之前） */
  sectionIndexAt(p) {
    const items = this.ticksHeadingItems || [];
    let idx = -1;
    for (let i = 0; i < items.length; i++) {
      if (items[i].p <= p + 0.001) idx = i;
      else break;
    }
    return idx;
  }

  /** 跨过一部分就给一次触感反馈（桌面端没有振动，见 haptic 的兜底） */
  hapticOnSection(p) {
    const idx = this.sectionIndexAt(p);
    if (idx === this.ticksLastSection) return;
    this.ticksLastSection = idx;
    this.haptic();
  }

  /**
   * 轻微触感反馈。
   * Android 的 WebView 只有在应用本身申请了 VIBRATE 权限时 navigator.vibrate 才有效，
   * 桌面 Electron 没有这个 API —— 两种情况都静默失败，所以这里一定配一个看得见的
   * 兜底：轨道内容闪一下（styles.css 的 .is-step）。
   */
  haptic() {
    const ms = HAPTIC_LEVELS[this.settings.haptic] || 0;
    // 设置里选「关」就什么反馈都不做 —— 不振动，也不闪光
    if (!ms) return;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch (e) {
      /* 没有振动能力时忽略 */
    }
    const el = this.ticksEl;
    if (!el) return;
    el.classList.add("is-step");
    window.setTimeout(() => {
      if (this.ticksEl) this.ticksEl.classList.remove("is-step");
    }, 140);
  }

  /** 长按预览：定位线 + 标题气泡（没有标题就显示页码） */
  showPreview(p, clientX, clientY) {
    const host = this.ticksHost;
    const rail = this.ticksEl;
    const tip = this.ticksTipEl;
    if (!host || !rail || !tip) return;

    const scroller = this.ticksScroller;
    const info = scroller ? this.pageInfo(scroller) : null;
    const idx = this.sectionIndexAt(p);
    const item = idx >= 0 ? (this.ticksHeadingItems || [])[idx] : null;
    const title = item && item.title ? item.title : "";
    const pageText = info ? info.cur + " / " + info.total : "";

    const ghost = this.ticksGhostEl;
    if (ghost) {
      ghost.style.display = "";
      if (this.railHorizontal) ghost.style.left = p * 100 + "%";
      else ghost.style.top = p * 100 + "%";
    }

    const text = title || pageText;
    if (tip.textContent !== text) tip.setText(text);
    tip.style.display = "";

    // 摆位：贴着轨道，且不越出正文容器
    const hostRect = host.getBoundingClientRect();
    const railRect = rail.getBoundingClientRect();
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const pad = 8;
    let left;
    let top;

    if (this.railHorizontal) {
      left = clientX - hostRect.left - tw / 2;
      top =
        this.settings.railPosition === "top"
          ? railRect.bottom - hostRect.top + pad
          : railRect.top - hostRect.top - th - pad;
    } else {
      left =
        this.settings.railPosition === "right"
          ? railRect.left - hostRect.left - tw - pad
          : railRect.right - hostRect.left + pad;
      top = clientY - hostRect.top - th / 2;
    }

    const maxLeft = hostRect.width - tw - 4;
    const maxTop = hostRect.height - th - 4;
    left = Math.max(4, Math.min(Math.max(4, maxLeft), left));
    top = Math.max(4, Math.min(Math.max(4, maxTop), top));
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }

  hidePreview() {
    if (this.ticksTipEl) this.ticksTipEl.style.display = "none";
    if (this.ticksGhostEl) this.ticksGhostEl.style.display = "none";
  }

  /* ---------- 沉浸阅读 ----------
     藏掉 Obsidian 自己的界面：底部状态栏、手机底栏按钮、笔记头部（含 ⋮ 菜单）。
     三条硬规矩：
       ① 一律用 opacity / transform 隐藏，绝不用 display:none —— 布局不动，
          文字不会因为界面出现或消失而挪位；
       ② 藏起来之后，点一下正文任意位置界面就回来，所以 ⋮ 菜单永远够得着；
       ③ 命令面板里还有一条「显示 Obsidian 界面」，任何时候都能开回来。
     只在阅读视图里生效：编辑时要靠头部和工具栏，藏了没法写。 */

  setupImmersive() {
    this.registerEvent(
      this.app.workspace.on("layout-change", () => this.applyImmersive())
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", () => this.applyImmersive())
    );
    this.applyImmersive();
  }

  /** 把沉浸状态同步到 body 上；只有当前是 Markdown 笔记时才生效 */
  applyImmersive() {
    const body = document.body;
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    const on = !!this.settings.immersive && !!view;
    body.classList.toggle("rrs-immersive", on);
    if (!on) body.classList.remove("rrs-chrome-hidden");
    this.attachImmersiveTap(view);
  }

  /** 点正文 = 显示 / 收起界面（点链接、点标签不触发） */
  attachImmersiveTap(view) {
    const scroller =
      view && view.containerEl
        ? view.containerEl.querySelector(".markdown-preview-view") ||
          view.containerEl.querySelector(".cm-scroller")
        : null;

    if (scroller !== this.immersiveScroller) {
      if (this.immersiveScroller && this.immersiveOnTap) {
        this.immersiveScroller.removeEventListener(
          "pointerup",
          this.immersiveOnTap
        );
      }
      this.immersiveScroller = scroller;
      this.immersiveOnTap = null;
      if (scroller) {
        this.immersiveOnTap = (ev) => {
          if (!this.settings.immersive) return;
          const target = ev.target;
          if (
            target &&
            target.closest &&
            target.closest("a, .internal-link, .external-link, .tag, .footnote-ref")
          ) {
            return;
          }
          this.toggleChrome();
        };
        scroller.addEventListener("pointerup", this.immersiveOnTap);
      }
    }
  }

  /** 显示 / 收起 Obsidian 的界面（命令面板里也挂着这一条，随时能救回来） */
  toggleChrome() {
    document.body.classList.toggle("rrs-chrome-hidden");
  }

  teardownImmersive() {
    if (this.immersiveScroller && this.immersiveOnTap) {
      this.immersiveScroller.removeEventListener(
        "pointerup",
        this.immersiveOnTap
      );
    }
    this.immersiveScroller = null;
    this.immersiveOnTap = null;
    document.body.classList.remove("rrs-immersive");
    document.body.classList.remove("rrs-chrome-hidden");
  }

  teardownTicks() {
    if (this.ticksScroller && this.ticksOnScroll) {
      this.ticksScroller.removeEventListener("scroll", this.ticksOnScroll);
    }
    if (this.ticksResetPress) this.ticksResetPress();
    // 轨道元素被移除后，挂在它身上的 pointer 监听会自然失效，这里只复位状态
    this.ticksDragging = false;
    this.ticksPreviewing = false;
    this.ticksOnDown = null;
    this.ticksOnMove = null;
    this.ticksOnUp = null;
    this.ticksOnContext = null;
    this.ticksResetPress = null;
    if (this.ticksFrame !== null) {
      window.cancelAnimationFrame(this.ticksFrame);
      this.ticksFrame = null;
    }
    if (this.ticksEl && this.ticksEl.parentNode) {
      this.ticksEl.parentNode.removeChild(this.ticksEl);
    }
    if (this.ticksTipEl && this.ticksTipEl.parentNode) {
      this.ticksTipEl.parentNode.removeChild(this.ticksTipEl);
    }
    if (this.ticksHost && this.ticksHost.classList) {
      this.ticksHost.classList.remove(
        "rrs-host--right", "rrs-host--left", "rrs-host--top", "rrs-host--bottom"
      );
    }
    this.ticksHost = null;
    this.ticksScroller = null;
    this.ticksView = null;
    this.ticksMode = null;
    this.ticksFilePath = null;
    this.densityKey = null;
    this.densityCache = null;
    this.ticksEl = null;
    this.ticksNowEl = null;
    this.ticksHeadEl = null;
    this.ticksBaseEl = null;
    this.ticksFillEl = null;
    this.ticksPageEl = null;
    this.ticksPageText = null;
    this.ticksTipEl = null;
    this.ticksGhostEl = null;
    this.ticksHeadingItems = null;
    this.ticksHeadings = null;
    this.ticksOnScroll = null;
    this.ticksCount = 0;
    this.ticksPosition = null;
    this.ticksStyle = null;
    this.ticksLastSection = -1;
    this.ticksHeadMarks = null;
    this.ticksPress = null;
    if (this.ticksLongTimer) {
      window.clearTimeout(this.ticksLongTimer);
      this.ticksLongTimer = null;
    }
  }

}

module.exports = ReadingRailSidebarPlugin;
