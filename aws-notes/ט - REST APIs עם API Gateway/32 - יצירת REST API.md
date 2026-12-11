---
publish: true
url: rest-apis/32-creating-a-rest-api
description: איך יוצרים REST או HTTP API, מבנה ה-URI, דוגמה עם Lambda, methods ו-routes, ה-path variable {proxy+} וייבוא API עם OpenAPI.
---
# חלק 32: יצירת REST API

## 32.1 איך יוצרים API

יוצרים API ב־API Gateway דרך:

- ה־**AWS CLI**.
- ה־**API Gateway console**.
- **ייבוא הגדרת OpenAPI** (בהמשך, ב־33.5).

כשיוצרים ופורסים REST API (או HTTP API, הפשוט והזול יותר), API Gateway יוצר **URI** (Uniform Resource Identifier) במבנה הזה:

```text
https://{restapi_id}.execute-api.{region}.amazonaws.com/{stage_name}/
```

| חלק | מה הוא |
| --- | --- |
| `{restapi_id}` | **המזהה** של ה־API |
| `{region}` | ה־**Region** של AWS |
| `{stage_name}` | **שם ה־stage** של הפריסה (נרחיב [[ט - REST APIs עם API Gateway/34 - פריסה ובקרת גישה#34.1 Stages\|בפרק 34.1]]) |

## 32.2 דוגמה: HTTP API שמחובר ל־Lambda

**עם ה־AWS CLI:**

```bash
aws apigatewayv2 create-api \
    --name my-api \
    --protocol-type HTTP \
    --target arn:aws:lambda:us-east-2:123456789012:function:function-name
```

ה־`--target` הוא **ARN** (‏Amazon Resource Name) של פונקציית Lambda. התוצאה: **כל שיטות ה־HTTP, בכל הנתיבים → Lambda אחת**.

> [!לא-קריטי]- לא קריטי: אותו דבר עם ה־Console
> 1. פותחים את ה־API Gateway console.
> 2. בוחרים **Build** בפאנל של HTTP API. (אם כבר יש APIs, בוחרים Create API ואז Build בפאנל של HTTP API.)
> 3. בוחרים **Add integration**, ובוחרים פונקציית Lambda **באותו Region** של ה־API.
> 4. נותנים שם ל־API.
> 5. בוחרים Review and Create, ואז Create.

התוצאה בשתי הדרכים:

- **HTTP API** שמשולב עם פונקציית Lambda דרך **route ברירת מחדל שתופס הכל** (catch-all).
- **stage ברירת מחדל** שמוגדר **לפרוס שינויים אוטומטית**.

> [!מלכודת] REST API דורש יותר עבודה
> השלבים ליצירת REST API בסיסי דומים, אבל צריך עוד הגדרות. למשל, **חייבים ליצור לפחות stage אחד ולפרוס אליו** את ה־API.

## 32.3 Methods ו־routes

סביר שה־API שלכם **עושה יותר מדבר אחד**, אז endpoint ברירת מחדל אחד לא ייתן לכם את כל מה שצריך.

> [!דוגמה] לדוגמה: אתר דינמי של מוצרים
> התוכן הסטטי (`index.html`, ‏CSS, ‏JavaScript) יושב ב־S3 bucket, והאתר פונה לנתיבים שונים ב־API Gateway כדי לבצע פעולות שונות:
>
> | בקשה | מה עושה | לאן מנותבת |
> | --- | --- | --- |
> | `GET /products` | כל המוצרים | `readFn` |
> | `GET /products/34` | מוצר מסוים (34) | `readFn` |
> | `PUT /products/34` (עם body) | **מחליף** מוצר מסוים | `updateFn` |
>
> שתי הפונקציות עובדות מול **DynamoDB**.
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

יוצרים את ה־routes עם ה־CLI:

```bash
# Getting 1 product
aws apigatewayv2 create-route \
    --api-id 03z50l670a \
    --route-key 'GET /products/{product_id}' \
    --target arn:aws:lambda:us-east-2:123456789012:function:readFn

# and for the "all" products
aws apigatewayv2 create-route \
    --api-id 03z50l670a \
    --route-key 'GET /products' \
    --target arn:aws:lambda:us-east-2:123456789012:function:readFn
```

ו־route ל־PUT, שמנותב לפונקציה אחרת:

```bash
aws apigatewayv2 create-route \
    --api-id 03z50l670a \
    --route-key 'PUT /product/{product_id}' \
    --target arn:aws:lambda:us-east-2:123456789012:function:updateFn
```

שיטת העבודה המומלצת היא להשתמש ב**נתיבים שונים** כדי לבצע **פעולות שונות**, ולחבר אותם ל**אינטגרציות backend שונות**.

## 32.4 ה־greedy path variable ‏`{proxy+}`

```bash
aws apigatewayv2 create-route \
    --api-id 03z50l670a \
    --route-key 'GET /products/{proxy+}' \
    --target arn:aws:lambda:us-east-2:123456789012:function:readFn
```

> [!הגדרה] `{proxy+}` (greedy path variable)
> משתנה נתיב ש"בולע" **כל נתיב מקונן** שמגיע בקריאה ל־API. כך מגדירים **אינטגרציית Lambda אחת** לכל הנתיבים מתחת ל־endpoint, ונותנים לפונקציה (או לקוד אחר בשרת) להגיב לשינויים בכל המשאבים מתחתיו.

למשל, `GET /products/34/stuff/more/evenmore/stuff` יגיע ל־`readFn`.

## 32.5 ייבוא API

> [!הגדרה] OpenAPI Specification
> **תקן פורמלי** לתיאור HTTP APIs. בעזרתו אנשים מבינים איך API עובד ואיך כמה APIs עובדים יחד, מייצרים קוד client, יוצרים בדיקות, מחילים סטנדרטים של עיצוב, ועוד.

> [!הגדרה] Swagger
> סט כלים למפתחי API מבית SmartBear Software, וגם **מפרט קודם** שעליו מבוסס ה־OpenAPI Specification.

API Gateway יכול **לייבא ולייצא** הגדרות API ב־Swagger וב־OpenAPI 3, בפורמט **JSON** או **YAML**, ולהמיר ביניהם. יש גם הרחבות של API Gateway ושל Postman.

> [!אמלק] אמל"ק
> - יוצרים API עם ה־**CLI**, עם ה־**console**, או ב**ייבוא OpenAPI**.
> - ה־URI: ‏`https://{restapi_id}.execute-api.{region}.amazonaws.com/{stage_name}/`.
> - **HTTP API עם Lambda:** route ברירת מחדל שתופס הכל, ו־stage ברירת מחדל עם פריסה אוטומטית. ב־**REST API** צריך ליצור stage ולפרוס בעצמכם.
> - **Routes:** שיטה + נתיב (`GET /products/{product_id}`) → אינטגרציה. **Best practice:** נתיבים שונים לפעולות שונות.
> - **`{proxy+}`** = אינטגרציה אחת לכל הנתיבים המקוננים.
> - **OpenAPI** = תקן לתיאור HTTP APIs. **Swagger** = כלים ומפרט קודם.
