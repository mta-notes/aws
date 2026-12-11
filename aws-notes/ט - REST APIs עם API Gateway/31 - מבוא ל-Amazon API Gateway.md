---
publish: true
url: rest-apis/31-introducing-api-gateway
description: API gateway כ-proxy, מה זה Amazon API Gateway, RESTful מול WebSocket, REST API מול HTTP API, וכלי הפיתוח והפריסה.
---
# חלק 31: מבוא ל־Amazon API Gateway

## 31.1 API gateway הוא proxy

> [!הגדרה] API gateway
> **proxy** שיושב **בין ה־client לשרת** (או לשרתים שמאחורי load balancer). התפקיד שלו: לטפל ברוב **הבעיות הנפוצות** שמפתחים נתקלים בהן כשהם מנהלים אפליקציות דינמיות מבוססות שרת.

מה API gateway עושה בדרך:

- **מגביל את קצב הבקשות.**
- **מאשר או חוסם בקשות** לפי המקור.
- **מאמת את מפתח המפתח** (developer key).
- **זורק בקשות לא תקינות.**
- **מנתב בקשות לפי מיקום** (למשל למסד הנתונים בארה"ב או באירופה).
- **מוציא פונקציונליות משותפת** מהשרת.
- **מקטין את מספר הבקשות** שמגיעות לשרת.

## 31.2 מה זה Amazon API Gateway

> [!הגדרה] Amazon API Gateway
> שירות **מנוהל לגמרי ו־serverless**, שבו מפתחים **יוצרים, מפרסמים, מתחזקים, מנטרים ומאבטחים** APIs בכל קנה מידה. הוא **"הדלת הקדמית"** (front door) שדרכה אפליקציות ניגשות לנתונים, ללוגיקה העסקית או לפונקציונליות של שירותי ה־backend.

![[deck6-slide17.png]]

- **מתחבר בקלות לשירותי AWS אחרים.** אולי אתם לא רוצים לתחזק שרת בכלל, ובוחרים ב־**serverless**: API Gateway **מיירט בקשות** מ־clients, **מעבד ומתאים את הנתונים** אם צריך, ומעביר אותם הלאה, למשל ל־**AWS Lambda**. בדרך חזרה הוא יכול לעבד את הנתונים מ־Lambda לפני שהוא שולח אותם ל־client.
- **שליטה וגמישות:** אפשר להשתמש ב־API Gateway **במקום** ש־clients יתחברו **ישירות ל־DynamoDB**, וכך יש יותר שליטה וגמישות.
- **RESTful ו־WebSocket:** אפשר ליצור את שני סוגי ה־APIs.
- **תמחור:** משלמים **רק על קריאות ה־API** שמתקבלות ועל **כמות הנתונים שיוצאת**.

בתרשים: clients (אפליקציות web ומובייל, משתמשים מחוברים ודשבורדים, מכשירי IoT, ואפליקציות פרטיות ב־VPC וב־on-premises) פונים ל־API Gateway, שיש לו **cache**, והוא שולח מדדים ל־**Amazon CloudWatch**. מאחוריו: פונקציות Lambda, ‏endpoints ציבוריים על EC2, כל שירות AWS אחר, endpoints ציבוריים, endpoints ב־VPC ו־on-premises.

## 31.3 RESTful מול WebSocket

ההבדלים בין שני הפרוטוקולים:

| **RESTful** | **WebSockets** |
| --- | --- |
| בקשה/תשובה (request/response) | **ערוץ תקשורת דו־כיווני** |
| שיטות HTTP (‏GET, ‏POST) | |
| תקשורת **קצרה** | תקשורת **ארוכה** |
| **Stateless** | **Stateful** |

> [!לא-קריטי]- לא קריטי: הערה על המונח RESTful
> לא כל בקשת HTTP שאפליקציה שולחת היא באמת RESTful. אבל לשם הפשטות, בפרקים האלה משתמשים במונח RESTful כדי להבדיל בין HTTP ל־WebSockets.

## 31.4 שני סוגי RESTful APIs

ב־API Gateway יש שני סוגים של RESTful APIs:

| **REST API** (Advanced Mode) | **HTTP API** |
| --- | --- |
| נותן למפתח **שליטה מלאה** על הבקשות והתשובות | **מפשט** פיתוח של APIs שצריכים **רק פונקציונליות של API proxy** |
| תומך ביכולות **שעוד לא קיימות** ב־HTTP APIs | תוכנן ל**עלות הכי נמוכה** ול־**latency הכי נמוך** |

ובעברית פשוטה: צריכים את כל היכולות? REST API. צריכים רק proxy פשוט, זול ומהיר? HTTP API.

## 31.5 ניהול API Gateway

| שלב | כלים |
| --- | --- |
| **פיתוח** (Develop) | AWS Management Console, ‏AWS CLI, ‏OpenAPI Specification (Swagger) |
| **פריסה** (Deploy) | AWS Serverless Application Model (AWS SAM), ‏AWS CloudFormation, ‏AWS Cloud Development Kit (AWS CDK) |

> [!אמלק] אמל"ק
> - **API gateway** = proxy בין client לשרת, שמטפל בבעיות נפוצות: הגבלת קצב, סינון, אימות מפתח, ניתוב, והקטנת העומס על השרת.
> - **Amazon API Gateway** = שירות מנוהל ו־serverless ליצירה, פרסום, תחזוקה, ניטור ואבטחה של APIs. "הדלת הקדמית" של ה־backend.
> - האינטגרציה עם שירותי AWS **חוסכת למפתחים לכתוב קוד אינטגרציה**. משלמים על קריאות ועל נתונים שיוצאים.
> - **RESTful** = בקשה/תשובה, קצר, stateless. **WebSocket** = דו־כיווני, ארוך, stateful.
> - **REST API** = שליטה מלאה ויותר יכולות. **HTTP API** = proxy פשוט, הכי זול והכי מהיר.

## 31.6 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A serverless application needs request validation, response caching, and API key management.
>
> Which API Gateway API type should be used?
>
> - A. REST API
> - B. HTTP API, because it is cheaper and supports all of these features
> - C. Either one, because both support the same features
> - D. WebSocket API

> [!תשובה]- תשובה
> התשובה: **A**. ‏REST API נותן שליטה מלאה ותומך ביכולות ש**עוד לא קיימות** ב־HTTP API. ‏HTTP API מיועד ל־proxy פשוט, זול ומהיר (ראה [[#31.4 שני סוגי RESTful APIs|31.4]]). את היכולות עצמן ראינו בהמשך: validation של הבקשה (ראה [[ט - REST APIs עם API Gateway/33 - אינטגרציות עם API Gateway#33.4 זרימת אינטגרציה|33.4]]), ‏caching (ראה [[ט - REST APIs עם API Gateway/35 - ניטור ואופטימיזציה של API#35.4 Caching|35.4]]), ו־usage plans לכל client (ראה [[ט - REST APIs עם API Gateway/34 - פריסה ובקרת גישה#34.8 Throttling (הגבלת קצב)|34.8]]).
> - **D:** ‏WebSocket API מיועד לתקשורת דו־כיוונית מתמשכת (ראה [[#31.3 RESTful מול WebSocket|31.3]]), לא ל־REST.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על API Gateway](https://jayendrapatil.com/aws-api-gateway/), שאלה 2 (בניסוח חופשי).
