---
title: "קטגוריות השירותים"
group: "התשתית הגלובלית של AWS"
topic: 3
description: "השירותים הבסיסיים, קטגוריות השירותים של AWS והשירותים המרכזיים בכל קטגוריה, ושירותים גלובליים מול אזוריים."
---

## 10.1 השירותים הבסיסיים

> [!פלשבק] פלשבק
> התשתית הגלובלית מורכבת משלושה רכיבים: **Regions**, **Availability Zones** ו־**Points of Presence** (כולל edge locations). ראו [[global-infrastructure/09-regions-and-availability-zones|חלק 9]].

התשתית הזו היא הפלטפורמה שעליה רץ מגוון רחב של שירותים: רשת, אחסון, מחשוב ומסדי נתונים. הם נמסרים כמו **שירות ציבורי לפי דרישה** (on-demand utility), זמינים תוך שניות, בתשלום לפי שימוש.

![[deck1-slide104.png]]

התרשים מסדר את השירותים בשכבות, מלמטה למעלה:

| שכבה | מה יש בה |
| --- | --- |
| **Infrastructure** | Regions, Availability Zones, edge locations |
| **Foundation Services** | מחשוב (וירטואלי, הגדלה אוטומטית ו־load balancing), רשת, אחסון (object, block ו־archive) |
| **Platform Services** | מסדי נתונים, אנליטיקה, שירותי אפליקציה, פריסה וניהול, שירותי מובייל |
| **Applications** | שולחנות עבודה וירטואליים, שיתוף ועבודה משותפת |

## 10.2 הקטגוריות

ל־AWS יש **23 קטגוריות** של מוצרים ושירותים, ובכל אחת שירות אחד או יותר. בקורס מתמקדים בשירותים הנפוצים ביותר, שנותנים את ההיכרות הכי טובה עם הענן של AWS. שבע הקטגוריות שעליהן מדברים:

1. Storage (אחסון)
2. Compute (מחשוב)
3. Database (מסדי נתונים)
4. Networking and Content Delivery (רשת והפצת תוכן)
5. Security, Identity, and Compliance (אבטחה, זהויות וציות)
6. Cost Management (ניהול עלויות)
7. Management and Governance (ניהול ומשילות)

בכל עמוד מוצר של AWS יש תיאור מפורט שלו ושל היתרונות שלו. למשל, בקטגוריית Compute השירות הראשון ברשימה הוא Amazon EC2.

## 10.3 אחסון

![[deck1-slide106.png]]

| שירות | מה הוא |
| --- | --- |
| **Amazon S3** (Simple Storage Service) | שירות **אחסון אובייקטים** עם יכולת הגדלה, זמינות נתונים, אבטחה וביצועים. לאחסון והגנה על כל כמות נתונים: אתרים, אפליקציות מובייל, גיבוי ושחזור, ארכיון, אפליקציות ארגוניות, IoT וביג דאטה |
| **Amazon EBS** (Elastic Block Store) | **אחסון בלוקים** בביצועים גבוהים, שנועד לעבודה עם Amazon EC2. למסדי נתונים, אפליקציות ארגוניות, קונטיינרים, מנועי ביג דאטה, מערכות קבצים ועוד |
| **Amazon EFS** (Elastic File System) | מערכת קבצים **NFS** מנוהלת לגמרי, שגדלה וקטנה אוטומטית כשמוסיפים ומוחקים קבצים, עד petabytes. מתאימה לשירותי AWS ולמשאבים מקומיים |
| **Amazon S3 Glacier** | סוג אחסון (storage class) של S3, **זול מאוד**, לארכיון ולגיבוי לטווח ארוך. מתוכנן לעמידות (durability) של **11 תשיעיות** |

את S3 נכיר לעומק ב[[s3-storage/14-introduction-to-s3|נושא 5]].

## 10.4 מחשוב

![[deck1-slide107.png]]

| שירות | מה הוא |
| --- | --- |
| **Amazon EC2** (Elastic Compute Cloud) | קיבולת מחשוב בגודל משתנה, כ**מכונות וירטואליות** בענן |
| **Amazon EC2 Auto Scaling** | מוסיף ומסיר instances של EC2 אוטומטית, לפי תנאים שמגדירים |
| **Amazon ECS** (Elastic Container Service) | שירות לתזמור קונטיינרים (container orchestration) שתומך בקונטיינרים של Docker |
| **Amazon ECR** (Elastic Container Registry) | registry מנוהל לגמרי לאחסון, ניהול ופריסה של images של קונטיינרים של Docker |
| **AWS Elastic Beanstalk** | פריסה והגדלה של אפליקציות ושירותי רשת על שרתים מוכרים כמו Apache ו־Microsoft IIS |
| **AWS Lambda** | הרצת קוד **בלי להקצות או לנהל שרתים**. משלמים רק על זמן החישוב שצורכים, ו**אין חיוב כשהקוד לא רץ** |
| **Amazon EKS** (Elastic Kubernetes Service) | פריסה, ניהול והגדלה של אפליקציות בקונטיינרים עם Kubernetes |
| **AWS Fargate** | מנוע מחשוב ל־ECS שמריץ קונטיינרים בלי לנהל שרתים או clusters |

## 10.5 מסדי נתונים

![[deck1-slide108.png]]

| שירות | מה הוא |
| --- | --- |
| **Amazon RDS** (Relational Database Service) | מסד נתונים **רלציוני** בענן, שקל להקים, להפעיל ולהגדיל. מאוטמט משימות ניהול כמו הקצאת חומרה, התקנה, עדכונים וגיבויים |
| **Amazon Aurora** | מסד נתונים רלציוני שתואם MySQL ו־PostgreSQL. מהיר פי חמישה מ־MySQL רגיל ופי שלושה מ־PostgreSQL רגיל |
| **Amazon Redshift** | הרצת שאילתות אנליטיות על petabytes של נתונים ב־Redshift, וישירות על exabytes של נתונים ב־S3 |
| **Amazon DynamoDB** | מסד נתונים של **key-value ומסמכים**, עם ביצועים של אלפיות שנייה ספורות בכל קנה מידה, אבטחה מובנית, גיבוי ושחזור ו־caching בזיכרון |

את DynamoDB נכיר לעומק ב[[dynamodb/27-dynamodb-key-concepts|נושא 8]].

## 10.6 אבטחה, זהויות וציות

![[deck1-slide110.png]]

| שירות | מה הוא |
| --- | --- |
| **AWS IAM** (Identity and Access Management) | ניהול מאובטח של **גישה** לשירותים ולמשאבים: יצירת משתמשים וקבוצות, והרשאות שמתירות או אוסרות גישה |
| **AWS Organizations** | הגבלת השירותים והפעולות המותרים בחשבונות |
| **Amazon Cognito** | הוספת **הרשמה, התחברות ובקרת גישה** לאפליקציות רשת ומובייל |
| **AWS Artifact** | גישה לפי דרישה לדוחות אבטחה וציות של AWS ולהסכמים מסוימים |
| **AWS KMS** (Key Management Service) | יצירה וניהול של **מפתחות הצפנה**, ושליטה בשימוש בהצפנה בשירותים ובאפליקציות |
| **AWS Shield** | הגנה מנוהלת מפני מתקפות **DDoS** (Distributed Denial of Service) |

## 10.7 רשת והפצת תוכן

![[deck1-slide109.png]]

| שירות | מה הוא |
| --- | --- |
| **Amazon VPC** (Virtual Private Cloud) | הקצאה של חלקים **מבודדים לוגית** בענן של AWS |
| **Elastic Load Balancing** | מפזר אוטומטית את התעבורה הנכנסת בין כמה יעדים: instances של EC2, קונטיינרים, כתובות IP ופונקציות Lambda |
| **Amazon CloudFront** | **CDN** מהיר שמעביר נתונים, סרטונים, אפליקציות ו־APIs ללקוחות בכל העולם, עם latency נמוך ומהירות העברה גבוהה |
| **AWS Transit Gateway** | מחבר את ה־VPCs ואת הרשתות המקומיות של הלקוח לשער (gateway) אחד |
| **Amazon Route 53** | שירות **DNS** בענן: מתרגם שמות (כמו www.example.com) לכתובות IP (כמו 192.0.2.1) |
| **AWS Direct Connect** | חיבור רשת **פרטי וייעודי** מהדאטה סנטר או מהמשרד ל־AWS, שיכול להוריד עלויות רשת ולהגדיל את רוחב הפס |
| **AWS VPN** | מנהרה פרטית ומאובטחת מהרשת או מהמכשיר שלכם לרשת הגלובלית של AWS |

## 10.8 ניהול עלויות

| שירות | מה הוא |
| --- | --- |
| **AWS Cost and Usage Report** | סט הנתונים המקיף ביותר על עלויות ושימוש |
| **AWS Budgets** | תקציבים שמתריעים כשהעלות או השימוש עוברים (או צפויים לעבור) את הסכום |
| **AWS Cost Explorer** | ממשק נוח להצגה, הבנה וניהול של עלויות ושימוש לאורך זמן |

פירטנו עליהם ב[[cloud-economics/07-billing-and-cost-management#7.3 ארבעת הכלים|נושא 2, בפרק 7.3]].

## 10.9 ניהול ומשילות

![[deck1-slide112.png]]

| שירות | מה הוא |
| --- | --- |
| **AWS Management Console** | ממשק משתמש בדפדפן לגישה לחשבון |
| **AWS Config** | מעקב אחרי מלאי המשאבים והשינויים בהם |
| **Amazon CloudWatch** | ניטור משאבים ואפליקציות |
| **AWS Auto Scaling** | הגדלה של כמה סוגי משאבים כדי לעמוד בביקוש |
| **AWS Command Line Interface** | כלי אחיד לניהול שירותי AWS |
| **AWS Trusted Advisor** | עוזר לייעל ביצועים ואבטחה |
| **AWS Well-Architected Tool** | עוזר לסקור ולשפר את עומסי העבודה |
| **AWS CloudTrail** | מעקב אחרי **פעילות משתמשים ושימוש ב־API** |

## 10.10 שירותים גלובליים מול אזוריים

בפעילות "סיור ב־Management Console" נכנסים לקונסולה, מסתכלים איך השירותים מקובצים לקטגוריות, ובודקים באיזו רמה כל דבר קיים. אלה התשובות:

| שאלה | תשובה |
| --- | --- |
| באיזו קטגוריה נמצא IAM? | Security, Identity, & Compliance |
| באיזו קטגוריה נמצא Amazon VPC? | Networking & Content Delivery |
| אילו שירותים גלובליים ולא אזוריים? | **IAM ו־Route 53 גלובליים.** Amazon EC2 ו־Lambda **אזוריים** (Regional) |

> [!מלכודת] גלובלי מול אזורי
> רוב השירותים **אזוריים**: יוצרים את המשאב ב־Region מסוים (ב־Console בוחרים את ה־Region בתפריט שבפינה). **IAM** ו־**Route 53** הם **גלובליים**.

> [!מעבדה]- פעילות: סיור ב־Management Console
> 1. מתחברים ל־Management Console בסביבת ה־Sandbox.
> 2. פותחים את תפריט Services ושמים לב שהשירותים מקובצים לקטגוריות (למשל EC2 נמצא ב־Compute).
> 3. נכנסים ל־Amazon VPC. בפינה הימנית העליונה מוצג Region (למשל N. Virginia). מחליפים ל־Region אחר, למשל EU (London).
> 4. לוחצים על Subnets: ב־Region יש שלוש subnets. בוחרים אחת ורואים את הפרטים שלה. (שאלה: האם subnet קיימת ברמת ה־Region או ברמת ה־AZ?)
> 5. לוחצים על Your VPCs. (שאלה: האם VPC קיים ברמת ה־Region או ברמת ה־AZ?)

## 10.11 שאלה לדוגמה

[!שאלה]
באיזה רכיב של התשתית הגלובלית של AWS משתמש Amazon CloudFront כדי להבטיח **מסירה עם latency נמוך**?

- A. AWS Regions
- B. AWS edge locations
- C. AWS Availability Zones
- D. Amazon VPC

[!תשובה]
התשובה הנכונה היא **B**. מילות המפתח: component of AWS global infrastructure, CloudFront, low-latency. בקשות ל־CloudFront מנותבות ל־edge location הקרוב ביותר ([[global-infrastructure/09-regions-and-availability-zones#9.6 Points of Presence|פרק 9.6]]).

> [!אמלק] אמל"ק
> - **התשתית** (Regions, AZs, edge locations) היא הבסיס לשירותים הבסיסיים: מחשוב, רשת ואחסון, ומעליהם שירותי פלטפורמה ואפליקציות.
> - **23 קטגוריות** שירותים. בקורס: Storage, Compute, Database, Networking and Content Delivery, Security Identity and Compliance, Cost Management, Management and Governance.
> - **שירותים מרכזיים:** S3, EBS, EFS, Glacier (אחסון); EC2, Lambda, Elastic Beanstalk, ECS, EKS, Fargate (מחשוב); RDS, Aurora, Redshift, DynamoDB (מסדי נתונים); IAM, Organizations, Cognito, KMS, Shield (אבטחה); VPC, ELB, CloudFront, Route 53 (רשת); CloudWatch, CloudTrail, Trusted Advisor (ניהול).
> - **IAM ו־Route 53 גלובליים**, EC2 ו־Lambda אזוריים.
