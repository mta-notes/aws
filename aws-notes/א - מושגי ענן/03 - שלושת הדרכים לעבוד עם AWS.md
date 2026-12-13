---
publish: true
url: cloud-concepts/03-three-ways-to-work-with-aws
description: שלוש הדרכים לעבוד עם AWS (Management Console, CLI ו-SDK), מבנה פקודת CLI, CloudShell, ואיך בקשה עוברת דרך ה-SDK.
---
# חלק 3: שלושת הדרכים לעבוד עם AWS

הפרק הזה עונה על שאלה אחת: איך ניגשים לשירותים של AWS? יש שלוש דרכים ליצור ולנהל משאבים: ה־Management Console, ה־CLI וה־SDK.

מה בעיקר צריך לזכור:

- ב־Console **לוחצים**, ב־CLI **מקלידים פקודות**, ועם SDK **כותבים קוד**.
- שלוש הדרכים שולחות בקשות לאותו API.
- איך נראית פקודת CLI, ומה זה CloudShell.
- איך בקשה עוברת דרך ה־SDK.

מאחורי הקלעים שלוש הדרכים עושות אותו דבר: שולחות בקשה ל־**API** של AWS. ה־API הזה הוא הבסיס של AWS. לכן מה שאפשר לעשות בדרך אחת, אפשר לעשות גם באחרות. 

> [!לא-קריטי]- לא קריטי: לא תמיד אותו דבר בכל הדרכים
> האמת שהמשפט האחרון לא היה מדויק לגמרי: כש־AWS מוציאה יכולת חדשה, היא בדרך כלל זמינה קודם ב־CLI וב־SDK, ורק אחר כך ב־Console. זה פרט זניח, ואני לא חושב שצריך לדעת אותו למבחן.

ה־API אפשר גם לקרוא **ישירות**, בבקשות HTTP שבונים בעצמכם. ה־CLI וה־SDK קוראים ל־API בשבילכם. שניהם נקראים **ניהול תכנותי** (programmatic), כי מנהלים משאבים בפקודות ובקוד ולא בלחיצות. כך אפשר לבנות כלים משלכם, למשל סקריפט שמפעיל EC2 instances ומחייב להשתמש רק בקבוצה מסוימת של AMIs (Amazon Machine Images), או מוסיף לכל משאב אותן תגיות.

> [!דוגמה] לדוגמה: אפשר לערבב בין הדרכים
> יוצרים EC2 instance בקריאה מה־**SDK**, בודקים את ההגדרות שלו בפקודת **CLI** (`aws ec2 describe-instances`), ובסוף מוחקים (terminate) אותו מה־**Console**.
>
> שינויים שנעשו דרך ה־CLI או ה־API יכולים לקחת **כמה שניות או כמה דקות** עד שהם מופיעים ב־Console.

נעבור על שלוש הדרכים לפי הסדר: [[#3.1 AWS Management Console|ה־Console]], [[#3.2 AWS CLI|ה־CLI]] (ובדרך [[#3.3 AWS CloudShell|CloudShell]], שהוא CLI בתוך הדפדפן) ו[[#3.4 AWS SDK|ה־SDK]].

## 3.1 AWS Management Console

> [!הגדרה] AWS Management Console
> ממשק גרפי עשיר וקל לשימוש לרוב היכולות של AWS.

ה־Console הוא ממשק משתמש **בדפדפן**: נכנסים אליו לחשבון, בוחרים שירות, ויוצרים ומנהלים משאבים **בלחיצות**, בלי להקליד פקודות ובלי לכתוב קוד. אין צורך להתקין שום דבר, ולכן הוא מתאים במיוחד למשימה חד־פעמית, או כשרוצים לראות את ההגדרות של משאב בעיניים.

מתוך ה־Console אפשר גם לפתוח CLI בתוך הדפדפן, ב־[[#3.3 AWS CloudShell|CloudShell]].

## 3.2 AWS CLI

> [!הגדרה] AWS Command Line Interface (CLI)
> כלי לעבודה עם AWS בפקודות מהטרמינל, ב־Linux, ב־macOS או ב־Windows. אפשר להריץ פקודה אחת בכל פעם, או לאסוף כמה פקודות לסקריפט.

ה־AWS CLI הוא כלי **קוד פתוח**, ועם הגדרה מינימלית מקבלים בו יכולות **שקולות ל־Console**. לפני הפקודה הראשונה מגדירים לו פרטי גישה עם `aws configure` ([[ה - אבטחת גישה עם IAM/17 - מבוא ל-IAM#17.5 איפה שומרים פרטי גישה: קובץ credentials ו־profiles|17.5]]).

לכל פקודה ב־AWS CLI יש מבנה קבוע:

1. **`aws`**: כל פקודה מתחילה כך. כך מפעילים את ה־CLI.
2. **פקודת שירות** (service command): השירות שקוראים לו, למשל `ec2`.
3. **תת־פקודה של פעולה** (operation subcommand): הפעולה על השירות, למשל `run-instances` כדי ליצור EC2 instance חדש, או `stop-instances` כדי לעצור אחד.
4. **פרמטרים**: הארגומנטים שהפעולה צריכה. לפני שם של ארגומנט יש **שני מקפים** (`--`). למשל, כדי ליצור EC2 instance מעבירים ל־`run-instances` כמה פרמטרים, כמו מזהה ה־AMI.
5. **אפשרויות** (options): בחירות נוספות בהרצה. למשל, `--query` מגביל את התשובה, כך שתחזיר רק את המזהה של ה־instance החדש.

```bash
aws ec2 stop-instances --instance-ids i-1234567890abcdef0
aws ec2 run-instances --cli-input-json file://./lcf/webserver.json
```

`help` עובד בכל רמה: `aws help`, ‏`aws ec2 help`, ‏`aws ec2 describe-instances help`.

עוד פקודות CLI אפשר לראות בפרקים על Lambda: [[ט - Serverless עם Lambda/31 - הפעלת פונקציות והרשאות#31.5 הפעלה מה־CLI|31.5]] ו־[[ט - Serverless עם Lambda/33 - פריסת פונקציות Lambda#33.7 פריסה מה־CLI|33.7]].

> [!לא-קריטי]- לא קריטי: עוד כלים לשורת הפקודה ולפיתוח
> - **AWS Tools for PowerShell:** מודולים של PowerShell (Windows PowerShell ו־PowerShell Core) שבנויים על ה־SDK for .NET, לכתיבת סקריפטים על משאבי AWS משורת הפקודה של PowerShell
> - **AWS SAM Local:** כלי CLI של AWS Serverless Application Model לפיתוח ובדיקה **מקומיים** של אפליקציות serverless
> - **AWS Amplify:** יצירה, הגדרה ומימוש של **אפליקציות מובייל** מדרגיות על AWS. מנהל את ה־backend, נותן framework לחיבור שלו ל־frontend (iOS, Android, web, React Native) ומאטמט את השחרור של שניהם

## 3.3 AWS CloudShell

> [!הגדרה] AWS CloudShell
> גישה ל־**CLI בתוך הדפדפן**, זמינה ישירות מה־AWS Management Console.

| תכונה | מה זה אומר |
| --- | --- |
| **מאומת מראש** (pre-authenticated) | CloudShell **יורש את פרטי הגישה** מה־Console, אז אין קבצי מפתחות לנהל כשעובדים עם ה־CLI |
| **מותקן מראש** | רץ על instance של **Amazon Linux 2** שמנוהל לגמרי, עם ה־CLI, ה־SDKs וכלים נוספים בגרסאות העדכניות, בלי צורך לעדכן או לתקן את הסביבה |
| **בלי עלות** | משלמים רק על המשאבים שיוצרים ומריצים ב־AWS |
| **אחסון** | **1 GB** אחסון קבוע **לכל Region** |
| **ניתן להתאמה** | אפשר לשמור (לכל Region) סקריפטים, קבצים, העדפות וכלים |

ב־CloudShell עובדים עם ה־AWS CLI, או עם ה־AWS SDK for Python (Boto3), למשל כדי לעבוד עם S3 bucket.

ובעברית פשוטה: CloudShell הוא טרמינל מוכן בדפדפן, שכבר מחובר לחשבון שלכם ויש בו את כל הכלים. לא צריך להתקין כלום.

## 3.4 AWS SDK

> [!הגדרה] Software Development Kits (SDKs)
> חבילות שמאפשרות לגשת ל־AWS **ישירות מהקוד**, בשפות תכנות נפוצות (כמו Java ו־Python).

עם ה־SDK, האפליקציה שולחת קריאות API לשירותי AWS ומקבלת מהם תשובות. בחמישה שלבים:

1. כותבים **אפליקציה** עם AWS SDK בשפה שבחרתם.
2. כל SDK מספק **API אחד או יותר** לעבודה עם השירותים (service client APIs ו־resource APIs).
3. ה־SDK **בונה בקשת HTTP(S)** ל־API של השירות ושולח אותה ל־**endpoint** של השירות.
4. השירות מבצע את הבקשה ושולח **תשובה**.
5. ה־SDK מעבד את התשובה ומעביר אותה **בחזרה לאפליקציה**.

> [!הגדרה] Endpoint
> **כתובת URL** שהיא נקודת הכניסה לשירות web.

ובעברית פשוטה: אתם קוראים לפונקציה בשפה שלכם, וה־SDK עושה בשבילכם את כל העבודה של בניית בקשת ה־HTTP, השליחה והפענוח של התשובה.

ה־APIs שה־SDK מספק (שלב 2) הם בשתי רמות:

- **Service client API:** רמה נמוכה. **מתודה לכל פעולה** של השירות, ושליטה מלאה בבקשה. ב־Boto3: ‏`boto3.client('s3')`.
- **Resource API:** רמה גבוהה יותר, שקיימת רק בחלק מה־SDKs. **מחלקה לכל משאב** (למשל bucket), ופשוט יותר לכתוב. ב־Boto3: ‏`boto3.resource('s3')`.

**באיזה Region ה־SDK עובד?** כל שירות רץ ב־Region מסוים, ולכן ה־SDK צריך לדעת באיזה. יש שתי דרכים:

- **ב־client עצמו:** מציינים את ה־Region כשיוצרים אותו, למשל `boto3.client('dynamodb', region_name='us-east-1')`. כדי לעבוד עם כמה Regions יוצרים client נפרד לכל אחד.
- **Region ברירת מחדל:** נקבע בקובץ ההגדרות `~/.aws/config`, בשורה כמו `region=us-west-2`, וה־SDK משתמש בו כשה־client לא קיבל Region. שימו לב: זה הקובץ `config`, ולא `credentials`, שבו שומרים את פרטי הגישה ([[ה - אבטחת גישה עם IAM/17 - מבוא ל-IAM#17.5 איפה שומרים פרטי גישה: קובץ credentials ו־profiles|17.5]]).

> [!אמלק] אמל"ק
> - **שלוש דרכים לעבוד:** Management Console (ממשק גרפי), CLI (פקודות) ו־SDK (מתוך הקוד). אפשר גם לקרוא ל־API ישירות. CLI ו־SDK הם **ניהול תכנותי**, שמתאים לסקריפטים.
> - **פקודת CLI:** `aws` + שירות + פעולה + פרמטרים (`--`) + אפשרויות (כמו `--query`).
> - **CloudShell:** CLI בדפדפן, מאומת מראש, עם הכלים מותקנים, בלי עלות, עם 1 GB לכל Region.
> - **בקשה דרך ה־SDK:** אפליקציה → SDK → בקשת HTTP(S) ל־**endpoint** (כתובת ה־URL של השירות) → תשובה → SDK → אפליקציה.
> - **Service client API:** מתודה לכל פעולה, שליטה מלאה. **Resource API:** מחלקה לכל משאב, ברמה גבוהה יותר.
> - **Region ב־SDK:** מציינים אותו כשיוצרים את ה־client (`region_name`), או כברירת מחדל בקובץ `~/.aws/config` (לא ב־`credentials`).

## 3.5 שאלות לתרגול

> [!שאלה|ltr] Question 1
> AWS lets users manage their resources through a web-based user interface. What is this interface called?
>
> - A. AWS CLI
> - B. AWS API
> - C. AWS SDK
> - D. AWS Management Console

> [!תשובה]- תשובה
> התשובה: **D**. ‏AWS Management Console הוא הממשק הגרפי בדפדפן (ראה [[#3.1 AWS Management Console|3.1]]).
> - **A:** ה־CLI עובד בפקודות מהטרמינל.
> - **C:** ה־SDK עובד מתוך הקוד.
> - **B:** ה־API הוא הבסיס ששלוש הדרכים קוראות לו, לא ממשק גרפי.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q001 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Which of the following are valid ways for a customer to interact with AWS services? (Select TWO.)
>
> - A. Command line interface
> - B. On-premises
> - C. Software development kits
> - D. Software as a service
> - E. Hybrid

> [!תשובה]- תשובה
> התשובה: **A** ו־**C**. עובדים עם AWS דרך ה־Console, ה־**CLI**, ה־**SDKs** או ה־API ישירות (ראה בפתיחת הפרק, וגם [[#3.1 AWS Management Console|3.1]], [[#3.2 AWS CLI|3.2]] ו־[[#3.4 AWS SDK|3.4]]).
> - **B** ו־**E:** מודלי פריסה (ראה [[א - מושגי ענן/01 - מהו מחשוב ענן#1.4 מודלי הפריסה|1.4]]).
> - **D:** מודל שירות (ראה [[א - מושגי ענן/01 - מהו מחשוב ענן#1.3 מודלי השירות IaaS, PaaS ו־SaaS|1.3]]).
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q609 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> Which AWS tool lets you manage AWS services and resources with scripts?
>
> - A. AWS Management Console
> - B. AWS Service Catalog
> - C. AWS OpsWorks
> - D. AWS CLI

> [!תשובה]- תשובה
> התשובה: **D**. ה־AWS CLI הוא כלי קוד פתוח לעבודה עם השירותים מהטרמינל, בפקודות נפרדות או **בסקריפטים** (ראה [[#3.2 AWS CLI|3.2]]).
> - **A:** ה־Console הוא ממשק גרפי, ולא מריצים בו סקריפטים.
> - **B** ו־**C:** לא כלים להרצת פקודות על השירותים.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q265 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> What is the benefit of using an API to access AWS services?
>
> - A. It improves the performance of AWS resources
> - B. It reduces the time needed to provision AWS resources
> - C. It reduces the number of developers needed
> - D. It allows programmatic management of AWS resources

> [!תשובה]- תשובה
> התשובה: **D**. כל השירותים מנוהלים דרך API, וכל דרכי הגישה קוראות לו בסוף (ראה בפתיחת הפרק, וגם [[#3.2 AWS CLI|3.2]] ו־[[#3.4 AWS SDK|3.4]]). עם ה־API מנהלים משאבים **באופן תכנותי**, למשל בסקריפט שמפעיל EC2 instances.
> - **A:** הדרך שבה ניגשים למשאב לא משנה את הביצועים שלו.
> - **B** ו־**C:** לא היתרון של ה־API עצמו.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain1.json), שאלה q307 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 5
> A startup's only engineer wants to quickly launch a temporary EC2 instance to try a new AMI, check a few settings visually, and terminate it within the hour.
>
> Which method needs the least preparation for this one-off task?
>
> - A. An AWS CloudFormation stack
> - B. An AWS SDK script
> - C. The AWS Management Console
> - D. The AWS CLI

> [!תשובה]- תשובה
> התשובה: **C**. ה־Console הוא ממשק גרפי בדפדפן (ראה [[#3.1 AWS Management Console|3.1]]): מפעילים את ה־instance, מסתכלים על ההגדרות ומוחקים אותו, בלי להכין כלום מראש.
> - **B:** ‏SDK צריך סביבת פיתוח ושפת תכנות מותקנות (ראה [[#3.4 AWS SDK|3.4]]).
> - **D:** את ה־CLI צריך להתקין ולהגדיר לו פרטי גישה עם `aws configure` (ראה [[ה - אבטחת גישה עם IAM/17 - מבוא ל-IAM#17.5 איפה שומרים פרטי גישה: קובץ credentials ו־profiles|17.5]]).
> - **A:** צריך קודם לכתוב template מלא.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Cloud Practitioner (CLF-C02)](https://www.certsafari.com/aws/cloud-practitioner-foundational/practice-questions), שאלה 15 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 6
> Which AWS service or feature lets you call AWS services from different programming languages?
>
> - A. AWS CLI
> - B. AWS CodeDeploy
> - C. AWS SDK
> - D. AWS Management Console

> [!תשובה]- תשובה
> התשובה: **C**. ה־SDKs מאפשרים לקרוא לשירותי AWS **מתוך הקוד**, בשפות תכנות נפוצות כמו Java ו־Python (ראה [[#3.4 AWS SDK|3.4]]).
> - **A** ו־**D:** עובדים איתם מהטרמינל או מהדפדפן, לא משפת תכנות.
> - **B:** ‏CodeDeploy פורס אפליקציות.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q283 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 7
> A developer is using the AWS software development kit (SDK) for Python (Boto3) and must specify the Region.
>
> Which method enables the developer to specify the Region?
>
> - A. By setting the Region when they instantiate the service client
> - B. Users cannot specify the AWS Region in the service client
> - C. By setting the AWS_PROFILE environment variable
> - D. By associating a default Region with their profile in the credentials file in the .aws folder within their "home" folder

> [!תשובה]- תשובה
> התשובה: **A**. מציינים את ה־Region **כשיוצרים את ה־client**, למשל עם `region_name` (ראה [[#3.4 AWS SDK|3.4]]).
> - **B:** אפשר לציין Region, בשתי דרכים (ראה [[#3.4 AWS SDK|3.4]]).
> - **C:** ‏`AWS_PROFILE` בוחר איזה **profile** להשתמש בו (ראה [[ה - אבטחת גישה עם IAM/17 - מבוא ל-IAM#17.5 איפה שומרים פרטי גישה: קובץ credentials ו־profiles|17.5]]), לא Region.
> - **D:** לפי הקורס, Region ברירת המחדל נקבע בקובץ `~/.aws/config`. קובץ ה־`credentials` מיועד לפרטי הגישה.
>
> מקור: ה־Knowledge Check של הקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 8
> What are three ways to interact with AWS service application programming interfaces (APIs)?
>
> - A. AWS Management Console
> - B. AWS Command Line Interface (AWS CLI)
> - C. AWS software development kits (SDKs)
> - D. AWS X-Ray
> - E. AWS CloudTrail

> [!תשובה]- תשובה
> התשובה: **A**, **B** ו־**C**. שלוש הדרכים לעבוד עם ה־API של AWS הן ה־Console, ה־CLI וה־SDKs (ראה [[#3.1 AWS Management Console|3.1]], [[#3.2 AWS CLI|3.2]] ו־[[#3.4 AWS SDK|3.4]]).
> - **D:** ‏X-Ray עוקב אחרי בקשות שעוברות באפליקציה ומציג מפה של הרכיבים (ראה [[ט - Serverless עם Lambda/34 - ניטור ודיבוג#34.4 AWS X-Ray|34.4]]). הוא לא דרך לקרוא ל־API.
> - **E:** ‏CloudTrail **רושם** קריאות API (ראה [[ג - התשתית הגלובלית של AWS/11 - קטגוריות השירותים#11.7 ניהול ומשילות|11.7]]), ולא דרך לשלוח אותן.
>
> מקור: ה־Knowledge Check של הקורס (AWS Academy Cloud Development).
