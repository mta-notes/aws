---
publish: true
url: rest-apis/36-monitoring-and-optimizing
description: מדדי ברירת המחדל ו-access logs ב-CloudWatch, כלי ניטור נוספים (X-Ray, Config, CloudTrail), ו-caching ודחיסת payload.
---
# חלק 36: ניטור ואופטימיזציה של API

## 36.1 מדדים ולוגים

![[deck6-slide75.png]]

ב־REST APIs, ‏API Gateway שולח ל־**Amazon CloudWatch** מדדים ולוגים כברירת מחדל:

| מדד | מה הוא מודד |
| --- | --- |
| **Count** | מספר קריאות ה־API בפרק זמן |
| **4XXError, 5XXError** | שגיאות בצד ה־client ובצד השרת |
| **IntegrationLatency** | זמן הבקשה/תשובה של ה־**backend** |
| **Latency** | זמן ההלוך־חזור **מהבקשה ל־API Gateway** ועד ש־API Gateway שולח תשובה |

ב־CloudWatch יש גם **מדדים מפורטים**, **לוגים של שגיאות** ו־**access logs**.

## 36.2 יצירת access logs

![[deck6-slide76.png]]

1. **יוצרים log group:**

   ```bash
   aws logs create-log-group --log-group-name my-log-group
   ```

2. **מגדירים access logging על stage:**

   ```bash
   aws apigatewayv2 update-stage \
       --api-id abcdef \
       --stage-name '$default' \
       --access-log-settings '{"DestinationArn": "arn:aws:logs:region:account-id:log-group:my-log-group", "Format": "$context.identity.sourceIp - - [$context.requestTime] \"$context.httpMethod $context.routeKey $context.protocol\" $context.status $context.responseLength $context.requestId"}'
   ```

ה־`Format` קובע מה נכתב בכל שורה: כתובת ה־IP של המקור, הזמן, השיטה, ה־route, הסטטוס, אורך התשובה ומזהה הבקשה.

## 36.3 כלי ניטור נוספים

![[deck6-slide77.png]]

| כלי | מה הוא עושה |
| --- | --- |
| **AWS X-Ray** | **עוקב ומנתח בקשות** מקצה לקצה |
| **AWS Config** | **מעריך, בודק ומבקר** עדכוני הגדרות |
| **AWS CloudTrail** | **שומר תיעוד של פעולות** שמשתמש, תפקיד או שירות AWS ביצעו ב־API Gateway |

## 36.4 Caching

![[deck6-slide79.png]]

ל־API Gateway יש **cache**. בקשות מ־clients (מובייל, אתרים, שירותים) עוברות דרכו, ואם התשובה ב־cache, היא חוזרת משם ולא מה־backend.

- **יעיל לתשובות מהירות**, ו**מקטין את העומס** על ה־backend.
- משתמשים ב־**cache keys** כדי לבצע אופטימיזציה לתשובה: **נתיב, headers ו־query strings**.
- אפשר להגדיר **לכל stage או לכל method**.
- המדדים ב־CloudWatch: **CacheHitCount** (בקשות שנענו מה־cache) ו־**CacheMissCount** (בקשות שנענו מה־backend).

## 36.5 דחיסת payload

**דחיסה** מקטינה את כמות הנתונים שנשלחת מ־API Gateway ל־clients, וזה יכול **להוריד עלויות** ו**לשפר ביצועים**.

![[deck6-slide80.png]]

איך עובדים עם זה:

1. משתמשים בדחיסת payload כדי להקטין את הגודל של ה־payload של ה־client.
2. בוחרים **content coding** נתמך: `deflate`, ‏`gzip` או `identity`.
3. מגדירים **`minimumCompressionSize`**, כדי לקבוע מתי API Gateway ידחוס payload.
4. שולחים בקשות API עם payload דחוס ו־header ‏`Content-Encoding` מתאים.
5. **בודקים** את ההגדרות, כדי לוודא שהדחיסה ופתיחת הדחיסה באמת משפרות ביצועים.

```bash
aws apigateway update-rest-api \
    --rest-api-id 1234567890 \
    --patch-operations op=replace,path=/minimumCompressionSize,value=0
```

> [!tip] ערך 0
> `minimumCompressionSize` של **0** = **לדחוס את כל ה־payloads**.

![[deck6-slide81.png]]

בדוגמה, payload לא דחוס (`{"type": "dog", "price": 249.99}`) הופך אחרי דחיסה ב־gzip לרצף בינארי קצר.

> [!אמלק] אמל"ק
> - **CloudWatch** מקבל מ־API Gateway: ‏**Count**, ‏**4XXError / 5XXError**, ‏**IntegrationLatency** (זמן ה־backend) ו־**Latency** (הלוך־חזור מלא), ו־access logs.
> - **access logs:** יוצרים log group ומגדירים logging על stage.
> - **X-Ray** = מעקב בקשות מקצה לקצה, **Config** = ביקורת הגדרות, **CloudTrail** = מי עשה מה.
> - **Caching** = תשובות מהירות ופחות עומס על ה־backend, עם cache keys, לכל stage או method.
> - **דחיסת payload** (‏deflate, ‏gzip, ‏identity) מורידה עלות ומשפרת ביצועים. `minimumCompressionSize` = ‏0 דוחס הכל.

## 36.6 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A mobile media application is considering Amazon API Gateway as the entry point for its clients.
>
> Which benefits would this provide? (Select TWO.)
>
> - A. Caching of API responses
> - B. IP address blacklisting
> - C. Intrusion prevention
> - D. Load balancing
> - E. Throttling of traffic

> [!תשובה]- תשובה
> התשובה: **A** ו־**E**. ל־API Gateway יש **cache** שמחזיר תשובות מהר ומקטין את העומס על ה־backend (ראה [[#36.4 Caching|36.4]]), ו־**throttling** שמגביל את קצב הבקשות (ראה [[ט - REST APIs עם API Gateway/35 - פריסה ובקרת גישה#35.8 Throttling (הגבלת קצב)|35.8]]).
> - **B:** חסימה לפי כתובת IP אפשרית, אבל דרך **resource policy** או **AWS WAF** (ראה [[ט - REST APIs עם API Gateway/35 - פריסה ובקרת גישה#35.5 IAM resource policies|35.5]], [[ט - REST APIs עם API Gateway/35 - פריסה ובקרת גישה#35.6 AWS WAF|35.6]]). השאלה ישנה, ומתמקדת ביכולות הבסיסיות של API Gateway.
> - **C:** מניעת חדירות היא לא יכולת של API Gateway.
> - **D:** חלוקת עומס בין שרתים היא התפקיד של **Elastic Load Balancing**.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על API Gateway](https://jayendrapatil.com/aws-api-gateway/), שאלה 1 (בניסוח חופשי).
