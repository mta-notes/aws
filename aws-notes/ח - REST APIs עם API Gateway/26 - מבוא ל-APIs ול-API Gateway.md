---
publish: true
url: rest-apis/26-apis-and-api-gateway
description: "מה זה API, איך בקשות ותשובות עובדות, מה ההבדל בין REST ל-RESTful API, ומה זה Amazon API Gateway: מה הוא עושה ובין אילו שלושה סוגי APIs אפשר לבחור."
---
# חלק 26: מבוא ל־APIs ול־API Gateway

הפרק הזה מסביר **מה זה API, ולמה צריך שירות כמו API Gateway**. הוא עונה על שלוש שאלות:

- מה זה API, ואיך client ושרת מדברים דרכו? ([[#26.1 מה זה API|26.1]], [[#26.2 איך נראית אפליקציה עם API|26.2]], [[#26.3 בקשה, תשובה וקודי סטטוס|26.3]])
- מה זה REST? ([[#26.4 REST ו־RESTful API|26.4]])
- מה עושה API Gateway, ואיזה סוג API בוחרים בו? ([[#26.5 מה זה API gateway|26.5]], [[#26.6 Amazon API Gateway|26.6]], [[#26.7 שלושה סוגי APIs|26.7]])

## 26.1 מה זה API

> [!הגדרה] API (Application Programming Interface)
> מנגנון תוכנה ש**מפשט את הפיתוח**: דרך מסודרת שבה תוכנה אחת מבקשת דברים מתוכנה אחרת.

API מפשט את הפיתוח בשלוש דרכים:

- **מסתיר את פרטי המימוש** (abstracting implementation details): מי שקורא ל־API לא צריך לדעת איך הוא עובד מבפנים.
- **חושף רק את מה שהמפתח צריך**: רק את האובייקטים או הפעולות שרלוונטיים לו.
- **קובע איך ספק המידע ומשתמש המידע מתקשרים**: שני הצדדים מסכימים על הדרך.

## 26.2 איך נראית אפליקציה עם API

באפליקציית web טיפוסית, ה־**clients שולחים בקשות** ל־**API שיושב על שרת web**, ומקבלים ממנו תשובות. ה־API הוא **הממשק למשאבים** של האפליקציה, כמו מסדי נתונים: ה־client לא ניגש למסד הנתונים בעצמו, אלא מבקש מה־API.

הרבה שירותי web מציעים APIs למפתחים. למשל, רשתות חברתיות כמו Facebook ו־Twitter, ושירותי תשלום כמו Amazon Pay ו־PayPal. ה־APIs האלה מקלים על כתיבת קוד שעובד איתם.

> [!דוגמה] לדוגמה: חיבור האתר למסד הנתונים
> המידע על המוצרים של בית הקפה כבר שמור במסד נתונים. סופיה רוצה להשתמש ב־**API** כדי **לחבר את האתר למסד הנתונים**. היא רוצה לבדוק את ה־front end ולקבל אישור מפרנק ומרתה **לפני** שהיא משלימה את האינטגרציה המלאה.
>
> החלק שהיא בונה כאן הוא **API Gateway REST API**, וזה הנושא של שאר הפרקים בנושא הזה.

## 26.3 בקשה, תשובה וקודי סטטוס

ה־client והשרת מדברים בבקשות ובתשובות:

- **בקשה** (request): נשלחת בפרוטוקול סטנדרטי, כמו SOAP, ‏WebSockets, ‏HTTP או HTTPS. למשל, `GET` על הנתיב `/products`.
- **תשובה** (response): כוללת **נתונים** ו**קוד סטטוס**. בדוגמה, `"status": 200`.

```json
{
    "results": {
        …data…
    },
    "status": 200
}
```

קוד הסטטוס אומר אם הבקשה הצליחה. יש שלוש קבוצות עיקריות:

| קוד | מה זה אומר | דוגמאות |
| --- | --- | --- |
| **20x** | **הצלחה** | 200, ‏201 |
| **40x** | ה־client **צריך לעשות משהו אחרת**. למשל, הוא שלח סיסמה שגויה, או לא שלח מידע שהשרת צריך | 403, ‏412 |
| **50x** | **משהו השתבש, ולא באשמת ה־client**. למשל, השרת נתקל בשגיאת תכנות או בכשל של משאב | 500, ‏501 |

מכאן גם איך מטפלים בשגיאה: על **40x** מתקנים את מה שה־client עושה, ועל **50x** מנסים שוב.

## 26.4 REST ו־RESTful API

> [!הגדרה] REST (Representational State Transfer)
> **סגנון ארכיטקטוני** (architectural style): דרך **סטנדרטית לבנות בקשות** מ־client לשרת. REST מתאר **עקרונות ואילוצים** לבניית מערכות web מדרגיות. הוא הוגדר על ידי **Roy Fielding** בעבודת הדוקטורט שלו, ב־**2000**.

> [!הגדרה] RESTful API
> API ש**עומד בעקרונות REST**: המימוש שלהם בעולם האמיתי. הוא משתמש ב־**HTTP** לתקשורת בין client לשרת, ו**חושף משאבים דרך URLs** עם **שיטות HTTP סטנדרטיות**.

REST הוא **סגנון**, לא קוד. REST הוא התיאוריה, ו־RESTful API הוא המימוש שלה:

| REST | RESTful API |
| --- | --- |
| שרטוט (blueprint) | הבניין שבונים |
| חוקי השחמט | משחק שחמט שמשחקים |
| מתכון | המנה המבושלת |

**העקרונות של REST:**

| עיקרון | מה הוא אומר |
| --- | --- |
| **Statelessness** | השרת **לא שומר מצב** של ה־client בין בקשות: הוא לא זוכר מי שלח בקשה קודמת |
| **Client-Server Separation** | הממשק (UI) **נפרד** מהלוגיקה של אחסון הנתונים |
| **Cacheable Responses** | התשובה צריכה להגיד **אם מותר לשמור אותה** ב־cache |
| **Uniform Interface** | משתמשים בשיטות HTTP **כמו שצריך**: ‏GET, ‏POST, ‏PUT, ‏DELETE |
| **Resource-Based** | ה־API מדבר על **משאבים** (שמות עצם, כמו `/products`), לא על **פעולות** (פעלים) |
| **Layered System** | ה־client **לא צריך לדעת** אם יש מתווכים בדרך |

העיקרון הראשון, **stateless**, חשוב במיוחד בעבודה עם Lambda: פונקציה לא שומרת מצב בין הפעלות (ראה [[ט - Serverless עם Lambda/32 - כתיבה והגדרה של פונקציות#32.3 איפה הפונקציה רצה: סביבה זמנית ו־cold start|32.3]]).

## 26.5 מה זה API gateway

> [!הגדרה] API gateway
> **proxy** (מתווך) שיושב **בין ה־client לשרת** (או לשרתים שמאחורי load balancer). התפקיד שלו: לטפל ברוב **הבעיות הנפוצות** שמפתחים נתקלים בהן כשהם מנהלים אפליקציות דינמיות מבוססות שרת.

במקום שכל שרת יטפל בזה לבד, ה־gateway עושה את זה **בדרך**:

- **מגביל את קצב הבקשות.**
- **מאשר או חוסם בקשות** לפי המקור שלהן.
- **מאמת את ה־developer key** של מי ששולח את הבקשה.
- **זורק בקשות לא תקינות**, לפני שהן מגיעות לשרת.
- **מנתב בקשות לפי מיקום**, למשל למסד הנתונים בארה"ב או באירופה.
- **מוציא פונקציונליות משותפת** מהשרת.
- **מקטין את מספר הבקשות** שמגיעות לשרת.

## 26.6 Amazon API Gateway

> [!הגדרה] Amazon API Gateway
> שירות **מנוהל לגמרי ו־serverless** (ראה [[ט - Serverless עם Lambda/30 - מבוא ל-serverless ול-Lambda#30.1 שרתים מול serverless|30.1]]), שבו מפתחים **יוצרים, מפרסמים, מתחזקים, מנטרים ומאבטחים** APIs בכל קנה מידה. הוא **"הדלת הקדמית"** (front door) שדרכה אפליקציות ניגשות לנתונים, ללוגיקה העסקית או לפונקציונליות של שירותי ה־backend.

![[deck6-slide17.png|התרשים של Amazon API Gateway: ה־clients פונים אליו, יש לו cache ושליחת מדדים ל־CloudWatch, והוא מעביר בקשות ל־Lambda, ל־EC2, לשירותי AWS אחרים ולשירותים ב־VPC וב־on-premises]]

מה חשוב לדעת עליו:

- **הוא מתחבר בקלות לשירותי AWS אחרים.** אולי אתם לא רוצים לתחזק שרת בכלל, ובוחרים ב־**serverless**. אז API Gateway **מיירט בקשות** מ־clients, **מעבד ומתאים את הנתונים** אם צריך, ומעביר אותם הלאה, למשל ל־**AWS Lambda**. בדרך חזרה הוא יכול לעבד את הנתונים מ־Lambda לפני שהוא שולח אותם ל־client.
- **הוא נותן שליטה וגמישות.** אפשר להשתמש בו **במקום** ש־clients יתחברו **ישירות ל־DynamoDB** ([[ז - NoSQL עם DynamoDB/23 - טבלאות, מפתחות ואינדקסים ב-DynamoDB|פרק 23]]).
- **הוא יוצר שני סוגי APIs:** RESTful ו־WebSocket ([[#26.7 שלושה סוגי APIs|26.7]]).
- **משלמים רק על מה שמשתמשים בו:** על **קריאות ה־API** שמתקבלות ועל **כמות הנתונים שיוצאת**.

מה רואים בתמונה: ה־clients (אפליקציות web ומובייל, משתמשים מחוברים ודשבורדים, מכשירי IoT, ואפליקציות פרטיות ב־VPC וב־on-premises) פונים ל־API Gateway. יש לו **cache**, והוא שולח מדדים ל־**Amazon CloudWatch**. מאחוריו נמצאים פונקציות Lambda, ‏endpoints ציבוריים על EC2, כל שירות AWS אחר, ‏endpoints ציבוריים אחרים, ו־endpoints ב־VPC וב־on-premises.

## 26.7 שלושה סוגי APIs

ב־API Gateway בוחרים סוג API לפי שתי שאלות. השאלה הראשונה: **איזה סוג תקשורת צריך?**

| **RESTful** | **WebSocket** |
| --- | --- |
| בקשה/תשובה (request/response) | **ערוץ תקשורת דו־כיווני** |
| שיטות HTTP, כמו GET ו־POST | |
| תקשורת **קצרה** | תקשורת **ארוכה** |
| **Stateless** | **Stateful** |

> [!לא-קריטי]- לא קריטי: הערה על המונח RESTful
> לא כל בקשת HTTP שאפליקציה שולחת היא באמת RESTful. אבל לשם הפשטות, בנושא הזה משתמשים במונח RESTful כדי להבדיל בין HTTP ל־WebSockets.

השאלה השנייה, אם בחרתם ב־RESTful: **כמה יכולות צריך?** יש שני סוגים של RESTful APIs:

| **REST API** (Advanced Mode) | **HTTP API** |
| --- | --- |
| נותן למפתח **שליטה מלאה** על הבקשות והתשובות | **מפשט** את הפיתוח של APIs שצריכים **רק פונקציונליות של API proxy** |
| תומך ביכולות **שעוד לא קיימות** ב־HTTP APIs | תוכנן ל**עלות הכי נמוכה** ול־**latency הכי נמוך** |

ובעברית פשוטה: צריכים את כל היכולות? **REST API**. צריכים רק proxy פשוט, זול ומהיר? **HTTP API**.

בפרק הבא ([[ח - REST APIs עם API Gateway/27 - בניית API, routes ואינטגרציות|פרק 27]]) בונים API כזה.

> [!אמלק] אמל"ק
> - **API** מפשט פיתוח: מסתיר מימוש, חושף רק מה שצריך, וקובע איך ספק וצרכן מתקשרים.
> - **clients שולחים בקשות** ל־API ומקבלים **תשובה** עם נתונים וקוד סטטוס. **20x** הצלחה, **40x** ה־client צריך לשנות משהו, **50x** בעיה בשרת.
> - **REST** = סגנון ארכיטקטוני (התיאוריה, Roy Fielding, ‏2000). **RESTful API** = המימוש, עם HTTP ו־URLs.
> - **העקרונות:** stateless, הפרדת client-server, cacheable, ממשק אחיד (שיטות HTTP), מבוסס משאבים, מערכת בשכבות.
> - **API gateway** = proxy בין client לשרת, שמטפל בבעיות נפוצות: הגבלת קצב, סינון, אימות מפתח, ניתוב, והקטנת העומס על השרת.
> - **Amazon API Gateway** = שירות מנוהל ו־serverless ליצירה, פרסום, תחזוקה, ניטור ואבטחה של APIs. "הדלת הקדמית" של ה־backend. משלמים על קריאות ועל נתונים שיוצאים.
> - **RESTful** = בקשה/תשובה, קצר, stateless. **WebSocket** = דו־כיווני, ארוך, stateful.
> - **REST API** = שליטה מלאה ויותר יכולות. **HTTP API** = proxy פשוט, הכי זול והכי מהיר.

## 26.8 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A developer is building a REST API with AWS Lambda behind Amazon API Gateway. The API must scale automatically and must not keep any user session data between requests.
>
> Which design principle best supports this requirement?
>
> - A. Keep session state in the function's environment variables
> - B. Store session data in the /tmp directory
> - C. Design the API to be stateless and keep any required state in an external store
> - D. Enable sticky sessions at the API Gateway level

> [!תשובה]- תשובה
> התשובה: **C**. זה עיקרון ה־**statelessness** של REST: השרת **לא שומר מצב** של ה־client בין בקשות (ראה [[#26.4 REST ו־RESTful API|26.4]]). כל בקשה עומדת בפני עצמה, ולכן אפשר לגדול בלי תלות בסביבה מסוימת. מידע שחייבים לשמור נשמר מחוץ לפונקציה, למשל ב־DynamoDB.
> - **A:** משתני סביבה הם הגדרות של הפונקציה, לא מקום למידע על session של משתמש.
> - **B:** ‏`/tmp` שייכת לסביבת ריצה **זמנית**, שנמחקת אחרי זמן קצר (ראה [[ט - Serverless עם Lambda/32 - כתיבה והגדרה של פונקציות#32.3 איפה הפונקציה רצה: סביבה זמנית ו־cold start|32.3]]).
> - **D:** ‏sticky sessions קושרות client לשרת מסוים, וזה ההפך מ־stateless. ל־API Gateway גם אין אפשרות כזו.
>
> מקור: [שאלות התרגול החינמיות של Educative למבחן Developer Associate](https://www.educative.io/courses/aws-certified-developer-associate/free-aws-certified-developer-associate-exam-practice), שאלה 1 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> A serverless application needs request validation, response caching, and API key management.
>
> Which API Gateway API type should be used?
>
> - A. REST API
> - B. HTTP API, because it is cheaper and supports all of these features
> - C. Either one, because both support the same features
> - D. WebSocket API

> [!תשובה]- תשובה
> התשובה: **A**. ‏REST API נותן שליטה מלאה ותומך ביכולות ש**עוד לא קיימות** ב־HTTP API. ‏HTTP API מיועד ל־proxy פשוט, זול ומהיר (ראה [[#26.7 שלושה סוגי APIs|26.7]]). את היכולות עצמן לומדים בהמשך הנושא: validation של הבקשה (ראה [[ח - REST APIs עם API Gateway/27 - בניית API, routes ואינטגרציות#27.6 מה קורה לבקשה בדרך: ארבעה שלבים|27.6]]), ‏caching (ראה [[ח - REST APIs עם API Gateway/29 - ניטור ושיפור ביצועים של API#29.4 Caching|29.4]]), ו־usage plans לכל client (ראה [[ח - REST APIs עם API Gateway/28 - פריסה והגנה על API#28.9 Throttling (הגבלת קצב)|28.9]]).
> - **D:** ‏WebSocket API מיועד לתקשורת דו־כיוונית מתמשכת (ראה [[#26.7 שלושה סוגי APIs|26.7]]), לא ל־REST.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על API Gateway](https://jayendrapatil.com/aws-api-gateway/), שאלה 2 (בניסוח חופשי).
