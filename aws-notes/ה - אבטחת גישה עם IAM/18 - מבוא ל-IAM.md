---
publish: true
url: iam/18-introduction-to-iam
description: מה זה IAM, ההבדל בין אימות להרשאה, ארבעת אבני הבניין (users, groups, roles, policies), ואיך נכנסים ל-AWS - פרטי גישה, MFA, roles ופרטי גישה זמניים.
---
# חלק 18: מבוא ל־IAM

בכל פעם שאדם או אפליקציה מנסים לעשות משהו ב־AWS, נשאלות שתי שאלות: **מי אתה?** ו**מה מותר לך?** השירות שעונה עליהן נקרא **IAM**, והוא נלמד בשלושה פרקים:

- **הפרק הזה:** מי נכנס. הדמויות ב־IAM (users, groups, roles), ואיך כל אחת מוכיחה מי היא.
- **[[ה - אבטחת גישה עם IAM/19 - הרשאות עם IAM|פרק 19]]:** מה מותר. ההרשאות, ואיך AWS מחליטה לאשר או לדחות.
- **[[ה - אבטחת גישה עם IAM/20 - אבטחת חשבון AWS חדש|פרק 20]]:** בפועל. מה עושים בחשבון חדש כדי לאבטח אותו.

## 18.1 מה זה IAM

> [!הגדרה] AWS Identity and Access Management (IAM)
> שירות שקובע **מי** יכול להשתמש במשאבים שלכם ב־AWS, ו**מה** מותר לו לעשות איתם. מגדירים בו **בקרת גישה מדויקת** (fine-grained access control) לאנשים בודדים ולקבוצות.

מה מקבלים מ־IAM:

- **הכול במקום אחד.** ‏IAM משולב ברוב שירותי AWS, ולכן מגדירים את הגישה פעם אחת ב־Console, והיא חלה על כל סביבת ה־AWS.
- **גישה מדויקת.** קובעים לכל אדם ולכל אפליקציה אילו שירותים ומשאבים הם יכולים להשתמש בהם, ואילו פעולות מותרות להם.
- **פרטי גישה אישיים.** לפי שיטות העבודה המומלצות, לכל אחד יש פרטי גישה (security credentials) **משלו**, ולא משתפים אותם.
- **MFA.** שכבת הגנה שנייה בהתחברות ([[#18.6 אימות רב־שלבי (MFA)|18.6]]).
- **Federation.** אנשים שכבר מנוהלים במערכת זהות אחרת, כמו Microsoft Entra ID, ‏Google Workspace, ‏Microsoft Active Directory או ספרייה ארגונית אחרת, יכולים להיכנס ל־AWS בלי שיוצרים להם משתמש חדש.

> [!חשוב] ברירת המחדל: אין גישה
> למשתמש חדש אין **שום גישה** למשאבי AWS, עד שנותנים לו הרשאות **במפורש** ([[ה - אבטחת גישה עם IAM/19 - הרשאות עם IAM#19.1 מה זה policy ואיך היא נראית|19.1]]).

## 18.2 אימות מול הרשאה

IAM עונה על שתי שאלות, וכל בקשה ל־AWS עוברת אותן **לפי הסדר**: קודם אימות, ואז הרשאה.

> [!הגדרה] Authentication (אימות): מי אתה?
> בדיקה שהמבקש הוא באמת מי שהוא אומר. מוכיחים זהות עם **פרטי גישה** (credentials). המבקש יכול להיות **אדם או אפליקציה**, ו־IAM קורא לו **principal**.

> [!הגדרה] Authorization (הרשאה): מה מותר לך?
> אחרי שהזהות אומתה, IAM בודק את ה־**policies** שקשורות לבקשה, ומחליט **לאשר או לדחות** אותה.

> [!דוגמה] האנלוגיה של הבנק
> אתם לקוחות של בנק, ויש לכם כסף בחשבון עו"ש. אתם רוצים לשלם חשבון באינטרנט.
> - **אימות:** האם כל אחד יכול להיכנס לחשבון שלכם ולשלם מהכסף שלכם? **לא**. הבנק מבקש **שם משתמש וסיסמה** שרק אתם אמורים לדעת, ולפעמים גם **אימות דו־שלבי**: קוד שמגיע לטלפון.
> - **הרשאה:** נכנסתם בהצלחה. האם אתם יכולים לשלם מהכסף של **לקוח אחר**? **לא**, אין לכם הרשאה לחשבונות שלא שלכם. יש לכם הרשאה רק לכסף שבחשבון **שלכם**.
>
> גם בחשבון AWS צריך לדאוג לשני הדברים: שאף אחד לא ייכנס בשמכם, ושמי שנכנס יוכל לעשות רק את מה שמותר לו.

בהמשך הפרק נעסוק באימות: מי הדמויות, ואיך הן נכנסות. את ההרשאות נראה ב[[ה - אבטחת גישה עם IAM/19 - הרשאות עם IAM|פרק 19]].

## 18.3 Users, groups, roles ו־policies

ב־IAM יש ארבעה אבני בניין. שלושה מהם הם ה"מי" (users, groups, roles), והרביעי הוא ה"מה מותר" (policy).

| | מה זה | פרטי גישה |
| --- | --- | --- |
| **IAM user** | אדם או אפליקציה שעובדים עם AWS | **קבועים** (סיסמה, access keys). נשארים עד שמחליפים אותם בכוח (forced rotation) |
| **IAM group** | **אוסף של users**, כדי לתת אותן הרשאות לכמה משתמשים | **אין.** לא מתחברים עם קבוצה, היא רק מחלקת הרשאות לחברים שלה |
| **IAM role** | זהות כמו user, אבל **בלי פרטי גישה קבועים**. מי שמקבל אותה (assume a role) מקבל פרטי גישה **זמניים** | **זמניים**, לסשן אחד |
| **IAM policy** | **מסמך שמפרט הרשאות** במפורש. מצמידים אותו ל־user, ל־group, ל־role או לכל שילוב שלהם | זה לא זהות, אז אין |

איך משתמשים בהם:

- **גישה לטווח ארוך** (עובד קבוע): יוצרים **user**, ומשייכים אותו ל**group**.
- **גישה זמנית:** משתמשים ב־**role**. אדם או אפליקציה מקבלים אותו לזמן קצר.
- **הרשאות:** מצמידים את ה־policies ל**קבוצות**, ומשייכים אליהן את המשתמשים. משתמש שחבר בקבוצה **יורש** את ההרשאות שלה. אפשר גם להצמיד policy **ישירות למשתמש**, כדי להתאים לו את הגישה.

הקשר ל־18.2: ה־**אימות** נעשה דרך ה־user או ה־role, וה־**הרשאה** נעשית דרך ה־policy שמוצמדת אליהם.

## 18.4 איך נכנסים: שני סוגי פרטי גישה

כדי לעבוד עם AWS צריך להוכיח זהות עם **AWS credentials**. איזה סוג צריך תלוי ב**איך ניגשים**:

| איך ניגשים | פרטי הגישה |
| --- | --- |
| **Console access** (‏AWS Management Console) | **שם משתמש וסיסמה** |
| **Programmatic access** (‏CLI, ‏SDKs ו־APIs) | **AWS access key**: **access key ID** (למשל `AKIAIOSFODNN7EXAMPLE`) ו־**secret access key** |

user אחד יכול לקבל את שני הסוגים. לפעמים צריך גם מידע אבטחה נוסף, ולכן AWS ממליצה להוסיף **MFA** ([[#18.6 אימות רב־שלבי (MFA)|18.6]]).

> [!מלכודת] ה־secret access key מוצג פעם אחת בלבד
> כשיוצרים access key מקבלים **access key ID** ו־**secret access key**. זו **ההזדמנות היחידה** לראות את ה־secret (אפשר ללחוץ Download .csv), ואחר כך **אי אפשר לקבל אותו שוב**. לכן מורידים או מעתיקים אותו למקום בטוח. אותו דבר עם הסיסמה ל־Console, אם היא נוצרה אוטומטית.
>
> **לעולם לא שומרים** פרטי גישה במקום ציבורי, למשל בקוד שעולה ל־GitHub. אם חושדים שנחשפו: מתחברים כמשתמש שמורשה לנהל IAM, **מוחקים את ה־access key** הקיים, ויוצרים חדש.

## 18.5 איפה שומרים פרטי גישה: קובץ credentials ו־profiles

אחרי שמתקינים את ה־AWS CLI, מריצים **`aws configure`** כדי להגדיר את פרטי הגישה. ה־CLI שומר אותם בקובץ מקומי בשם `credentials`, בתיקייה `.aws` בתיקיית הבית:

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

למה קובץ כזה עדיף על פרטי גישה בתוך הקוד:

- פרטי הגישה נשמרים **מחוץ לפרויקטים**, אז לא סביר שתעשו להם commit בטעות ל־version control.
- מגדירים כמה profiles עם שמות **במקום אחד**.
- משתמשים **באותם** פרטי גישה בכמה פרויקטים.
- אפשר להפנות אליהם מ־SDKs וכלים אחרים.

ב־CLI בוחרים באיזה profile להשתמש. ב־SDK מפנים ל־profile מקובץ ההגדרות, או עם אפשרות ה־profile כשיוצרים client:

```python
import boto3
session = boto3.Session(profile_name='prod')
```

> [!לא-קריטי]- לא קריטי: גישה מתוך ה־IDE
> ל־AWS יש **toolkits** לסביבות פיתוח נפוצות (למשל AWS Toolkit for JetBrains), שמשלבים גישה למשאבי AWS בתוך ה־IDE. איך מעבירים את פרטי הגישה של IAM דרך ה־IDE מופיע בתיעוד של כל IDE וה־toolkit שלו.

## 18.6 אימות רב־שלבי (MFA)

סיסמה יכולה לדלוף. **MFA** מוסיף שכבה שנייה, כדי שסיסמה לבדה לא תספיק.

> [!הגדרה] Multi-factor authentication (MFA)
> שכבת הגנה נוספת **מעל שם המשתמש והסיסמה**. האימות דורש **שני גורמים או יותר**: משהו ש**אתם יודעים** (סיסמה), משהו ש**יש לכם** (מכשיר או token), או משהו ש**אתם** (טביעת אצבע).

ככה זה עובד בהתחברות ל־Console: מזינים שם משתמש וסיסמה (הגורם הראשון, מה שאתם **יודעים**), ואז קוד מהמכשיר (הגורם השני, מה **שיש לכם**). גם אם הסיסמה דלפה, בלי המכשיר אי אפשר להיכנס.

המכשיר יכול להיות **חומרה** או **וירטואלי**, כלומר אפליקציה בסמארטפון:

| סוג | דוגמאות |
| --- | --- |
| **אפליקציית MFA וירטואלית** | Google Authenticator, ‏Authy Authenticator |
| **U2F security key** | YubiKey |
| **MFA בחומרה** | key fob או display card של Gemalto |

מדליקים MFA ל־**root user** ולכל ה־**IAM users** ([[ה - אבטחת גישה עם IAM/20 - אבטחת חשבון AWS חדש#20.3 צעד 2: להפעיל MFA|20.3]]).

> [!לא-קריטי]- לא קריטי: MFA גם לגישה תכנותית (API)
> אפשר לאכוף MFA בתוך policy, כך שמשאבים מסוימים נגישים רק למי שעבר MFA. מי שניגש ב־API מבקש מ־**AWS STS** (נסביר ב־[[#18.7 IAM roles ופרטי גישה זמניים|18.7]]) פרטי גישה זמניים, ומעביר בבקשה את פרמטרי ה־MFA. עם פרטי הגישה הזמניים שעברו אימות MFA קוראים ל־APIs ולמשאבים המוגנים.

## 18.7 IAM roles ופרטי גישה זמניים

user הוא פתרון טוב לאדם שעובד קבוע בחשבון. אבל לפעמים צריך גישה **זמנית**, ובלי לשמור סודות: אפליקציה שרצה על שרת, גורם חיצוני, חשבון AWS אחר. בשביל זה יש roles.

> [!הגדרה] IAM role
> זהות שמצמידים לה policies, אבל **אין לה פרטי גישה לטווח ארוך** (סיסמה או access keys). אדם, אפליקציה או שירות **מקבלים אותה** (assume a role), ומקבלים **פרטי גישה זמניים** לסשן. ההרשאות שייכות ל־role ולא ל־user או ל־group.

> [!הגדרה] AWS Security Token Service (AWS STS)
> השירות ש**מנפיק פרטי גישה זמניים**. כשמקבלים role, הפעולה שנקראת היא `sts:AssumeRole`.

![[deck4-slide22.png|policy מוצמדת ל־role בחשבון 1. את ה־role מקבלים IAM user בחשבון 1, IAM user בחשבון 2 ו־EC2 instance, וכולם ניגשים דרכו ל־S3 bucket]]

בתרשים: policy מוצמדת ל־role בחשבון 1. את ה־role מקבלים IAM user באותו חשבון ו־IAM user בחשבון 2, ושניהם ניגשים דרכו ל־S3 bucket. גם EC2 instance מקבל את אותו role, והאפליקציה שרצה עליו ניגשת ל־bucket.

התכונות של role:

- נותן **פרטי גישה זמניים**.
- **לא משויך באופן ייחודי** לאדם אחד.
- **אדם, אפליקציה או שירות** יכולים לקבל אותו.
- משתמשים בו הרבה כדי **להאציל גישה** (delegate access).

> [!חשוב] מה קורה כשמקבלים תפקיד
> כשמשתמש מקבל תפקיד, **ההרשאות הקודמות שלו נשכחות זמנית**. AWS מחזירה **פרטי גישה זמניים**, שאיתם המשתמש או האפליקציה שולחים בקשות תכנותיות ל־AWS.

היתרונות של roles:

- **לא צריך לתת פרטי גישה לטווח ארוך** לכל ישות שצריכה גישה למשאב.
- **גישה לחשבונות חיצוניים.** מי שמקבל את התפקיד יכול להיות user, ‏group או role **מחשבון AWS אחר**, גם חשבון שלא שלכם. כך **לא צריך לנהל שמות משתמש וסיסמאות** לצד שלישי, ולא ליצור חשבונות לאנשים מחוץ לארגון. כשכבר לא רוצים שמישהו יגש, פשוט **משנים או מוחקים את התפקיד**.

> [!חשוב] שיטת העבודה המומלצת
> כשצריך לתת למשתמשים מהימנים **פרטי גישה זמניים** למשאבים, יוצרים **IAM role** ולא IAM user.

מתי משתמשים ב־role:

| מקרה | למה role |
| --- | --- |
| **אפליקציה שרצה על EC2** (או שירות חישוב אחר) | האפליקציה מקבלת את התפקיד בזמן ריצה, כך שלא צריך לשמור פרטי גישה לטווח ארוך **על השרת** |
| **גישה בין חשבונות** (cross-account) | IAM user בחשבון אחד צריך גישה זמנית למשאבים בחשבון AWS אחר |
| **Identity federation** | זהויות שאומתו במערכת **מחוץ ל־AWS** (ספק זהות ארגוני או web identity provider) צריכות לבצע משימות ב־AWS |
| **אפליקציות מובייל** | לא רוצים לשמור AWS credentials **בתוך האפליקציה**, שם קשה להחליף אותם ומשתמשים יכולים לחלץ אותם |

## 18.8 מי מתחבר למה: דוגמה מאפליקציה אחת

כשמפתחים אפליקציה, אימות קורה **בכמה מקומות שונים**. הדוגמה: אפליקציית תמונות למובייל, שבה משתמשים מצלמים תמונות ומעלים אותן ל־AWS.

| סוג האימות | מי מתחבר, ולאן |
| --- | --- |
| **AWS account authentication** | **אתם, המפתחים,** מתחברים לחשבון ה־AWS כדי לבנות את האפליקציה |
| **Application authentication** | **המשתמש** באפליקציה מתחבר **אל האפליקציה** שלכם |
| **Resource authentication** | כשהמשתמש מעלה תמונה, **האפליקציה** מתחברת לחשבון ה־AWS, לפני שהיא ניגשת ל־S3 שבו התמונות נשמרות |
| **Database authentication** | התמונה שהועלתה ל־S3 יכולה להפעיל **משימת backend** שמעדכנת מסד נתונים ב־Amazon RDS. המשימה הזו מתחברת למסד הנתונים |

שימו לב להבדל: IAM מיועד לאנשים ולאפליקציות שעובדים **עם AWS** (השורות 1 ו־3). את **המשתמשים של האפליקציה** עצמה (שורה 2) לא מנהלים ב־IAM, אלא עם **Amazon Cognito**, שנלמד ב[[ו - אפליקציות מאובטחות עם Cognito/21 - Amazon Cognito ומושגי בקרת גישה|פרקים 21–22]].

> [!לא-קריטי]- לא קריטי: מה משתמשים בו היום במקום IAM users
> בארגונים נוהגים היום **לא** ליצור IAM user עם פרטי גישה קבועים לכל עובד. במקום זה העובדים מתחברים עם ספק הזהות של הארגון דרך **AWS IAM Identity Center** (ששמו הקודם AWS SSO), ומקבלים פרטי גישה **זמניים** לחשבונות שמותר להם. זה אותו רעיון של federation מ־[[#18.1 מה זה IAM|18.1]]. השירות הזה לא נלמד בקורס, אבל כדאי להכיר את השם. גם עם הדרך הזאת ההרשאות עצמן נכתבות כ־policies של IAM, ולכן מה שלומדים כאן ממשיך להתאים.

> [!אמלק] אמל"ק
> - **IAM** קובע מי יכול לגשת למשאבי AWS ומה מותר לו. משולב ברוב השירותים, תומך ב־**federation** וב־**MFA**. כברירת מחדל **אין גישה**, עד שנותנים הרשאות במפורש.
> - **Authentication = מי** (הוכחת זהות עם credentials, והמבקש נקרא **principal**). **Authorization = מה** (‏IAM בודק policies ומאשר או דוחה). קודם אימות, ואז הרשאה.
> - **User** = אדם או אפליקציה, עם פרטי גישה **קבועים**. **Group** = אוסף users, בלי פרטי גישה משלו. **Role** = כמו user, אבל עם פרטי גישה **זמניים**. **Policy** = מסמך שמפרט הרשאות. **Best practice:** policies לקבוצות, ומשתמשים לקבוצות.
> - **Console** = שם משתמש וסיסמה. **Programmatic** (‏CLI, ‏SDK, ‏API) = **access key ID + secret access key**. ה־secret מוצג **פעם אחת**, ולא שומרים אותו בקוד או במקום ציבורי. ה־CLI שומר פרטי גישה ב־**`~/.aws/credentials`**, עם **profiles**.
> - **MFA** = שני גורמים או יותר (יודעים, יש לכם, אתם). מכשיר וירטואלי, U2F או חומרה.
> - **Role** נותן פרטי גישה זמניים מ־**AWS STS** (‏`sts:AssumeRole`), לא שייך לאדם אחד, ומשמש להאצלת גישה. מקרים: אפליקציה על EC2, גישה בין חשבונות, federation ואפליקציות מובייל.
> - IAM הוא למי שעובד **עם AWS**. משתמשי האפליקציה עצמה מנוהלים ב־**Cognito**.

## 18.9 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which of the following are types of AWS Identity and Access Management (IAM) identities? (Select TWO.)
>
> - A. AWS Resource Groups
> - B. IAM policies
> - C. IAM roles
> - D. IAM users
> - E. AWS Organizations

> [!תשובה]- תשובה
> התשובה: **C** ו־**D**. ‏user ו־role הם **זהויות**, ודרכם נעשה האימות (ראה [[#18.3 Users, groups, roles ו־policies|18.3]]). ‏user מייצג אדם או אפליקציה עם פרטי גישה קבועים, ו־role נותן פרטי גישה זמניים.
> - **B:** ‏policy היא **מסמך** שמפרט הרשאות ומצמידים לזהויות. היא לא זהות.
> - **E:** שירות לניהול של כמה חשבונות (ראה [[ב - כלכלת ענן וחיובים/08 - AWS Organizations#8.1 מה זה AWS Organizations|8.1]]).
> - **A:** כלי לארגון משאבים, לא זהות.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain2.json), שאלה q349 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> An organization has many technical employees who operate its AWS infrastructure.
>
> What does AWS provide to organize them into teams and give each team the right permissions?
>
> - A. IAM roles
> - B. IAM users
> - C. IAM user groups
> - D. AWS Organizations

> [!תשובה]- תשובה
> התשובה: **C**. ‏IAM group הוא אוסף של users, ודרכו נותנים **אותו סט של הרשאות** לכמה משתמשים. שיטת העבודה המומלצת: מצמידים policies לקבוצות, ומשייכים אליהן את המשתמשים (ראה [[#18.3 Users, groups, roles ו־policies|18.3]]).
> - **A:** ‏role נותן גישה **זמנית** למי שמקבל אותו. הוא לא מארגן צוותים.
> - **B:** ‏user הוא אדם אחד.
> - **D:** ‏Organizations מנהל **חשבונות**, לא עובדים בתוך חשבון (ראה [[ב - כלכלת ענן וחיובים/08 - AWS Organizations#8.1 מה זה AWS Organizations|8.1]]).
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain2.json), שאלה q011 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> How can a system administrator add an extra layer of sign-in security to a user's AWS Management Console?
>
> - A. Use Amazon Cloud Directory
> - B. Audit the IAM roles
> - C. Enable multi-factor authentication
> - D. Enable AWS CloudTrail

> [!תשובה]- תשובה
> התשובה: **C**. ‏MFA מוסיף גורם שני מעבר לשם משתמש וסיסמה: קוד מהמכשיר של המשתמש (ראה [[#18.6 אימות רב־שלבי (MFA)|18.6]]).
> - **D:** ‏CloudTrail **רושם** פעולות, אבל לא מגן על ההתחברות (ראה [[ה - אבטחת גישה עם IAM/20 - אבטחת חשבון AWS חדש#20.4 צעד 3: להשתמש ב־AWS CloudTrail|20.4]]).
> - **B:** ביקורת על roles לא מוסיפה שכבה להתחברות.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן CLF-C01](https://d1.awsstatic.com/training-and-certification/docs-cloud-practitioner/AWS-Certified-Cloud-Practitioner_Sample-Questions.pdf), שאלה 7 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> Software running on an EC2 instance needs access to several AWS services.
>
> How should access be set up so that no access key pair can be compromised?
>
> - A. Enable MFA on the root account
> - B. Assign an IAM role to the EC2 instance
> - C. Keep the access keys in comments in the code
> - D. Assign an IAM user to the EC2 instance

> [!תשובה]- תשובה
> התשובה: **B**. אפליקציה שרצה על EC2 **מקבלת את התפקיד** בזמן ריצה, ומקבלת **פרטי גישה זמניים**. כך לא שומרים על ה־instance פרטי גישה לטווח ארוך (ראה [[#18.7 IAM roles ופרטי גישה זמניים|18.7]]).
> - **D:** ל־IAM user יש פרטי גישה **קבועים**, ובדיוק אותם רוצים לא לשמור על השרת.
> - **C:** מפתחות בקוד הם הדרך הכי בטוחה לחשוף אותם.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM roles](https://jayendrapatil.com/aws-iam-role/), שאלה 1 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 5
> An application on EC2 uses the AWS SDK to call Amazon DynamoDB.
>
> Which approach follows security best practices?
>
> - A. Attach an IAM role with DynamoDB access to the EC2 instance
> - B. Create an IAM user with DynamoDB access and store its credentials in the application
> - C. Create an IAM role with EC2 access so the application can be deployed
> - D. Create an IAM user with DynamoDB and EC2 access and attach it to the application, so the root user is not used

> [!תשובה]- תשובה
> התשובה: **A**. מצמידים ל־instance **role** עם ההרשאות ל־DynamoDB, וה־SDK משתמש בפרטי הגישה הזמניים שלו (ראה [[#18.7 IAM roles ופרטי גישה זמניים|18.7]]).
> - **B** ו־**D:** פרטי גישה קבועים בתוך האפליקציה.
> - **C:** ה־role צריך הרשאה ל־**DynamoDB**, השירות שהאפליקציה קוראת לו.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM roles](https://jayendrapatil.com/aws-iam-role/), שאלה 11 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 6
> An application must use an IAM role to access Amazon S3.
>
> Which API call does the application make to use the role?
>
> - A. IAM:AccessRole
> - B. STS:GetSessionToken
> - C. IAM:GetRoleAccess
> - D. STS:AssumeRole

> [!תשובה]- תשובה
> התשובה: **D**. מי שמקבל תפקיד מקבל ממנו **פרטי גישה זמניים**, ואת אלה מנפיק **AWS STS** (ראה [[#18.7 IAM roles ופרטי גישה זמניים|18.7]]). הפעולה היא `sts:AssumeRole`, אותה פעולה שה־trust policy של execution role מתירה ל־Lambda (ראה [[ט - Serverless עם Lambda/32 - הפעלת פונקציות והרשאות#32.8 הרשאת גישה: execution role|32.8]]).
> - **A** ו־**C** לא קיימות.
> - **B** נותנת פרטי גישה זמניים **למשתמש עצמו**, לא לתפקיד.
>
> מקור: [שאלות לדוגמה של Whizlabs למבחן Developer Associate](https://www.whizlabs.com/blog/aws-developer-associate-exam-questions/), שאלה 16 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 7
> A third-party SaaS product needs to call EC2 APIs in a company's AWS account. Company policy requires least privilege, and the access must not be usable by any other third party.
>
> What should the company do?
>
> - A. Give the provider the account's access key and secret access key
> - B. Create an IAM user with a limited policy and give its new access keys to the provider
> - C. Create a cross-account IAM role with a limited policy that the provider's AWS account can assume
> - D. Create an IAM role for EC2 with a limited policy and give the provider its ARN to use when launching their own instances

> [!תשובה]- תשובה
> התשובה: **C**. role לגישה **בין חשבונות** מאפשר לחשבון AWS אחר לקבל את התפקיד, **בלי לנהל פרטי גישה** לצד שלישי. אם כבר לא רוצים שיגשו, משנים או מוחקים את התפקיד (ראה [[#18.7 IAM roles ופרטי גישה זמניים|18.7]]). ה־policy המוגבלת שומרת על **הרשאה מינימלית** (ראה [[ה - אבטחת גישה עם IAM/19 - הרשאות עם IAM#19.5 עקרון ההרשאה המינימלית|19.5]]).
> - **A** ו־**B** מוסרים פרטי גישה קבועים לגורם חיצוני.
> - **D:** ‏role ל־EC2 מיועד ל־instances בחשבון שלכם, לא לחשבון של ספק אחר.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM roles](https://jayendrapatil.com/aws-iam-role/), שאלה 10 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 8
> A developer is building a Node.js application that will run on a Linux server in the company's on-premises data center. The application uses the AWS SDK to access services such as Amazon S3 and Amazon DynamoDB.
>
> What is the MOST suitable way to give the application access?
>
> - A. Create an IAM role with the required permissions, and assign it to the on-premises server
> - B. Create an IAM user with programmatic access, and save its access keys in ~/.aws/credentials on the server
> - C. Create an IAM role, assign it to the on-premises server, and call STS AssumeRole whenever the application needs AWS
> - D. Create an IAM user, and save its user name and hashed password in ~/.aws/credentials on the server

> [!תשובה]- תשובה
> התשובה: **B**. השרת נמצא **מחוץ ל־AWS**, אז צריך פרטי גישה תכנותיים: **access key ID ו־secret access key** של IAM user (ראה [[#18.4 איך נכנסים: שני סוגי פרטי גישה|18.4]]). ה־SDK קורא אותם מקובץ ה־credentials, ‏`~/.aws/credentials` ב־Linux (ראה [[#18.5 איפה שומרים פרטי גישה: קובץ credentials ו־profiles|18.5]]).
> - **A** ו־**C:** את ה־role מקבלות אפליקציות שרצות על שירות חישוב **של AWS**, כמו EC2 (ראה [[#18.7 IAM roles ופרטי גישה זמניים|18.7]]). אי אפשר לשייך אותו כך לשרת on-premises.
> - **D:** שם משתמש וסיסמה הם פרטי הגישה ל־**Console**, לא לגישה תכנותית.
>
> מקור: [שאלות הדוגמה של Tutorials Dojo למבחן Developer Associate (DVA-C02)](https://tutorialsdojo.com/aws-certified-developer-associate-dva-c02-sample-exam-questions/), שאלה 1 (בניסוח חופשי).
