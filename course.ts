// הגדרות הקורס: הקובץ היחיד שחובה לערוך בקורס חדש. כל השאר (עיצוב, רכיבים,
// פריסה) מגיע מריפו הבסיס, mta-notes/course-kit, שנמשך ל-.theme/ בכל בנייה.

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
    lead: "ממושגי הענן, התמחור והתשתית הגלובלית, דרך S3, IAM ו-Cognito, ועד DynamoDB, API Gateway, Lambda, EC2 ו-FastAPI. כל החומר מהמצגות, מסודר לפי פרקים, עם צילומי מסך מהשקפים.",
  },
})

export default site.config
export const layout = site.layout
