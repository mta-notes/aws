---
publish: true
url: rest-apis/29-deploying-and-protecting
description: איך מפרסמים API עם stages, stage variables ו-canary deployments, מי יכול להגיע אליו לפי סוג ה-endpoint, ואיך מגינים עליו מתעבורה לא רצויה - IAM resource policies, AWS WAF, CORS ו-throttling.
---
# חלק 29: פריסה והגנה על API

הפרק הזה מסביר **איך מפרסמים API ואיך מגינים עליו**. אחרי שבנינו את ה־API ([[ח - REST APIs עם API Gateway/28 - בניית API, routes ואינטגרציות|פרק 28]]), צריך להעלות אותו לאוויר ולדאוג שרק מי שצריך יגיע אליו. הפרק עונה על ארבע שאלות:

- איך מפרסמים API, ואיך מחזיקים כמה גרסאות במקביל? ([[#29.1 Stages|29.1]], [[#29.2 Stage variables|29.2]])
- איך מוציאים גרסה חדשה בלי להסתכן? ([[#29.3 Canary deployments|29.3]])
- מי יכול להגיע ל־API? ([[#29.4 סוגי endpoints: מי יכול להגיע ל־API|29.4]], [[#29.6 IAM resource policies|29.6]])
- איך מגינים עליו מתעבורה לא רצויה? ([[#29.5 ארבע הגנות על ה־API|29.5]], [[#29.7 AWS WAF|29.7]], [[#29.8 CORS|29.8]], [[#29.9 Throttling (הגבלת קצב)|29.9]])

## 29.1 Stages

> [!הגדרה] Stage
> **תמונת מצב** (snapshot) של API. כל פריסה (deployment) משויכת ל־stage, ו**חייבים stage כדי לפרוס** את ה־API.

- נותנים לו **איזה שם שרוצים**.
- הוא מזוהה לפי **מזהה ה־API ושם ה־stage**.
- הוא **חלק מה־URL** שבו קוראים ל־API ([[ח - REST APIs עם API Gateway/28 - בניית API, routes ואינטגרציות#28.1 איך יוצרים API ואיך קוראים לו|28.1]]).

מפתחים יוצרים **כמה stages** כדי:

- **להבדיל בין גרסאות** לסביבות פיתוח שונות (כמו `dev` ו־`prod`).
- **לחבר stages שונים ל־backends שונים**, עם **stage variables** ([[#29.2 Stage variables|29.2]]).
- **לבצע אופטימיזציה לפריסה מסוימת**, למשל להפעיל caching או throttling לכל stage.

> [!דוגמה] לדוגמה: dev ו־prod
> - **`prod`** מריץ את גרסה 1.0.2, **החיה ללקוחות**: `https://api-id.execute-api.us-east-2.amazonaws.com/prod/products`
> - **`dev`** מריץ את גרסה 1.0.3, **רק בשבילכם**, עם עדכוני קוד ו־refactoring: `https://api-id.execute-api.us-east-2.amazonaws.com/dev/products`

## 29.2 Stage variables

> [!הגדרה] Stage variable
> משתנה שהערך שלו **שונה בכל stage**, ואפשר להשתמש בו בהגדרות ה־API. כך אותו API מתחבר ל־**backend אחר בכל stage**, בלי לשנות את ה־API עצמו.

> [!דוגמה] לדוגמה: stage variable שבוחר alias של Lambda
> ב־API יש stage variable בשם `lambdaAlias`, ובכל stage הוא מקבל ערך אחר: ב־`prod` הוא `prod`, ב־`beta` הוא `beta`, וב־`dev` הוא `dev`. בצד ה־Lambda יש **aliases** עם אותם שמות ([[ט - Serverless עם Lambda/36 - פריסת פונקציות Lambda#36.5 Aliases|36.5]]), שכל אחד מצביע על גרסה אחרת של הפונקציה (מ־v0.0.1 עד v0.0.9). כך **כל stage מחובר לגרסה אחרת של הפונקציה**.
>
> | Stage | `lambdaAlias` | גרסת הפונקציה שה־alias מצביע עליה |
> | --- | --- | --- |
> | `prod` | `prod` | v0.0.3 |
> | `beta` | `beta` | v0.0.6 |
> | `dev` | `dev` | v0.0.9 |

## 29.3 Canary deployments

> [!הגדרה] Canary release
> אסטרטגיית פיתוח שבה **גרסה חדשה** של API (או תוכנה אחרת) נפרסת **לצורכי בדיקה**, ומקבלת **רק אחוז מהתעבורה**.

כך אפשר להוציא גרסה חדשה בזהירות. בדוגמה הבאה, **10.5% מהתעבורה** של `prod` הולכים ל־**Canary** (‏prod+1), והשאר ל־`prod` הקיים. **המדדים נשלחים ל־CloudWatch** ([[ח - REST APIs עם API Gateway/30 - ניטור ושיפור ביצועים של API#30.1 מדדים ב־CloudWatch|30.1]]), כך שאפשר לבדוק איך הגרסה החדשה מתנהגת לפני שמעבירים אליה את כל התעבורה. אם רוצים, מעלים בהדרגה את האחוז.

> [!לא-קריטי]- לא קריטי: הפקודות של canary
> יוצרים deployment עם canary ל־stage ‏`prod`:
>
> ```bash
> aws apigateway create-deployment \
>     --canary-settings '{
>         "percentTraffic": 10.5,
>         "useStageCache": false,
>         "stageVariableOverrides": { "sv1": "val2", "sv2": "val3" }
>     }' \
>     --rest-api-id 4wk1k4onj3 \
>     --stage-name prod
> ```
>
> ה־`stageVariableOverrides` **דורס** stage variables רק ב־canary, ולכן אפשר להפנות אותו ל־backend החדש.
>
> כדי לעדכן את ה־canary (למשל להעלות ל־25% מהתעבורה):
>
> ```bash
> aws apigateway update-stage \
>     --rest-api-id 4wk1k4onj3 \
>     --stage-name prod \
>     --patch-operations op=replace,path=/canarySettings/percentTraffic,value=25.0
> ```

## 29.4 סוגי endpoints: מי יכול להגיע ל־API

כשיוצרים API, בוחרים גם **איפה הוא נגיש**. API Gateway מטפל בקריאות API משלושה סוגי endpoints:

| סוג | למי | זמין ב־ |
| --- | --- | --- |
| **Edge-optimized** | **clients מפוזרים גלובלית**. API Gateway משתמש ב־**CloudFront distribution** משלו כדי לקצר את זמן ההלוך־חזור של בקשות ותשובות ([[ג - התשתית הגלובלית של AWS/11 - Regions ו-Availability Zones#11.6 Points of Presence\|11.6]]) | **רק REST APIs** (לא HTTP ולא WebSocket) |
| **Regional** | **clients באותו Region**. מומלץ למקרים כלליים | **כל הסוגים** (REST, ‏HTTP, ‏WebSocket) |
| **Private** | נגיש **רק מתוך ה־Amazon VPC** שלכם. ל־APIs פנימיים או ל־microservices פרטיים | **רק REST APIs** |

שלושת הסוגים האלה מופיעים גם בתמונה ב־[[ח - REST APIs עם API Gateway/28 - בניית API, routes ואינטגרציות#28.5 מה אפשר לחבר מאחורי ה־API|28.5]].

## 29.5 ארבע הגנות על ה־API

ל־API Gateway יש **ארבע הגנות** מפני תעבורה לא רצויה. כל אחת עונה על שאלה אחרת:

| ההגנה | השאלה שהיא עונה עליה |
| --- | --- |
| **Resource policies** ([[#29.6 IAM resource policies\|29.6]]) | **מי** מורשה לקרוא ל־API (חשבון, או כתובת IP)? |
| **AWS WAF** ([[#29.7 AWS WAF\|29.7]]) | האם הבקשה **עצמה** נראית כמו התקפה? |
| **CORS** ([[#29.8 CORS\|29.8]]) | האם **דפדפן** מדומיין אחר רשאי לקרוא ל־API? |
| **Throttling** ([[#29.9 Throttling (הגבלת קצב)\|29.9]]) | **כמה** בקשות מותר לשלוח? |

ההגנות האלה מגינות על **התעבורה**. כדי לזהות **מי המשתמש**, ולהתיר רק למשתמשים מחוברים, משתמשים ב־user pool של Cognito ([[ו - אפליקציות מאובטחות עם Cognito/22 - User pools ו-identity pools#22.4 דוגמה: user pool עם API Gateway|22.4]]).

## 29.6 IAM resource policies

ב־**REST APIs** אפשר להשתמש ב־**IAM resource policies** כדי לשלוט בגישה ל־endpoint של ה־API. אלה resource-based policies ([[ה - אבטחת גישה עם IAM/19 - הרשאות עם IAM#19.2 מבוססת זהות מול מבוססת משאב|19.2]]).

> [!דוגמה] לדוגמה: שתי דוגמאות
> 1. **הרשאות IAM** שמאפשרות למשתמשים **בחשבון AWS אחר** לגשת ל־API שלכם.
> 2. **הגבלת הגישה ל־stage ‏`dev`** רק לאנשים **במשרד**, לפי **כתובת ה־IP** של רשת המשרד.

## 29.7 AWS WAF

> [!הגדרה] AWS WAF (Web Application Firewall)
> **firewall לאפליקציות web**, שעוזר להגן על אפליקציות web או APIs מפני **פרצות web נפוצות**. אפשר לפרוס אותו על API Gateway.

מה הוא עושה:

- מגן מפני פרצות נפוצות כמו **SQL injection** ו־**cross-site scripting (XSS)**.
- מזהה **מחרוזת או ביטוי רגולרי** מסוימים.
- חוסם בקשות לפי המקור שלהן:
  - **טווחי כתובות IP** מסוימים.
  - **מדינה או אזור** מסוימים.
  - **user agents** מסוימים, **בוטים רעים** ו־**content scrapers**.

WAF מסנן **בקשות**. להגנה מפני מתקפות **DDoS** יש שירות נפרד, **AWS Shield**, שמופיע ב־[[ג - התשתית הגלובלית של AWS/12 - קטגוריות השירותים#12.5 אבטחה, זהויות וציות|12.5]].

## 29.8 CORS

> [!הגדרה] CORS (Cross-Origin Resource Sharing)
> **יכולת אבטחה של הדפדפן** ש**מגבילה בקשות HTTP בין origins**, שמתחילות מסקריפטים שרצים בדפדפן.

ראינו CORS גם ב־S3 ([[ד - פתרונות אחסון עם S3/16 - ניהול גישה ל-S3#16.4 CORS|16.4]]). כאן זה אותו רעיון, על ה־API.

> [!הגדרה] Origin
> **פרוטוקול + דומיין + פורט**. לכן אלה origins **שונים**:
> - `https://abc.com` → `https://api.abc.com` (**subdomain** שונה)
> - `https://abc.com` → `http://abc.com` (**פרוטוקול** שונה)
> - `https://abc.com` → `https://abc.com:3000` (**פורט** שונה)

> [!חשוב] מתי זה רלוונטי
> **הדפדפן** הוא שאוכף CORS, ולכן זה רלוונטי **רק אם ה־clients שלכם הם דפדפנים**. אם ה־API יקבל בקשות cross-origin, צריך **להפעיל בו תמיכה ב־CORS**. כך מקבלים את הבקשות שרוצים, וחוסמים בקשות cross-origin לדומיינים שלא התירו במפורש את ה־origin.

> [!דוגמה] לדוגמה: בקשת cross-origin עם CORS
> דף ב־`www.abc.com` רוצה לשלוח בקשת **AJAX** (‏Asynchronous JavaScript And XML: שליחת נתונים לשרת וממנו **ברקע**, בלי לרענן את הדף) ל־`abc.abc.com`:
> 1. הדפדפן שולח קודם בקשת **OPTIONS** (‏**pre-flight**).
> 2. השרת (`abc.abc.com`) עונה: "כן, `www.abc.com` בסדר".
> 3. רק אז הדפדפן שולח את ה־**POST**, ומקבל **Response 200**.

כשה־API נמצא ב־API Gateway, הוא זה ש**יודע על `www.abc.com`** ועונה ל־pre-flight. הוא יכול גם **לבצע מניפולציות** אם צריך, לפני שהבקשה מגיעה ל־Lambda.

## 29.9 Throttling (הגבלת קצב)

> [!הגדרה] Throttling
> **הגבלת קצב** הבקשות ל־API. שגיאת **‏429 Too Many Requests** בתשובה מ־API Gateway מסמנת **שהבקשה הוגבלה** (throttled).

אפשר להגביל ב**כמה רמות**. הטבלה מסודרת **מהמפורט לכללי**, וזה גם הסדר שבו API Gateway מחיל אותן:

| רמה | מה מגבילים | פרטים |
| --- | --- | --- |
| **client ו־method** | כל client ב־usage plan, בכל method בנפרד (REST) | למשל מגבלות שונות ל־`/resource/GET`, ‏`/resource/POST` ו־`/resource/PUT` |
| **client** | כל client, דרך **usage plan** (ברמת ה־API או ה־stage) (REST) | למשל usage plan שונה למשתמשים, לשותפים ולשירותים |
| **stage, method או route** | קצב לכל stage, או לכל method (REST) או route (HTTP) | הקצב **לא יכול להיות גבוה** מהמגבלה של רמת החשבון |
| **חשבון (account)** | כל ה־APIs בחשבון **חולקים מכסה אזורית** (Region-wide) | **10,000 בקשות לשנייה** (rps). זו **מגבלה רכה** (soft limit), שאפשר להעלות לפי בקשה |

> [!אמלק] אמל"ק
> - **Stage** = snapshot של API, חובה לפריסה, חלק מה־URL. משמש לסביבות (dev, ‏prod), ל־backends שונים (**stage variables**) ולאופטימיזציה לכל stage.
> - **Canary deployment** = שולחים **אחוז מהתעבורה** לגרסה חדשה כדי לבדוק אותה.
> - **סוגי endpoints:** ‏**Edge-optimized** (גלובלי, CloudFront, רק REST), ‏**Regional** (מומלץ, כל הסוגים), ‏**Private** (רק מתוך VPC, רק REST).
> - **ארבע הגנות:** ‏**IAM resource policies** (גישה בין חשבונות, הגבלה לפי IP), ‏**AWS WAF** (‏SQL injection, ‏XSS, חסימה לפי IP, מדינה ובוטים), ‏**CORS** (בדפדפן, ‏origin = פרוטוקול + דומיין + פורט, ‏pre-flight עם OPTIONS), ‏**Throttling**.
> - **Throttling:** ‏**429** = הוגבל. חשבון = **10,000 rps** (מגבלה רכה), ואפשר גם לפי stage, ‏method, ‏client (‏usage plan). מוחל **מהמפורט לכללי**.

## 29.10 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A web application uses Amazon API Gateway. The API is backed by a Lambda function that has two aliases, one for dev and one for prod. The developer wants separate dev and prod environments.
>
> How can this be done with the LEAST configuration?
>
> - A. Create a REST API for each environment, integrate each one with the matching alias, and deploy each API to its own stage
> - B. Create one REST API that calls the function through a stage variable in place of the alias, deploy it to a dev stage and a prod stage, and set the variable in each stage to a different alias
> - C. Create one REST API integrated with the dev alias and deployed to dev, with a canary release for prod that calls the prod alias
> - D. Create one REST API integrated with the prod alias and deployed to prod, with a canary release for dev that calls the dev alias

> [!תשובה]- תשובה
> התשובה: **B**. ‏API אחד עם שני **stages**, וב־**stage variable** שונה בכל stage, שמפנה ל־alias אחר של אותה פונקציה (ראה [[#29.1 Stages|29.1]], [[#29.2 Stage variables|29.2]]).
> - **A** עובד, אבל דורש לנהל שני APIs.
> - **C** ו־**D:** ‏canary מיועד להעביר **חלק מהתעבורה** לגרסה חדשה בהדרגה (ראה [[#29.3 Canary deployments|29.3]]), לא לסביבות נפרדות.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן DVA-C02](https://d1.awsstatic.com/training-and-certification/docs-dev-associate/AWS-Certified-Developer-Associate_Sample-Questions.pdf), שאלה 8 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> A team wants to test a new API Gateway deployment on a small slice of live traffic on the `prod` stage before fully promoting it. If error rates rise, the team wants to roll back quickly.
>
> Which two actions set this up correctly? (Select TWO.)
>
> - A. Create a separate REST API just for the new version, and update every client to call its URL
> - B. Enable canary settings on the `prod` stage, and send a small percentage of the traffic to the new deployment
> - C. Disable stage variables on the canary, so it always calls the same Lambda alias as the baseline
> - D. Set CloudWatch alarms on the canary's error rate and latency, before promoting it to all of the traffic
> - E. Delete the `prod` stage and recreate it from the new deployment, since stages can't split traffic

> [!תשובה]- תשובה
> התשובה: **B** ו־**D**. זה בדיוק **canary release**: הגרסה החדשה מקבלת רק אחוז מהתעבורה של ה־stage (ראה [[#29.3 Canary deployments|29.3]]). המדדים נשלחים ל־CloudWatch, ו־**alarm** על ספים של שגיאות ו־latency מתריע על בעיה לפני שמעבירים את כל התעבורה (ראה [[ט - Serverless עם Lambda/37 - ניטור ודיבוג#37.2 Amazon CloudWatch|37.2]]).
> - **A:** לא צריך API נפרד. ה־canary הוא חלק מאותו stage.
> - **C:** ב־canary אפשר דווקא **לדרוס** stage variables (`stageVariableOverrides` בדוגמה ב־[[#29.3 Canary deployments|29.3]]), וכך להפנות אותו לגרסה החדשה.
> - **E:** ‏stages כן תומכים בחלוקת תעבורה, עם canary.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 27 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> Which AWS service lets a customer create rules that filter web requests by conditions such as IP address ranges, HTTP headers, or request rate, and apply them to CloudFront distributions, Application Load Balancers, and API Gateway?
>
> - A. AWS Shield
> - B. Amazon GuardDuty
> - C. AWS WAF
> - D. AWS Firewall Manager

> [!תשובה]- תשובה
> התשובה: **C**. ‏AWS WAF הוא firewall לאפליקציות web ול־APIs. הוא מגן מפני פרצות נפוצות, וחוסם בקשות לפי המקור שלהן, למשל טווחי IP (ראה [[#29.7 AWS WAF|29.7]]). פורסים אותו על API Gateway, וגם CloudFront משתמש בו (ראה [[ג - התשתית הגלובלית של AWS/11 - Regions ו-Availability Zones#11.6 Points of Presence|11.6]]).
> - **D:** ‏Firewall Manager לא מסנן בקשות בעצמו, אלא מנהל באופן מרכזי חוקי WAF בכמה חשבונות.
> - **A:** ‏Shield מגן מפני מתקפות DDoS.
> - **B:** ‏GuardDuty מזהה איומים לפי הפעילות בחשבון.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Cloud Practitioner (CLF-C02)](https://www.certsafari.com/aws/cloud-practitioner-foundational/practice-questions), שאלה 12 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> An HTML form is hosted in a public Amazon S3 bucket. The form uses JavaScript to post data to an API Gateway endpoint that is integrated with Lambda functions. Every method returns valid responses when tested in the API Gateway console.
>
> Which steps are needed so that the form can post to the API and get a valid response? (Choose TWO.)
>
> - A. Configure the S3 bucket to allow CORS
> - B. Host the form on Amazon EC2 instead of Amazon S3
> - C. Request a quota increase for API Gateway
> - D. Enable CORS in API Gateway
> - E. Configure the S3 bucket for static website hosting

> [!תשובה]- תשובה
> התשובות: **D** ו־**E**. הדף מגיע מהדומיין של האתר ב־S3, וה־API נמצא בדומיין אחר, אז ה־**API** צריך לתמוך ב־CORS (ראה [[#29.8 CORS|29.8]]). כדי שהטופס יוגש כאתר, מגדירים את ה־bucket ל**אירוח אתר סטטי** (ראה [[ד - פתרונות אחסון עם S3/14 - יצירת buckets#14.3 גישה ל־bucket עם URL|14.3]]).
> - **A:** ‏CORS על ה־bucket מתיר לדומיינים אחרים לגשת **ל־bucket** (ראה [[ד - פתרונות אחסון עם S3/16 - ניהול גישה ל-S3#16.4 CORS|16.4]]). כאן הבקשה החוצה הולכת ל־API.
> - **B:** אין יתרון בשרת EC2 בשביל דף סטטי.
> - **C:** הבעיה היא לא מכסה.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן SAP-C02](https://d1.awsstatic.com/training-and-certification/docs-sa-pro/AWS-Certified-Solutions-Architect-Professional_Sample-Questions.pdf), שאלה 3 (בניסוח חופשי).
