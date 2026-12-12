---
publish: true
url: rest-apis/30-monitoring-and-performance
description: איך עוקבים אחרי API עם מדדים ו-access logs ב-CloudWatch וכלים נוספים (X-Ray, Config, CloudTrail), ואיך משפרים ביצועים ומורידים עלויות עם caching ודחיסת payload.
---
# חלק 30: ניטור ושיפור ביצועים של API

אחרי שה־API באוויר ומוגן ([[ח - REST APIs עם API Gateway/29 - פריסה והגנה על API|פרק 29]]), צריך לעקוב אחריו ולשפר אותו. הפרק הזה עונה על שתי שאלות:

- איך יודעים מה קורה ב־API? ([[#30.1 מדדים ב־CloudWatch|30.1]], [[#30.2 Access logs|30.2]], [[#30.3 כלי ניטור נוספים|30.3]])
- איך משפרים ביצועים ומורידים עלויות? ([[#30.4 Caching|30.4]], [[#30.5 דחיסת payload|30.5]])

## 30.1 מדדים ב־CloudWatch

**Amazon CloudWatch** הוא השירות שעוקב אחרי "איך המערכת מתפקדת?" ([[ג - התשתית הגלובלית של AWS/12 - קטגוריות השירותים#12.8 ניהול ומשילות|12.8]], [[ט - Serverless עם Lambda/35 - ניטור ודיבוג#35.2 Amazon CloudWatch|35.2]]). ב־REST APIs, ‏API Gateway שולח אליו מדדים ולוגים **כברירת מחדל**:

| מדד | מה הוא מודד |
| --- | --- |
| **Count** | מספר קריאות ה־API בפרק זמן |
| **4XXError, 5XXError** | שגיאות בצד ה־client ובצד השרת ([[ח - REST APIs עם API Gateway/27 - מבוא ל-APIs ול-API Gateway#27.3 בקשה, תשובה וקודי סטטוס\|27.3]]) |
| **IntegrationLatency** | זמן הבקשה/תשובה של ה־**backend** בלבד |
| **Latency** | הזמן **המלא**: מהרגע ש־API Gateway מקבל את הבקשה ועד שהוא שולח תשובה |

כשהמדדים האלה עולים, יודעים שיש בעיה. ההפרש בין **Latency** ל־**IntegrationLatency** מראה כמה מהזמן הלך על ה־backend וכמה על API Gateway עצמו. אלה גם המדדים שבודקים בזמן canary deployment ([[ח - REST APIs עם API Gateway/29 - פריסה והגנה על API#29.3 Canary deployments|29.3]]).

ב־CloudWatch יש גם **מדדים מפורטים**, **לוגים של שגיאות** ו־**access logs**.

## 30.2 Access logs

**Access logs** הם רישום של כל בקשה שמגיעה ל־stage. אתם קובעים ב־`Format` מה נכתב בכל שורה, למשל: כתובת ה־IP של המקור, הזמן, השיטה, ה־route, הסטטוס, אורך התשובה ומזהה הבקשה.

מפעילים אותם בשני שלבים:

1. **יוצרים log group** ב־CloudWatch Logs.
2. **מגדירים access logging על ה־stage**: לאיזה log group לכתוב, ובאיזה `Format`.

> [!לא-קריטי]- לא קריטי: הפקודות
> ```bash
> aws logs create-log-group --log-group-name my-log-group
> ```
>
> ```bash
> aws apigatewayv2 update-stage \
>     --api-id abcdef \
>     --stage-name '$default' \
>     --access-log-settings '{"DestinationArn": "arn:aws:logs:region:account-id:log-group:my-log-group", "Format": "$context.identity.sourceIp - - [$context.requestTime] \"$context.httpMethod $context.routeKey $context.protocol\" $context.status $context.responseLength $context.requestId"}'
> ```
>
> ה־`Format` כאן כותב בכל שורה: כתובת ה־IP של המקור, הזמן, השיטה, ה־route, הפרוטוקול, הסטטוס, אורך התשובה ומזהה הבקשה.

## 30.3 כלי ניטור נוספים

| כלי | מה הוא עושה | עוד על זה |
| --- | --- | --- |
| **AWS X-Ray** | **עוקב ומנתח בקשות** מקצה לקצה | [[ט - Serverless עם Lambda/35 - ניטור ודיבוג#35.4 AWS X-Ray\|35.4]] |
| **AWS Config** | **מעריך, בודק ומבקר** עדכוני הגדרות | [[ג - התשתית הגלובלית של AWS/12 - קטגוריות השירותים#12.8 ניהול ומשילות\|12.8]] |
| **AWS CloudTrail** | **שומר תיעוד של פעולות** שמשתמש, תפקיד או שירות AWS ביצעו ב־API Gateway | [[ה - אבטחת גישה עם IAM/20 - אבטחת חשבון AWS חדש#20.4 צעד 3: להשתמש ב־AWS CloudTrail\|20.4]] |

הדרך לזכור: **CloudWatch** שואל "איך המערכת מתפקדת?", **CloudTrail** שואל "מי עשה מה?", ו־**Config** שואל "מה השתנה בהגדרות?". ‏**X-Ray** מוסיף את התמונה של בקשה אחת, מקצה לקצה.

## 30.4 Caching

ל־API Gateway יש **cache**. בקשות מ־clients (מובייל, אתרים, שירותים) עוברות דרכו, ואם התשובה כבר שמורה ב־cache, היא חוזרת משם ולא מה־backend.

- **יעיל לתשובות מהירות**, ו**מקטין את העומס** על ה־backend.
- משתמשים ב־**cache keys** כדי לבצע אופטימיזציה לתשובה: **נתיב, headers ו־query strings**.
- אפשר להגדיר אותו **לכל stage או לכל method**.
- המדדים ב־CloudWatch: **CacheHitCount** (בקשות שנענו מה־cache) ו־**CacheMissCount** (בקשות שנענו מה־backend).

גם **throttling** ([[ח - REST APIs עם API Gateway/29 - פריסה והגנה על API#29.9 Throttling (הגבלת קצב)|29.9]]) מגן על ה־backend מעומס, אבל בדרך אחרת: ה־cache מחזיר תשובות שכבר יש, ו־throttling מגביל את מספר הבקשות.

## 30.5 דחיסת payload

**דחיסה** מקטינה את כמות הנתונים שנשלחת מ־API Gateway ל־clients, וזה יכול **להוריד עלויות** ו**לשפר ביצועים**.

איך עובדים עם זה:

1. משתמשים בדחיסת payload כדי להקטין את הגודל של ה־payload של ה־client.
2. בוחרים **content coding** נתמך: `deflate`, ‏`gzip` או `identity`.
3. מגדירים **`minimumCompressionSize`**, כדי לקבוע מתי API Gateway ידחוס payload. ערך של **0** אומר **לדחוס את כל ה־payloads**.
4. שולחים בקשות API עם payload דחוס ו־header ‏`Content-Encoding` מתאים.
5. **בודקים** את ההגדרות, כדי לוודא שהדחיסה ופתיחת הדחיסה באמת משפרות ביצועים.

בדוגמה, payload לא דחוס (`{"type": "dog", "price": 249.99}`) הופך אחרי דחיסה ב־gzip לרצף בינארי קצר.

> [!לא-קריטי]- לא קריטי: הפקודה שמגדירה דחיסה לכל ה־payloads
> ```bash
> aws apigateway update-rest-api \
>     --rest-api-id 1234567890 \
>     --patch-operations op=replace,path=/minimumCompressionSize,value=0
> ```

> [!אמלק] אמל"ק
> - **CloudWatch** מקבל מ־API Gateway: ‏**Count**, ‏**4XXError / 5XXError**, ‏**IntegrationLatency** (זמן ה־backend) ו־**Latency** (הלוך־חזור מלא), ו־access logs.
> - **access logs:** יוצרים log group ומגדירים logging על stage.
> - **X-Ray** = מעקב בקשות מקצה לקצה, **Config** = ביקורת הגדרות, **CloudTrail** = מי עשה מה.
> - **Caching** = תשובות מהירות ופחות עומס על ה־backend, עם cache keys, לכל stage או method.
> - **דחיסת payload** (‏deflate, ‏gzip, ‏identity) מורידה עלות ומשפרת ביצועים. `minimumCompressionSize` = ‏0 דוחס הכל.

## 30.6 שאלות לתרגול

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
> התשובה: **A** ו־**E**. ל־API Gateway יש **cache** שמחזיר תשובות מהר ומקטין את העומס על ה־backend (ראה [[#30.4 Caching|30.4]]), ו־**throttling** שמגביל את קצב הבקשות (ראה [[ח - REST APIs עם API Gateway/29 - פריסה והגנה על API#29.9 Throttling (הגבלת קצב)|29.9]]).
> - **B:** חסימה לפי כתובת IP אפשרית, אבל דרך **resource policy** או **AWS WAF** (ראה [[ח - REST APIs עם API Gateway/29 - פריסה והגנה על API#29.6 IAM resource policies|29.6]], [[ח - REST APIs עם API Gateway/29 - פריסה והגנה על API#29.7 AWS WAF|29.7]]). השאלה ישנה, ומתמקדת ביכולות הבסיסיות של API Gateway.
> - **C:** מניעת חדירות היא לא יכולת של API Gateway.
> - **D:** חלוקת עומס בין שרתים היא התפקיד של **Elastic Load Balancing**.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על API Gateway](https://jayendrapatil.com/aws-api-gateway/), שאלה 1 (בניסוח חופשי).
