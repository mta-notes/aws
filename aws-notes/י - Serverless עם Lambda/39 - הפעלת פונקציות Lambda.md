---
publish: true
url: lambda/39-invoking-lambda
description: מודל push (סינכרוני ואסינכרוני) מול pull (polling), event source mappings, טיפול בשגיאות בכל מודל, ודוגמאות הפעלה מה-CLI.
---
# חלק 39: הפעלת פונקציות Lambda

## 39.1 Push מול pull

![[deck7-slide29.png]]

כל event source מפעיל פונקציית Lambda באחד משני מודלים:

> [!הגדרה] Push model
> ה־event source (שירות AWS) **מפעיל את הפונקציה ישירות** כשהאירוע קורה.

> [!הגדרה] Pull (polling) model
> ה־event source **מכניס מידע ל־stream או לתור**. Lambda **בודק (polls)** את ה־stream או התור, ומפעיל את הפונקציה **עם batches של records** כשהוא מזהה אירוע.

ל־push יש שני סוגים: **סינכרוני** ו**אסינכרוני**.

## 39.2 Push סינכרוני

![[deck7-slide30.png]]

בהפעלה **סינכרונית**, השירות **מחכה לתשובה** מהפונקציה. למשל, כש־**API Gateway** הוא ה־event source: client ששולח בקשה ל־API מצפה לתשובה **מיד**. סוג ההפעלה ב־API הוא **`RequestResponse`**.

> [!מלכודת] אין retry מובנה
> במודל הסינכרוני **אין ניסיונות חוזרים מובנים** ב־Lambda. **אתם** צריכים לנהל את אסטרטגיית ה־retry בקוד האפליקציה.

דוגמאות ל־event sources סינכרוניים: Elastic Load Balancing, ‏Amazon Cognito, ‏Amazon Lex, ‏Amazon Alexa, ‏**Amazon API Gateway**, ‏AWS CloudFormation, ‏Amazon CloudFront, ‏Amazon Kinesis Data Firehose.

## 39.3 Push אסינכרוני

![[deck7-slide31.png]]

בהפעלה **אסינכרונית**, Lambda **מכניס את האירוע לתור** לפני שהוא מעביר אותו לפונקציה. השירות שהפעיל מקבל **תשובת הצלחה ברגע שהאירוע נכנס לתור**, ולא יודע מה קורה אחר כך: הוא "**שולח ושוכח**" (sends it then forgets it). סוג ההפעלה ב־API הוא **`Event`**.

> [!חשוב] retry מובנה
> אם יש שגיאה, Lambda **מנסה שוב אוטומטית פעמיים** (כלומר עד 3 ניסיונות בסך הכל, 0–2 ניסיונות חוזרים). אפשר לשלוח אירועים שנכשלו ל־**dead-letter queue** שמגדירים.

דוגמאות ל־event sources אסינכרוניים: **Amazon S3**, ‏**Amazon SNS**, ‏Amazon SES (Simple Email Service), ‏AWS CloudFormation, ‏Amazon CloudWatch Logs, ‏Amazon CloudWatch Events, ‏AWS Config.

> [!מלכודת] מי בוחר את סוג ההפעלה?
> כשאתם מפעילים בעצמכם (פעולת `invoke`), **אתם** בוחרים סינכרוני או אסינכרוני. אבל כששירות AWS הוא ה־trigger, סוג ההפעלה **קבוע מראש** לכל שירות, ו**אין לכם שליטה** עליו.

## 39.4 Pull (polling)

> [!הגדרה] Event source mapping
> מיפוי בין event source לפונקציה: Lambda **קורא פריטים** מה־event source **ומפעיל את הפונקציה**. כאן **שירות Lambda עצמו** שולף את הנתונים מה־stream או מהתור (פעולת `CreateEventSourceMapping`).

![[deck7-slide33.png]]

| | **Stream** | **תור (queue)** |
| --- | --- | --- |
| **מקורות** | **DynamoDB Streams**, ‏**Kinesis Data Streams** | **Amazon SQS** |
| **איך** | ה־records מאורגנים ב־**shards**. Lambda בודק את ה־stream ומנסה להפעיל את הפונקציה | Lambda בודק את התור ומחפש records |
| **בשגיאה** | Lambda **לא קורא shards חדשים** עד שה־batch שנכשל פג או מעובד בהצלחה. הוא מנסה שוב עד הצלחה או עד שה־record מגיע ל**תפוגה של 24 שעות**, אז record שגוי **יכול לחסום את העיבוד** | ההודעה שנכשלה **חוזרת לתור**. Lambda מנסה שוב עד הצלחה, או עד שמגיעים למגבלת הניסיונות או לתקופת השמירה של ההודעה |
| **מה עושים עם כשלונות** | אפשר להגדיר טיפול בשגיאות: לדלג על records שנכשלים ולשלוח אותם ל־**OnFailure destination** לעיבוד offline | שולחים ל־**OnFailure destination** או ל־**dead-letter queue** |

> [!tip] עלות ה־polling
> **ה־polling עצמו לא עולה כסף.** משלמים רק אם יש פעולות שנובעות מה־poll.

## 39.5 הפעלה מה־CLI

**סינכרונית:**

![[deck7-slide35.png]]

```bash
aws lambda invoke \
    --function-name my-function \
    --payload '{ "name": "Bob" }' \
    response.json
```

התשובה: `{"ExecutedVersion": "$LATEST", "StatusCode": 200}`.

**אסינכרונית** (שימו לב ל־`--invocation-type Event`):

![[deck7-slide36.png]]

```bash
aws lambda invoke \
    --function-name my-function \
    --invocation-type Event \
    --payload '{ "name": "Bob" }' \
    response.json
```

התשובה: `{"StatusCode": 202}`.

> [!למבחן] 200 מול 202
> - **סינכרוני:** האישור הוא סטטוס **200**.
> - **אסינכרוני:** האישור הוא סטטוס **202**, שאומר שהבקשה **התקבלה** (לא שהיא בוצעה).

> [!אמלק] אמל"ק
> - **Push:** השירות מפעיל את Lambda ישירות. **Pull:** ‏Lambda בודק stream או תור ומפעיל עם batches.
> - **סינכרוני** (`RequestResponse`, למשל API Gateway): מחכים לתשובה, **אין retry מובנה**, סטטוס **200**.
> - **אסינכרוני** (`Event`, למשל S3 ו־SNS): "שולח ושוכח", Lambda מנסה **עוד פעמיים**, אפשר dead-letter queue, סטטוס **202**.
> - כששירות AWS הוא ה־trigger, **סוג ההפעלה קבוע** לשירות.
> - **Pull** עם **event source mapping:** ‏**streams** (‏DynamoDB Streams, ‏Kinesis), שבהם record שגוי חוסם עד תפוגה של 24 שעות, ו**תורים** (‏SQS), שבהם ההודעה חוזרת לתור. ה־polling עצמו בחינם.
