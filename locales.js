/* Reading Rail Sidebar —— 界面字符串表。
   含面板内、弹窗内、Notice 与设置页的全部界面文字。 */

"use strict";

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

module.exports = { LOCALES: buildLocales() };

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
