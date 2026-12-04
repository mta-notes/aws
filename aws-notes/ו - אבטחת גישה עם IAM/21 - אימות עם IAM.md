---
publish: true
url: iam/21-authenticating-with-iam
description: תרחישי אימות, שני סוגי פרטי הגישה, MFA, IAM roles ופרטי גישה זמניים, וקובץ ה-credentials עם profiles.
---
# חלק 21: אימות עם IAM

## 21.1 תרחישי אימות

כשמפתחים אפליקציות, יש **כמה רגעים שונים** שבהם אנשים או אפליקציות צריכים לעבור אימות.

![[deck4-slide19.png]]

> [!דוגמה] לדוגמה: אפליקציית תמונות למובייל
> משתמשים מצלמים תמונות במכשיר ומעלים אותן ל־AWS. יש ארבעה סוגי אימות:
> 1. **AWS account authentication:** אתם, המפתחים, משתמשים בפרטי הגישה שלכם כדי להתאמת מול חשבון ה־AWS, ואז בונים את האפליקציה.
> 2. **Application authentication:** משתמש באפליקציה צריך **להתחבר אליה**, כלומר להתאמת מול האפליקציה שלכם.
> 3. **Resource authentication:** כשהמשתמש מעלה תמונה, **האפליקציה** צריכה להתאמת מול חשבון ה־AWS, לפני שהחשבון מאפשר לה לגשת לשירות (כמו S3) שבו נשמרות התמונות.
> 4. **Database authentication:** התמונה שהועלתה ל־S3 יכולה להפעיל **משימת backend** שמעדכנת מסד נתונים ב־Amazon RDS עם רשומה על התמונה. המשימה הזו צריכה להתאמת מול מסד הנתונים.

## 21.2 שני סוגי פרטי גישה

כדי לעבוד עם שירותים מה־Console, מה־CLI או מה־SDKs צריך **להתאמת** עם **AWS credentials**. איזה סוג משתמשים בו תלוי ב**איך ניגשים** ל־AWS:

![[deck4-slide20.png]]

| גישה | פרטי גישה |
| --- | --- |
| **Console access** (‏AWS Management Console) | **שם משתמש וסיסמה** |
| **Programmatic access** (‏CLI, ‏SDKs ו־APIs) | **AWS access key**: שילוב של **access key ID** (למשל `AKIAIOSFODNN7EXAMPLE`) ו־**secret access key** |

לפעמים צריך גם מידע אבטחה נוסף. למשל, AWS ממליצה להשתמש ב־**MFA** כדי לשפר את אבטחת החשבון.

## 21.3 Multi-factor authentication (MFA)

> [!הגדרה] Multi-factor authentication (MFA)
> שכבת הגנה נוספת **מעל שם המשתמש והסיסמה**. האימות דורש **שני גורמים או יותר**: משהו **שאתם יודעים** (סיסמה), משהו **שיש לכם** (token קריפטוגרפי), או משהו **שאתם** (טביעת אצבע).

![[deck4-slide21.png]]

- **משתמשי Console:** מתבקשים לשם משתמש וסיסמה (הגורם הראשון, מה שהם **יודעים**), ואז לתשובה ממכשיר ה־MFA שלהם (הגורם השני, מה **שיש להם**). דוגמאות למכשירים: YubiKey ומכשירים של Gemalto. המכשיר יכול להיות **חומרה** או **וירטואלי**.
- **משתמשי API:** אפשר לאכוף MFA עם הגבלות MFA ב־IAM policies. כדי לגשת ל־APIs ולמשאבים שמוגנים כך, מבקשים **פרטי גישה זמניים** ומעבירים פרמטרים של MFA בבקשה ל־**AWS STS**. עם פרטי גישה זמניים שעברו אימות MFA קוראים ל־APIs ולמשאבים המוגנים.

> [!הגדרה] AWS Security Token Service (AWS STS)
> השירות ש**מנפיק פרטי גישה זמניים**.

## 21.4 IAM roles ופרטי גישה זמניים

> [!הגדרה] IAM role (שוב)
> מגדיר סט של הרשאות לגישה למשאבים שמשתמש או שירות צריכים. ההרשאות **לא מוצמדות** ל־IAM user או group, אלא **לתפקיד**, והמשתמש או השירות **מקבלים** (assume) אותו.

![[deck4-slide22.png]]

התכונות של IAM role:

- נותן **פרטי גישה זמניים**.
- **לא משויך באופן ייחודי** לאדם אחד.
- **אדם, אפליקציה או שירות** יכולים לקבל אותו.
- משתמשים בו הרבה כדי **להאציל גישה** (delegate access).

> [!חשוב] מה קורה כשמקבלים תפקיד
> כשמשתמש מקבל תפקיד, **ההרשאות הקודמות שלו נשכחות זמנית**. AWS מחזירה **פרטי גישה זמניים**, שאיתם המשתמש או האפליקציה שולחים בקשות תכנותיות ל־AWS.

היתרונות של roles:

- **לא צריך לתת פרטי גישה לטווח ארוך** לכל ישות שצריכה גישה למשאב.
- **גישה לחשבונות חיצוניים:** מי שמקבל את התפקיד יכול להיות IAM user, ‏group או role **מחשבון AWS אחר**, גם חשבון שלא שלכם. כך **לא צריך לנהל שמות משתמש וסיסמאות** לצד שלישי, ולא ליצור חשבונות לאנשים מחוץ לארגון. כשכבר לא רוצים שמישהו יגש, פשוט **משנים או מוחקים את התפקיד**.

> [!חשוב] שיטת העבודה המומלצת
> כשצריך לתת למשתמשים מהימנים **פרטי גישה זמניים** למשאבים, יוצרים **IAM role** עם פרטי גישה זמניים, ולא IAM user.

מקרי שימוש נפוצים לפרטי גישה זמניים:

| מקרה | למה role |
| --- | --- |
| **אפליקציה שרצה על EC2** (או שירות חישוב אחר) | אפליקציות או שירותים מקבלים את התפקיד באופן תכנותי בזמן ריצה, כך שלא צריך לשמור פרטי גישה לטווח ארוך **מקומית** |
| **גישה בין חשבונות** (cross-account) | IAM user בחשבון אחד צריך גישה זמנית למשאבים בחשבון AWS אחר |
| **Identity federation** | זהויות שאומתו במערכת **מחוץ ל־AWS** (ספק זהות ארגוני או web identity provider) צריכות לבצע משימות ב־AWS |
| **אפליקציות מובייל** | לא רוצים לשמור AWS credentials **בתוך האפליקציה**, שם קשה להחליף אותם ומשתמשים יכולים לחלץ אותם |

בתרשים: policy מוצמדת ל־role בחשבון 1. את ה־role מקבלים IAM user באותו חשבון ו־IAM user בחשבון 2, ושניהם ניגשים דרכו ל־S3 bucket. גם EC2 instance מקבל את אותו role, והאפליקציה שרצה עליו ניגשת ל־bucket.

## 21.5 גישה מה־IDE

![[deck4-slide24.png]]

ל־AWS יש **toolkits** לסביבות פיתוח נפוצות (למשל AWS Toolkit for JetBrains), שמשלבים גישה למשאבי AWS בתוך ה־IDE. איך מעבירים את פרטי הגישה של IAM דרך ה־IDE מופיע בתיעוד של כל IDE וה־toolkit שלו.

## 21.6 קובץ ה־credentials ו־profiles

אחרי שמתקינים את ה־AWS CLI, מריצים **`aws configure`** כדי להגדיר את פרטי הגישה. ה־CLI שומר אותם בקובץ מקומי בשם `credentials`, בתיקייה `.aws` בתיקיית הבית:

![[deck4-slide25.png]]

- **Linux, ‏macOS או Unix:** `~/.aws/credentials`
- **Windows:** `C:\Users\USERNAME\.aws\credentials`

```ini
[default]
aws_access_key_id = ACCESS_KEY_ID
aws_secret_access_key = SECRET_ACCESS_KEY_ID

[prod]
aws_access_key_id = ACCESS_KEY_ID
aws_secret_access_key = SECRET_ACCESS_KEY_ID
```

> [!הגדרה] Profile
> סט של פרטי גישה **עם שם** בקובץ ה־credentials. בדוגמה יש שני profiles: ‏`default` ו־`prod` (‏production).

היתרונות של קובץ credentials:

- פרטי הגישה נשמרים **מחוץ לפרויקטים**, אז לא סביר שתעשו להם commit בטעות ל־version control.
- מגדירים כמה profiles עם שמות **במקום אחד**.
- משתמשים **באותם** פרטי גישה בכמה פרויקטים.
- אפשר להפנות אליהם מ־SDKs וכלים אחרים.

ב־CLI אפשר לבחור באיזה profile להשתמש ולעבור בין profiles. ב־SDK מפנים ל־profile מקובץ הגדרות, או עם אפשרות ה־profile כשיוצרים client:

```python
import boto3
session = boto3.Session(profile_name='prod')
```

> [!אמלק] אמל"ק
> - יש **ארבעה סוגי אימות** באפליקציה: מול חשבון AWS, מול האפליקציה, מול משאב (האפליקציה מול S3), ומול מסד נתונים.
> - **Console** = שם משתמש וסיסמה. **Programmatic** (‏CLI, ‏SDK, ‏API) = **access key ID + secret access key**.
> - **MFA** = שני גורמים או יותר (יודעים, יש לכם, אתם). ל־API צריך פרטי גישה זמניים מ־**AWS STS**.
> - **IAM role** נותן **פרטי גישה זמניים**, לא שייך לאדם אחד, ומשמש להאצלת גישה. מקרים: אפליקציה על EC2, גישה בין חשבונות, federation ואפליקציות מובייל.
> - **לא שומרים credentials בקוד** או במקום ציבורי. משתמשים בקובץ **`~/.aws/credentials`** עם **profiles**.

## 21.7 שאלות לתרגול

> [!שאלה|ltr] Question 1
> How can a system administrator add an extra layer of sign-in security to a user's AWS Management Console?
>
> - A. Use Amazon Cloud Directory
> - B. Audit the IAM roles
> - C. Enable multi-factor authentication
> - D. Enable AWS CloudTrail

> [!תשובה]- תשובה
> התשובה: **C**. ‏MFA מוסיף גורם שני מעבר לשם משתמש וסיסמה: קוד מהמכשיר של המשתמש (ראה [[#21.3 Multi-factor authentication (MFA)|21.3]]).
> - **D:** ‏CloudTrail **רושם** פעולות, אבל לא מגן על ההתחברות (ראה [[ו - אבטחת גישה עם IAM/23 - אבטחת חשבון AWS חדש#23.4 צעד 3: להשתמש ב־AWS CloudTrail|23.4]]).
> - **B:** ביקורת על roles לא מוסיפה שכבה להתחברות.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן CLF-C01](https://d1.awsstatic.com/training-and-certification/docs-cloud-practitioner/AWS-Certified-Cloud-Practitioner_Sample-Questions.pdf), שאלה 7 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Software running on an EC2 instance needs access to several AWS services.
>
> How should access be set up so that no access key pair can be compromised?
>
> - A. Enable MFA on the root account
> - B. Assign an IAM role to the EC2 instance
> - C. Keep the access keys in comments in the code
> - D. Assign an IAM user to the EC2 instance

> [!תשובה]- תשובה
> התשובה: **B**. אפליקציה שרצה על EC2 **מקבלת את התפקיד** בזמן ריצה, ומקבלת **פרטי גישה זמניים**. כך לא שומרים על ה־instance פרטי גישה לטווח ארוך (ראה [[#21.4 IAM roles ופרטי גישה זמניים|21.4]]).
> - **D:** ל־IAM user יש פרטי גישה **קבועים**, ובדיוק אותם רוצים לא לשמור על השרת.
> - **C:** מפתחות בקוד הם הדרך הכי בטוחה לחשוף אותם.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM roles](https://jayendrapatil.com/aws-iam-role/), שאלה 1 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> An application on EC2 uses the AWS SDK to call Amazon DynamoDB.
>
> Which approach follows security best practices?
>
> - A. Attach an IAM role with DynamoDB access to the EC2 instance
> - B. Create an IAM user with DynamoDB access and store its credentials in the application
> - C. Create an IAM role with EC2 access so the application can be deployed
> - D. Create an IAM user with DynamoDB and EC2 access and attach it to the application, so the root user is not used

> [!תשובה]- תשובה
> התשובה: **A**. מצמידים ל־instance **role** עם ההרשאות ל־DynamoDB, וה־SDK משתמש בפרטי הגישה הזמניים שלו (ראה [[#21.4 IAM roles ופרטי גישה זמניים|21.4]]).
> - **B** ו־**D:** פרטי גישה קבועים בתוך האפליקציה.
> - **C:** ה־role צריך הרשאה ל־**DynamoDB**, השירות שהאפליקציה קוראת לו.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM roles](https://jayendrapatil.com/aws-iam-role/), שאלה 11 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> An application must use an IAM role to access Amazon S3.
>
> Which API call does the application make to use the role?
>
> - A. IAM:AccessRole
> - B. STS:GetSessionToken
> - C. IAM:GetRoleAccess
> - D. STS:AssumeRole

> [!תשובה]- תשובה
> התשובה: **D**. מי שמקבל תפקיד מקבל ממנו **פרטי גישה זמניים** (ראה [[#21.4 IAM roles ופרטי גישה זמניים|21.4]]), ואת אלה מנפיק **AWS STS** (ראה [[#21.3 Multi-factor authentication (MFA)|21.3]]). הפעולה היא `sts:AssumeRole`, אותה פעולה שה־trust policy של execution role מתירה ל־Lambda (ראה [[י - Serverless עם Lambda/40 - הרשאות ל-Lambda#40.4 דוגמה ל־execution role|40.4]]).
> - **A** ו־**C** לא קיימות.
> - **B** נותנת פרטי גישה זמניים **למשתמש עצמו**, לא לתפקיד.
>
> מקור: [שאלות לדוגמה של Whizlabs למבחן Developer Associate](https://www.whizlabs.com/blog/aws-developer-associate-exam-questions/), שאלה 16 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 5
> A third-party SaaS product needs to call EC2 APIs in a company's AWS account. Company policy requires least privilege, and the access must not be usable by any other third party.
>
> What should the company do?
>
> - A. Give the provider the account's access key and secret access key
> - B. Create an IAM user with a limited policy and give its new access keys to the provider
> - C. Create a cross-account IAM role with a limited policy that the provider's AWS account can assume
> - D. Create an IAM role for EC2 with a limited policy and give the provider its ARN to use when launching their own instances

> [!תשובה]- תשובה
> התשובה: **C**. role לגישה **בין חשבונות** מאפשר לחשבון AWS אחר לקבל את התפקיד, **בלי לנהל פרטי גישה** לצד שלישי. אם כבר לא רוצים שיגשו, משנים או מוחקים את התפקיד (ראה [[#21.4 IAM roles ופרטי גישה זמניים|21.4]]). ה־policy המוגבלת שומרת על **הרשאה מינימלית** (ראה [[ו - אבטחת גישה עם IAM/22 - הרשאות עם IAM#22.4 עקרון ההרשאה המינימלית|22.4]]).
> - **A** ו־**B** מוסרים פרטי גישה קבועים לגורם חיצוני.
> - **D:** ‏role ל־EC2 מיועד ל־instances בחשבון שלכם, לא לחשבון של ספק אחר.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM roles](https://jayendrapatil.com/aws-iam-role/), שאלה 10 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 6
> A developer is building a Node.js application that will run on a Linux server in the company's on-premises data center. The application uses the AWS SDK to access services such as Amazon S3 and Amazon DynamoDB.
>
> What is the MOST suitable way to give the application access?
>
> - A. Create an IAM role with the required permissions, and assign it to the on-premises server
> - B. Create an IAM user with programmatic access, and save its access keys in ~/.aws/credentials on the server
> - C. Create an IAM role, assign it to the on-premises server, and call STS AssumeRole whenever the application needs AWS
> - D. Create an IAM user, and save its user name and hashed password in ~/.aws/credentials on the server

> [!תשובה]- תשובה
> התשובה: **B**. השרת נמצא **מחוץ ל־AWS**, אז צריך פרטי גישה תכנותיים: **access key ID ו־secret access key** של IAM user (ראה [[#21.2 שני סוגי פרטי גישה|21.2]]). ה־SDK קורא אותם מקובץ ה־credentials, ‏`~/.aws/credentials` ב־Linux (ראה [[#21.6 קובץ ה־credentials ו־profiles|21.6]]).
> - **A** ו־**C:** את ה־role מקבלים אפליקציות שרצות על שירות חישוב **של AWS**, כמו EC2 (ראה [[#21.4 IAM roles ופרטי גישה זמניים|21.4]]). אי אפשר לשייך אותו כך לשרת on-premises.
> - **D:** שם משתמש וסיסמה הם פרטי הגישה ל־**Console**, לא לגישה תכנותית.
>
> מקור: [שאלות הדוגמה של Tutorials Dojo למבחן Developer Associate (DVA-C02)](https://tutorialsdojo.com/aws-certified-developer-associate-dva-c02-sample-exam-questions/), שאלה 1 (בניסוח חופשי).
