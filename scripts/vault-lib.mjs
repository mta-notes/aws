// כלים משותפים לסקריפטים של הכספת (check-vault.mjs ו-renumber-chapters.mjs): קריאת
// הנושאים והפרקים, הכותרות והקישורים של Obsidian. כללי המבנה זהים לאלה של סקריפט הייבוא
// שבבסיס (course-kit, scripts/import/vault.mjs), כדי ששני הסקריפטים וסקריפט הייבוא
// יסכימו על מה תקין.
//
// מה שמיוחד לכספת הזו, ועליו הסקריפטים נשענים:
//   - נושא הוא תיקייה "א - שם", ופרק הוא קובץ "NN - שם.md" בתוכה, עם מספר רציף בכל הקורס;
//   - הפרק נפתח במאפיינים (url: <נושא>/<NN>-<עמוד>) ובכותרת "# חלק N: שם";
//   - הסעיפים הם "## N.M שם", כש-N הוא מספר הפרק;
//   - כל ההפניות בין פרקים הן קישורים של Obsidian: [[נושא/NN - שם#N.M כותרת|טקסט]].

import { readdirSync, readFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

export const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת"
export const pad = (n) => String(n).padStart(2, "0")
// macOS שומר לפעמים שמות בעברית מפורקים (NFD), אז משווים תמיד בצורה אחת.
export const nfc = (s) => s.normalize("NFC")

export const courseRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..")

export async function vaultDir(root = courseRoot) {
  const config = (await import(pathToFileURL(join(root, "import.config.mjs")).href)).default
  if (!config.vault) throw new Error("אין vault ב-import.config.mjs")
  return resolve(root, config.vault.replace(/^~(?=\/)/, homedir()))
}

// ---------------------------------------------------------------- קריאת הכספת

// הנושאים והפרקים, לפי הסדר בקורס (האות של הנושא, ואז מספר הפרק).
export function readChapters(vault) {
  const topics = readdirSync(vault, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({ folder: entry.name, match: nfc(entry.name).match(/^([א-ת]) - (.+)$/) }))
    .filter((topic) => topic.match)
    .map(({ folder, match }) => ({ folder, key: nfc(folder), letter: match[1], n: LETTERS.indexOf(match[1]) + 1, title: match[2].trim() }))
    .sort((a, b) => a.n - b.n)

  const chapters = []
  for (const topic of topics) {
    for (const entry of readdirSync(join(vault, topic.folder)).sort()) {
      const match = nfc(entry).match(/^(\d+) - (.+)\.md$/)
      if (!match) continue
      const path = join(vault, topic.folder, entry)
      const file = entry.replace(/\.md$/, "")
      const chapter = { num: Number(match[1]), name: match[2], topic, fileName: entry, file, key: nfc(file), path }
      chapter.text = readFileSync(path, "utf8")
      chapter.doc = parseDoc(chapter.text)
      chapters.push(chapter)
    }
  }
  chapters.sort((a, b) => a.topic.n - b.topic.n || a.num - b.num)
  for (const topic of topics) topic.slug = topicSlug(chapters.filter((chapter) => chapter.topic === topic))
  return { topics, chapters }
}

// שם הנושא באנגלית: החלק הראשון ב-url, אחיד בכל הפרקים של הנושא (הראשון שיש לו).
function topicSlug(chapters) {
  for (const chapter of chapters) {
    const slug = chapter.doc.props.url?.split("/")[0]
    if (slug) return slug
  }
}

// ---------------------------------------------------------------- מסמך

export const EOL = "\n"

// פורק קובץ לשורות, מסמן איפה נגמרים המאפיינים, ואילו שורות הן קוד.
export function parseDoc(text) {
  const lines = text.split(EOL)
  let fmEnd = -1
  const props = {} // מפתח → ערך
  const propLine = {} // מפתח → מספר השורה (מ-0) שלו בקובץ
  if (lines[0]?.trim() === "---") {
    const end = lines.findIndex((line, i) => i > 0 && line.trim() === "---")
    if (end > 0) {
      fmEnd = end
      for (const [i, line] of lines.slice(1, end).entries()) {
        const match = line.match(/^([\w-]+):\s*(.*?)\s*$/)
        if (match) {
          props[match[1]] = unquote(match[2])
          propLine[match[1]] = i + 1
        }
      }
    }
  }
  return { lines, fmEnd, props, propLine, code: codeFlags(lines) }
}

function unquote(raw) {
  if (raw.startsWith('"')) {
    try {
      return JSON.parse(raw)
    } catch {
      return raw
    }
  }
  return raw.replace(/^'(.*)'$/, (all, inner) => inner.replace(/''/g, "'"))
}

// שורה שפותחת או סוגרת בלוק קוד, גם בתוך callout (עם ה-> שלו). כמו ב-import/markdown.mjs.
const fenceMarker = (line) => line.match(/^(?:>\s?)*\s*(`{3,}|~{3,})/)?.[1]

// לכל שורה: האם היא קוד (כולל שורות הפתיחה והסגירה של הבלוק).
export function codeFlags(lines) {
  const flags = new Array(lines.length).fill(false)
  let fence = null
  for (const [i, line] of lines.entries()) {
    const marker = fenceMarker(line)
    if (marker) {
      if (!fence) fence = marker
      else if (line.replace(/^(?:>\s?)*\s*/, "").startsWith(fence)) fence = null
      flags[i] = true
    } else flags[i] = fence !== null
  }
  return flags
}

// קוד בתוך שורה (`…`) מוחלף ברווחים באותו אורך, כדי שמה שבתוכו (למשל [[…]] בהסבר) לא ייחשב.
export const maskInline = (line) => line.replace(/(`+)(?!`)([\s\S]*?[^`])\1(?!`)/g, (all) => " ".repeat(all.length))

// הכותרות של הפרק מחוץ לקוד: { i, level, text, section: "N.M" | null }.
export function headingsOf(doc) {
  const out = []
  doc.lines.forEach((line, i) => {
    if (i <= doc.fmEnd || doc.code[i]) return
    const match = line.match(/^(#{1,6})\s+(.+?)\s*$/)
    if (!match) return
    out.push({ i, level: match[1].length, text: match[2], section: match[2].match(/^(\d+\.\d+(?:\.\d+)*)(?=\s|$)/)?.[1] ?? null })
  })
  return out
}

// Obsidian משמיט מקישור לכותרת סימנים כמו ":" ו-"?", אז משווים בלעדיהם (כמו ב-import/markdown.mjs).
export const normalAnchor = (s) => nfc(s).replace(/[:?!,"'׳״]/g, "").replace(/\s+/g, " ").trim()

// ---------------------------------------------------------------- קישורים

// כל [[…]] בשורה (לא ![[…]]) מחוץ לקוד בתוך שורה. מחזיר את המיקום ואת החלקים:
//   target  מה שלפני ה-# (ריק: אותו פרק), anchor מה שאחריו, alias מה שאחרי ה-|.
//   bar     "|" או "\|" (בתוך טבלה), כמו שהוא כתוב.
export function wikilinksIn(line) {
  const masked = maskInline(line)
  const links = []
  for (const match of masked.matchAll(/(!?)\[\[([^\]\n]*)\]\]/g)) {
    if (match[1]) continue
    const start = match.index
    const end = start + match[0].length
    const inner = line.slice(start + 2, end - 2)
    const bar = inner.indexOf("|")
    let left = bar < 0 ? inner : inner.slice(0, bar)
    const alias = bar < 0 ? undefined : inner.slice(bar + 1)
    const escaped = left.endsWith("\\")
    if (escaped) left = left.slice(0, -1)
    const hash = left.indexOf("#")
    links.push({
      start,
      end,
      raw: line.slice(start, end),
      target: hash < 0 ? left : left.slice(0, hash),
      anchor: hash < 0 ? undefined : left.slice(hash + 1),
      alias,
      bar: escaped ? "\\|" : "|",
    })
  }
  return links
}

export function buildLink({ target, anchor, alias, bar }) {
  return `[[${target}${anchor === undefined ? "" : `#${anchor}`}${alias === undefined ? "" : `${bar}${alias}`}]]`
}

// כל המקומות בפרק שיש בהם קישורים (לא בקוד ולא במאפיינים): { i, link }.
export function linksOf(doc) {
  const out = []
  doc.lines.forEach((line, i) => {
    if (i <= doc.fmEnd || doc.code[i]) return
    for (const link of wikilinksIn(line)) out.push({ i, link })
  })
  return out
}

// הפרק שקישור מצביע אליו, לפי המצב הנוכחי של הכספת. "נושא/NN - שם" או רק "NN - שם" (כמו
// ש-Obsidian מחפש קובץ לפי שמו). מחזיר { chapter } או { error } (לא נמצא, כמה פרקים, תיקייה שגויה).
export function resolveTarget(chapters, current, target) {
  const wanted = nfc(target.trim().replace(/\.md$/i, ""))
  if (!wanted) return { chapter: current }
  if (wanted.includes("/")) {
    const slash = wanted.lastIndexOf("/")
    const folder = wanted.slice(0, slash).trim()
    const file = wanted.slice(slash + 1).trim()
    const found = chapters.find((c) => c.topic.key === folder && c.key === file)
    if (found) return { chapter: found }
    const byName = chapters.filter((c) => c.key === file)
    return byName.length ? { error: `התיקייה "${folder}" לא נכונה, הפרק נמצא ב-"${byName[0].topic.folder}"` } : { error: "אין פרק כזה" }
  }
  const found = chapters.filter((c) => c.key === wanted)
  if (found.length === 1) return { chapter: found[0] }
  return { error: found.length ? "כמה פרקים בשם הזה" : "אין פרק כזה" }
}

// כל הקבצים בכספת (בלי תיקיות נסתרות), לפי שם הקובץ: בשביל תמונות ופתקים שאינם פרקים.
export function vaultFiles(vault) {
  const files = new Map()
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue
      const path = join(dir, entry.name)
      if (entry.isDirectory()) walk(path)
      else files.set(nfc(entry.name), [...(files.get(nfc(entry.name)) ?? []), path])
    }
  }
  walk(vault)
  return files
}

// ---------------------------------------------------------------- הפניות מספריות

const NUM = String.raw`\d+(?:\.\d+)?`
// טקסט של קישור שהוא הפניה מספרית: "3.3", "בפרק 11.6", "פרק 20", "פרקים 14–17", "פרקים 14 ו־15".
export const NUMERIC_ALIAS = new RegExp(
  String.raw`^((?:[ובלמשהכ]{0,3}(?:פרקים|פרק|סעיפים|סעיף)\s*)?)(${NUM}(?:\s*(?:[–\-]|,|ו־|ו-|ו)\s*${NUM})*)\s*$`,
  "u",
)

// פורק מחרוזת של מספרים ("14–17", "3.3", "14 ו־15") ל-{ tokens: ["14", "17"], range: true|false }.
export function parseNumbers(numbers) {
  const tokens = numbers.match(new RegExp(NUM, "g"))
  const separators = numbers.replace(new RegExp(NUM, "g"), "\u0000")
  const range = tokens.length === 2 && /^\u0000\s*[–\-]\s*\u0000$/.test(separators)
  return { tokens, range }
}

// פורק הפניה מספרית ל-{ lead, tokens, range }, או null אם הטקסט אינו כזה.
export function parseNumericAlias(alias) {
  const match = alias?.match(NUMERIC_ALIAS)
  return match ? { lead: match[1], ...parseNumbers(match[2]) } : null
}

// "11.6" → 11, "12" → 12.
export const chapterOf = (token) => Number(token.split(".")[0])

// הפניות בטקסט רגיל, מחוץ לקישורים ולקוד: "בפרק 12", "בסעיף 3.4", "פרקים 14–17". הכספת הזו
// מקשרת כל הפניה, אז אלה נדירות; הן לא מתעדכנות לבד בבנייה (linkReferences כבוי), ולכן
// הסקריפטים מדווחים עליהן.
export const PLAIN_REFERENCE = new RegExp(
  String.raw`(?<![\p{L}\d])([ובלמשהכ]{0,3}(?:פרקים|פרק|סעיפים|סעיף)\s+)(${NUM}(?:\s*(?:[–\-]|,|ו־|ו-|ו)\s*${NUM})*)(?!\d|\.\d)`,
  "gu",
)

// כל ההפניות המספריות שבטקסט של קישור: הטקסט כולו אם הוא הפניה ("3.3", "פרקים 14–17"), או כל
// "פרק N" / "סעיף N.M" שבתוך טקסט חופשי ("כמו שראינו בפרק 9.3"). כל אחת: { tokens, range }.
export function aliasReferences(alias) {
  const whole = parseNumericAlias(alias)
  if (whole) return [whole]
  return [...alias.matchAll(PLAIN_REFERENCE)].map((match) => parseNumbers(match[2]))
}

// השורה בלי קישורים וקוד בתוך שורה, באותו אורך.
export function withoutLinks(line) {
  return maskInline(line).replace(/!?\[\[[^\]\n]*\]\]/g, (all) => " ".repeat(all.length))
}

export function plainReferencesIn(doc) {
  const out = []
  doc.lines.forEach((line, i) => {
    if (i <= doc.fmEnd || doc.code[i]) return
    for (const match of withoutLinks(line).matchAll(PLAIN_REFERENCE)) out.push({ i, text: match[0], index: match.index, lead: match[1], numbers: match[2] })
  })
  return out
}
