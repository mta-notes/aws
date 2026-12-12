// מוחק, מוסיף, מזיז ומשנה שם של פרקים בכספת, ומתקן את כל מה שתלוי במספרים ובשמות:
// שם הקובץ, ה-url, "# חלק N", הסעיפים "## N.M", ואת כל הקישורים (הקובץ, הכותרת והמספר
// שבטקסט הקישור). את התוכן של הפרקים לא נוגעים: מעבירים אותו ביד, לפני.
//
//   node scripts/renumber-chapters.mjs delete <N>
//   node scripts/renumber-chapters.mjs insert <N> [--topic "<תיקייה>" --name "<שם קובץ>" --page "<עמוד ב-url>" --title "<כותרת>" --slug "<נושא ב-url>"]
//   node scripts/renumber-chapters.mjs move <A> <B> [--topic "<תיקייה>"]
//   node scripts/renumber-chapters.mjs rename <N> "<שם קובץ חדש, בלי המספר>"
//   node scripts/renumber-chapters.mjs rename-topic "<תיקייה>" "<שם חדש, עם האות>"
//   node scripts/renumber-chapters.mjs restore <תיקיית גיבוי>
//
// בלי --apply זו תצוגה מקדימה בלבד: כלום לא נכתב. עם --apply הוא מגבה את הכספת ל-tmp, כותב,
// ומריץ את check-vault.mjs. ההסבר המלא, והסדר הנכון של העבודה: .claude/skills/chapters/SKILL.md.
//
//   delete N     מוחק את פרק N ומוריד ב-1 את כל מה שאחריו. מסרב כל עוד יש פרק אחר שמקשר
//                אליו (קודם מתקנים את הקישורים האלה ביד), אלא אם יש --force.
//   insert N     פותח מקום לפרק חדש N ומעלה ב-1 את N ואת כל מה שאחריו. עם --topic, --name ו---page
//                הוא גם יוצר את הפרק החדש כשלד (publish: false, "חסר כותרת"). בלי אלה, יוצרים ביד.
//                בנושא חדש (תיקייה ריקה שיצרתם) צריך גם --slug, שם הנושא ב-url, באנגלית.
//   move A B     פרק A הופך לפרק B, והפרקים שביניהם זזים ב-1. בגבול בין שני נושאים צריך --topic.
//   rename N     משנה את שם הקובץ בלבד (ואת הקישורים אליו). הכותרת בתוך הקובץ לא משתנה.
//   rename-topic משנה שם של תיקיית נושא (כולל האות) ואת התיקייה בכל הקישורים. שנוי אותיות
//                לכמה נושאים: מריצים אחד אחד, מהאחרון.
//
// מה הוא מזיז בקישורים: [[נושא/NN - שם#N.M כותרת|טקסט]] (וגם בלי התיקייה, וגם [[#N.M כותרת]]
// בתוך אותו פרק) וטקסט הקישור כשהוא הפניה: "3.3", "בפרק 12", "פרקים 14–17", "כמו שראינו בפרק 9.3".
// הפניה בטקסט רגיל ("בפרק 12") מחוץ לקישור מוזזת גם היא, ומודפסת לבדיקה. מספר שאין לו פרק
// (שנה, גרסה) לא נוגעים בו. הוא גם מעדכן קישורים בעמוד הבית, content/index.md.

import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import {
  LETTERS,
  NUMERIC_ALIAS,
  PLAIN_REFERENCE,
  buildLink,
  chapterOf,
  courseRoot,
  nfc,
  pad,
  readChapters,
  resolveTarget,
  vaultDir,
  withoutLinks,
  wikilinksIn,
} from "./vault-lib.mjs"

const fail = (message) => {
  console.error(message)
  process.exit(1)
}

// ---------------------------------------------------------------- שורת הפקודה

const positional = []
const flags = {}
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i]
  if (arg === "--apply" || arg === "--force") flags[arg.slice(2)] = true
  else if (arg.startsWith("--")) flags[arg.slice(2)] = process.argv[++i] ?? fail(`חסר ערך אחרי ${arg}`)
  else positional.push(arg)
}
const [op, ...rest] = positional
const root = courseRoot
const vault = await vaultDir(root)

if (op === "restore") restore(rest[0])
if (!["delete", "insert", "move", "rename", "rename-topic"].includes(op ?? "")) fail("שימוש: node scripts/renumber-chapters.mjs <delete|insert|move|rename|rename-topic|restore> … [--apply]\nההסבר המלא בראש הסקריפט.")

const { topics, chapters } = readChapters(vault)
const rawName = (chapter) => chapter.fileName.replace(/^\d+ - /, "").replace(/\.md$/, "")
const byNum = (n) => chapters.find((chapter) => chapter.num === n) ?? fail(`אין פרק ${n} בכספת.`)
const integer = (text, what) => (/^\d+$/.test(text ?? "") ? Number(text) : fail(`${what} צריך להיות מספר, וקיבלתי "${text}".`))

// לכל פרק: מה הוא יהיה אחרי הפעולה, { num, topic, name }, או null אם נמחק.
for (const chapter of chapters) chapter.next = { num: chapter.num, topic: chapter.topic, name: rawName(chapter) }
let stub = null // פרק חדש שנוצר ב-insert

const topicByFolder = (folder) => topics.find((topic) => topic.key === nfc(folder)) ?? fail(`אין תיקיית נושא "${folder}". הקיימות: ${topics.map((t) => t.folder).join(", ")}`)

if (op === "delete") {
  const n = integer(rest[0], "מספר הפרק")
  const target = byNum(n)
  for (const chapter of chapters) chapter.next = chapter === target ? null : { ...chapter.next, num: chapter.num > n ? chapter.num - 1 : chapter.num }
} else if (op === "insert") {
  const n = integer(rest[0], "מספר הפרק")
  if (n < 1 || n > chapters.length + 1) fail(`אפשר להוסיף פרק בין 1 ל-${chapters.length + 1}.`)
  for (const chapter of chapters) chapter.next = { ...chapter.next, num: chapter.num >= n ? chapter.num + 1 : chapter.num }
  if (flags.topic || flags.name || flags.page) {
    if (!(flags.topic && flags.name && flags.page)) fail("ליצירת שלד צריך את שלושתם: --topic, --name ו---page.")
    const topic = topicByFolder(flags.topic)
    const slug = topic.slug ?? flags.slug
    if (!slug) fail(`בתיקייה "${topic.folder}" אין עוד פרק עם url, ולכן אי אפשר לדעת את שם הנושא ב-url. הוסיפו --slug "<שם הנושא באנגלית>".`)
    for (const [flag, value] of [["--page", flags.page], ["--slug", slug]]) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) fail(`${flag} צריך להיות באנגלית ובאותיות קטנות, כמו "my-page". קיבלתי "${value}".`)
    }
    stub = { num: n, topic, name: flags.name, page: flags.page, slug, title: flags.title ?? flags.name }
  }
} else if (op === "move") {
  const [a, b] = [integer(rest[0], "הפרק שמזיזים"), integer(rest[1], "המקום החדש")]
  const moved = byNum(a)
  if (b < 1 || b > chapters.length) fail(`המקום החדש צריך להיות בין 1 ל-${chapters.length}.`)
  if (a === b) fail("הפרק כבר במקום הזה.")
  for (const chapter of chapters) {
    const shift = chapter === moved ? b - a : a < b && chapter.num > a && chapter.num <= b ? -1 : a > b && chapter.num >= b && chapter.num < a ? 1 : 0
    chapter.next = { ...chapter.next, num: chapter.num + shift }
  }
  // באיזה נושא הפרק נוחת: של השכנים שלו, ובגבול בין שני נושאים לפי --topic.
  const neighbors = [b - 1, b + 1].map((num) => chapters.find((chapter) => chapter.next.num === num)).filter(Boolean)
  const candidates = [...new Set(neighbors.map((chapter) => chapter.next.topic))]
  if (flags.topic) {
    const topic = topicByFolder(flags.topic)
    if (!candidates.includes(topic)) fail(`פרק ${b} יושב ליד פרקים מהנושאים ${candidates.map((t) => `"${t.folder}"`).join(" ו-")}, ולא מ-"${topic.folder}".`)
    moved.next.topic = topic
  } else if (candidates.length === 1) moved.next.topic = candidates[0]
  else fail(`פרק ${b} בגבול בין "${candidates[0].folder}" ל-"${candidates[1].folder}". אמרו באיזה נושא הוא נכנס: --topic "<תיקייה>".`)
} else if (op === "rename") {
  const target = byNum(integer(rest[0], "מספר הפרק"))
  const name = rest[1]?.trim()
  if (!name) fail("חסר השם החדש.")
  if (/[\/\\:]/.test(name) || /^\d+ - /.test(name)) fail("שם הקובץ בלי המספר ובלי / : \\ (המספר מתווסף לבד).")
  target.next.name = name
} else if (op === "rename-topic") {
  const topic = topicByFolder(rest[0] ?? "")
  const folder = rest[1]?.trim()
  const match = nfc(folder ?? "").match(/^([א-ת]) - (.+)$/)
  if (!match) fail('השם החדש צריך להיות "<אות> - <שם>", למשל "ה - פתרונות אחסון".')
  if (topics.some((t) => t !== topic && t.n === LETTERS.indexOf(match[1]) + 1)) fail(`האות ${match[1]} כבר תפוסה בנושא אחר.`)
  const renamed = { ...topic, folder, key: nfc(folder), letter: match[1], n: LETTERS.indexOf(match[1]) + 1, title: match[2].trim() }
  for (const chapter of chapters) if (chapter.topic === topic) chapter.next.topic = renamed
}

// ---------------------------------------------------------------- בדיקת התוכנית

const survivors = [...chapters.filter((chapter) => chapter.next).map((chapter) => ({ num: chapter.next.num, label: chapter.file })), ...(stub ? [{ num: stub.num, label: "הפרק החדש" }] : [])]
survivors.sort((a, b) => a.num - b.num)
survivors.forEach((s, i) => {
  if (s.num !== i + 1) fail(`התוכנית משאירה את הפרקים לא רציפים (${s.label} הוא ${s.num}, ציפיתי ל-${i + 1}). לא נכתב כלום.`)
})
const numMap = new Map(chapters.map((chapter) => [chapter.num, chapter.next ? chapter.next.num : null]))
const newPath = (chapter, next = chapter.next) => join(vault, next.topic.folder, `${pad(next.num)} - ${next.name}.md`)
const targets = new Map()
for (const chapter of chapters.filter((c) => c.next)) {
  const path = nfc(newPath(chapter))
  if (targets.has(path)) fail(`שני פרקים היו מקבלים את אותו קובץ: ${path}`)
  targets.set(path, chapter)
}
if (stub && targets.has(nfc(newPath(null, stub)))) fail(`כבר יש קובץ ${newPath(null, stub)}.`)

// ---------------------------------------------------------------- כתיבה מחדש של הטקסט

const report = { dangling: [], aliases: [], plain: [], warnings: [], links: 0, headings: 0 }
const at = (chapter, i) => `${chapter.topic.folder}/${chapter.fileName}:${i + 1}`

// "11.6" → "10.6", "12" → "11". undefined: אין פרק כזה (שנה, גרסה), לא נוגעים. null: הפרק נמחק.
function mapToken(token) {
  const first = chapterOf(token)
  if (!numMap.has(first)) return undefined
  const next = numMap.get(first)
  return next === null ? null : token.replace(/^\d+/, String(next))
}

// עורך את כל המספרים שבמחרוזת (שמתחילה במקום offset בשורה) לפי מפת הפרקים.
function tokenEdits(numbers, offset, onDeleted) {
  const edits = []
  for (const match of numbers.matchAll(/\d+(?:\.\d+)?/g)) {
    const mapped = mapToken(match[0])
    if (mapped === null) onDeleted(match[0])
    else if (mapped !== undefined && mapped !== match[0]) edits.push({ start: offset + match.index, end: offset + match.index + match[0].length, text: mapped })
  }
  return edits
}

const applyEdits = (text, edits) => edits.sort((a, b) => b.start - a.start).reduce((out, e) => out.slice(0, e.start) + e.text + out.slice(e.end), text)

// טקסט הקישור: הפניה מספרית כולו, או "פרק N" / "סעיף N.M" בתוך טקסט חופשי, או (רק אם הוא מצביע
// לפרק עצמו) מספר סעיף חשוף כמו "(ראה 3.4)".
function rewriteAlias(alias, to, where) {
  const onDeleted = (token) => report.dangling.push(`${where}: טקסט הקישור מזכיר את ${token}, שהפרק שלו נמחק, "${alias}"`)
  const whole = alias.match(NUMERIC_ALIAS)
  let edits = []
  if (whole) edits = tokenEdits(whole[2], whole[1].length, onDeleted)
  else {
    const covered = []
    for (const match of alias.matchAll(PLAIN_REFERENCE)) {
      const start = match.index + match[1].length
      covered.push([start, start + match[2].length])
      edits.push(...tokenEdits(match[2], start, onDeleted))
    }
    for (const match of alias.matchAll(/(?<![\w.])\d+\.\d+(?![\w.])/g)) {
      if (covered.some(([s, e]) => match.index >= s && match.index < e)) continue
      if (chapterOf(match[0]) === to.num) edits.push(...tokenEdits(match[0], match.index, onDeleted))
      else report.warnings.push(`${where}: בטקסט הקישור יש מספר ${match[0]} בלי "פרק" או "סעיף", לא שיניתי, "${alias}"`)
    }
  }
  return applyEdits(alias, edits)
}

function rewriteLink(link, chapter, i) {
  const resolved = resolveTarget(chapters, chapter, link.target)
  if (resolved.error) return link.raw // תמונה, פתק אחר או קישור שבור: check-vault יגיד
  const to = resolved.chapter
  const where = at(chapter, i)
  if (!to.next) {
    report.dangling.push(`${where}: קישור לפרק ${to.num} שנמחק, ${link.raw}`)
    return link.raw
  }
  let { target, anchor, alias } = link

  if (target.trim()) {
    const slash = target.lastIndexOf("/")
    const lead = target.match(/^\s*/)[0]
    const trail = target.match(/\s*$/)[0]
    const file = target.slice(slash + 1).trim()
    const sameFile = to.next.num === to.num && to.next.name === rawName(to)
    const sameFolder = to.next.topic === to.topic
    if (!(sameFile && (slash < 0 || sameFolder))) {
      const newFile = sameFile ? file : `${pad(to.next.num)} - ${to.next.name}${/\.md$/i.test(file) ? ".md" : ""}`
      const newFolder = slash < 0 ? null : sameFolder ? target.slice(0, slash).trim() : to.next.topic.folder
      target = lead + (newFolder === null ? "" : `${newFolder}/`) + newFile + trail
    }
  }
  const section = anchor?.match(/^(\d+)(\.\d+)/)
  if (section && Number(section[1]) === to.num && to.next.num !== to.num) anchor = anchor.replace(/^\d+/, String(to.next.num))
  if (alias !== undefined) {
    const next = rewriteAlias(alias, to, where)
    if (next !== alias) report.aliases.push(`${where}: "${alias}" → "${next}"`)
    alias = next
  }
  const raw = buildLink({ target, anchor, alias, bar: link.bar })
  if (raw !== link.raw) report.links++
  return raw
}

function rewriteChapter(chapter) {
  const { doc } = chapter
  const lines = [...doc.lines]
  let titleSeen = false
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]
    if (i <= doc.fmEnd) {
      if (i === doc.propLine.url && chapter.next) {
        const url = doc.props.url
        const parts = url.split("/")
        const page = parts[1]?.replace(/^\d+-/, "")
        if (parts.length === 2 && page) {
          const slug = chapter.next.topic.slug ?? parts[0]
          lines[i] = line.replace(url, `${slug}/${pad(chapter.next.num)}-${page}`)
        }
      }
      continue
    }
    if (doc.code[i]) continue
    // הכותרת הראשית והסעיפים.
    if (!titleSeen && line.trim() !== "") {
      titleSeen = true
      if (/^# חלק \d+:/.test(line)) {
        lines[i] = line.replace(/^# חלק \d+:/, `# חלק ${chapter.next.num}:`)
        continue
      }
    }
    const heading = line.match(/^(#{2,6}\s+)(\d+)(\.\d+)/)
    if (heading && Number(heading[2]) === chapter.num) {
      if (chapter.next.num !== chapter.num) {
        line = line.replace(/^(#{2,6}\s+)\d+/, `$1${chapter.next.num}`)
        report.headings++
      }
    }
    // קישורים.
    const edits = []
    for (const link of wikilinksIn(line)) {
      const raw = rewriteLink(link, chapter, i)
      if (raw !== link.raw) edits.push({ start: link.start, end: link.end, text: raw })
    }
    // הפניות בטקסט רגיל, מחוץ לקישורים.
    for (const match of withoutLinks(line).matchAll(PLAIN_REFERENCE)) {
      const start = match.index + match[1].length
      const found = tokenEdits(match[2], start, (token) => report.dangling.push(`${at(chapter, i)}: הפניה בטקסט רגיל לפרק שנמחק, "${match[0].trim()}"`))
      if (found.length) report.plain.push(`${at(chapter, i)}: "${match[0].trim()}" → "${applyEdits(match[0], found.map((e) => ({ ...e, start: e.start - match.index, end: e.end - match.index }))).trim()}"`)
      edits.push(...found)
    }
    lines[i] = applyEdits(line, edits)
  }
  return lines.join("\n")
}

const rewritten = new Map()
for (const chapter of chapters) if (chapter.next) rewritten.set(chapter, rewriteChapter(chapter))

// עמוד הבית נכתב ביד, והקישורים בו הם לכתובות באתר.
const indexFile = join(root, "content/index.md")
let indexText = existsSync(indexFile) ? readFileSync(indexFile, "utf8") : null
const newUrl = (chapter) => {
  const parts = chapter.doc.props.url?.split("/")
  return parts?.length === 2 ? `${chapter.next.topic.slug ?? parts[0]}/${pad(chapter.next.num)}-${parts[1].replace(/^\d+-/, "")}` : null
}
const urlEdits = []
if (indexText) {
  for (const chapter of chapters) {
    const old = chapter.doc.props.url
    if (!old) continue
    const pattern = new RegExp(`(?<![\\w/-])${old.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "g")
    for (const match of indexText.matchAll(pattern)) {
      if (!chapter.next) report.dangling.push(`content/index.md: קישור לעמוד ${old}, שהפרק שלו נמחק`)
      else if (newUrl(chapter) !== old) urlEdits.push({ start: match.index, end: match.index + old.length, text: newUrl(chapter) })
    }
  }
  if (urlEdits.length) indexText = applyEdits(indexText, urlEdits)
}

// ---------------------------------------------------------------- סיכום

report.dangling = [...new Set(report.dangling)]
const deleted = chapters.filter((chapter) => !chapter.next)
console.log(flags.apply ? "מבצע:" : "תצוגה מקדימה (לא נכתב כלום; להפעלה אמיתית --apply):")
const groups = []
for (const chapter of chapters) {
  if (!chapter.next) continue
  const pure = chapter.next.topic === chapter.topic && chapter.next.name === rawName(chapter)
  const delta = chapter.next.num - chapter.num
  if (pure && delta === 0) continue
  const last = groups.at(-1)
  if (pure && last?.pure && last.delta === delta && last.to === chapter.num - 1) last.to = chapter.num
  else groups.push({ from: chapter.num, to: chapter.num, delta, pure, chapter })
}
for (const chapter of deleted) console.log(`  נמחק: ${where(chapter)}`)
for (const g of groups) {
  const c = g.chapter
  if (g.from === g.to) console.log(`  פרק ${g.from} → ${c.next.num}: ${c.fileName} → ${pad(c.next.num)} - ${c.next.name}.md${c.next.topic !== c.topic ? ` (בתיקייה ${c.next.topic.folder})` : ""}`)
  else console.log(`  פרקים ${g.from}–${g.to} → ${g.from + g.delta}–${g.to + g.delta} (כל אחד ${g.delta > 0 ? "+" : ""}${g.delta})`)
}
if (stub) console.log(`  פרק חדש ${stub.num}: ${stub.topic.folder}/${pad(stub.num)} - ${stub.name}.md (שלד, publish: false)`)
console.log(`\nשונו ${report.links} קישורים, ${report.headings} כותרות סעיף, ${urlEdits.length} קישורים בעמוד הבית.`)
const list = (title, items) => {
  if (!items.length) return
  console.log(`\n${title}:`)
  for (const item of items) console.log(`  - ${item}`)
}
list("טקסטים של קישורים שהמספר בהם השתנה (לבדוק שנראים נכון)", report.aliases)
list("הפניות בטקסט רגיל שהמספר בהן השתנה (לבדוק)", report.plain)
list("לידיעה", report.warnings)
list(`${report.dangling.length} הפניות לפרק שנמחק (חייבים לתקן אותן ביד לפני המחיקה)`, report.dangling)
if (op !== "rename-topic") {
  for (const topic of topics) {
    if (!chapters.some((chapter) => chapter.next?.topic === topic) && stub?.topic !== topic) {
      console.log(`\nשימו לב: בתיקייה "${topic.folder}" לא נשאר אף פרק. אם היא נשארה ריקה מוחקים אותה ביד, ובודקים אם האותיות של הנושאים שאחריה צריכות לזוז (rename-topic).`)
    }
  }
}

if (report.dangling.length && !flags.force) {
  console.log("\nלא נכתב כלום: יש הפניות לפרק שנמחק. מתקנים אותן ביד ומריצים שוב (או --force, אם ברור שהן יישארו שבורות).")
  process.exit(1)
}
if (!flags.apply) process.exit(0)

// ---------------------------------------------------------------- כתיבה

const backup = join(tmpdir(), `vault-backup-${new Date().toISOString().replace(/[:.]/g, "-")}`)
mkdirSync(backup, { recursive: true })
writeFileSync(join(backup, ".renumber-backup"), vault)
for (const topic of topics) cpSync(join(vault, topic.folder), join(backup, topic.folder), { recursive: true })
if (indexText !== null) cpSync(indexFile, join(backup, "index.md"))
console.log(`\nגיבוי: ${backup}\nלשחזור: node scripts/renumber-chapters.mjs restore "${backup}"`)

const samePath = (chapter) => chapter.next && nfc(chapter.path) === nfc(newPath(chapter))
for (const chapter of chapters) if (!samePath(chapter)) unlinkSync(chapter.path)
for (const chapter of chapters) {
  if (!chapter.next || (samePath(chapter) && rewritten.get(chapter) === chapter.text)) continue
  const path = newPath(chapter)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, rewritten.get(chapter))
}
if (stub) {
  const lines = ["---", "publish: false", `url: ${stub.slug}/${pad(stub.num)}-${stub.page}`, "---", `# חלק ${stub.num}: ${stub.title}`, "", `## ${stub.num}.1 חסר כותרת`, ""]
  const path = newPath(null, stub)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, lines.join("\n"))
}
if (urlEdits.length) writeFileSync(indexFile, indexText)
// תיקיית נושא שהתרוקנה (שינוי שם של תיקייה) נמחקת רק אם היא באמת ריקה.
for (const topic of topics) {
  const folder = join(vault, topic.folder)
  if (existsSync(folder) && readdirSync(folder).length === 0) rmdirSync(folder)
}

console.log("\nמריץ את check-vault:\n")
const check = spawnSync(process.execPath, [join(root, "scripts/check-vault.mjs")], { stdio: "inherit" })
if (check.status !== 0) console.log(`\ncheck-vault מצא בעיות. לחזרה למצב שלפני: node scripts/renumber-chapters.mjs restore "${backup}"`)
process.exit(check.status ?? 1)

function where(chapter) {
  return `${chapter.topic.folder}/${chapter.fileName}`
}

// ---------------------------------------------------------------- שחזור

function restore(dir) {
  if (!dir || !existsSync(join(dir, ".renumber-backup"))) fail("restore צריך תיקיית גיבוי שהסקריפט יצר (עם הקובץ .renumber-backup).")
  const target = readFileSync(join(dir, ".renumber-backup"), "utf8")
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (entry.isDirectory() && /^[א-ת] - /.test(nfc(entry.name))) rmSync(join(target, entry.name), { recursive: true, force: true })
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) cpSync(join(dir, entry.name), join(target, entry.name), { recursive: true })
  }
  if (existsSync(join(dir, "index.md"))) cpSync(join(dir, "index.md"), join(courseRoot, "content/index.md"))
  console.log(`שוחזר מ-${dir} אל ${target}.`)
  process.exit(0)
}
