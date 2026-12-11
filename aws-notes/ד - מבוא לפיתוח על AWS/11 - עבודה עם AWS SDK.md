---
publish: true
url: developing-on-aws/11-working-with-aws-sdks
description: מה זה AWS SDK, איך בקשה עוברת מהאפליקציה לשירות, client API מול resource API, בחירת Region, וטיפול בשגיאות וב-exceptions.
---
# חלק 11: עבודה עם AWS SDK

## 11.1 מה זה AWS SDK

> [!הגדרה] AWS SDK
> חבילות (software development kits) שמאפשרות **לקרוא לשירותי AWS מתוך הקוד** של האפליקציה, במגוון שפות תכנות ופלטפורמות.

יש שלוש משפחות:

- **AWS SDK** לשפות כלליות: C++‎, Go, Java, JavaScript (בדפדפן וב־Node.js), ‎.NET ו־Xamarin, PHP, ‏**Python (Boto3)** ו־Ruby.
- **AWS Mobile SDK**: Android, iOS, ‎.NET ו־Xamarin, Unity.
- **AWS IoT Device SDK**: Arduino Yún, C++‎, Embedded C, Java, JavaScript, Python.

> [!דוגמה] לדוגמה: אפליקציה לשיתוף מוזיקה
> האפליקציה צריכה להעלות את קבצי המוזיקה של המשתמשים ל־S3 bucket. היא משתמשת ב־AWS SDK כדי להעלות את הקבצים **מתוך הקוד**.

## 11.2 איך בקשה עוברת דרך ה־SDK

עם ה־SDK, האפליקציה שולחת קריאות API לשירותי AWS ומקבלת מהם תשובות. בחמישה שלבים:

1. כותבים **אפליקציה** עם AWS SDK בשפה שבחרתם.
2. כל SDK מספק **API אחד או יותר** לעבודה עם השירותים (service client APIs ו־resource APIs).
3. ה־SDK **בונה בקשת HTTP(S)** ל־API של השירות ושולח אותה ל־**endpoint** של השירות.
4. השירות מבצע את הבקשה ושולח **תשובה**.
5. ה־SDK מעבד את התשובה ומעביר אותה **בחזרה לאפליקציה**.

> [!הגדרה] Endpoint
> **כתובת URL** שהיא נקודת הכניסה לשירות web.

ובעברית פשוטה: אתם קוראים לפונקציה בשפה שלכם, וה־SDK עושה בשבילכם את כל העבודה של בניית בקשת ה־HTTP, השליחה והפענוח של התשובה.

## 11.3 Service client API

ה־SDKs נותנים **שתי רמות** של API לקריאה לשירותים: service client API ו־resource API. נתחיל ברמה הנמוכה.

> [!הגדרה] Service client API
> סט של **מחלקות client**, שכל אחת מהן היא **מיפוי ישיר** של ה־API של שירות. יש בה **מתודה אחת לכל פעולה** של השירות, ואובייקטים שמייצגים את פרמטרי הבקשה ואת נתוני התשובה.

- **היתרון:** API ברמה נמוכה נותן **שליטה מלאה** על הבקשות, וכך אפשר לשלוט בהתנהגות ובביצועים של הקריאות.
- למשל, ב־SDK for Java וב־SDK for .NET יש מחלקה `Amazon<Service>Client` לכל שירות, כמו `AmazonS3Client` ו־`AmazonDynamoDBClient`.

```python
# List Objects in bucket using the client API
# Return type: dict / additional API calls needed to get objects
def listClient():
    s3client = boto3.client('s3')
    response = s3client.list_objects_v2(Bucket='DOC-EXAMPLE-BUCKET')
    for content in response['Contents']:
        print(content['Key'], content['LastModified'])
    return
```

שימו לב: `list_objects_v2` היא **פעולה** של S3, והתשובה היא **dict** שצריך לפרק לבד (`response['Contents']`).

## 11.4 Resource API

> [!הגדרה] Resource API
> API ברמה גבוהה יותר, שקיים בחלק מה־SDKs (למשל Boto3). במקום client אחד שחושף את כל ה־API של השירות, יש **מחלקה לכל משאב רעיוני** (conceptual resource) שעובדים איתו.

- המחלקות חושפות מתודות **לקבל מידע** על המשאב, **לבצע פעולות** עליו, ולקבל **קישורים למשאבים קשורים**.
- הגישה למשאבים היא דרך **אובייקטים ואוספים** (collections).
- יש **service resource** (למשל S3 כולו, או Amazon SQS) ויש **משאבים בודדים**. למשל, אובייקט ב־S3 הוא משאב בודד, ויש לו מזהה (object key) ותכונות (כמו `last_modified`).

```python
# List Objects in Bucket using the Resource API
# Resources represent an object-oriented interface to AWS.
# They provide a higher-level abstraction than the raw, low-level calls made by service clients
def listResource():
    s3resource = boto3.resource('s3')
    bucket = s3resource.Bucket('DOC-EXAMPLE-BUCKET')
    for object in bucket.objects.all():
        print(object.key, object.last_modified)
    return
```

ההבדלים בין client ל־resource:

| | **Service client API** | **Resource API** |
| --- | --- | --- |
| **רמה** | נמוכה, מיפוי ישיר של ה־API | גבוהה, ממשק מונחה עצמים |
| **מבנה** | מתודה אחת לכל **פעולה** של השירות | מחלקה אחת לכל **משאב** רעיוני |
| **ב־Boto3** | `boto3.client('s3')` | `boto3.resource('s3')` |
| **רשימת אובייקטים** | `list_objects_v2(...)` ואז `response['Contents']` | `Bucket(...).objects.all()` |
| **היתרון** | שליטה מלאה בבקשות ובביצועים | פשוט יותר לקריאה ולכתיבה |

## 11.5 בחירת Region ב־SDK

השירותים יושבים פיזית ב־[[ג - התשתית הגלובלית של AWS/09 - Regions ו-Availability Zones#9.2 AWS Regions|Region]] מסוים, ולכן בקוד צריך לציין עם איזה Region עובדים. איך עושים את זה **תלוי ב־SDK**.

- **מציינים Region כשיוצרים את ה־client.** ב־Boto3:

  ```python
  dynamodb_client = boto3.client('dynamodb', region_name='us-east-1')
  ```

- **משתמשים ב־Region ברירת המחדל** שמוגדר בקובץ `~/.aws/config` (למשל ב־Boto3):

  ```ini
  [default]
  region=us-west-2
  output=json
  ```

> [!מלכודת] Java ו־.NET: client לכל Region
> ב־SDKs כמו Java ו־.NET מציינים את ה־Region כשיוצרים את ה־client, וצריך ליצור **client נפרד לכל Region** שעובדים איתו.

## 11.6 טיפול בשגיאות

כשקוראים לשירות AWS, התשובה כוללת **קוד סטטוס HTTP**. בקשה שהצליחה מחזירה **200**. בקשה שנכשלה מחזירה **תשובת שגיאה**.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Error>
    <Code>NoSuchKey</Code>
    <Message>The resource you requested does not exist</Message>
    <Resource>/DOC-EXAMPLE-BUCKET/myfoto.jpg</Resource>
    <RequestId>4442587FB7D0A2F9</RequestId>
</Error>
```

מה יש בתשובת שגיאה:

| אלמנט | מה הוא |
| --- | --- |
| **Error** | מכל לכל האלמנטים של השגיאה |
| **Code** | מחרוזת שמזהה **באופן ייחודי** את סוג השגיאה. נועדה **לתוכנות** שמזהות ומטפלות בשגיאות לפי סוג (למשל `NoSuchKey`) |
| **Message** | תיאור כללי של השגיאה באנגלית. נועד **לבני אדם** |
| **Resource** | המשאב שקשור לשגיאה |
| **RequestId** | המזהה של הבקשה שגרמה לשגיאה |

לפי קוד השגיאה מחליטים איך לטפל בה:

- **סדרת 400 (שגיאת client):** צריך **לטפל בשגיאה באפליקציה**. למשל, S3 מחזיר **404** כשה־bucket שניגשים אליו לא קיים. האפליקציה יכולה לטפל בזה כך שקודם **תיצור את ה־bucket**, ורק אז תעבוד איתו.
- **סדרת 500 (שגיאת שרת):** שגיאה פנימית בשרת. במקרה הזה אפשר **לנסות שוב** (retry).

> [!הגדרה] Exponential backoff
> אלגוריתם לניסיונות חוזרים, שבו **ההמתנה לפני כל ניסיון חוזר ארוכה יותר** מהקודמת.

כל AWS SDK מממש **ניסיונות חוזרים אוטומטיים**, ואפשר להגדיר את המספר המקסימלי של ניסיונות. בנוסף לניסיונות פשוטים, כל SDK מממש **exponential backoff** לניסיונות חוזרים אחרי חיבור שנכשל.

## 11.7 Exceptions בכל SDK

כל SDK מדווח על שגיאות בדרך משלו:

| SDK | איך מדווחים על שגיאה |
| --- | --- |
| **Python** | `botocore.exceptions.ClientError` |
| **Java** | `AmazonServiceException` (ותתי־מחלקות), `AmazonClientException`, ‏`IllegalArgumentException` |
| **‎.NET ו־Xamarin** | `Amazon.Runtime.AmazonServiceException` ו־`Amazon.Runtime.AmazonClientException`, בדומה ל־Java |
| **JavaScript** | **callback אסינכרוני**: מתודה ששולחת בקשה יכולה לקבל callback כפרמטר האחרון, בחתימה `function(error, data) { ... }`. הוא נקרא כשהתשובה או השגיאה זמינות |

> [!לא-קריטי]- לא קריטי: ה־exceptions של Java בפירוט
> ה־SDK for Java זורק exceptions מסוג unchecked (runtime):
> - **`AmazonServiceException`** (ותתי־מחלקות): הבקשה **הגיעה לשירות**, אבל השירות לא הצליח לעבד אותה והחזיר תשובת שגיאה. יש בו: קוד סטטוס HTTP (כמו 404 Not Found), קוד השגיאה של AWS (כמו NoSuchBucket), הודעת שגיאה מפורטת (כמו The specified bucket does not exist), ומזהה הבקשה.
> - **`AmazonClientException`**: בעיה **בתוך קוד ה־client** של Java, בזמן שליחת הבקשה או פענוח התשובה. למשל, כשאין חיבור לרשת.
> - **`java.lang.IllegalArgumentException`**: העברתם ארגומנט לא חוקי לפעולה על שירות.

ובעברית פשוטה: ב־Java ההבדל החשוב הוא **מי אשם**. `AmazonServiceException` אומר שהשירות קיבל את הבקשה ודחה אותה, ו־`AmazonClientException` אומר שהבעיה בצד שלכם, עוד לפני שהגעתם לשירות או אחרי שקיבלתם תשובה.

> [!אמלק] אמל"ק
> - **AWS SDK** מאפשר לקרוא לשירותי AWS מהקוד, בהרבה שפות (Python = **Boto3**), ויש גם Mobile SDK ו־IoT Device SDK.
> - **הזרימה:** אפליקציה → SDK → בקשת HTTP(S) ל־**endpoint** (URL של השירות) → תשובה → SDK → אפליקציה.
> - **Service client API:** רמה נמוכה, מתודה לכל פעולה, שליטה מלאה. **Resource API:** רמה גבוהה, מחלקה לכל משאב.
> - **Region:** מציינים כשיוצרים client (`region_name=`), או משתמשים בברירת המחדל מ־`~/.aws/config`. ב־Java ו־.NET צריך client לכל Region.
> - **תשובת שגיאה:** Error, Code (לתוכנות), Message (לבני אדם), Resource, RequestId.
> - **400 = מטפלים באפליקציה**, **500 = מנסים שוב**. ה־SDKs עושים ניסיונות חוזרים אוטומטיים עם **exponential backoff**.
> - **Exceptions:** Python זורק `ClientError`, ב־Java ההבדל הוא בין `AmazonServiceException` (השירות דחה) ל־`AmazonClientException` (בעיה בצד ה־client).

## 11.8 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which AWS service or feature lets you call AWS services from different programming languages?
>
> - A. AWS CLI
> - B. AWS CodeDeploy
> - C. AWS SDK
> - D. AWS Management Console

> [!תשובה]- תשובה
> התשובה: **C**. ה־SDKs מאפשרים לקרוא לשירותי AWS **מתוך הקוד**, בהרבה שפות: Java, ‏Python ‏(Boto3), ‏JavaScript, ‏Go ועוד (ראה [[#11.1 מה זה AWS SDK|11.1]]).
> - **A** ו־**D:** עובדים איתם מהטרמינל או מהדפדפן, לא משפת תכנות.
> - **B:** ‏CodeDeploy פורס אפליקציות.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q283 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> A Python Lambda function uses boto3 to call DynamoDB. During traffic spikes, it sometimes gets a ProvisionedThroughputExceededException (throttling).
>
> The developer wants the SDK to retry these errors automatically with backoff, without writing a custom retry loop. What should the developer do?
>
> - A. Catch the exception and immediately raise it again to the caller
> - B. Increase the table's read and write capacity to the maximum
> - C. Configure a retry mode, such as standard or adaptive, on the boto3 client
> - D. Set the function's timeout to the 15-minute maximum

> [!תשובה]- תשובה
> התשובה: **C**. כל AWS SDK מממש **ניסיונות חוזרים אוטומטיים** עם **exponential backoff**, ואפשר להגדיר אותם (ראה [[#11.6 טיפול בשגיאות|11.6]]). ב־boto3 עושים את זה בהגדרות של ה־client, בלי לולאה משלכם.
> - **A:** זורק את השגיאה הלאה בלי לנסות שוב.
> - **B:** יקר מאוד, ולא מה שהתבקש.
> - **D:** ‏timeout ארוך לא גורם לשום ניסיון חוזר (ראה [[י - Serverless עם Lambda/40 - כתיבה והגדרה של פונקציות#40.3 הגדרות ביצועים|40.3]]).
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 7 (בניסוח חופשי).
