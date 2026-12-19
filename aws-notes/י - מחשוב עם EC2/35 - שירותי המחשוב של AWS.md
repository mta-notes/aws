---
publish: true
url: ec2/35-compute-services
description: אילו שירותי מחשוב יש ב-AWS, איך מחלקים אותם לקטגוריות, איך בוחרים את השירות המתאים, ומה זה Amazon EC2 ובשביל מה משתמשים בו.
---
# חלק 35: שירותי המחשוב של AWS

הפרק הזה פותח את הנושא של **מחשוב (compute)**: השירותים שמריצים את הקוד והאפליקציות שלכם. קודם התמונה הכוללת של שירותי המחשוב ב־AWS, ואחר כך השירות המרכזי של הנושא, **Amazon EC2**. הפרק עונה על שלוש שאלות:

- אילו שירותי מחשוב יש ב־AWS, ואיך מחלקים אותם? ([[#35.1 שירותי המחשוב|35.1]], [[#35.2 ארבע קטגוריות|35.2]])
- איך בוחרים את השירות המתאים? ([[#35.3 איך בוחרים שירות מחשוב|35.3]])
- מה זה EC2, ובשביל מה משתמשים בו? ([[#35.4 מה זה Amazon EC2|35.4]])

## 35.1 שירותי המחשוב

ב־AWS יש **הרבה** שירותי מחשוב. הנושא הזה מתמקד ב־EC2, אבל כדאי להכיר את הרשימה:

| שירות | שירות |
| --- | --- |
| **Amazon EC2** | **Amazon EC2 Auto Scaling** |
| Amazon Elastic Container Registry (**ECR**) | Amazon Elastic Container Service (**ECS**) |
| VMware Cloud on AWS | AWS Elastic Beanstalk |
| **AWS Lambda** | Amazon Elastic Kubernetes Service (**EKS**) |
| Amazon Lightsail | AWS Batch |
| AWS Fargate | AWS Outposts |
| AWS Serverless Application Repository | |

(סקירה קצרה של חלק מהם יש גם ב[[ג - התשתית הגלובלית של AWS/11 - קטגוריות השירותים#11.2 מחשוב|פרק 11.2]].)

## 35.2 ארבע קטגוריות

את שירותי המחשוב אפשר לחלק לארבע קבוצות, לפי **מה מנהלים** בכל אחת:

| שירותים | מושגי מפתח | מאפיינים | קלות שימוש |
| --- | --- | --- | --- |
| **Amazon EC2** | **IaaS**, מבוסס instances, מכונות וירטואליות | מקצים **מכונות וירטואליות** ומנהלים אותן איך שרוצים | מושג **מוכר** לרוב אנשי ה־IT |
| **AWS Lambda** | **Serverless**, מבוסס פונקציות, עלות נמוכה | כותבים ופורסים קוד שרץ **לפי לוח זמנים** או **בתגובה לאירועים**. כדאי להשתמש בו כשאפשר (לתכנן לענן) | מושג **חדש יחסית** לאנשי IT, אבל קל לשימוש אחרי שלומדים אותו ([[ט - Serverless עם Lambda/30 - מבוא ל-serverless ול-Lambda\|פרק 30]]) |
| **Amazon ECS**, ‏**EKS**, ‏**Fargate**, ‏**ECR** | מחשוב מבוסס **containers**, מבוסס instances | מעלים ומריצים jobs **מהר יותר** | ‏**Fargate** מקטין את התקורה הניהולית, אבל יש גם אפשרויות שנותנות יותר שליטה |
| **AWS Elastic Beanstalk** | **PaaS**, לאפליקציות web | **מתמקדים בקוד** (בבניית האפליקציה), ומתחברים בקלות לשירותים אחרים: מסדי נתונים, DNS ועוד | **מהיר וקל** להתחיל |

> [!חשוב] ההבדל בין הקטגוריות
> ככל שיורדים בטבלה מ־EC2, **פחות מנהלים בעצמכם**. ב־EC2 (‏IaaS) אתם מנהלים את המכונה ואת מערכת ההפעלה. ב־Elastic Beanstalk (‏PaaS) רק את הקוד. ב־Lambda (‏serverless) רק פונקציות שרצות כשקורה אירוע.

## 35.3 איך בוחרים שירות מחשוב

השירות (או השירותים) הנכונים **תלויים במקרה השימוש**. שלוש שאלות שכדאי לשאול:

- איך **האפליקציה בנויה**?
- מה **דפוסי השימוש** בה?
- אילו **הגדרות** תרצו לנהל בעצמכם?

> [!מלכודת] בחירה לא נכונה עולה בביצועים
> בחירה של פתרון מחשוב **לא מתאים** לארכיטקטורה יכולה להוביל ל**יעילות ביצועים נמוכה יותר**. נקודת התחלה טובה: **להכיר את האפשרויות** שיש.

## 35.4 מה זה Amazon EC2

> [!הגדרה] Amazon Elastic Compute Cloud (Amazon EC2)
> שירות שנותן **מכונות וירטואליות בענן**, שנקראות **EC2 instances**, עם **שליטה מלאה** במערכת ההפעלה של כל instance (**Windows או Linux**).

מה עוד EC2 נותן:

- מעלים instances **בכל גודל**, ב־**Availability Zone** בכל מקום בעולם ([[ג - התשתית הגלובלית של AWS/10 - Regions ו-Availability Zones#10.4 Availability Zones|10.4]]).
- מעלים instances מתוך **Amazon Machine Images (AMIs)** ([[י - מחשוב עם EC2/36 - הקמת EC2 instance#36.1 בחירת AMI|36.1]]).
- מעלים instances **בכמה קליקים או בשורת קוד אחת**, והם **מוכנים תוך דקות**.
- **שולטים בתעבורה** שנכנסת ל־instances ויוצאת מהם.

**בשביל מה משתמשים ב־EC2?** כמעט לכל מה שעשו פעם עם שרתים פיזיים ב־on-premises. דוגמאות מהמצגת:

| | | |
| --- | --- | --- |
| שרת אפליקציות (application server) | שרת web | שרת מסד נתונים |
| שרת משחקים | שרת דואר | שרת מדיה |
| שרת קטלוג | שרת קבצים | שרת חישוב |
| שרת proxy | | |

> [!אמלק] אמל"ק
> - ב־AWS יש הרבה שירותי מחשוב, בארבע קטגוריות: **EC2** (‏IaaS, מכונות וירטואליות), **Lambda** (‏serverless, פונקציות שרצות באירועים), **containers** (‏ECS, ‏EKS, ‏Fargate, ‏ECR) ו־**Elastic Beanstalk** (‏PaaS לאפליקציות web).
> - בוחרים שירות לפי **מבנה האפליקציה, דפוסי השימוש ומה רוצים לנהל**. בחירה לא נכונה פוגעת ביעילות הביצועים.
> - **EC2** = מכונות וירטואליות (instances) בענן, עם **שליטה מלאה במערכת ההפעלה** (Windows או Linux). מעלים מ־**AMI**, בכל גודל ובכל AZ, תוך דקות, ושולטים בתעבורה אליהן.

## 35.5 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which cloud computing model does Amazon EC2 belong to?
>
> - A. IaaS and SaaS
> - B. IaaS
> - C. SaaS
> - D. PaaS

> [!תשובה]- תשובה
> התשובה: **B**. ‏EC2 נותן **מכונות וירטואליות** שאתם מנהלים בעצמכם, כולל מערכת ההפעלה, ולכן הוא **IaaS** (ראה [[#35.2 ארבע קטגוריות|35.2]]).
> - **D:** ‏PaaS הוא למשל Elastic Beanstalk, שבו מתמקדים רק בקוד.
> - **A** ו־**C:** ב־SaaS מקבלים תוכנה מוכנה, ולא מכונה.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain1.json), שאלה q253 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Which of the following is NOT a characteristic of Amazon EC2?
>
> - A. Amazon EC2 is a serverless web service
> - B. Amazon EC2 removes the need to invest in hardware up front
> - C. Amazon EC2 can launch as many or as few virtual servers as needed
> - D. Amazon EC2 offers scalable computing

> [!תשובה]- תשובה
> התשובה: **A**. ‏EC2 הוא שירות של **מכונות וירטואליות** (‏IaaS, ראה [[#35.2 ארבע קטגוריות|35.2]]). השירות ה־serverless הוא **Lambda**.
> - **B**, **C** ו־**D:** נכונים. מעלים instances בכל גודל ובכל כמות, תוך דקות, בלי לקנות חומרה (ראה [[#35.4 מה זה Amazon EC2|35.4]]).
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q324 (בניסוח חופשי).
