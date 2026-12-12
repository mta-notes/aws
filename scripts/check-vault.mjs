// בודק את הכספת: מבנה הפרקים והמספור, כל הקישורים (הקובץ, הכותרת, והמספר שבטקסט הקישור),
// הפניות בטקסט רגיל ושאלות התרגול. מריצים אחרי כל שינוי בפרקים, וחובה אחרי מחיקה, הוספה,
// הזזה או שינוי שם של פרק (ראו .claude/skills/chapters/SKILL.md).
//
//   node scripts/check-vault.mjs            בודק את הכספת
//   node scripts/check-vault.mjs --import   ואחר כך מריץ את סקריפט הייבוא האמיתי ובודק את
//                                           הקישורים בעמודים שיצר, ב-content/ (זו הבדיקה
//                                           האחרונה לפני push)
//   node scripts/check-vault.mjs --content  רק בודק את content/ הקיים, בלי להריץ ייבוא
//
// הייבוא משתמש ב-.theme/ אם הוא קיים (בלי להתחבר לרשת), או ב-THEME_DIR.
// יוצא עם קוד 1 כשיש בעיה; "לידיעה" לא נחשבת בעיה.
//
// מה נבדק בכספת (כל סעיף כאן הוא בדיקה בקוד):
//   מבנה   מספרי הפרקים רציפים מ-1 בכל הקורס ועולים עם האותיות של הנושאים; ה-url מתחיל במספר
//          הפרק; הכותרת "# חלק N" והסעיפים "## N.M" מתחילים במספר הפרק, והסעיפים ברצף.
//   קישור  [[נושא/NN - שם#כותרת|טקסט]]: הפרק קיים והתיקייה שלו נכונה, הכותרת קיימת, בתוך טבלה
//          ה-| בקישור כתוב \| , וטקסט הקישור שהוא מספר ("3.3", "בפרק 12", "פרקים 14–17")
//          מתאים לפרק ולסעיף שהקישור מצביע אליו. זו הטעות השקטה אחרי הזזת מספרים.
//   טקסט   "בפרק 12" או "סעיף 3.4" מחוץ לקישור: מדווח (לא מתעדכן לבד), ובודק שהפרק קיים.
//   שאלות  "Question K" ברצף מ-1, לכל שאלה תשובה, ומקור בכל תשובה.
//   אתר    content/index.md מקשר רק לעמודים שקיימים.

import { spawnSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import {
  courseRoot,
  headingsOf,
  linksOf,
  nfc,
  normalAnchor,
  pad,
  aliasReferences,
  chapterOf,
  plainReferencesIn,
  readChapters,
  resolveTarget,
  vaultDir,
  vaultFiles,
  wikilinksIn,
  codeFlags,
  parseDoc,
} from "./vault-lib.mjs"

const args = new Set(process.argv.slice(2))
const root = courseRoot
const problems = []
const warnings = []
const where = (chapter, i) => `${chapter.topic.folder}/${chapter.fileName}${i === undefined ? "" : `:${i + 1}`}`
const problem = (chapter, i, message) => problems.push(`${where(chapter, i)}: ${message}`)
const warn = (chapter, i, message) => warnings.push(`${where(chapter, i)}: ${message}`)

const URL_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/
const TABLE_ROW = /^\s*(?:>\s*)*\|/

let linkCount = 0
let chapters = []
const vault = await vaultDir(root)

if (!args.has("--content")) {
  const book = readChapters(vault)
  chapters = book.chapters
  checkStructure(book)
  checkLinks(book, vaultFiles(vault))
  checkPlainReferences(book)
  checkQuestions(book)
  checkIndexPage(book)
}

if (args.has("--import") && problems.length === 0) runImport()
else if (args.has("--import")) problems.push("הייבוא לא הורץ: קודם צריך לתקן את הבעיות שלמעלה.")
if ((args.has("--import") || args.has("--content")) && problems.length === 0) checkContent()

report()

// ---------------------------------------------------------------- מבנה

function checkStructure({ topics, chapters }) {
  const letters = new Map()
  for (const topic of topics) {
    if (topic.n < 1) warnings.push(`${topic.folder}: האות ${topic.letter} לא יכולה לפתוח נושא`)
    if (letters.has(topic.n)) problems.push(`שתי תיקיות נושא עם אותה אות: "${letters.get(topic.n)}" ו-"${topic.folder}"`)
    letters.set(topic.n, topic.folder)
    if (!chapters.some((chapter) => chapter.topic === topic)) warnings.push(`${topic.folder}: תיקיית נושא בלי פרקים`)
  }

  const urls = new Map()
  let previous
  for (const chapter of chapters) {
    const { doc, num } = chapter
    // המספרים: רציפים מ-1, בלי כפילויות, ועולים עם האותיות.
    if (!previous && num !== 1) problem(chapter, undefined, `הפרק הראשון בקורס הוא ${num} ולא 1`)
    if (previous) {
      if (num === previous.num) problem(chapter, undefined, `שני פרקים עם המספר ${num}: "${previous.file}" ו-"${chapter.file}"`)
      else if (num < previous.num) problem(chapter, undefined, `פרק ${num} בא אחרי פרק ${previous.num}: המספרים צריכים לעלות לאורך כל הקורס, ועם האותיות של הנושאים`)
      else if (num !== previous.num + 1) problem(chapter, undefined, `חסרים פרקים בין ${previous.num} ל-${num}`)
    }
    previous = chapter

    // המאפיינים.
    const { publish, url } = doc.props
    if (doc.fmEnd < 0) problem(chapter, 0, "אין בלוק מאפיינים (--- בראש הקובץ)")
    if (publish !== undefined && publish !== "true" && publish !== "false") problem(chapter, doc.propLine.publish, `publish צריך להיות true או false, ולא "${publish}"`)
    if (publish === "true" || url) {
      if (!url) problem(chapter, undefined, "publish: true אבל אין url")
      else if (!URL_PATTERN.test(url)) problem(chapter, doc.propLine.url, `url לא תקין, "${url}" (צריך <נושא>/<NN>-<עמוד>, באנגלית ובאותיות קטנות)`)
      else {
        if (!url.split("/")[1].startsWith(`${pad(num)}-`)) problem(chapter, doc.propLine.url, `העמוד ב-url ("${url}") צריך לפתוח במספר הפרק, ${pad(num)}-`)
        if (chapter.topic.slug && url.split("/")[0] !== chapter.topic.slug) problem(chapter, doc.propLine.url, `שם הנושא ב-url ("${url.split("/")[0]}") שונה משאר הפרקים בתיקייה ("${chapter.topic.slug}")`)
        if (urls.has(url)) problem(chapter, doc.propLine.url, `אותו url כמו ב-"${urls.get(url)}"`)
        urls.set(url, chapter.file)
      }
    }
    if (publish === "false") warn(chapter, undefined, "publish: false, הפרק לא יעלה לאתר")

    // הכותרת הראשית.
    const first = doc.lines.findIndex((line, i) => i > doc.fmEnd && line.trim() !== "")
    const heading = doc.lines[first]?.match(/^# חלק (\d+):\s*(.+?)\s*$/)
    if (!heading) problem(chapter, first, `השורה הראשונה אחרי המאפיינים היא לא "# חלק ${num}: ..."`)
    else if (Number(heading[1]) !== num) problem(chapter, first, `הכותרת היא "חלק ${heading[1]}", אבל מספר הקובץ ${num}`)

    // הסעיפים: ## N.M, כש-N הוא מספר הפרק ו-M ברצף.
    let expected = 1
    for (const h of headingsOf(doc)) {
      if (h.level === 1) continue
      if (h.level !== 2) {
        warn(chapter, h.i, `כותרת ברמה ${h.level}: ההפניות והבדיקות מצפות לכותרות ברמה 2 ("## N.M")`)
        continue
      }
      const match = h.text.match(/^(\d+)\.(\d+)\s+(.+)$/)
      if (!match) {
        warn(chapter, h.i, `כותרת בלי מספר סעיף, "${h.text}"`)
        continue
      }
      if (Number(match[1]) !== num) problem(chapter, h.i, `הסעיף "${match[1]}.${match[2]}" בפרק ${num}: המספר הראשון צריך להיות ${num}`)
      else if (Number(match[2]) !== expected) problem(chapter, h.i, `הסעיף ${match[1]}.${match[2]} אחרי סעיף ${num}.${expected - 1 || "(אין)"}: מצפים ל-${num}.${expected}`)
      expected = Number(match[2]) + 1
      if (match[3] === "חסר כותרת") warn(chapter, h.i, "כותרת זמנית, 'חסר כותרת'")
    }
  }
}

// ---------------------------------------------------------------- קישורים

function checkLinks({ chapters }, files) {
  const headingSets = new Map(chapters.map((chapter) => [chapter, headingsOf(chapter.doc)]))
  for (const chapter of chapters) {
    for (const { i, link } of linksOf(chapter.doc)) {
      linkCount++
      const line = chapter.doc.lines[i]
      const { target, anchor, alias } = link
      const text = link.raw

      // בתוך טבלה, ה-| בקישור צריך להיכתב \| , אחרת הוא מפצל את התא.
      if (TABLE_ROW.test(line) && alias !== undefined && link.bar === "|") problem(chapter, i, `קישור בתוך טבלה עם | בלי \\ (מפצל את התא), ${text}`)

      const resolved = resolveTarget(chapters, chapter, target)
      if (resolved.error) {
        // לא פרק: אולי תמונה או פתק אחר בכספת.
        const name = nfc(target.trim().replace(/\.md$/i, ""))
        const base = name.split("/").pop()
        if (!name.includes("/") && (files.has(base) || files.has(`${base}.md`))) continue
        problem(chapter, i, `קישור לפרק שלא קיים (${resolved.error}), ${text}`)
        continue
      }
      const to = resolved.chapter
      if (!target.trim() && anchor === undefined) {
        problem(chapter, i, `קישור ריק, ${text}`)
        continue
      }

      // הכותרת.
      const headings = headingSets.get(to)
      let anchorSection = null
      if (anchor !== undefined && anchor.trim()) {
        const found = headings.find((h) => normalAnchor(h.text) === normalAnchor(anchor.replace(/\\$/, "")))
        if (!found) {
          if (anchor.startsWith("^")) warn(chapter, i, `קישור לבלוק (${anchor}), לא נבדק, ${text}`)
          else problem(chapter, i, `הכותרת לא נמצאה בפרק ${to.num} ("${to.file}"), ${text}`)
        } else anchorSection = found.section
      }

      // טקסט הקישור שמזכיר פרק או סעיף: "3.3", "בפרק 12", "פרקים 14–17", "כמו שראינו בפרק 9.3".
      if (alias === undefined) continue
      const references = aliasReferences(alias)
      if (!references.length) {
        const bare = alias.match(/(?<![\w.])\d+\.\d+(?![\w.])/)
        if (bare) warn(chapter, i, `בטקסט הקישור יש מספר ("${bare[0]}") בלי "פרק" או "סעיף" לפניו, כדאי לבדוק שהוא מתאים ליעד, ${text}`)
        continue
      }
      for (const reference of references) {
        for (const token of reference.tokens) {
          const n = chapterOf(token)
          if (!chapters.some((c) => c.num === n)) problem(chapter, i, `טקסט הקישור מזכיר פרק ${n} שלא קיים, ${text}`)
        }
      }
      if (references.length === 1) {
        const { tokens, range } = references[0]
        if (tokens.length === 1) {
          const [token] = tokens
          if (chapterOf(token) !== to.num) problem(chapter, i, `טקסט הקישור הוא ${token}, אבל הקישור מצביע לפרק ${to.num}, ${text}`)
          else if (token.includes(".") && anchorSection !== null && token !== anchorSection) problem(chapter, i, `טקסט הקישור הוא ${token}, אבל הכותרת שהקישור מצביע אליה היא ${anchorSection}, ${text}`)
          else if (token.includes(".") && anchorSection === null) problem(chapter, i, `טקסט הקישור הוא סעיף ${token}, אבל הקישור לא מצביע לכותרת ממוספרת, ${text}`)
        } else {
          const nums = tokens.map(chapterOf)
          const inside = range ? to.num >= Math.min(...nums) && to.num <= Math.max(...nums) : nums.includes(to.num)
          if (!inside) problem(chapter, i, `טקסט הקישור מזכיר את פרקים ${tokens.join(", ")}, אבל הקישור מצביע לפרק ${to.num}, ${text}`)
        }
      }
    }
  }
}

// ---------------------------------------------------------------- טקסט רגיל

function checkPlainReferences({ chapters }) {
  for (const chapter of chapters) {
    for (const { i, text, numbers } of plainReferencesIn(chapter.doc)) {
      warn(chapter, i, `הפניה בטקסט רגיל ("${text.trim()}"): היא לא מתעדכנת לבד כשמזיזים פרקים, עדיף לכתוב אותה כקישור`)
      for (const token of numbers.match(/\d+(?:\.\d+)?/g)) {
        if (!chapters.some((c) => c.num === chapterOf(token))) problem(chapter, i, `ההפניה "${text.trim()}" מזכירה פרק שלא קיים`)
      }
    }
  }
}

// ---------------------------------------------------------------- שאלות

function checkQuestions({ chapters }) {
  for (const chapter of chapters) {
    const { lines } = chapter.doc
    const questions = []
    const answers = []
    lines.forEach((line, i) => {
      if (chapter.doc.code[i]) return
      const q = line.match(/^>\s*\[!שאלה[^\]]*\]\s*(.*)$/)
      if (q) questions.push({ i, title: q[1].trim() })
      const a = line.match(/^>\s*\[!תשובה[^\]]*\]/)
      if (a) answers.push({ i })
    })
    if (!questions.length && !answers.length) continue
    questions.forEach((q, k) => {
      if (q.title !== `Question ${k + 1}`) problem(chapter, q.i, `השאלה צריכה להיקרא "Question ${k + 1}", וכתוב "${q.title}"`)
      const next = questions[k + 1]?.i ?? lines.length
      const mine = answers.filter((a) => a.i > q.i && a.i < next)
      if (mine.length !== 1) problem(chapter, q.i, `ל-"${q.title}" יש ${mine.length} תשובות, מצפים לאחת`)
      else {
        let end = mine[0].i + 1
        while (end < lines.length && /^>/.test(lines[end])) end++
        if (!lines.slice(mine[0].i, end).some((line) => line.includes("מקור:"))) warn(chapter, mine[0].i, `אין שורת "מקור:" בתשובה של "${q.title}"`)
      }
      if (k > 0) {
        const between = lines.slice(questions[k - 1].i, q.i)
        if (!between.some((line) => line.trim() === "___")) warn(chapter, q.i, `אין ___ בין השאלה הקודמת ל-"${q.title}"`)
      }
    })
    if (answers.length !== questions.length) problem(chapter, undefined, `${questions.length} שאלות ו-${answers.length} תשובות`)
    const sections = headingsOf(chapter.doc).filter((h) => h.level === 2 && h.section)
    if (sections.at(-1) && !sections.at(-1).text.includes("שאלות לתרגול")) warn(chapter, sections.at(-1).i, `יש שאלות, אבל הסעיף האחרון הוא "${sections.at(-1).text}" ולא "שאלות לתרגול"`)
  }
}

// ---------------------------------------------------------------- עמוד הבית

// content/index.md נכתב ביד, והייבוא לא בודק אותו: קישורים בו הם לכתובות של עמודים באתר.
function checkIndexPage({ chapters }) {
  const file = join(root, "content/index.md")
  if (!existsSync(file)) return
  const urls = new Set(chapters.map((chapter) => chapter.doc.props.url).filter(Boolean))
  const text = readFileSync(file, "utf8")
  const lines = text.split("\n")
  const code = codeFlags(lines)
  lines.forEach((line, i) => {
    if (code[i]) return
    const targets = [...wikilinksIn(line).map((link) => link.target), ...[...line.matchAll(/\]\((?!https?:|mailto:|#)([^)#\s]+)/g)].map((m) => m[1])]
    for (const raw of targets) {
      const slug = raw.trim().replace(/^\/+|\/+$/g, "").replace(/\.md$/, "")
      if (slug && slug !== "index" && !urls.has(slug)) problems.push(`content/index.md:${i + 1}: קישור לעמוד שלא קיים באתר, ${raw}`)
    }
  })
}

// ---------------------------------------------------------------- ייבוא

function runImport() {
  const theme = process.env.THEME_DIR ?? (existsSync(join(root, ".theme/scripts/import-notes.mjs")) ? join(root, ".theme") : undefined)
  const run = spawnSync(process.execPath, [join(root, "scripts/import-notes.mjs")], { cwd: root, env: { ...process.env, ...(theme ? { THEME_DIR: theme } : {}) }, encoding: "utf8" })
  const output = `${run.stdout ?? ""}${run.stderr ?? ""}`.trim()
  console.log(`--- הייבוא (${theme ?? "בסיס מ-GitHub"}) ---\n${output}\n`)
  if (run.status !== 0) problems.push("הייבוא נכשל או דיווח על בעיות שמונעות פרסום (הפלט למעלה).")
}

// ---------------------------------------------------------------- content/

// הקישורים בעמודים שהייבוא יצר: כל קישור מצביע לעמוד שקיים ולכותרת שקיימת בו.
function checkContent() {
  const content = join(root, "content")
  const pages = new Map() // כתובת העמוד → { file, headings, doc }
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.name.endsWith(".md")) {
        const slug = path.slice(content.length + 1).replace(/\.md$/, "")
        const doc = parseDoc(readFileSync(path, "utf8"))
        pages.set(slug, { file: `content/${slug}.md`, headings: new Set(headingsOf(doc).map((h) => normalAnchor(h.text))), doc })
      }
    }
  }
  walk(content)

  const published = chapters.filter((chapter) => chapter.doc.props.publish === "true" && chapter.doc.props.url)
  for (const chapter of published) if (!pages.has(chapter.doc.props.url)) problems.push(`${where(chapter)}: הפרק לא נוצר ב-content/ (${chapter.doc.props.url})`)
  const expected = new Set(published.map((chapter) => chapter.doc.props.url))
  // index.md נכתב ביד, ו-callout-studio-quartz.md הוא קובץ ההגדרות שהייבוא מעתיק מהכספת: שניהם לא פרקים.
  const notChapters = new Set(["index", "callout-studio-quartz"])
  for (const slug of pages.keys()) if (!notChapters.has(slug) && !expected.has(slug)) problems.push(`content/${slug}.md: עמוד שאין לו פרק בכספת (שארית של פרק שנמחק או שונה?)`)

  let count = 0
  for (const [slug, page] of pages) {
    page.doc.lines.forEach((line, i) => {
      if (i <= page.doc.fmEnd || page.doc.code[i]) return
      for (const link of wikilinksIn(line)) {
        count++
        const to = link.target.trim() ? pages.get(link.target.trim()) : page
        if (!to) {
          problems.push(`${page.file}:${i + 1}: קישור לעמוד שלא קיים, ${link.raw}`)
          continue
        }
        const anchor = link.anchor?.trim().replace(/\\$/, "")
        if (anchor && !to.headings.has(normalAnchor(anchor)) && !/^ex-\d|^\^/.test(anchor)) problems.push(`${page.file}:${i + 1}: הכותרת לא נמצאה ב-${to.file}, ${link.raw}`)
      }
      for (const match of line.matchAll(/!\[\[([^\]|#]+)/g)) {
        const name = match[1].trim().replace(/\\$/, "")
        if (!existsSync(join(content, "images", name)) && !existsSync(join(content, name))) problems.push(`${page.file}:${i + 1}: תמונה שלא הועתקה ל-content/images, ${name}`)
      }
    })
  }
  console.log(`נבדקו ${pages.size} עמודים ב-content/ ו-${count} קישורים בהם.`)
}

// ---------------------------------------------------------------- סיכום

function report() {
  const list = (title, items) => {
    if (!items.length) return
    console.log(`\n${title}:`)
    for (const item of items) console.log(`  - ${item}`)
  }
  list("לידיעה", warnings)
  list(`${problems.length} בעיות`, problems)
  if (problems.length) {
    console.log("\nהכספת לא תקינה.")
    process.exit(1)
  }
  console.log(`\nהכספת תקינה${chapters.length ? `: ${chapters.length} פרקים, ${linkCount} קישורים` : ""}.`)
}
