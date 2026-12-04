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

> [!חשוב] עלות ה־polling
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

ההבדל בסטטוס האישור:

- **סינכרוני:** האישור הוא סטטוס **200**.
- **אסינכרוני:** האישור הוא סטטוס **202**, שאומר שהבקשה **התקבלה** (לא שהיא בוצעה).

> [!אמלק] אמל"ק
> - **Push:** השירות מפעיל את Lambda ישירות. **Pull:** ‏Lambda בודק stream או תור ומפעיל עם batches.
> - **סינכרוני** (`RequestResponse`, למשל API Gateway): מחכים לתשובה, **אין retry מובנה**, סטטוס **200**.
> - **אסינכרוני** (`Event`, למשל S3 ו־SNS): "שולח ושוכח", Lambda מנסה **עוד פעמיים**, אפשר dead-letter queue, סטטוס **202**.
> - כששירות AWS הוא ה־trigger, **סוג ההפעלה קבוע** לשירות.
> - **Pull** עם **event source mapping:** ‏**streams** (‏DynamoDB Streams, ‏Kinesis), שבהם record שגוי חוסם עד תפוגה של 24 שעות, ו**תורים** (‏SQS), שבהם ההודעה חוזרת לתור. ה־polling עצמו בחינם.

## 39.6 שאלות לתרגול

> [!שאלה|ltr] Question 1
> An ecommerce application runs on Amazon EC2 instances in an Auto Scaling group behind an Application Load Balancer. After each successful order, the application immediately posts the order data to a third-party affiliate's tracking system.
>
> During a promotion the group grew from 2 to 20 instances. The application kept working, but the higher request rate overwhelmed the affiliate's system and requests failed.
>
> Which combination of changes makes the whole process work correctly under load? (Select TWO.)
>
> - A. Move the affiliate call into a new Lambda function and have the application invoke it asynchronously
> - B. Move the affiliate call into a new Lambda function, have the application put the order data in an Amazon SQS queue, and invoke the function from the queue
> - C. Increase the timeout of the new Lambda function
> - D. Decrease the reserved concurrency of the new Lambda function
> - E. Increase the memory of the new Lambda function

> [!תשובה]- תשובה
> התשובה: **B** ו־**D**. עם **תור SQS**, ‏Lambda מושך את ההזמנות מהתור (**pull**), והודעה שנכשלת **חוזרת לתור** ולא הולכת לאיבוד (ראה [[#39.4 Pull (polling)|39.4]]). הקטנת ה־**reserved concurrency** מגבילה כמה הפעלות רצות במקביל (ראה [[י - Serverless עם Lambda/38 - מבוא ל-AWS Lambda#38.6 סביבות ריצה זמניות ו־concurrency|38.6]]), וכך **לא מציפים את המערכת בצד השני** (ראה [[י - Serverless עם Lambda/41 - כתיבה והגדרה של פונקציות#41.3 הגדרות ביצועים|41.3]]).
> - **A:** הפעלה אסינכרונית מנתקת את האפליקציה מהקריאה, אבל לא מגבילה את הקצב, ואירוע שנכשל מקבל רק **שני ניסיונות חוזרים** (ראה [[#39.3 Push אסינכרוני|39.3]]).
> - **C:** המתנה ארוכה יותר לא מקטינה את העומס על המערכת של השותף.
> - **E:** זיכרון משפיע על כוח החישוב של הפונקציה, לא על מספר הקריאות לשותף.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן SAP-C02](https://d1.awsstatic.com/training-and-certification/docs-sa-pro/AWS-Certified-Solutions-Architect-Professional_Sample-Questions.pdf), שאלה 8 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> A subscription service processes sign-up requests with a Lambda function that is triggered from an Amazon SQS queue. Occasionally a malformed message makes the function fail over and over. The team wants to set such messages aside after a set number of failed attempts.
>
> Which SQS feature should they configure?
>
> - A. A dead-letter queue with a redrive policy that sets maxReceiveCount
> - B. A FIFO queue with content-based deduplication
> - C. A shorter message retention period on the main queue
> - D. A larger maximum message size on the queue

> [!תשובה]- תשובה
> התשובה: **A**. הודעה שנכשלת **חוזרת לתור**, ו־Lambda מנסה שוב. עם **dead-letter queue**, אחרי מספר ניסיונות שקובעים (`maxReceiveCount`) ההודעה עוברת לתור נפרד, ולא ממשיכה להיכשל בתור הראשי (ראה [[#39.4 Pull (polling)|39.4]]).
> - **B:** ‏deduplication מונע הודעות **כפולות**, ולא מטפל בהודעות שנכשלות.
> - **C:** תקופת שמירה קצרה יותר תמחק גם הודעות תקינות שעוד לא עובדו, ולא מפרידה את ההודעות הבעייתיות.
> - **D:** הגודל המקסימלי של הודעה לא משפיע על הטיפול בכשלונות.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Solutions Architect Associate (SAA-C03)](https://www.certsafari.com/aws/solutions-architect-associate/practice-questions), שאלה 12 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> What is the simplest way to automatically invoke a Lambda function when new items are added to a DynamoDB table?
>
> - A. Create an Amazon EventBridge rule for new DynamoDB items
> - B. Enable DynamoDB Streams and add a Lambda event source mapping
> - C. Publish a message to an Amazon SNS topic on every write
> - D. Use Amazon EventBridge Pipes from DynamoDB Streams to Lambda

> [!תשובה]- תשובה
> התשובה: **B**. מפעילים **DynamoDB Streams** על הטבלה ויוצרים **event source mapping**: ‏Lambda בודק את ה־stream ומפעיל את הפונקציה עם **batches** של records (ראה [[#39.4 Pull (polling)|39.4]]).
> - **A:** ‏EventBridge לא מקבל מעצמו אירוע על כל פריט חדש בטבלה.
> - **C:** דורש שינוי בקוד של כל מי שכותב לטבלה.
> - **D:** אפשרי, אבל מוסיף רכיב נוסף. ה־mapping הישיר פשוט יותר.
>
> מקור: [שאלות התרגול של Cameron McKenzie ב־TheServerSide למבחן AWS Developer](https://www.theserverside.com/blog/Coffee-Talk-Java-News-Stories-and-Opinions/AWS-Certified-Developer-Exam-practice-questions-and-answers/), שאלה 35 (בניסוח חופשי).
