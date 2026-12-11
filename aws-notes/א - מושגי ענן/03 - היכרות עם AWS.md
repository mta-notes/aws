---
publish: true
url: cloud-concepts/03-introduction-to-aws
description: מהו web service, קטגוריות השירותים, איך בוחרים שירות, שלוש הדרכים לעבוד עם AWS, מבנה פקודת CLI, CloudShell, ואיך בקשה עוברת דרך ה-SDK.
---
# חלק 3: היכרות עם AWS

זה פרק היכרות. מופיעים בו הרבה שמות של שירותים, ו**לא צריך לזכור את כולם**.

מה בעיקר צריך לזכור:

- ש־web service הוא תוכנה שפונים אליה דרך הרשת בפורמט קבוע.
- ש־AWS היא אוסף גדול של שירותים, שמחולקים לקטגוריות.
- שבוחרים שירות לפי הצורך.
- את שלוש הדרכים לעבוד עם AWS: דרך Console, CLI ו־SDK.
- איך נראית פקודת CLI, ומה זה CloudShell.
- איך בקשה עוברת דרך ה־SDK.

## 3.1 מהו web service ומה זה AWS

> [!הגדרה] Web service
> כל פיסת תוכנה שזמינה דרך האינטרנט (או ברשת פרטית), ומשתמשת **בפורמט סטנדרטי**, כמו XML או JSON, לבקשה ולתשובה של אינטראקציה עם **API** (application programming interface).

ובעברית פשוטה: Web service זו תוכנה שתוכנות אחרות פונות אליה דרך הרשת. צד אחד שולח בקשה (request), והצד השני מחזיר תשובה (response). שניהם כותבים את ההודעות באותו מבנה קבוע (XML או JSON), כדי שיבינו זה את זה. **API** הוא רשימת הבקשות שמותר לשלוח לתוכנה, ואיך כותבים אותן.

למשל, אפליקציית מזג אוויר שולחת בקשה "מה מזג האוויר בתל אביב?", ומקבלת תשובה בפורמט JSON.

עוד שלוש תכונות של web service:

- הוא **לא קשור** למערכת הפעלה או לשפת תכנות מסוימת. אפשר לפנות אליו מכל מחשב ומכל שפה.
- הוא **מתאר את עצמו** (self-describing): יש לו קובץ שמסביר אילו בקשות אפשר לשלוח לו.
- אפשר **לגלות** אותו (discoverable), כלומר למצוא שהוא קיים ואיך משתמשים בו.

השם AWS הוא קיצור של Amazon Web Services, כלומר "**web services** של Amazon". זה בדיוק מה שהיא מציעה: שירותים שפונים אליהם דרך הרשת.

> [!הגדרה] Amazon Web Services (AWS)
> פלטפורמת ענן **מאובטחת** שמציעה מגוון רחב של מוצרים גלובליים מבוססי ענן, שנקראים **שירותים** (services) ומתוכננים לעבוד יחד. כל שירות כזה הוא **web service**, ולכן עובדים איתו בבקשות ל־API.

## 3.2 קטגוריות השירותים

ל־AWS יש הרבה מאוד שירותים, ולכן הם מחולקים ל**קטגוריות** לפי מה שהם עושים (מחשוב, אחסון, מסדי נתונים וכו'). בכל קטגוריה יש שירות אחד או יותר. כדי לבנות מערכת בוחרים שירותים מכמה קטגוריות.

אלה 23 הקטגוריות:Analytics · Application Integration · AR and VR · Blockchain · Business Applications · **Compute** · Cost Management · Customer Engagement · **Database** · Developer Tools · End User Computing · Game Tech · Internet of Things · Machine Learning · Management and Governance · Media Services · Migration and Transfer · Mobile · Networking and Content Delivery · Robotics · Satellite · Security, Identity, and Compliance · **Storage**.

> [!דוגמה] לדוגמה: אפליקציית מסד נתונים
> ![[deck1-slide27.png]]
>
> - הלקוחות שולחים נתונים לשרתים וירטואליים של **Amazon EC2** (קטגוריית Compute). שרת כזה נקרא instance.
> - פעם בדקה השרתים אוספים את מה שהגיע, ושומרים ב־**Amazon S3** (קטגוריית Storage) קובץ לכל לקוח. ב־S3 קוראים לקובץ כזה "אובייקט".
> - **Amazon DynamoDB** (קטגוריית Database), מסד נתונים לא־רלציוני (לא בנוי מטבלאות מקושרות כמו SQL), משמש את האפליקציה. למשל, הוא שומר "אינדקס" שעוזר למצוא את כל הקבצים של לקוח מסוים בין שני תאריכים.
> - את כל אלה מריצים בתוך **Amazon VPC** (קטגוריית Networking), שהוא רשת פרטית שלכם בתוך AWS.
> 
> יכול להיות שאתם לא לגמרי מבינים את השמות של כל השירותים שכתובים כאן, וזה בסדר כי עוד לא למדנו את זה. נלמד את הדברים האלה במהלך הסמסטר ואז זה יהיה ברור יותר.
> 
> הרעיון שצריך לזכור מכאן זה שבוחרים שירותים מקטגוריות שונות ומחברים אותם לפתרון אחד. פתרונות אמיתיים יכולים להיות הרבה יותר מורכבים.

## 3.3 איך בוחרים שירות

הכלל הוא שהשירות שבוחרים **תלוי ביעדים העסקיים ובדרישות הטכנולוגיות**.

בדוגמה הקודמת השתמשנו ב־Amazon EC2, אבל יש עוד הרבה שירותי מחשוב. ההבדל ביניהם הוא בעיקר כמה אתם רוצים לנהל בעצמכם, ואיך הקוד שלכם רץ.

לדוגמה:

| הצורך שלכם | השירות |
| --- | --- |
| שליטה מלאה במשאבי המחשוב | Amazon EC2 |
| להריץ קוד בלי לנהל או להקצות שרתים | AWS Lambda |
| שירות שפורס, מנהל ומגדיל את אפליקציית הרשת בשבילכם | AWS Elastic Beanstalk |
| פלטפורמת ענן קלה לאפליקציית רשת פשוטה | Amazon Lightsail |
| להריץ מאות אלפי עומסי עבודה במנות (batch) | AWS Batch |
| להריץ תשתית AWS בדאטה סנטר המקומי שלכם | AWS Outposts |
| ארכיטקטורה של קונטיינרים או מיקרו־שירותים | Amazon ECS, Amazon EKS, AWS Fargate |
| להעביר ל־AWS פלטפורמת וירטואליזציה מקומית קיימת | VMware Cloud on AWS |

כך גם בשאר הקטגוריות: יש הרבה שירותים לבחור מהם, והמספר רק גדל.

אין צורך לזכור את כל הטבלה. היא רק מראה שבכל קטגוריה יש הרבה שירותים, וכל אחד עונה על צורך אחר. במהלך הסמסטר נדבר על השירותים הבאים: **EC2** הוא שרת וירטואלי בשליטה שלכם, **Lambda** מריץ קוד בלי שרתים לנהל, ו־**Elastic Beanstalk** מקבל את הקוד ודואג לשאר.

## 3.4 שלוש דרכים לעבוד עם AWS

איך ניגשים לכל השירותים האלה? יש שלוש דרכים ליצור ולנהל משאבים ב־AWS:

> [!הגדרה] AWS Management Console
> ממשק גרפי עשיר וקל לשימוש לרוב היכולות של AWS.

> [!הגדרה] AWS Command Line Interface (CLI)
> כלי לעבודה עם AWS בפקודות מהטרמינל, ב־Linux, ב־macOS או ב־Windows. אפשר להריץ פקודה אחת בכל פעם, או לאסוף כמה פקודות לסקריפט.

> [!הגדרה] Software Development Kits (SDKs)
> חבילות שמאפשרות לגשת ל־AWS **ישירות מהקוד**, בשפות תכנות נפוצות (כמו Java ו־Python).

ובעברית פשוטה: ב־Console **לוחצים**, ב־CLI **מקלידים פקודות**, ועם SDK **כותבים קוד**.

מאחורי הקלעים שלוש הדרכים עושות אותו דבר: שולחות בקשה ל־**API** של AWS. ה־API הזה הוא הבסיס של AWS. לכן מה שאפשר לעשות בדרך אחת, אפשר לעשות גם באחרות. 

> [!לא-קריטי]- לא קריטי: לא תמיד אותו דבר בכל הדרכים
> האמת שהמשפט האחרון לא היה מדויק לגמרי: כש־AWS מוציאה יכולת חדשה, היא בדרך כלל זמינה קודם ב־CLI וב־SDK, ורק אחר כך ב־Console. זה פרט זניח, ואני לא חושב שצריך לדעת אותו למבחן.

ה־API אפשר גם לקרוא **ישירות**, בבקשות HTTP שבונים בעצמכם. ה־CLI וה־SDK קוראים ל־API בשבילכם. שניהם נקראים **ניהול תכנותי** (programmatic), כי מנהלים משאבים בפקודות ובקוד ולא בלחיצות. כך אפשר לבנות כלים משלכם, למשל סקריפט שמפעיל EC2 instances ומחייב להשתמש רק בקבוצה מסוימת של AMIs (Amazon Machine Images), או מוסיף לכל משאב אותן תגיות.

> [!דוגמה] לדוגמה: אפשר לערבב בין הדרכים
> יוצרים EC2 instance בקריאה מה־**SDK**, בודקים את ההגדרות שלו בפקודת **CLI** (`aws ec2 describe-instances`), ובסוף מוחקים (terminate) אותו מה־**Console**.
>
> שינויים שנעשו דרך ה־CLI או ה־API יכולים לקחת **כמה שניות או כמה דקות** עד שהם מופיעים ב־Console.

נעמיק על ה־CLI [[#3.5 מבנה פקודת AWS CLI|בהמשך הפרק]], ועל ה־SDK [[#3.7 איך בקשה עוברת דרך ה־SDK|בסוף הפרק]].

## 3.5 מבנה פקודת AWS CLI

ה־AWS CLI הוא כלי **קוד פתוח**, ועם הגדרה מינימלית מקבלים בו יכולות **שקולות ל־Console**. לפני הפקודה הראשונה מגדירים לו פרטי גישה עם `aws configure` ([[ו - אבטחת גישה עם IAM/19 - אימות עם IAM#19.6 קובץ ה־credentials ו־profiles|19.6]]).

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

עוד פקודות CLI אפשר לראות בפרקים על Lambda: [[י - Serverless עם Lambda/37 - הפעלת פונקציות Lambda#37.5 הפעלה מה־CLI|37.5]] ו־[[י - Serverless עם Lambda/40 - פריסת פונקציות Lambda#40.8 פריסה מה־CLI|40.8]].

> [!לא-קריטי]- לא קריטי: עוד כלים לשורת הפקודה ולפיתוח
> - **AWS Tools for PowerShell:** מודולים של PowerShell (Windows PowerShell ו־PowerShell Core) שבנויים על ה־SDK for .NET, לכתיבת סקריפטים על משאבי AWS משורת הפקודה של PowerShell
> - **AWS SAM Local:** כלי CLI של AWS Serverless Application Model לפיתוח ובדיקה **מקומיים** של אפליקציות serverless
> - **AWS Amplify:** יצירה, הגדרה ומימוש של **אפליקציות מובייל** מדרגיות על AWS. מנהל את ה־backend, נותן framework לחיבור שלו ל־frontend (iOS, Android, web, React Native) ומאטמט את השחרור של שניהם

## 3.6 AWS CloudShell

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

## 3.7 איך בקשה עוברת דרך ה־SDK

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

> [!אמלק] אמל"ק
> - **Web service** הוא תוכנה שזמינה ברשת ומקבלת בקשות ומחזירה תשובות בפורמט סטנדרטי (XML או JSON).
> - **AWS** (Amazon Web Services) היא ה־web services של Amazon: פלטפורמת ענן מאובטחת עם הרבה שירותים שעובדים יחד.
> - **השירותים מחולקים לקטגוריות**, ובוחרים אותם לפי היעדים העסקיים והדרישות הטכנולוגיות.
> - **שלוש דרכים לעבוד:** Management Console (ממשק גרפי), CLI (פקודות) ו־SDK (מתוך הקוד). אפשר גם לקרוא ל־API ישירות. CLI ו־SDK הם **ניהול תכנותי**, שמתאים לסקריפטים.
> - **פקודת CLI:** `aws` + שירות + פעולה + פרמטרים (`--`) + אפשרויות (כמו `--query`).
> - **CloudShell:** CLI בדפדפן, מאומת מראש, עם הכלים מותקנים, בלי עלות, עם 1 GB לכל Region.
> - **בקשה דרך ה־SDK:** אפליקציה → SDK → בקשת HTTP(S) ל־**endpoint** (כתובת ה־URL של השירות) → תשובה → SDK → אפליקציה.
> - **Service client API:** מתודה לכל פעולה, שליטה מלאה. **Resource API:** מחלקה לכל משאב, ברמה גבוהה יותר.

## 3.8 שאלות לתרגול

> [!שאלה|ltr] Question 1
> AWS lets users manage their resources through a web-based user interface. What is this interface called?
>
> - A. AWS CLI
> - B. AWS API
> - C. AWS SDK
> - D. AWS Management Console

> [!תשובה]- תשובה
> התשובה: **D**. ‏AWS Management Console הוא הממשק הגרפי בדפדפן (ראה [[#3.4 שלוש דרכים לעבוד עם AWS|3.4]]).
> - **A:** ה־CLI עובד בפקודות מהטרמינל.
> - **C:** ה־SDK עובד מתוך הקוד.
> - **B:** ה־API הוא הבסיס ששלוש הדרכים קוראות לו, לא ממשק גרפי.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q001 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Which AWS service handles deployment details such as capacity provisioning, load balancing, Auto Scaling, and application health monitoring?
>
> - A. AWS Config
> - B. AWS Elastic Beanstalk
> - C. Amazon Route 53
> - D. Amazon CloudFront

> [!תשובה]- תשובה
> התשובה: **B**. ‏Elastic Beanstalk הוא השירות ש**פורס, מנהל ומגדיל** את אפליקציית הרשת בשבילכם (ראה [[#3.3 איך בוחרים שירות|3.3]]). אתם מעלים קוד, והוא מטפל בתשתית. זו דוגמה ל־PaaS (ראה [[א - מושגי ענן/01 - מהו מחשוב ענן#1.3 מודלי השירות IaaS, PaaS ו־SaaS|1.3]]).
> - **C** ו־**D:** ‏Route 53 הוא שירות DNS ו־CloudFront מפיץ תוכן. שניהם לא פורסים אפליקציות.
> - **A:** ‏Config עוקב אחרי ההגדרות של המשאבים, ולא פורס אפליקציות.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q729 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> Because of data residency requirements, a company must run AWS services on premises.
>
> Which AWS service lets the company run AWS infrastructure and services in its own data center?
>
> - A. AWS Wavelength
> - B. AWS Local Zones
> - C. AWS Outposts
> - D. AWS Snow Family

> [!תשובה]- תשובה
> התשובה: **C**. ‏AWS Outposts מריץ תשתית של AWS **בדאטה סנטר המקומי שלכם** (ראה [[#3.3 איך בוחרים שירות|3.3]]).
> - **A**, **B** ו־**D:** ‏Wavelength ו־Local Zones הם מיקומים של AWS עצמה, קרובים יותר למשתמשים, ו־Snow Family הם מכשירים להעברת נתונים. אף אחד מהם לא מריץ את תשתית AWS אצלכם באופן קבוע.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q1013 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> Which of the following are valid ways for a customer to interact with AWS services? (Select TWO.)
>
> - A. Command line interface
> - B. On-premises
> - C. Software development kits
> - D. Software as a service
> - E. Hybrid

> [!תשובה]- תשובה
> התשובה: **A** ו־**C**. עובדים עם AWS דרך ה־Console, ה־**CLI**, ה־**SDKs** או ה־API ישירות (ראה [[#3.4 שלוש דרכים לעבוד עם AWS|3.4]]).
> - **B** ו־**E:** מודלי פריסה (ראה [[א - מושגי ענן/01 - מהו מחשוב ענן#1.4 מודלי הפריסה|1.4]]).
> - **D:** מודל שירות (ראה [[א - מושגי ענן/01 - מהו מחשוב ענן#1.3 מודלי השירות IaaS, PaaS ו־SaaS|1.3]]).
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q609 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 5
> Which AWS tool lets you manage AWS services and resources with scripts?
>
> - A. AWS Management Console
> - B. AWS Service Catalog
> - C. AWS OpsWorks
> - D. AWS CLI

> [!תשובה]- תשובה
> התשובה: **D**. ה־AWS CLI הוא כלי קוד פתוח לעבודה עם השירותים מהטרמינל, בפקודות נפרדות או **בסקריפטים** (ראה [[#3.4 שלוש דרכים לעבוד עם AWS|3.4]], [[#3.5 מבנה פקודת AWS CLI|3.5]]).
> - **A:** ה־Console הוא ממשק גרפי, ולא מריצים בו סקריפטים.
> - **B** ו־**C:** לא כלים להרצת פקודות על השירותים.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q265 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 6
> What is the benefit of using an API to access AWS services?
>
> - A. It improves the performance of AWS resources
> - B. It reduces the time needed to provision AWS resources
> - C. It reduces the number of developers needed
> - D. It allows programmatic management of AWS resources

> [!תשובה]- תשובה
> התשובה: **D**. כל השירותים מנוהלים דרך API, וכל דרכי הגישה קוראות לו בסוף (ראה [[#3.4 שלוש דרכים לעבוד עם AWS|3.4]]). עם ה־API מנהלים משאבים **באופן תכנותי**, למשל בסקריפט שמפעיל EC2 instances.
> - **A:** הדרך שבה ניגשים למשאב לא משנה את הביצועים שלו.
> - **B** ו־**C:** לא היתרון של ה־API עצמו.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain1.json), שאלה q307 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 7
> A startup's only engineer wants to quickly launch a temporary EC2 instance to try a new AMI, check a few settings visually, and terminate it within the hour.
>
> Which method needs the least preparation for this one-off task?
>
> - A. An AWS CloudFormation stack
> - B. An AWS SDK script
> - C. The AWS Management Console
> - D. The AWS CLI

> [!תשובה]- תשובה
> התשובה: **C**. ה־Console הוא ממשק גרפי בדפדפן (ראה [[#3.4 שלוש דרכים לעבוד עם AWS|3.4]]): מפעילים את ה־instance, מסתכלים על ההגדרות ומוחקים אותו, בלי להכין כלום מראש.
> - **B:** ‏SDK צריך סביבת פיתוח ושפת תכנות מותקנות (ראה [[#3.7 איך בקשה עוברת דרך ה־SDK|3.7]]).
> - **D:** את ה־CLI צריך להתקין ולהגדיר לו פרטי גישה עם `aws configure` (ראה [[ו - אבטחת גישה עם IAM/19 - אימות עם IAM#19.6 קובץ ה־credentials ו־profiles|19.6]]).
> - **A:** צריך קודם לכתוב template מלא.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Cloud Practitioner (CLF-C02)](https://www.certsafari.com/aws/cloud-practitioner-foundational/practice-questions), שאלה 15 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 8
> Which AWS service or feature lets you call AWS services from different programming languages?
>
> - A. AWS CLI
> - B. AWS CodeDeploy
> - C. AWS SDK
> - D. AWS Management Console

> [!תשובה]- תשובה
> התשובה: **C**. ה־SDKs מאפשרים לקרוא לשירותי AWS **מתוך הקוד**, בשפות תכנות נפוצות כמו Java ו־Python (ראה [[#3.4 שלוש דרכים לעבוד עם AWS|3.4]], [[#3.7 איך בקשה עוברת דרך ה־SDK|3.7]]).
> - **A** ו־**D:** עובדים איתם מהטרמינל או מהדפדפן, לא משפת תכנות.
> - **B:** ‏CodeDeploy פורס אפליקציות.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q283 (בניסוח חופשי).
