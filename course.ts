// הגדרות הקורס: הקובץ היחיד שחובה לערוך בקורס חדש. כל השאר (עיצוב, רכיבים,
// פריסה) מגיע מריפו הבסיס, mta-notes/quartz-hebrew, שנמשך ל-.theme/ בכל בנייה.

import { createSite } from "./theme/site"

const repository = "mta-notes/aws"

const site = await createSite({
  name: "מבוא לענן ו-Serverless עם AWS",
  repository,
  baseUrl: "mta-notes.github.io/aws",
  // ענן, על כתום.
  icon: "cloud",
  color: "#c2410c",

  hero: {
    eyebrow: "סיכום המצגות, סמסטר א' 2027",
    title: "ענן ו-Serverless,",
    titleAccent: "עם AWS.",
    lead: "ממושגי הענן, התמחור והתשתית הגלובלית, דרך S3, IAM ו-Cognito, ועד DynamoDB, API Gateway ו-Lambda. כל החומר מהמצגות, מסודר לפי נושאים, עם צילומי מסך מהשקפים.",
    primary: { text: "להתחיל לקרוא" },
    secondary: { text: "הקוד ב-GitHub", href: `https://github.com/${repository}`, icon: "github" },
  },
})

export default site.config
export const layout = site.layout
