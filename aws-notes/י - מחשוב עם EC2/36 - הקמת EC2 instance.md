---
publish: true
url: ec2/36-launching-an-instance
description: תשע ההחלטות שמקבלים כשמקימים EC2 instance באשף של הקונסולה - AMI, סוג instance, רשת, IAM role, user data, אחסון, tags, security group ו-key pair - ואיך מקימים instance מה-CLI.
---
# חלק 36: הקמת EC2 instance

כשמקימים EC2 instance בקונסולה, האשף (**Launch Instance Wizard**) מבקש **תשע החלטות**. הפרק הזה עובר עליהן לפי הסדר, ובדרך מסביר את המושגים החשובים של EC2:

| # | ההחלטה | סעיף |
| --- | --- | --- |
| 1 | **AMI** | [[#36.1 בחירת AMI\|36.1]] |
| 2 | **סוג ה־instance** | [[#36.2 בחירת סוג instance\|36.2]] |
| 3 | **הגדרות רשת** | [[#36.3 הגדרות רשת\|36.3]] |
| 4 | **IAM role** (אופציונלי) | [[#36.4 IAM role\|36.4]] |
| 5 | **User data** (אופציונלי) | [[#36.5 User data\|36.5]] |
| 6 | **אחסון** | [[#36.6 אחסון\|36.6]] |
| 7 | **Tags** | [[#36.7 Tags\|36.7]] |
| 8 | **Security group** | [[#36.8 Security group\|36.8]] |
| 9 | **Key pair** | [[#36.9 Key pair\|36.9]] |

ובסוף, איך עושים את אותו דבר **בשורת פקודה** ([[#36.10 הקמה עם ה־AWS CLI|36.10]]).

## 36.1 בחירת AMI

> [!הגדרה] Amazon Machine Image (AMI)
> **תבנית** שממנה יוצרים EC2 instance (מכונה וירטואלית, VM, שרצה בענן של AWS). ה־AMI מכיל **מערכת הפעלה** (Windows או Linux), ולעתים קרובות גם **תוכנה שכבר מותקנת**.

מאיפה בוחרים AMI:

| מקור | מה יש בו |
| --- | --- |
| **Quick Start** | AMIs של Linux ו־Windows ש־**AWS מספקת** |
| **My AMIs** | AMIs ש**אתם יצרתם** |
| **AWS Marketplace** | תבניות מוגדרות מראש של **צד שלישי** |
| **Community AMIs** | AMIs ש**אחרים שיתפו**. **השימוש על אחריותכם** |

## 36.2 בחירת סוג instance

קודם שואלים **איך ה־instance ישמש**. סוג ה־instance קובע ארבעה דברים:

- **זיכרון** (RAM)
- **כוח עיבוד** (CPU)
- **נפח וסוג הדיסק** (אחסון)
- **ביצועי רשת**

**איך קוראים את השם?** לכל סוג יש **משפחה, דור וגודל**. למשל ב־`t3.large`:

- **‏t** = שם המשפחה
- **‏3** = מספר הדור
- **‏large** = הגודל

הגדלים של משפחת t3, למשל:

| שם | vCPU | זיכרון (GB) | אחסון |
| --- | --- | --- | --- |
| `t3.nano` | 2 | 0.5 | EBS בלבד |
| `t3.micro` | 2 | 1 | EBS בלבד |
| `t3.small` | 2 | 2 | EBS בלבד |
| `t3.medium` | 2 | 4 | EBS בלבד |
| `t3.large` | 2 | 8 | EBS בלבד |
| `t3.xlarge` | 4 | 16 | EBS בלבד |
| `t3.2xlarge` | 8 | 32 | EBS בלבד |

**חמש קטגוריות** של סוגי instances, לפי מקרה השימוש:

| קטגוריה | דוגמאות לסוגים | מקרה שימוש |
| --- | --- | --- |
| **General purpose** | a1, m4, m5, t2, t3 | **רחב**, כללי |
| **Compute optimized** | c4, c5 | **ביצועים גבוהים** |
| **Memory optimized** | r4, r5, x1, z1 | מסדי נתונים **בזיכרון** (in-memory) |
| **Accelerated computing** | f1, g3, g4, p2, p3 | **למידת מכונה** |
| **Storage optimized** | d2, h1, i3 | **מערכות קבצים מבוזרות** |

## 36.3 הגדרות רשת

שתי שאלות:

- **איפה למקם את ה־instance?** בוחרים את ה־**VPC**, ואפשר גם את ה־**subnet**.
- **לתת לו כתובת IP ציבורית אוטומטית?** כן, אם רוצים שהוא יהיה **נגיש מהאינטרנט**.

> [!דוגמה] לדוגמה: instance ב־public subnet
> בתוך Region יש שתי Availability Zones, וב־VPC יש public subnet ו־private subnet. בדוגמה מהמצגת מגדירים שה־instance יוקם ב־**public subnet** של AZ 1.

## 36.4 IAM role

> [!חשוב] מתי צריך IAM role
> אם תוכנה שרצה על ה־instance צריכה **לעבוד מול שירותי AWS אחרים**, מצמידים לו **IAM role** מתאים.

- IAM role שמוצמד ל־EC2 instance נשמר ב־**instance profile**.
- אפשר להצמיד role **גם ל־instance שכבר קיים**, לא רק בהקמה.

> [!דוגמה] לדוגמה: גישה ל־S3
> מצמידים ל־instance role שנותן הרשאות גישה ל־bucket ב־S3. עכשיו האפליקציה שרצה על ה־instance יכולה לגשת ל־bucket ולאובייקטים שבו.

(מה זה role ולמה הוא נותן פרטי גישה זמניים, ראו [[ה - אבטחת גישה עם IAM/17 - מבוא ל-IAM#17.7 IAM roles ופרטי גישה זמניים|17.7]].)

## 36.5 User data

> [!הגדרה] User data
> **סקריפט** שאפשר לתת (אופציונלי) בהקמת ה־instance, כדי **להתאים את סביבת הריצה** שלו. הסקריפט **רץ בפעם הראשונה** שה־instance עולה.

למשל, סקריפט שמעדכן את החבילות ומתקין את `wget`:

```bash
#!/bin/bash
yum update -y
yum install -y wget
```

> [!טיפ] שימוש אסטרטגי
> בעזרת user data אפשר למשל **להקטין את מספר ה־AMIs המותאמים** שצריך לבנות ולתחזק: במקום AMI לכל תצורה, AMI אחד וסקריפט שמשלים את השאר.

## 36.6 אחסון

מגדירים:

- את **ה־root volume**, שעליו מותקנת מערכת ההפעלה.
- **volumes נוספים** (אופציונלי). ייתכן שה־AMI כבר כולל יותר מ־volume אחד.

ולכל volume:

- **גודל הדיסק** (ב־GB).
- **סוג ה־volume**: יש כמה סוגים של **SSD** ושל **HDD**.
- האם הוא **יימחק כשה־instance נמחק** (terminated).
- האם להשתמש ב**הצפנה**.

**אפשרויות האחסון של EC2:**

| אפשרות | מה זה | מה קורה לנתונים |
| --- | --- | --- |
| **Amazon EBS** (Elastic Block Store) | volumes **עמידים** ברמת בלוקים | אפשר לעצור את ה־instance ולהפעיל אותו שוב, **והנתונים נשארים** |
| **EC2 Instance Store** | אחסון **זמני** (ephemeral) על דיסקים שמחוברים למחשב המארח שעליו ה־instance רץ | אם ה־instance **נעצר**, הנתונים **נמחקים** |
| **Amazon EFS** | מערכת קבצים שמחברים (mount) | לא ל־root volume |
| **Amazon S3** | מתחברים אליו | לא ל־root volume |

## 36.7 Tags

> [!הגדרה] Tag
> **תווית** שמצמידים למשאב ב־AWS. היא מורכבת מ**מפתח** (key) ו**ערך** (value) **אופציונלי**.

תיוג הוא הדרך להצמיד **metadata** ל־EC2 instance. מה הוא נותן: **סינון, אוטומציה, הקצאת עלויות ובקרת גישה**.

> [!דוגמה] לדוגמה
> מפתח `Name` עם הערך `WebServer1`. (מפתח עד 128 תווים, ערך עד 256 תווים, ועד 50 tags.)

## 36.8 Security group

> [!הגדרה] Security group
> **אוסף של חוקי firewall** ששולטים בתעבורה ל־instance. הוא נמצא **מחוץ** למערכת ההפעלה של ה־instance.

יוצרים **חוקים** שמגדירים **מאיפה** (source) ו**באילו פורטים** מותר לתקשר:

- **מספר הפורט והפרוטוקול**, למשל TCP, ‏UDP או ICMP.
- **המקור** שמותר לו להשתמש בחוק, למשל כתובת IP או **security group אחר**.

> [!דוגמה] לדוגמה: חוק SSH
> | Type | Protocol | Port range | Source |
> | --- | --- | --- | --- |
> | SSH | TCP | 22 | My IP (‏`72.21.198.67/32`) |
>
> כלומר: מותר להתחבר ב־SSH (פורט 22) רק מכתובת ה־IP שלי.

## 36.9 Key pair

בהקמת ה־instance **בוחרים key pair קיים או יוצרים חדש**.

> [!הגדרה] Key pair
> זוג מפתחות שמאפשר **חיבור מאובטח** ל־instance:
> - **מפתח ציבורי**, ש־**AWS שומרת**.
> - **קובץ מפתח פרטי** (למשל `mykey.pem`), ש**אתם שומרים**.

למה הוא משמש:

- **ב־AMIs של Windows:** משתמשים במפתח הפרטי כדי לקבל את **סיסמת ה־administrator** שצריך כדי להיכנס ל־instance.
- **ב־AMIs של Linux:** משתמשים במפתח הפרטי כדי להתחבר ל־instance **ב־SSH** בצורה מאובטחת.

אחרי ההקמה, ה־instance מופיע בקונסולה של EC2 עם הפרטים שלו: ה־instance ID, המצב (state), סוג ה־instance, ה־AZ, ה־security groups, וכתובות ה־IP וה־DNS הציבוריות והפרטיות.

## 36.10 הקמה עם ה־AWS CLI

אפשר ליצור EC2 instances **גם מתוך קוד**. הפקודה יכולה להיות פשוטה מאוד:

```bash
aws ec2 run-instances \
  --image-id ami-1a2b3c4d \
  --count 1 \
  --instance-type c3.large \
  --key-name MyKeyPair \
  --security-groups MySecurityGroup \
  --region us-east-1
```

- הפקודה **מניחה שה־key pair וה־security group כבר קיימים**.
- אפשר לתת עוד הרבה אפשרויות (ראו את ה־AWS CLI Command Reference).

> [!אמלק] אמל"ק
> - **AMI** = תבנית ל־instance (מערכת הפעלה ולפעמים תוכנה). מקורות: Quick Start, ‏My AMIs, ‏Marketplace, ‏Community (על אחריותכם).
> - **סוג instance** קובע RAM, ‏CPU, אחסון ורשת. שם = **משפחה + דור + גודל** (`t3.large`). חמש קטגוריות: general purpose, ‏compute, ‏memory, ‏accelerated computing, ‏storage optimized.
> - **רשת:** בוחרים VPC ו־subnet, וכתובת IP ציבורית אם רוצים גישה מהאינטרנט.
> - **IAM role** (ב־instance profile) כשהתוכנה צריכה גישה לשירותי AWS. אפשר להצמיד גם אחרי ההקמה.
> - **User data** = סקריפט שרץ **בעלייה הראשונה**.
> - **אחסון:** ‏**EBS** עמיד (שורד עצירה), **instance store** זמני (נמחק בעצירה). EFS ו־S3 לא ל־root volume.
> - **Tag** = מפתח + ערך אופציונלי, ל־metadata.
> - **Security group** = חוקי firewall **מחוץ** למערכת ההפעלה: פורט, פרוטוקול ומקור.
> - **Key pair** = מפתח ציבורי אצל AWS, פרטי אצלכם. ב־Linux ל־SSH, ב־Windows לסיסמת ה־administrator.
> - אפשר להקים גם ב־CLI עם `aws ec2 run-instances`.

## 36.11 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which AWS feature lets a user launch a preconfigured Amazon EC2 instance?
>
> - A. Amazon Elastic Block Store (Amazon EBS)
> - B. Amazon Machine Image (AMI)
> - C. Amazon EC2 Systems Manager
> - D. Amazon AppStream 2.0

> [!תשובה]- תשובה
> התשובה: **B**. ‏AMI הוא **תבנית** שממנה יוצרים instance, עם מערכת הפעלה ולפעמים תוכנה מותקנת (ראה [[#36.1 בחירת AMI|36.1]]).
> - **A:** ‏EBS הוא אחסון, לא תבנית (ראה [[#36.6 אחסון|36.6]]).
> - **C** ו־**D:** לא נכון.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q172 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> A customer spent a lot of time configuring a new Amazon EC2 instance. Now the workload has grown, and the customer wants another EC2 instance with an identical configuration. How can the customer do this?
>
> - A. Create an AWS Config template from the old instance and launch a new instance from it
> - B. Create an EBS snapshot of the old instance
> - C. Install Aurora on EC2 and launch a new instance from it
> - D. Create an AMI from the old instance and launch a new instance from it

> [!תשובה]- תשובה
> התשובה: **D**. מ־instance קיים אפשר ליצור AMI משלכם (**My AMIs**), ולהקים ממנו instances זהים (ראה [[#36.1 בחירת AMI|36.1]]).
> - **B:** ‏snapshot שומר volume, אבל instance מקימים מ־AMI.
> - **A** ו־**C:** לא נכון.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q274 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> Which of the following acts as a virtual firewall at the Amazon EC2 instance level, controlling traffic for one or more instances?
>
> - A. Access keys
> - B. Virtual private gateways
> - C. Security groups
> - D. Access control lists (ACLs)

> [!תשובה]- תשובה
> התשובה: **C**. ‏security group הוא **אוסף חוקי firewall** ששולטים בתעבורה ל־instance, לפי פורט, פרוטוקול ומקור (ראה [[#36.8 Security group|36.8]]).
> - **A:** מפתחות גישה הם פרטי גישה ל־AWS, לא firewall.
> - **B** ו־**D:** לא נכון.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain2.json), שאלה q880 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> An application on an Amazon EC2 instance must write data to an Amazon S3 bucket securely, without long-term credentials. What should be used?
>
> - A. Amazon Cognito
> - B. AWS Shield
> - C. An IAM role
> - D. An IAM user access key

> [!תשובה]- תשובה
> התשובה: **C**. מצמידים ל־instance **IAM role** עם הרשאות ל־bucket, והאפליקציה שרצה עליו יכולה לגשת אליו (ראה [[#36.4 IAM role|36.4]]). ‏role נותן פרטי גישה **זמניים**.
> - **D:** מפתח גישה של user הוא בדיוק פרט גישה ארוך טווח.
> - **A** ו־**B:** לא נכון.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain2.json), שאלה q906 (בניסוח חופשי).
