// בודק שהכלים check-vault.mjs ו-renumber-chapters.mjs לא מקלקלים את הכספת: מעתיק אותה (ואת
// הסקריפטים) לתיקייה זמנית, עושה פעולות הלוך-חזור, ובודק שהכספת חוזרת זהה לבייט למקור.
// הכספת האמיתית לא נוגעת. מריצים אחרי כל שינוי באחד מהסקריפטים:
//
//   node scripts/test-vault-tools.mjs
//
// נבדקים: הוספה ואז מחיקה, הזזה ואז הזזה חזרה, שינוי שם של פרק ושל נושא והחזרה, מחיקה שנדחית
// כי יש קישורים לפרק (והכספת לא משתנה), ושחזור מגיבוי. הכספת צריכה להיות תקינה לפני
// (node scripts/check-vault.mjs), אחרת הבדיקה נעצרת מיד.

import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { courseRoot, readChapters, vaultDir } from "./vault-lib.mjs"

const source = courseRoot
const vault = await vaultDir(source)
const { topics, chapters } = readChapters(vault)

const tmp = mkdtempSync(join(tmpdir(), "vault-tools-"))
const course = join(tmp, "course")
mkdirSync(join(course, "scripts"), { recursive: true })
mkdirSync(join(course, "content"))
for (const script of ["vault-lib.mjs", "check-vault.mjs", "renumber-chapters.mjs"]) cpSync(join(source, "scripts", script), join(course, "scripts", script))
cpSync(join(source, "import.config.mjs"), join(course, "import.config.mjs"))
if (existsSync(join(source, "content/index.md"))) cpSync(join(source, "content/index.md"), join(course, "content/index.md"))
const config = (await import(join(source, "import.config.mjs"))).default
const copy = join(course, config.vault)
mkdirSync(copy)
for (const topic of topics) cpSync(join(vault, topic.folder), join(copy, topic.folder), { recursive: true })

const snapshot = () => {
  const out = new Map()
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (entry.isDirectory()) walk(path)
      else out.set(path.slice(course.length), readFileSync(path, "utf8"))
    }
  }
  walk(join(course, config.vault))
  if (existsSync(join(course, "content/index.md"))) out.set("/content/index.md", readFileSync(join(course, "content/index.md"), "utf8"))
  return out
}
const same = (a, b) => a.size === b.size && [...a].every(([key, text]) => b.get(key) === text)

const run = (...args) => spawnSync(process.execPath, [join(course, "scripts/renumber-chapters.mjs"), ...args], { cwd: course, encoding: "utf8" })
const check = () => spawnSync(process.execPath, [join(course, "scripts/check-vault.mjs")], { cwd: course, encoding: "utf8" })

let failed = 0
const test = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}`)
  if (!ok) {
    failed++
    if (detail) console.log(detail.split("\n").map((line) => `    ${line}`).join("\n"))
  }
}

const before = snapshot()
test("הכספת תקינה לפני הבדיקות", check().status === 0, check().stdout)
if (failed) finish()

const total = chapters.length
const middle = Math.ceil(total / 2)
const at = chapters.find((chapter) => chapter.num === middle)

// הוספה ואז מחיקה.
let r = run("insert", String(middle), "--topic", at.topic.folder, "--name", "פרק בדיקה", "--page", "test-chapter", "--apply")
test(`insert ${middle} (עם שלד)`, r.status === 0 && readChapters(join(course, config.vault)).chapters.length === total + 1, r.stdout + r.stderr)
r = run("delete", String(middle), "--apply")
test(`delete ${middle} מחזיר את הכספת לאיך שהייתה`, r.status === 0 && same(before, snapshot()), r.stdout + r.stderr)

// נושא חדש (תיקייה ריקה, ולכן צריך --slug): הוספה בסוף הקורס ומחיקה.
mkdirSync(join(copy, "כ - נושא בדיקה"))
r = run("insert", String(total + 1), "--topic", "כ - נושא בדיקה", "--slug", "test-topic", "--name", "פרק ראשון", "--page", "first", "--apply")
test("insert בנושא חדש (עם --slug)", r.status === 0 && readChapters(join(course, config.vault)).chapters.length === total + 1, r.stdout + r.stderr)
r = run("delete", String(total + 1), "--apply")
test("delete של הפרק בנושא החדש", r.status === 0 && same(before, snapshot()), r.stdout + r.stderr)

// הזזה של הפרק הראשון לסוף וחזרה.
r = run("move", "1", String(total), "--apply")
test(`move 1 ${total}`, r.status === 0, r.stdout + r.stderr)
r = run("move", String(total), "1", "--apply")
test(`move ${total} 1 מחזיר`, r.status === 0 && same(before, snapshot()), r.stdout + r.stderr)

// שינוי שם של פרק, והחזרה.
const original = at.fileName.replace(/^\d+ - /, "").replace(/\.md$/, "")
r = run("rename", String(middle), "שם זמני לבדיקה", "--apply")
test(`rename ${middle}`, r.status === 0, r.stdout + r.stderr)
r = run("rename", String(middle), original, "--apply")
test(`rename ${middle} חזרה`, r.status === 0 && same(before, snapshot()), r.stdout + r.stderr)

// שינוי שם של נושא, והחזרה (האות נשארת).
const topic = topics[0]
r = run("rename-topic", topic.folder, `${topic.letter} - שם זמני`, "--apply")
test(`rename-topic "${topic.folder}"`, r.status === 0, r.stdout + r.stderr)
r = run("rename-topic", `${topic.letter} - שם זמני`, topic.folder, "--apply")
test("rename-topic חזרה", r.status === 0 && same(before, snapshot()), r.stdout + r.stderr)

// מחיקה של פרק שמקשרים אליו: נדחית, והכספת לא משתנה.
const linked = chapters.find((chapter) => chapters.some((other) => other !== chapter && other.text.includes(`${String(chapter.num).padStart(2, "0")} - ${chapter.name}`)))
if (linked) {
  r = run("delete", String(linked.num), "--apply")
  test(`delete ${linked.num} נדחה כי מקשרים אליו, ושום דבר לא משתנה`, r.status === 1 && same(before, snapshot()), r.stdout + r.stderr)
}

// שחזור מגיבוי.
r = run("delete", String(total), "--force", "--apply")
const backup = r.stdout.match(/גיבוי: (.+)/)?.[1]?.trim()
test("delete --force יוצר גיבוי", Boolean(backup))
if (backup) {
  r = run("restore", backup)
  test("restore מחזיר את הכספת", r.status === 0 && same(before, snapshot()), r.stdout + r.stderr)
}

finish()

function finish() {
  rmSync(tmp, { recursive: true, force: true })
  console.log(failed ? `\n${failed} בדיקות נכשלו.` : "\nכל הבדיקות עברו.")
  process.exit(failed ? 1 : 0)
}
