---
publish: true
url: cloud-concepts/03-introduction-to-aws
description: מהו web service, קטגוריות השירותים, איך בוחרים שירות ושלוש הדרכים לעבוד עם AWS.
---
# חלק 3: היכרות עם AWS

זה פרק היכרות. מופיעים בו הרבה שמות של שירותים, ו**לא צריך לזכור את כולם**.

מה בעיקר צריך לזכור:

- ש־web service הוא תוכנה שפונים אליה דרך הרשת בפורמט קבוע.
- ש־AWS היא אוסף גדול של שירותים, שמחולקים לקטגוריות.
- שבוחרים שירות לפי הצורך.
- את שלוש הדרכים לעבוד עם AWS: דרך Console, CLI ו־SDK.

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

נעמיק על ה־CLI [[ד - מבוא לפיתוח על AWS/11 - כלים לפיתוח על AWS#11.6 כלי שורת הפקודה|בפרק 11.6]], ועל ה־SDK [[ד - מבוא לפיתוח על AWS/12 - עבודה עם AWS SDK|בפרק 12]].

> [!אמלק] אמל"ק
> - **Web service** הוא תוכנה שזמינה ברשת ומקבלת בקשות ומחזירה תשובות בפורמט סטנדרטי (XML או JSON).
> - **AWS** (Amazon Web Services) היא ה־web services של Amazon: פלטפורמת ענן מאובטחת עם הרבה שירותים שעובדים יחד.
> - **השירותים מחולקים לקטגוריות**, ובוחרים אותם לפי היעדים העסקיים והדרישות הטכנולוגיות.
> - **שלוש דרכים לעבוד:** Management Console (ממשק גרפי), CLI (פקודות) ו־SDK (מתוך הקוד).

## 3.5 שאלות לתרגול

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
