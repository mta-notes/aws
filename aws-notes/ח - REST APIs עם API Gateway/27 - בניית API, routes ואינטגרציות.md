---
publish: true
url: rest-apis/27-building-an-api
description: איך יוצרים API ב-API Gateway ומה הכתובת שלו, איך routes מחברים בקשות לאינטגרציות, מה אפשר לחבר ב-backend, Lambda proxy מול non-proxy, mapping templates ו-first-class integrations.
---
# חלק 27: בניית API, routes ואינטגרציות

הפרק הזה מראה **איך בונים API ב־API Gateway ומחברים אותו ל־backend**. הרעיון המרכזי: כל בקשה מתאימה ל־**route** (שיטת HTTP ונתיב), וכל route מחובר ל**אינטגרציה** שעושה את העבודה בפועל. הפרק עונה על חמש שאלות:

- איך יוצרים API, ואיך נראית הכתובת שלו? ([[#27.1 איך יוצרים API ואיך קוראים לו|27.1]], [[#27.2 הדרך הכי קצרה: HTTP API עם Lambda|27.2]])
- איך קובעים איזו בקשה הולכת לאן? ([[#27.3 Routes: איזו בקשה הולכת לאן|27.3]], [[#27.4 ה־greedy path variable|27.4]])
- מה אפשר לחבר מאחורי ה־API? ([[#27.5 מה אפשר לחבר מאחורי ה־API|27.5]])
- מה קורה לבקשה בדרך, ואיך Lambda מחזירה תשובה? ([[#27.6 מה קורה לבקשה בדרך: ארבעה שלבים|27.6]], [[#27.7 Lambda: proxy מול non-proxy|27.7]])
- איך משנים בקשות ותשובות בדרך, או קוראים לשירות AWS בלי Lambda? ([[#27.8 שינוי בקשות ותשובות בדרך|27.8]], [[#27.9 לקרוא לשירות AWS ישירות: first-class integrations|27.9]])

## 27.1 איך יוצרים API ואיך קוראים לו

יוצרים ומנהלים API ב־API Gateway עם כמה כלים:

| שלב | כלים |
| --- | --- |
| **פיתוח** (Develop) | ‏AWS Management Console, ‏AWS CLI, ‏ייבוא של OpenAPI Specification (Swagger) |
| **פריסה** (Deploy) | ‏AWS Serverless Application Model (AWS SAM), ‏AWS CloudFormation, ‏AWS Cloud Development Kit (AWS CDK) |

> [!הגדרה] OpenAPI Specification
> **תקן פורמלי** לתיאור HTTP APIs. בעזרתו אנשים מבינים איך API עובד ואיך כמה APIs עובדים יחד, מייצרים קוד client, יוצרים בדיקות, מחילים סטנדרטים של עיצוב, ועוד.

> [!הגדרה] Swagger
> סט כלים למפתחי API מבית SmartBear Software, וגם **מפרט קודם** שעליו מבוסס ה־OpenAPI Specification.

API Gateway יכול **לייבא ולייצא** הגדרות API ב־Swagger וב־OpenAPI 3, בפורמט **JSON** או **YAML**, ולהמיר ביניהם. יש גם הרחבות של API Gateway ושל Postman.

כשיוצרים ופורסים REST API (או HTTP API, הפשוט והזול יותר), API Gateway יוצר **URI** (Uniform Resource Identifier) במבנה הזה:

```text
https://{restapi_id}.execute-api.{region}.amazonaws.com/{stage_name}/
```

| חלק | מה הוא |
| --- | --- |
| `{restapi_id}` | **המזהה** של ה־API |
| `{region}` | ה־**Region** של AWS |
| `{stage_name}` | **שם ה־stage** של הפריסה (מסבירים [[ח - REST APIs עם API Gateway/28 - פריסה והגנה על API#28.1 Stages\|בפרק 28.1]]) |

ה־client קורא ל־API בבקשת **HTTPS** לכתובת הזאת. אפשר גם לייצא מה־API **SDK** לשימוש בקוד ה־client, אבל **הגישה המומלצת היא בקשות HTTPS רגילות**.

> [!לא-קריטי]- לא קריטי: client-side SDK
> API Gateway יכול לייצר SDK מותאם ל־API שהגדרתם: ל**מובייל** (Android, ‏iOS ב־Swift וב־Objective-C), ל־**web** (JavaScript), וגם ל־Ruby ול־Java. מייצרים ומורידים אותו מה־Console או דרך ה־APIs של API Gateway, **ורק ל־REST APIs**.
>
> בדוגמה, ה־client הוא אתר שמשתמש ב־JavaScript. עם ה־SDK, הוא שולח **payload חתום ומאובטח** ל־endpoint של API Gateway. AWS פותחת את ה־payload ומעבירה לשירות את מה שהוא צריך, מחכה לתשובה, אורזת אותה ושולחת payload מאובטח בחזרה ל־SDK, שממיר אותו לתשובה ש־JavaScript יכול לעבוד איתה.
>
> **למה זה לא מומלץ?** הקוד שבונה את ה־payload של הבקשה מה־SDK **לא טריוויאלי**. ובנוסף, הוא **מכריח לעבוד עם פרטי הגישה של ה־API בצד ה־client**, וזה **פרקטיקה רעה מבחינת אבטחה**. בקשות HTTPS פשוטות יותר לכתוב ומאובטחות יותר. כדאי רק להכיר את האפשרות, למקרים שבהם הגיוני להתחבר לשירות ישירות.

## 27.2 הדרך הכי קצרה: HTTP API עם Lambda

כך יוצרים **HTTP API** שמחובר לפונקציית Lambda, עם ה־AWS CLI:

```bash
aws apigatewayv2 create-api \
    --name my-api \
    --protocol-type HTTP \
    --target arn:aws:lambda:us-east-2:123456789012:function:function-name
```

ה־`--target` הוא **ARN** (‏Amazon Resource Name) של פונקציית Lambda. התוצאה: **כל שיטות ה־HTTP, בכל הנתיבים, מגיעות ל־Lambda אחת**.

> [!לא-קריטי]- לא קריטי: אותו דבר עם ה־Console
> 1. פותחים את ה־API Gateway console.
> 2. בוחרים **Build** בפאנל של HTTP API. (אם כבר יש APIs, בוחרים Create API ואז Build בפאנל של HTTP API.)
> 3. בוחרים **Add integration**, ובוחרים פונקציית Lambda **באותו Region** של ה־API.
> 4. נותנים שם ל־API.
> 5. בוחרים Review and Create, ואז Create.

התוצאה, בשתי הדרכים:

- **HTTP API** שמשולב עם פונקציית Lambda דרך **route ברירת מחדל שתופס הכל** (catch-all).
- **stage ברירת מחדל** שמוגדר **לפרוס שינויים אוטומטית**.

> [!מלכודת] REST API דורש יותר עבודה
> השלבים ליצירת REST API בסיסי דומים, אבל צריך עוד הגדרות. למשל, **חייבים ליצור לפחות stage אחד ולפרוס אליו** את ה־API (ראה [[ח - REST APIs עם API Gateway/28 - פריסה והגנה על API#28.1 Stages|28.1]]).

## 27.3 Routes: איזו בקשה הולכת לאן

סביר שה־API שלכם **עושה יותר מדבר אחד**, ולכן endpoint ברירת מחדל אחד לא ייתן לכם את כל מה שצריך. במקום זה מגדירים **routes**.

> [!הגדרה] Route
> צמד של **שיטת HTTP ונתיב** (למשל `GET /products/{product_id}`), שמחובר ל**אינטגרציה** ב־backend. `{product_id}` הוא **משתנה בנתיב**: הערך שה־client שולח (למשל 34) מגיע לאינטגרציה.

> [!דוגמה] לדוגמה: אתר דינמי של מוצרים
> התוכן הסטטי (`index.html`, ‏CSS, ‏JavaScript) יושב ב־S3 bucket ([[ד - פתרונות אחסון עם S3/13 - יצירת buckets#13.3 גישה ל־bucket עם URL|13.3]]), והאתר פונה לנתיבים שונים ב־API Gateway כדי לבצע פעולות שונות:
>
> | בקשה | מה עושה | לאן מנותבת |
> | --- | --- | --- |
> | `GET /products` | כל המוצרים | `readFn` |
> | `GET /products/34` | מוצר מסוים (34) | `readFn` |
> | `PUT /products/34` (עם body) | **מחליף** מוצר מסוים | `updateFn` |
>
> שתי הפונקציות עובדות מול **DynamoDB**.

> [!חשוב] שיטת העבודה המומלצת
> משתמשים ב**נתיבים שונים** כדי לבצע **פעולות שונות**, ומחברים אותם ל**אינטגרציות backend שונות**.

> [!לא-קריטי]- לא קריטי: הקריאות והפקודות שיוצרות את ה־routes
> הקריאות מהאתר:
>
> ```bash
> # To get all products
> [GET] https://api-id.execute-api.us-east-2.amazonaws.com/products
>
> # To get a specific product by ID (34)
> [GET] https://api-id.execute-api.us-east-2.amazonaws.com/products/34
>
> # To update (replace) a specific product by ID (34)
> [PUT] https://api-id.execute-api.us-east-2.amazonaws.com/products/34
> BODY #some keys and values
> ```
>
> יוצרים את ה־routes עם ה־CLI:
>
> ```bash
> # Getting 1 product
> aws apigatewayv2 create-route \
>     --api-id 03z50l670a \
>     --route-key 'GET /products/{product_id}' \
>     --target arn:aws:lambda:us-east-2:123456789012:function:readFn
>
> # and for the "all" products
> aws apigatewayv2 create-route \
>     --api-id 03z50l670a \
>     --route-key 'GET /products' \
>     --target arn:aws:lambda:us-east-2:123456789012:function:readFn
> ```
>
> ו־route ל־PUT, שמנותב לפונקציה אחרת:
>
> ```bash
> aws apigatewayv2 create-route \
>     --api-id 03z50l670a \
>     --route-key 'PUT /product/{product_id}' \
>     --target arn:aws:lambda:us-east-2:123456789012:function:updateFn
> ```

## 27.4 ה־greedy path variable

> [!הגדרה] `{proxy+}` (greedy path variable)
> משתנה נתיב ש"בולע" **כל נתיב מקונן** שמגיע בקריאה ל־API. כך מגדירים **אינטגרציית Lambda אחת** לכל הנתיבים מתחת ל־endpoint, ונותנים לפונקציה (או לקוד אחר בשרת) להגיב לשינויים בכל המשאבים מתחתיו.

למשל, ה־route ‏`GET /products/{proxy+}` מגיע ל־`readFn`, וגם הקריאה `GET /products/34/stuff/more/evenmore/stuff` מגיעה אליה.

> [!לא-קריטי]- לא קריטי: הפקודה שיוצרת את ה־route
> ```bash
> aws apigatewayv2 create-route \
>     --api-id 03z50l670a \
>     --route-key 'GET /products/{proxy+}' \
>     --target arn:aws:lambda:us-east-2:123456789012:function:readFn
> ```

## 27.5 מה אפשר לחבר מאחורי ה־API

הרבה שירותי AWS **לא נגישים ישירות** דרך HTTP URIs, ולכן אי אפשר לכתוב אליהם קריאות HTTP רגילות. במקום זה, API Gateway משמש **proxy** לבקשות לשירותי AWS ב־backend. החיבור הזה נקרא **אינטגרציה**.

![[deck6-slide39.png|התרשים של האינטגרציות: שלושה סוגי endpoints של API Gateway, ומולם ה־backends האפשריים: Lambda, DynamoDB, S3, שרתי EC2, mock endpoint, endpoints ציבוריים ו־VPC דרך VPC link ו־Application Load Balancer]]

ל־API Gateway אפשר לחבר:

- **פונקציות Lambda** בחשבון שלכם ([[ט - Serverless עם Lambda/30 - מבוא ל-serverless ול-Lambda#30.4 מה זה Lambda ואיך הוא עובד|30.4]]). ל־API Gateway צריכה להיות הרשאה להפעיל את הפונקציה, והיא ניתנת ב־resource policy של הפונקציה ([[ט - Serverless עם Lambda/31 - הפעלת פונקציות והרשאות#31.7 הרשאת הפעלה: resource policy|31.7]]).
- **DynamoDB** או **S3**.
- **state machines של AWS Step Functions.**
- **HTTP endpoints** שמתארחים ב־AWS Elastic Beanstalk או ב־Amazon EC2.
- **פעולות HTTP שלא מתארחות ב־AWS**, אבל נגישות דרך האינטרנט הציבורי.

> [!הגדרה] Mock endpoint
> אפשרות ב־**REST APIs**: endpoint שמחזיר **נתוני ברירת מחדל**. שימושי ל**אבות טיפוס של front end**: ה־front end קורא ל־endpoint אמין כדי לוודא שכל התשתית במקום, ואחר כך מחליפים את ה־mock ב־backend אמיתי.

שלושת סוגי ה־endpoints שרואים בצד השני של התמונה (Edge-optimized, ‏Regional ו־Private) קובעים **מי יכול להגיע ל־API**, והם מוסברים ב־[[ח - REST APIs עם API Gateway/28 - פריסה והגנה על API#28.4 סוגי endpoints: מי יכול להגיע ל־API|28.4]].

## 27.6 מה קורה לבקשה בדרך: ארבעה שלבים

בקשה שמגיעה ל־API Gateway עוברת **ארבעה שלבים**: שניים בדרך ל־backend, ושניים בדרך חזרה ל־client:

1. **Method request:** מידול (modeling), אימות (validation) והמרה (transformation) של הבקשה שהגיעה מה־client.
2. **Integration request:** אריזת הבקשה (למשל בקשות HTTPS) בשביל ה־backend.
3. **Integration response:** המרה של התשובה שחזרה מה־backend, ושגיאות מותאמות (custom errors).
4. **Method response:** מידול ואימות של ה־headers של התשובה שחוזרת ל־client.

בשלבים האלה אפשר לשנות את הבקשה והתשובה ([[#27.8 שינוי בקשות ותשובות בדרך|27.8]]). ואם ה־backend הוא Lambda, יש גם בחירה בין שתי דרכים לעבוד ([[#27.7 Lambda: proxy מול non-proxy|27.7]]).

## 27.7 Lambda: proxy מול non-proxy

כש־backend הוא Lambda, API Gateway **עוטף** את בקשת ה־client במטא־דאטה ש־Lambda צריכה, ומעביר את הבקשה העטופה לפונקציה (זה ה־event שהפונקציה מקבלת, ראה [[ט - Serverless עם Lambda/32 - כתיבה והגדרה של פונקציות#32.2 ה־handler: event ו־context|32.2]]). **ההבדל הוא בתשובה**:

| | **Non-proxy (custom)** | **Proxy** |
| --- | --- | --- |
| **התשובה** | API Gateway **עוטף** את התשובה של הפונקציה | התשובה **עוברת כמו שהיא** (passed through) |
| **קוד הסטטוס** | API Gateway מוסיף אותו (למשל 200, אם הפונקציה הצליחה) | **הפונקציה** קובעת אותו בעצמה |
| **שינוי הבקשה והתשובה** | אפשר, עם mapping templates ([[#27.8 שינוי בקשות ותשובות בדרך\|27.8]]) | אין: זה מעבר פשוט |

**Non-proxy: תשובה רגילה.** הפונקציה מחזירה `{ "message": "Hello from Lambda!" }`. כדי שזו תהיה תשובה תקינה לדפדפן או ל־HTTP client, API Gateway **עוטף** אותה: הוא מוסיף `isBase64Encoded`, ‏`headers` (‏content-type של JSON) ו־**`statusCode: 200`**, ושם את התשובה של הפונקציה ב־`body`.

**Proxy: תשובת שגיאה מותאמת.** לפעמים, גם כשהקריאה הצליחה, רוצים להחזיר ל־client **מידע על שגיאה** ולא 200 OK. למשל, יש בעיית הרשאות. הקריאה ל־API עצמה הצליחה, ולכן API Gateway **היה מתייחס אליה כ־200 OK**. אבל מה שחשוב ל־client הוא שיש **בעיית הרשאות**. ב־proxy integration, הפונקציה מחזירה בעצמה **תשובה מותאמת**, עם `statusCode: 403`, ‏`headers`, ‏`cookies` ו־`body`.

> [!מלכודת] ב־proxy הפונקציה חייבת להחזיר את המבנה המלא
> מכיוון שהתשובה עוברת כמו שהיא, הפונקציה צריכה לבנות אותה בעצמה במבנה ש־API Gateway מצפה לו: JSON עם `statusCode`, ‏`headers` ו־`body`. אם היא מחזירה משהו אחר (למשל XML גולמי), API Gateway מחזיר שגיאה **502**, שגיאת **50x** בצד השרת ([[ח - REST APIs עם API Gateway/26 - מבוא ל-APIs ול-API Gateway#26.3 בקשה, תשובה וקודי סטטוס|26.3]]). את ה־XML צריך להכניס כמחרוזת לתוך `body`.

> [!לא-קריטי]- לא קריטי: איך שתי התשובות נראות ב־JSON
> **Non-proxy:** התשובה מהפונקציה, ואיך API Gateway עוטף אותה:
>
> ```json
> // התשובה מה־Lambda
> { "message": "Hello from Lambda!" }
>
> // התשובה מ־API Gateway
> {
>     "isBase64Encoded": false,
>     "statusCode": 200,
>     "body": "{ \"message\": \"Hello from Lambda!\" }",
>     "headers": {
>         "content-type": "application/json"
>     }
> }
> ```
>
> **Proxy:** ההודעה, והתשובה המותאמת שהפונקציה מחזירה:
>
> ```json
> // ההודעה
> { "message": "You are not allowed to see this content" }
>
> // התשובה המותאמת שה־Lambda מחזירה
> {
>     "cookies": ["cookie1", "cookie2"],
>     "isBase64Encoded": true,
>     "statusCode": 403,
>     "headers": { "headername": "headervalue", ... },
>     "body": "You are not allowed to see this content"
> }
> ```

## 27.8 שינוי בקשות ותשובות בדרך

API Gateway יושב בין ה־client ל־backend, ולכן הוא יכול **להמיר את הבקשה** בדרך ל־backend, ו**להמיר את התשובה** בדרך חזרה. ב־non-proxy הוא יכול לשנות או להעשיר אותן, ולא רק לעטוף אותן.

> [!הגדרה] Mapping template
> תבנית של API Gateway, שנכתבת ב־**VTL** (Apache Velocity Template Language), ש**ממירה בקשות** (ותשובות). למשל, מוחקת, מוסיפה או עורכת פרמטרים.

**דוגמה: המרת בקשה.** ה־client שולח פרטים של לקוח, וה־mapping template משנה את המבנה לפני שהם מגיעים ל־backend:

| לפני | אחרי |
| --- | --- |
| `firstname` ו־`lastname` בנפרד | `name` אחד: "John Stiles" |
| `city` ו־`state` בשורש | בתוך `address` |
| `favoritePizza: "pineapple"` | `favoritePizza: "Hawaiian"` |

**דוגמה: המרת תשובה.** הפונקציה מחזירה JSON פשוט, `"message": "Hello from Lambda"`, וה־mapping template ממיר אותו לתשובה שדפדפן יכול להשתמש בה (עם `statusCode`, ‏`headers` ו־`body`).

> [!לא-קריטי]- לא קריטי: ה־JSON וה־mapping template המלאים
> **המרת בקשה:**
>
> ```json
> // לפני
> {
>     "firstname": "John",
>     "lastname": "Stiles",
>     "phone": "555-555-5555",
>     "city": "Miami",
>     "state": "Florida",
>     "favoritePizza": "pineapple"
> }
>
> // אחרי
> {
>     "name": "John Stiles",
>     "phone": "555-555-5555",
>     "address": {
>         "city": "Miami",
>         "state": "Florida"
>     },
>     "favoritePizza": "Hawaiian"
> }
> ```
>
> ה־mapping template שעושה את זה:
>
> ```text
> #set($pizza = $input.path('$.favoritePizza'))
> #if($pizza == "pineapple")
>   #set($pizza = "Hawaiian")
> #end
> {
>   "name": "$input.path('$.firstname') $input.path('$.lastname')",
>   "phone": "$input.path('$.phone')",
>   "address": {
>     "city": "$input.path('$.city')",
>     "state": "$input.path('$.state')"
>   },
>   "favoritePizza": "$pizza"
> }
> ```
>
> **המרת תשובה:**
>
> ```json
> // לפני
> { "message": "Hello from Lambda" }
>
> // אחרי
> {
>     "cookies": [...],
>     "isBase64Encoded": false,
>     "statusCode": 200,
>     "headers": [...],
>     "body": "Hello from Lambda"
> }
> ```

**גם ב־HTTP API אפשר לשנות בקשה בדרך.** אינטגרציה מסוג `HTTP_PROXY` פשוט **מעבירה** את הבקשה ל־HTTP endpoint אחר, ובעזרת `--request-parameters` אפשר להוסיף לה בדרך **header חדש**.

> [!לא-קריטי]- לא קריטי: HTTP_PROXY שמוסיפה header
> ```bash
> aws apigatewayv2 create-integration \
>     --api-id abcdef123 \
>     --integration-type HTTP_PROXY \
>     --payload-format-version 1.0 \
>     --integration-uri 'https://api.example.com' \
>     --integration-method ANY \
>     --request-parameters '{ "append:header.header1": "$context.requestId" }'
> ```
> - `HTTP_PROXY`: פשוט **מעבירים** את הבקשה ל־HTTP endpoint אחר.
> - `--integration-uri`: היעד.
> - `ANY`: משתמשים באותה שיטת HTTP של בקשת ה־client.
> - `--request-parameters`: מוסיפים **header חדש** בשם `header1` לבקשה היוצאת.

למעבר פשוט בלי שינוי משתמשים ב־**Lambda proxy** וב־**HTTP proxy**. כשרוצים לשנות את הבקשה או התשובה, משתמשים בהמרות.

## 27.9 לקרוא לשירות AWS ישירות: first-class integrations

עד עכשיו ה־route הוביל ל־Lambda או ל־HTTP endpoint. ב־HTTP API אפשר גם **לדלג על Lambda** ולקרוא ישירות לשירות AWS:

> [!הגדרה] First-class integration
> מחברת **route של HTTP API** ישירות ל־**API של שירות AWS**, בדומה לאינטגרציה של API Gateway עם Lambda. כשבקשה מגיעה ל־API Gateway, **הוא מפעיל בשבילכם** את ה־API של השירות.

לדוגמה: אתר פונה ל־API Gateway, שמפעיל ישירות `SQS-SendMessage` (של Amazon SQS) או `StepFunctions-StartExecution` (של AWS Step Functions).

> [!חשוב] לכל שירות mapping אחר
> לכל שירות יש **פרמטרים חובה שונים**. API Gateway צריך **למפות** את הפרמטרים מה־BODY, ה־QUERYSTRING או ה־HEADER של הבקשה לאובייקט שהשירות צריך. **אתם מספקים** את ה־mapping.

> [!לא-קריטי]- לא קריטי: אינטגרציה ל־SQS עם ה־CLI
> ```bash
> aws apigatewayv2 create-integration \
>     --api-id abcdef123 \
>     --integration-subtype SQS-SendMessage \
>     --integration-type AWS_PROXY \
>     --payload-format-version 1.0 \
>     --credentials-arn arn:aws:iam::123456789012:role/apigateway-sqs \
>     --request-parameters '{"QueueUrl": "$request.header.queueUrl", "MessageBody": "$request.body.message"}'
> ```
> ה־`--request-parameters` הוא ה־mapping: כתובת התור מגיעה מ־header, וגוף ההודעה מה־body.

> [!אמלק] אמל"ק
> - יוצרים API עם **Console**, ‏**CLI** או **ייבוא OpenAPI**, ופורסים עם SAM, ‏CloudFormation או CDK.
> - ה־URI: ‏`https://{restapi_id}.execute-api.{region}.amazonaws.com/{stage_name}/`. הגישה המומלצת: בקשות **HTTPS**, לא client SDK.
> - **HTTP API עם Lambda:** route ברירת מחדל שתופס הכל, ו־stage ברירת מחדל עם פריסה אוטומטית. ב־**REST API** צריך ליצור stage ולפרוס בעצמכם.
> - **Route** = שיטה + נתיב (`GET /products/{product_id}`) → אינטגרציה. **Best practice:** נתיבים שונים לפעולות שונות. **`{proxy+}`** = אינטגרציה אחת לכל הנתיבים המקוננים.
> - **Backend:** ‏Lambda, ‏DynamoDB, ‏S3, ‏Step Functions, ‏HTTP endpoints, ו־**mock endpoint** לאבות טיפוס.
> - **ארבעה שלבים:** ‏method request → integration request → integration response → method response.
> - **Lambda non-proxy** = API Gateway עוטף את התשובה ויכול לשנות אותה (mapping templates ב־**VTL**). **Lambda proxy** = התשובה עוברת כמו שהיא, והפונקציה קובעת סטטוס (למשל 403) ומחזירה `statusCode`, ‏`headers` ו־`body`.
> - **First-class integration** = route של HTTP API → API של שירות AWS ישירות, עם mapping שאתם מספקים.

## 27.10 שאלות לתרגול

> [!שאלה|ltr] Question 1
> An API in Amazon API Gateway uses a Lambda proxy integration. Clients receive HTTP 502 errors, although invoking the Lambda function directly returns a valid XML response.
>
> What is the most likely cause?
>
> - A. A mapping template broke the payload
> - B. The function returns raw XML instead of the JSON response structure that proxy integration expects
> - C. API Gateway is missing permission to invoke the function
> - D. The integration timed out

> [!תשובה]- תשובה
> התשובה: **B**. ב־**proxy integration** התשובה **עוברת כמו שהיא**, ולכן הפונקציה צריכה לבנות אותה בעצמה במבנה ש־API Gateway מצפה לו: ‏JSON עם `statusCode`, ‏`headers` ו־`body` (ראה [[#27.7 Lambda: proxy מול non-proxy|27.7]]). ‏XML גולמי לא עומד במבנה הזה, ו־API Gateway מחזיר **502**, שגיאת **50x** בצד השרת (ראה [[ח - REST APIs עם API Gateway/26 - מבוא ל-APIs ול-API Gateway#26.3 בקשה, תשובה וקודי סטטוס|26.3]]). את ה־XML צריך להכניס כמחרוזת לתוך `body`.
> - **A:** ‏mapping templates משמשים להמרות ב־**non-proxy** (ראה [[#27.8 שינוי בקשות ותשובות בדרך|27.8]]), לא ב־proxy.
> - **C:** בלי הרשאה, ההפעלה עצמה הייתה נכשלת. הרמז בשאלה הוא **פורמט התשובה**.
> - **D:** ‏timeout של האינטגרציה מחזיר **504** (Gateway Timeout), לא 502.
>
> מקור: [שאלות התרגול של Cameron McKenzie ב־TheServerSide למבחן AWS Developer](https://www.theserverside.com/blog/Coffee-Talk-Java-News-Stories-and-Opinions/AWS-Certified-Developer-Exam-practice-questions-and-answers/), שאלה 10 (בניסוח חופשי).
