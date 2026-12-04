---
publish: true
url: developing-on-aws/11-development-tools
description: ארבעת הצעדים להתחלת פיתוח על AWS, IAM בקצרה, סביבת פיתוח, ארבע הדרכים לעבוד עם השירותים, AWS CLI ו-AWS CloudShell.
---
# חלק 11: כלים לפיתוח על AWS

## 11.1 התרחיש: מתחילים לפתח

> [!מוטיבציה] הבעיה
> סופיה רוצה להתחיל לפתח נוכחות ברשת לבית הקפה. יש לה ניסיון בפיתוח ב־Python, והיא לומדת איך מפתחים פתרונות בענן. **לפני שהיא מתחילה לכתוב קוד**, היא צריכה להחליט באיזו סביבת פיתוח היא תכתוב ותריץ את הקוד.

![[deck2-slide5.png]]

התרשים הוא סקירה של כל האפליקציה שבונים במעבדות של הקורס, והחלקים המודגשים הם הרלוונטיים לנושא הזה. מה רואים בהם:

- מה־**AWS Management Console** אפשר להפעיל את **AWS CloudShell**.
- ב־CloudShell אפשר להשתמש ב־**AWS CLI** או ב־**AWS SDK for Python (Boto3)** כדי לעבוד עם משאבים של AWS, למשל S3 bucket.

## 11.2 ארבעה צעדים להתחלת פיתוח

לפני שמתחילים לפתח אפליקציות על AWS צריך לעשות כמה דברים, לפי הסדר:

1. [[#11.3 צעד 1 חשבון AWS|ליצור חשבון AWS]].
2. [[#11.4 צעד 2 הרשאות עם IAM|להגדיר הרשאות IAM]].
3. [[#11.5 צעד 3 סביבת הפיתוח|להתקין את סביבת הפיתוח]].
4. [[#11.6 צעד 4 ארבע הדרכים לעבוד עם שירותי AWS|לעבוד עם שירותי AWS]].

נעבור על כל צעד.

## 11.3 צעד 1: חשבון AWS

יוצרים חשבון דרך האתר של AWS (aws.amazon.com). אם כבר יש לכם חשבון, פשוט מתחברים ל־Console.

תכלס' לנו בתור סטודנטים כבר נפתח חשבון מיוחד. 

## 11.4 צעד 2: הרשאות עם IAM

![[deck2-slide9.png]]

> [!הגדרה] AWS account root user
> הזהות שיש לכם כשיוצרים חשבון AWS: זהות אחת עם **גישה מלאה לכל השירותים והמשאבים** בחשבון. מתחברים אליה עם כתובת המייל והסיסמה שבהן יצרתם את החשבון.

> [!חשוב] לא עובדים עם ה־root user
> השיטה המומלצת היא **לא להשתמש ב־root user** אלא אם חייבים. במקום זה, כדי לשפר את האבטחה של החשבון, יוצרים **משתמש IAM** שעובד עם פרטי גישה משלו, במקום פרטי הגישה של החשבון.

> [!הגדרה] AWS Identity and Access Management (IAM)
> שירות שעוזר לשלוט **בצורה מאובטחת** בגישה של המשתמשים שלכם למשאבי AWS.

IAM עונה על שתי שאלות שונות:

| מושג | השאלה |
| --- | --- |
| **Identity (authentication)**, אימות | **מי** יכול להשתמש במשאבי AWS שלכם? |
| **Access management (authorization)**, הרשאה | **אילו** משאבים הוא יכול להשתמש בהם, ו**באילו דרכים**? |

עם IAM יוצרים ומנהלים **משתמשים (users), קבוצות (groups), תפקידים (roles) ומדיניות (policies)**. IAM גם מאפשר **identity federation**, כלומר חיבור בין ספריית משתמשים ארגונית לבין שירותי AWS.

> [!דוגמה] IAM בארגון
> ![[deck2-slide10.png]]
>
> אתם אחראים על המשתמשים בארגון:
>
> - **User:** לכל מפתח יש משתמש IAM משלו (למשל John Doe, עם פרטי גישה ל־AWS), ודרכו הוא ניגש לשירותים.
> - **Group:** המשתמש של John שייך לקבוצה Developer.
> - **Role:** יוצרים תפקיד למפתחים (ישות AWS מהימנה עם מדיניות ההרשאות של המפתחים), ומשייכים אותו לחשבון של כל מפתח.
> - **Policy:** לתפקיד מוצמדת מדיניות Developer, שקובעת לאילו שירותים ופעולות יש גישה.

המפתחים **מקבלים את התפקיד** (assume the role), וכך יש להם את ההרשאות שהם צריכים. היתרון: כשצריך לשנות את ההרשאות של המפתחים, **מעדכנים רק את ה־policy** של התפקיד, וכל מפתח שמקבל את התפקיד מקבל את ההרשאות המעודכנות.

> [!tip] ההמשך
> IAM מוסבר לעומק ב[[ו - אבטחת גישה עם IAM/20 - מבוא ל-IAM|נושא 6]].

## 11.5 צעד 3: סביבת הפיתוח

![[deck2-slide11.png]]

בהגדרת סביבת הפיתוח מתקינים את **שפת התכנות** שבחרתם ו**סביבת פיתוח משולבת** (Integrated Development Environment, IDE). ל־AWS יש **AWS IDE Toolkits** לכמה IDEs, שבהם כותבים, מריצים, מדבגים ופורסים אפליקציות: Eclipse, IntelliJ IDEA, PyCharm, Visual Studio, Visual Studio Code, Azure DevOps ו־Rider.

את ההתקנה עצמה עושים לפי ההוראות של היצרנים של הפלטפורמה ושל ה־IDE.

## 11.6 צעד 4: ארבע הדרכים לעבוד עם שירותי AWS

אפשר לעבוד עם AWS דרך ה־**AWS Management Console**, או **באופן תכנותי** (programmatically): דרך ה־**AWS CLI**, דרך **AWS SDK** של השפה, או דרך ה־**API** של השירות.

![[deck2-slide13.png]]

> [!חשוב] הכל עובר דרך ה־API
> כל שירותי AWS מנוהלים דרך **API משותף בסגנון REST**, ולכל שירות יש API משלו. כל דרכי הגישה, בסופו של דבר, קוראות ל־API הזה.

ארבע הדרכים לגשת ל־API:

| דרך | מה זה |
| --- | --- |
| **ישירות** | קוראים ל־API בעצמכם |
| **AWS Management Console** | מימוש של קריאות ה־API **בממשק גרפי** בדפדפן, לרוב היכולות של AWS |
| **AWS CLI** | כלי **קוד פתוח** שמאפשר לעבוד עם השירותים בפקודות בשורת הפקודה |
| **AWS SDKs** | חבילות שמאפשרות לגשת לשירותים ולמשאבים מתוך **שפות תכנות** נפוצות |

> [!מלכודת] פיצ'רים חדשים ב־Console
> לפעמים פיצ'ר חדש **לא זמין ב־Console** כשהוא רק יוצא.

> [!מוטיבציה] למה CLI ו־SDK?
> הם נותנים **גמישות**: אפשר לבנות כלים משלכם ולהתאים יכולות קיימות. למשל, סקריפט או אפליקציה שמפעילים EC2 instances ומחייבים שימוש בקבוצה מסוימת של AMIs (Amazon Machine Images), או מוסיפים סט קבוע של תגיות.

> [!דוגמה] אפשר לערבב בין הדרכים
> יוצרים EC2 instance בקריאה מה־**SDK**, בודקים את ההגדרות שלו בפקודת **CLI** (`aws ec2 describe-instances`), ובסוף מוחקים (terminate) אותו מה־**Console**.
>
> שינויים שנעשו דרך ה־CLI או ה־API יכולים לקחת **כמה שניות או כמה דקות** עד שהם מופיעים ב־Console.

## 11.7 כלי שורת הפקודה

![[deck2-slide15.png]]

| כלי | מה הוא עושה |
| --- | --- |
| **AWS CLI** | כלי קוד פתוח לעבודה עם השירותים מהטרמינל. עם הגדרה מינימלית מקבלים יכולות **שקולות ל־Console**. רץ על Windows, macOS, Linux ו־Unix |
| **AWS Tools for PowerShell** | מודולים של PowerShell (Windows PowerShell ו־PowerShell Core) שבנויים על ה־SDK for .NET, לכתיבת סקריפטים על משאבי AWS משורת הפקודה של PowerShell |
| **AWS SAM Local** | כלי CLI של AWS Serverless Application Model לפיתוח ובדיקה **מקומיים** של אפליקציות serverless |
| **AWS Amplify** | יצירה, הגדרה ומימוש של **אפליקציות מובייל** מדרגיות על AWS. מנהל את ה־backend, נותן framework לחיבור שלו ל־frontend (iOS, Android, web, React Native) ומאטמט את השחרור של שניהם |

## 11.8 המבנה של פקודת AWS CLI

![[deck2-slide18.png]]

לכל פקודה ב־AWS CLI יש מבנה קבוע:

1. **`aws`**: כל פקודה מתחילה כך. כך מפעילים את ה־CLI.
2. **פקודת שירות** (service command): השירות שקוראים לו, למשל `ec2`.
3. **תת־פקודה של פעולה** (operation subcommand): הפעולה על השירות, למשל `run-instances` כדי ליצור EC2 instance חדש, או `stop-instances` כדי לעצור אחד.
4. **פרמטרים**: הארגומנטים שהפעולה צריכה. לפני שם של ארגומנט יש **שני מקפים** (`--`). למשל, כדי ליצור EC2 instance מעבירים ל־`run-instances` כמה פרמטרים, כמו מזהה ה־AMI.
5. **אפשרויות** (options): בחירות נוספות בהרצה. למשל, `--query` מגביל את התשובה, כך שתחזיר רק את המזהה של ה־instance החדש.

```bash
aws ec2 stop-instances --instance-id i-1234567890abcdef0
aws ec2 run-instances --cli-input-json file://./lcf/webserver.json
```

> [!tip] עזרה
> `help` עובד בכל רמה: `aws help`, ‏`aws ec2 help`, ‏`aws ec2 describe-instances help`.

## 11.9 AWS CloudShell

![[deck2-slide19.png]]

> [!הגדרה] AWS CloudShell
> גישה ל־**CLI בתוך הדפדפן**, זמינה ישירות מה־AWS Management Console.

| תכונה | מה זה אומר |
| --- | --- |
| **מאומת מראש** (pre-authenticated) | CloudShell **יורש את פרטי הגישה** מה־Console, אז אין קבצי מפתחות לנהל כשעובדים עם ה־CLI |
| **מותקן מראש** | רץ על instance של **Amazon Linux 2** שמנוהל לגמרי, עם ה־CLI, ה־SDKs וכלים נוספים בגרסאות העדכניות, בלי צורך לעדכן או לתקן את הסביבה |
| **בלי עלות** | משלמים רק על המשאבים שיוצרים ומריצים ב־AWS |
| **אחסון** | **1 GB** אחסון קבוע **לכל Region** |
| **ניתן להתאמה** | אפשר לשמור (לכל Region) סקריפטים, קבצים, העדפות וכלים |

ובעברית פשוטה: CloudShell הוא טרמינל מוכן בדפדפן, שכבר מחובר לחשבון שלכם ויש בו את כל הכלים. לא צריך להתקין כלום.

> [!אמלק] אמל"ק
> - **ארבעה צעדים** להתחלת פיתוח: חשבון AWS, הרשאות IAM, סביבת פיתוח (IDE ו־toolkits), ועבודה עם השירותים דרך SDK או CLI.
> - **root user** הוא הזהות עם הגישה המלאה. לא עובדים איתו, אלא יוצרים **משתמש IAM**.
> - **IAM:** authentication = **מי**, authorization = **מה ואיך**. עובד עם users, groups, roles ו־policies. משנים הרשאות במקום אחד: ב־policy של ה־role.
> - כל השירותים מנוהלים דרך **API משותף בסגנון REST**. ניגשים אליו ישירות, דרך ה־**Console**, דרך ה־**CLI** או דרך **SDK**, ואפשר לערבב ביניהם.
> - **פקודת CLI:** `aws` + שירות + פעולה + פרמטרים (`--`) + אפשרויות (כמו `--query`).
> - **CloudShell:** CLI בדפדפן, מאומת מראש, עם הכלים מותקנים, בלי עלות, עם 1 GB לכל Region.

## 11.10 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which of the following are valid ways for a customer to interact with AWS services? (Select TWO.)
>
> - A. Command line interface
> - B. On-premises
> - C. Software development kits
> - D. Software as a service
> - E. Hybrid

> [!תשובה]- תשובה
> התשובה: **A** ו־**C**. עובדים עם AWS דרך ה־Console, ה־**CLI**, ה־**SDKs** או ה־API ישירות ([[#11.6 צעד 4: ארבע הדרכים לעבוד עם שירותי AWS|11.6]]).
> - **B** ו־**E:** מודלי פריסה ([[א - מושגי ענן/01 - מהו מחשוב ענן#1.4 מודלי הפריסה|1.4]]).
> - **D:** מודל שירות ([[א - מושגי ענן/01 - מהו מחשוב ענן#1.3 מודלי השירות IaaS, PaaS ו־SaaS|1.3]]).
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q609 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Which AWS tool lets you manage AWS services and resources with scripts?
>
> - A. AWS Management Console
> - B. AWS Service Catalog
> - C. AWS OpsWorks
> - D. AWS CLI

> [!תשובה]- תשובה
> התשובה: **D**. ה־AWS CLI הוא כלי קוד פתוח לעבודה עם השירותים מהטרמינל, בפקודות נפרדות או **בסקריפטים** ([[#11.7 כלי שורת הפקודה|11.7]], [[א - מושגי ענן/03 - היכרות עם AWS#3.5 שלוש דרכים לעבוד עם AWS|3.5]]).
> - **A:** ה־Console הוא ממשק גרפי, ולא מריצים בו סקריפטים.
> - **B** ו־**C:** לא כלים להרצת פקודות על השירותים.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q265 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> What is the benefit of using an API to access AWS services?
>
> - A. It improves the performance of AWS resources
> - B. It reduces the time needed to provision AWS resources
> - C. It reduces the number of developers needed
> - D. It allows programmatic management of AWS resources

> [!תשובה]- תשובה
> התשובה: **D**. כל השירותים מנוהלים דרך API, וכל דרכי הגישה קוראות לו בסוף ([[#11.6 צעד 4: ארבע הדרכים לעבוד עם שירותי AWS|11.6]]). עם ה־API מנהלים משאבים **באופן תכנותי**, למשל בסקריפט שמפעיל EC2 instances.
> - **A:** הדרך שבה ניגשים למשאב לא משנה את הביצועים שלו.
> - **B** ו־**C:** לא היתרון של ה־API עצמו.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain1.json), שאלה q307 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> A startup's only engineer wants to quickly launch a temporary EC2 instance to try a new AMI, check a few settings visually, and terminate it within the hour.
>
> Which method needs the least preparation for this one-off task?
>
> - A. An AWS CloudFormation stack
> - B. An AWS SDK script
> - C. The AWS Management Console
> - D. The AWS CLI

> [!תשובה]- תשובה
> התשובה: **C**. ה־Console הוא ממשק גרפי בדפדפן ([[#11.6 צעד 4: ארבע הדרכים לעבוד עם שירותי AWS|11.6]]): מפעילים את ה־instance, מסתכלים על ההגדרות ומוחקים אותו, בלי להכין כלום מראש.
> - **B:** ‏SDK צריך סביבת פיתוח ושפת תכנות מותקנות ([[#11.5 צעד 3: סביבת הפיתוח|11.5]]).
> - **D:** את ה־CLI צריך להתקין ולהגדיר לו פרטי גישה עם `aws configure` ([[ו - אבטחת גישה עם IAM/21 - אימות עם IAM#21.6 קובץ ה־credentials ו־profiles|21.6]]).
> - **A:** צריך קודם לכתוב template מלא.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Cloud Practitioner (CLF-C02)](https://www.certsafari.com/aws/cloud-practitioner-foundational/practice-questions), שאלה 15 (בניסוח חופשי).
