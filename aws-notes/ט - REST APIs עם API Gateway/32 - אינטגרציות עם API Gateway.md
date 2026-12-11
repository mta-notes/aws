---
publish: true
url: rest-apis/32-integrations
description: סוגי endpoints, client-side SDKs, אינטגרציות backend, זרימת אינטגרציה, Lambda proxy מול non-proxy, mapping templates ב-VTL, first-class integrations והמרת בקשות.
---
# חלק 32: אינטגרציות עם API Gateway

## 32.1 סוגי endpoints

API Gateway מטפל בכל המשימות של קבלת ועיבוד קריאות API משלושה סוגי endpoints:

| סוג | למי | זמין ב־ |
| --- | --- | --- |
| **Edge-optimized** | **clients מפוזרים גלובלית**. API Gateway משתמש ב־**CloudFront distribution** משלו כדי לקצר את זמן ההלוך־חזור של בקשות ותשובות | **רק REST APIs** (לא HTTP ולא WebSocket) |
| **Regional** | **מומלץ למקרים כלליים**. ל־clients **באותו Region** | **כל הסוגים** (REST, ‏HTTP, ‏WebSocket) |
| **Private** | נגיש **רק מתוך ה־Amazon VPC** שלכם. ל־APIs פנימיים או ל־microservices פרטיים | **רק REST APIs** |

## 32.2 Client-side SDKs

בדרך כלל כותבים קריאות API כ**בקשות HTTPS** ל־endpoint של API Gateway. לחלופין, אפשר **לייצא SDK** ל־API שהגדרתם, ולהשתמש בו בקוד ה־client.

- API Gateway מייצר SDKs מותאמים ל**מובייל** (Android, ‏iOS ב־Swift וב־Objective-C), ל־**web** (JavaScript), וגם ל־Ruby ול־Java.
- מייצרים ומורידים את ה־SDK מה־Console או דרך ה־APIs של API Gateway. **client SDKs נוצרים רק ל־REST APIs.**

בדוגמה, ה־client הוא אתר שמשתמש ב־JavaScript. עם ה־SDK שנוצר, שולחים **payload חתום ומאובטח** ל־endpoint של API Gateway. AWS פותחת את ה־payload ומעבירה לשירות את מה שהוא צריך, מחכה לתשובה, אורזת אותה ושולחת payload מאובטח בחזרה ל־SDK, שממיר אותו לתשובה ש־JavaScript יכול לעבוד איתה.

> [!חשוב] הגישה המומלצת: בקשות HTTPS
> ה־SDK שנוצר מפשט את האינטגרציה, אבל:
> - הקוד שבונה את ה־payload של הבקשה מה־SDK **לא טריוויאלי**.
> - הוא **מכריח לעבוד עם פרטי הגישה של ה־API בצד ה־client**, וזה **פרקטיקה רעה מבחינת אבטחה**.
>
> לכן הגישה המומלצת היא **בקשות HTTPS ל־endpoint של API Gateway**: פשוט יותר לכתוב, ומאובטח יותר. כדאי רק להכיר את האפשרות של SDK למקרים שבהם הגיוני להתחבר לשירות ישירות.

## 32.3 אינטגרציות backend

אינטגרציה כזו נחוצה כי הרבה שירותי AWS **לא נגישים ישירות** דרך HTTP URIs, אז אי אפשר לכתוב אליהם קריאות HTTP רגילות. במקום זה, API Gateway משמש **proxy** לבקשות לשירותי AWS ב־backend.

![[deck6-slide39.png]]

API Gateway יכול:

- **להריץ פונקציות Lambda** בחשבון שלכם.
- **להתחבר ל־DynamoDB או ל־S3.**
- **להפעיל state machines של AWS Step Functions.**
- **לקרוא ל־HTTP endpoints** שמתארחים ב־AWS Elastic Beanstalk או ב־Amazon EC2.
- **לקרוא לפעולות HTTP שלא מתארחות ב־AWS** אבל נגישות דרך האינטרנט הציבורי.

> [!הגדרה] Mock endpoint
> אפשרות ב־**REST APIs**: endpoint שמחזיר **נתוני ברירת מחדל**. שימושי ל**אבות טיפוס של front end**: ה־front end קורא ל־endpoint אמין כדי לוודא שכל התשתית במקום, ואחר כך מחליפים את ה־mock ב־backend אמיתי.

## 32.4 זרימת אינטגרציה

לבקשה ולתשובה יש ארבעה שלבים:

1. **Method request:** מידול (modeling), אימות (validation) והמרה (transformation) של הבקשה מה־client.
2. **Integration request:** אריזת הבקשה (למשל בקשות HTTPS) בשביל ה־backend.
3. **Integration response:** המרה ושגיאות מותאמות (custom errors) של התשובה מה־backend.
4. **Method response:** מידול ואימות headers של התשובה ל־client.

## 32.5 Lambda: non-proxy מול proxy

API Gateway **עוטף** את בקשות ה־client במטא־דאטה ש־Lambda צריכה, ומעביר את הבקשה העטופה לפונקציה. **התשובה** מטופלת אחרת, לפי סוג האינטגרציה:

| | **Non-proxy (custom)** | **Proxy** |
| --- | --- | --- |
| **התשובה** | API Gateway **עוטף** את התשובה | התשובה **עוברת כמו שהיא** (passed through) |

> [!דוגמה] לדוגמה: non-proxy: תשובה רגילה
> ה־Lambda מחזירה `{ "message": "Hello from Lambda!" }`. API Gateway **עוטף** את התשובה כדי שתהיה תשובה תקינה לדפדפן או ל־HTTP client: מוסיף `isBase64Encoded`, ‏`headers` (‏content-type של JSON), ואת התשובה ב־`body`. אם הוא קיבל תשובה מהפונקציה בהצלחה, הוא מוסיף **`statusCode: 200`**.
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

> [!דוגמה] לדוגמה: proxy: תשובת שגיאה מותאמת
> לפעמים, גם כשהקריאה הצליחה, רוצים להחזיר ל־client **מידע על שגיאה** ולא 200 OK. כאן ה־Lambda מחזירה **403** עם ההודעה שיש בעיית הרשאות. הקריאה ל־API עצמה הצליחה, אז API Gateway **היה מתייחס אליה כ־200 OK**. אבל מה שחשוב ל־client הוא שיש **בעיית הרשאות**. ב־proxy integration, ה־Lambda מחזירה בעצמה **תשובה מותאמת** עם `statusCode: 403`, ‏`headers`, ‏`cookies` ו־`body`.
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

## 32.6 שינוי בקשות ותשובות ב־non-proxy

ב־non-proxy integration, API Gateway יכול **לשנות או להעשיר** את הבקשה או התשובה, ולא רק לעטוף אותן.

> [!הגדרה] Mapping template
> תבנית של API Gateway, שנכתבת ב־**VTL** (Apache Velocity Template Language), ש**ממירה בקשות** (ותשובות). למשל, למחוק, להוסיף או לערוך פרמטרים.

> [!דוגמה] לדוגמה: המרת בקשה עם VTL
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
> **לפני:** `firstname` ו־`lastname` בנפרד, `city` ו־`state` בשורש, ו־`favoritePizza: "pineapple"`.
> **אחרי:** `name` אחד ("John Stiles"), `address` עם `city` ו־`state` בפנים, ו־`favoritePizza: "Hawaiian"`.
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

> [!דוגמה] לדוגמה: המרת תשובה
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
>
> ה־Lambda מחזירה JSON פשוט, `"message": "Hello from Lambda"`, וה־mapping template ממיר אותו לתשובה שדפדפן יכול להשתמש בה (עם `statusCode`, ‏`headers` ו־`body`).

## 32.7 First-class integrations

> [!הגדרה] First-class integration
> מחברת **route של HTTP API** ישירות ל־**API של שירות AWS**, בדומה לאינטגרציה של API Gateway עם Lambda. כשבקשה מגיעה ל־API Gateway, **הוא מפעיל בשבילכם** את ה־API של השירות.

> [!חשוב] לכל שירות mapping אחר
> - לכל שירות יש **פרמטרים חובה שונים**.
> - API Gateway צריך **למפות** את הפרמטרים מה־BODY, ה־QUERYSTRING או ה־HEADER של הבקשה לאובייקט שהשירות צריך. **אתם מספקים** את ה־mapping.

לדוגמה: אתר פונה ל־API Gateway, שמפעיל ישירות `SQS-SendMessage` (‏Amazon SQS) או `StepFunctions-StartExecution` (‏AWS Step Functions).

```bash
aws apigatewayv2 create-integration \
    --api-id abcdef123 \
    --integration-subtype SQS-SendMessage \
    --integration-type AWS_PROXY \
    --payload-format-version 1.0 \
    --credentials-arn arn:aws:iam::123456789012:role/apigateway-sqs \
    --request-parameters '{"QueueUrl": "$request.header.queueUrl", "MessageBody": "$request.body.message"}'
```

ה־`--request-parameters` הוא ה־mapping: כתובת התור מגיעה מ־header, וגוף ההודעה מה־body.

## 32.8 המרת בקשות ותשובות

API Gateway יושב בין ה־client ל־endpoint, ויכול **להמיר את הבקשה** בדרך ל־endpoint, ו**להמיר את התשובה** בדרך חזרה ל־client.

> [!דוגמה] לדוגמה: HTTP_PROXY עם header חדש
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

> [!אמלק] אמל"ק
> - **Endpoints:** ‏**Edge-optimized** (גלובלי, CloudFront, רק REST), ‏**Regional** (מומלץ, כל הסוגים), ‏**Private** (רק מתוך VPC, רק REST).
> - **Client SDKs** אפשריים (רק ל־REST), אבל **מומלץ בקשות HTTPS**: פשוט ומאובטח יותר.
> - **Backend:** Lambda, ‏DynamoDB, ‏S3, ‏Step Functions, ‏HTTP endpoints, ו־**mock endpoint** לאבות טיפוס.
> - **Lambda non-proxy** = API Gateway עוטף ויכול לשנות (mapping templates ב־**VTL**). **Lambda proxy** = התשובה עוברת כמו שהיא, וה־Lambda קובעת סטטוס (למשל 403).
> - **First-class integration** = route של HTTP API → API של שירות AWS ישירות, עם mapping שאתם מספקים.
> - משתמשים ב־**Lambda proxy** וב־**HTTP proxy** למעבר פשוט, ובהמרות כדי לשנות בקשות ותשובות.

## 32.9 שאלות לתרגול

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
> התשובה: **B**. ב־**proxy integration** התשובה **עוברת כמו שהיא**, ולכן הפונקציה צריכה לבנות אותה בעצמה במבנה ש־API Gateway מצפה לו: ‏JSON עם `statusCode`, ‏`headers` ו־`body` (ראה [[#32.5 Lambda: non-proxy מול proxy|32.5]]). ‏XML גולמי לא עומד במבנה הזה, ו־API Gateway מחזיר **502**, שגיאת **50x** בצד השרת (ראה [[ט - REST APIs עם API Gateway/29 - מבוא ל-APIs ול-REST#29.4 קודי תשובה|29.4]]). את ה־XML צריך להכניס כמחרוזת לתוך `body`.
> - **A:** ‏mapping templates משמשים להמרות ב־**non-proxy** (ראה [[#32.6 שינוי בקשות ותשובות ב־non-proxy|32.6]]), לא ב־proxy.
> - **C:** בלי הרשאה, ההפעלה עצמה הייתה נכשלת. הרמז בשאלה הוא **פורמט התשובה**.
> - **D:** ‏timeout של האינטגרציה מחזיר **504** (Gateway Timeout), לא 502.
>
> מקור: [שאלות התרגול של Cameron McKenzie ב־TheServerSide למבחן AWS Developer](https://www.theserverside.com/blog/Coffee-Talk-Java-News-Stories-and-Opinions/AWS-Certified-Developer-Exam-practice-questions-and-answers/), שאלה 10 (בניסוח חופשי).
