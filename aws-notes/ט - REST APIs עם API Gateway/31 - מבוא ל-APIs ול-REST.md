---
publish: true
url: rest-apis/31-apis-and-rest
description: מה זה API, איך נראית אפליקציה טיפוסית, בקשות ותשובות, קודי תשובה, ומה ההבדל בין REST ל-RESTful API.
---
# חלק 31: מבוא ל־APIs ול־REST

## 31.1 התרחיש: חיבור האתר למסד הנתונים

> [!מוטיבציה] הבעיה
> המידע על המוצרים של בית הקפה כבר נשמר במסד נתונים ([[ח - NoSQL עם DynamoDB/26 - מסדי נתונים ב-AWS#26.1 התרחיש: מידע דינמי|מנושא 8]]). עכשיו סופיה רוצה להשתמש ב־**API** כדי **לחבר את האתר למסד הנתונים**. היא רוצה לבדוק את ה־front end ולקבל אישור מפרנק ומרתה **לפני** שהיא משלימה את האינטגרציה המלאה.

![[deck6-slide5.png]]

בתרשים, החלק המודגש הוא **API Gateway REST API**.

שני ראשי תיבות שילוו אותנו בכל הנושא:

- **API** = Application Programming Interface.
- **REST** = Representational State Transfer.

## 31.2 מה זה API

> [!הגדרה] API (Application Programming Interface)
> מנגנון תוכנה ש**מפשט את הפיתוח**.

![[deck6-slide7.png]]

API מפשט את הפיתוח בשלוש דרכים:

- **מסתיר את פרטי המימוש** (abstracting implementation details).
- **חושף רק את האובייקטים או הפעולות** שהמפתח צריך.
- **קובע איך ספק המידע ומשתמש המידע מתקשרים.**

## 31.3 אפליקציה טיפוסית

![[deck6-slide8.png]]

באפליקציית web טיפוסית, **ה־clients שולחים בקשות** ומקבלים תשובות מ־**API שיושב על שרת web**. ה־API הוא **הממשק למשאבים** של האפליקציה, כמו מסדי נתונים.

שירותי web מציעים APIs למפתחים. למשל, רשתות חברתיות כמו Facebook ו־Twitter ושירותי תשלום כמו Amazon Pay ו־PayPal נותנים APIs, שבעזרתם קל יותר לכתוב קוד שעובד עם האפליקציות האלה.

## 31.4 בקשות ותשובות

![[deck6-slide9.png]]

- **בקשה** (request): משתמשת בפרוטוקול סטנדרטי (SOAP, ‏WebSockets, ‏HTTP, ‏HTTPS). בדוגמה: `GET` על `/products`.
- **תשובה** (response): כוללת **נתונים וקוד סטטוס** (בדוגמה, `"status": 200`).

## 31.5 קודי תשובה

![[deck6-slide10.png]]

> [!למבחן] שלוש הקטגוריות
> | קוד | משמעות | דוגמה |
> | --- | --- | --- |
> | **20x** (כמו 200, 201) | **הצלחה** | |
> | **40x** (כמו 403, 412) | ה־client **צריך לעשות משהו אחרת** | העביר סיסמה שגויה, או לא העביר מידע שהשרת צריך |
> | **50x** (כמו 500, 501) | **משהו השתבש, ולא באשמת ה־client** | השרת נתקל בשגיאת תכנות או בכשל של משאב |

זה מתחבר למה שראינו [[ד - מבוא לפיתוח על AWS/12 - עבודה עם AWS SDK#12.6 טיפול בשגיאות|ב־SDK]]: על 400 מטפלים באפליקציה, ועל 500 מנסים שוב.

## 31.6 REST ו־RESTful API

![[deck6-slide11.png]]

> [!הגדרה] REST (Representational State Transfer)
> **סגנון ארכיטקטוני** (architectural style): דרך **סטנדרטית לבנות בקשות** מ־client לשרת. REST מתאר **עקרונות ואילוצים** לבניית מערכות web מדרגיות. הוגדר על ידי **Roy Fielding** בעבודת הדוקטורט שלו, ב־**2000**.

> [!הגדרה] RESTful API
> API ש**עומד בעקרונות REST**: מימוש בעולם האמיתי של העקרונות. הוא משתמש ב־**HTTP** לתקשורת בין client לשרת, ו**חושף משאבים דרך URLs** עם **שיטות HTTP סטנדרטיות**.

![[deck6-slide12.png]]

> [!למבחן] REST = התיאוריה, RESTful API = המימוש
> REST הוא **סגנון**, לא קוד. האנלוגיות:
>
> | REST | RESTful API |
> | --- | --- |
> | שרטוט (blueprint) | הבניין שבונים |
> | חוקי השחמט | משחק שחמט שמשחקים |
> | מתכון | המנה המבושלת |

העקרונות של REST:

| עיקרון | מה הוא אומר |
| --- | --- |
| **Statelessness** | **לא נשמר מצב** של ה־client בשרת בין בקשות |
| **Client-Server Separation** | הממשק (UI) **נפרד** מהלוגיקה של אחסון הנתונים |
| **Cacheable Responses** | תשובות צריכות להגדיר **אם אפשר לשמור אותן ב־cache** |
| **Uniform Interface** | משתמשים בשיטות HTTP **כמו שצריך** (GET, ‏POST, ‏PUT, ‏DELETE) |
| **Resource-Based** | פועלים על **משאבים** (שמות עצם), לא על **פעולות** (פעלים) |
| **Layered System** | ה־client **לא צריך לדעת** על מתווכים בדרך |

> [!אמלק] אמל"ק
> - **API** מפשט פיתוח: מסתיר מימוש, חושף רק מה שצריך, וקובע איך ספק וצרכן מתקשרים.
> - **clients שולחים בקשות** ל־API ומקבלים **תשובה** עם נתונים וקוד סטטוס.
> - **20x** הצלחה, **40x** ה־client צריך לשנות משהו, **50x** בעיה בשרת.
> - **REST** = סגנון ארכיטקטוני (התיאוריה, Roy Fielding, ‏2000). **RESTful API** = המימוש, עם HTTP ו־URLs.
> - **העקרונות:** stateless, הפרדת client-server, cacheable, ממשק אחיד (שיטות HTTP), מבוסס משאבים, מערכת בשכבות.

## 31.7 שאלות לתרגול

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
> התשובה: **C**. זה עיקרון ה־**statelessness** של REST: השרת **לא שומר מצב** של ה־client בין בקשות ([[#31.6 REST ו־RESTful API|31.6]]). כל בקשה עומדת בפני עצמה, ולכן אפשר לגדול בלי תלות בסביבה מסוימת. מידע שחייבים לשמור נשמר מחוץ לפונקציה, למשל ב־DynamoDB.
> - **A:** משתני סביבה הם הגדרות של הפונקציה, לא מקום למידע על session של משתמש.
> - **B:** ‏`/tmp` שייכת לסביבת ריצה **זמנית**, שנמחקת אחרי זמן קצר ([[י - Serverless עם Lambda/38 - מבוא ל-AWS Lambda#38.6 סביבות ריצה זמניות ו־concurrency|38.6]]).
> - **D:** ‏sticky sessions קושרות client לשרת מסוים, וזה ההפך מ־stateless. ל־API Gateway גם אין אפשרות כזו.
>
> מקור: [שאלות התרגול החינמיות של Educative למבחן Developer Associate](https://www.educative.io/courses/aws-certified-developer-associate/free-aws-certified-developer-associate-exam-practice), שאלה 1 (בניסוח חופשי).
