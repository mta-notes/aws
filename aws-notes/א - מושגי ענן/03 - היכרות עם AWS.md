---
publish: true
url: cloud-concepts/03-introduction-to-aws
description: מהו web service, מה זה AWS, קטגוריות השירותים, איך בוחרים שירות ושלוש הדרכים לעבוד עם AWS.
---
# חלק 3: היכרות עם AWS

## 3.1 מהו web service

לפני שמדברים על AWS, צריך להבין את המושג שכל AWS בנויה ממנו.

> [!הגדרה] Web service
> כל פיסת תוכנה שזמינה דרך האינטרנט (או ברשת פרטית, intranet), ומשתמשת **בפורמט סטנדרטי**, כמו XML או JSON, לבקשה ולתשובה של אינטראקציה עם **API** (application programming interface).

![[deck1-slide24.png]]

ובעברית פשוטה: לקוח שולח הודעת בקשה (request) דרך האינטרנט, ה־web service מחזיר הודעת תשובה (response), ושניהם "מדברים" בפורמט מוסכם. 

עוד שלוש תכונות של web service:

- הוא **לא קשור** למערכת הפעלה או לשפת תכנות מסוימת.
- הוא **מתאר את עצמו** (self-describing) דרך קובץ הגדרת ממשק.
- אפשר **לגלות** אותו (discoverable).

## 3.2 מה זה AWS

> [!הגדרה] Amazon Web Services (AWS)
> פלטפורמת ענן **מאובטחת** שמציעה מגוון רחב של מוצרים גלובליים מבוססי ענן, שנקראים **שירותים** (services) ומתוכננים לעבוד יחד.

ארבעה דברים שכדאי לזכור על AWS:

- **גישה לפי דרישה** למחשוב, אחסון, רשת, מסדי נתונים ומשאבי IT אחרים, ולכלים לנהל אותם. המשאבים מוכנים לשימוש **תוך דקות**.
- **גמישות:** אפשר לשנות ולעדכן את הסביבה לפי דרישה, להגדיל ולהקטין אותה אוטומטית לפי דפוסי השימוש, או לכבות אותה זמנית או לתמיד.
- **משלמים רק על השירותים שצריכים, ורק כל עוד משתמשים בהם.** החיוב על AWS הופך מהוצאה הונית ל**הוצאה תפעולית** (operational expense).
- **השירותים עובדים יחד כמו אבני בניין:** מרכיבים מהם מהר פתרונות מתוחכמים שגדלים עם הצורך, ומשנים אותם כשהצרכים משתנים.

## 3.3 קטגוריות השירותים

השירותים של AWS מחולקים ל**קטגוריות**, ובכל קטגוריה יש שירות אחד או יותר. בונים פתרון על ידי בחירת שירותים מקטגוריות שונות.

![[deck1-slide26.png]]

> [!דוגמה] לדוגמה: אפליקציית מסד נתונים
> ![[deck1-slide27.png]]
>
> - הלקוחות שולחים נתונים ל־instances של **Amazon EC2** (קטגוריית Compute).
> - שרתי ה־EC2 אוספים את הנתונים במנות של דקה, ומוסיפים אובייקט לכל לקוח ל־**Amazon S3** (קטגוריית Storage).
> - מסד נתונים לא־רלציוני, **Amazon DynamoDB** (קטגוריית Database), מפעיל את האפליקציה, למשל כאינדקס שמוצא את כל האובייקטים של לקוח מסוים בטווח זמן.
> - את כל אלה מריצים בתוך **Amazon VPC** (קטגוריית Networking).
> 
> יכול להיות שאתם לא לגמרי מבינים את השמות של כל השירותים שכתובים כאן, וזה בסדר כי עוד לא למדנו את זה. נלמד את הדברים האלה במהלך הסמסטר ואז זה יהיה ברור יותר.
> 
> הרעיון שצריך לזכור מכאן זה שבוחרים שירותים מקטגוריות שונות ומחברים אותם לפתרון אחד. פתרונות אמיתיים יכולים להיות הרבה יותר מורכבים.

## 3.4 איך בוחרים שירות

> [!tip] הכלל
> השירות שבוחרים **תלוי ביעדים העסקיים ובדרישות הטכנולוגיות**.

בדוגמה הקודמת שירות המחשוב היה Amazon EC2, אבל הוא רק אחד מהרבה שירותי מחשוב. הנה איזה שירות מתאים לאיזה צורך:

![[deck1-slide28.png]]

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

אין צורך לזכור את כל מה שכתוב כאן. זה בסך הכל כדי להמחיש את הנקודה שיש הרבה שירותים בכל קטגוריה, וכל אחד מהשירותים עונה על צורך אחר. 

## 3.5 שלוש דרכים לעבוד עם AWS

איך ניגשים לכל השירותים האלה? יש שלוש דרכים ליצור ולנהל משאבים בענן של AWS:

![[deck1-slide30.png]]

> [!הגדרה] AWS Management Console
> ממשק גרפי עשיר וקל לשימוש לרוב היכולות של AWS.

> [!הגדרה] AWS Command Line Interface (AWS CLI)
> חבילת כלים שמריצים מסקריפט פקודות ב־Linux, ב־macOS או ב־Windows: גישה לשירותים בפקודות נפרדות או בסקריפטים.

> [!הגדרה] Software Development Kits (SDKs)
> חבילות שמאפשרות לגשת ל־AWS **ישירות מהקוד**, בשפות תכנות נפוצות (כמו Java ו־Python).

שלוש הדרכים בנויות על אותו **API בסגנון REST**, שהוא הבסיס של AWS. בפועל, כל פעולה בכל אחת מהן היא קריאה ל־API.

נעמיק ב־CLI וב־SDK בפרקים [[ד - מבוא לפיתוח על AWS/11 - כלים לפיתוח על AWS#11.7 כלי שורת הפקודה|11.7]] ו־[[ד - מבוא לפיתוח על AWS/12 - עבודה עם AWS SDK|12]].

## 3.6 שאלות לתרגול

> [!שאלה|ltr] Question 1
> AWS lets users manage their resources through a web-based user interface. What is this interface called?
>
> - A. AWS CLI
> - B. AWS API
> - C. AWS SDK
> - D. AWS Management Console

> [!תשובה]- תשובה
> התשובה: **D**. ‏AWS Management Console הוא הממשק הגרפי בדפדפן ([[#3.5 שלוש דרכים לעבוד עם AWS|3.5]]).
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
> התשובה: **B**. ‏Elastic Beanstalk הוא השירות ש**פורס, מנהל ומגדיל** את אפליקציית הרשת בשבילכם ([[#3.4 איך בוחרים שירות|3.4]]). אתם מעלים קוד, והוא מטפל בתשתית. זו דוגמה ל־PaaS ([[א - מושגי ענן/01 - מהו מחשוב ענן#1.3 מודלי השירות IaaS, PaaS ו־SaaS|1.3]]).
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
> התשובה: **C**. ‏AWS Outposts מריץ תשתית של AWS **בדאטה סנטר המקומי שלכם** ([[#3.4 איך בוחרים שירות|3.4]]).
> - **A**, **B** ו־**D:** ‏Wavelength ו־Local Zones הם מיקומים של AWS עצמה, קרובים יותר למשתמשים, ו־Snow Family הם מכשירים להעברת נתונים. אף אחד מהם לא מריץ את תשתית AWS אצלכם באופן קבוע.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q1013 (בניסוח חופשי).
