---
publish: true
url: iam/23-securing-a-new-account
description: root user מול IAM, ארבעת הצעדים לאבטחת חשבון חדש (הפסקת שימוש ב-root, MFA, CloudTrail, דוחות חיוב), סטטוס האבטחה ב-IAM Dashboard, ומעבדה 1.
---
# חלק 23: אבטחת חשבון AWS חדש

## 23.1 root user מול IAM

![[deck4-slide45.png]]

כשיוצרים חשבון AWS מתחילים עם זהות התחברות **אחת**, עם **גישה מלאה** לכל השירותים והמשאבים: ה־**AWS account root user**. מתחברים אליו עם **כתובת המייל והסיסמה** שבהן נוצר החשבון. ה־root user **שומר תמיד** את הגישה המלאה, ו**אי אפשר לשלוט** בהרשאות שלו.

> [!חשוב] שיטת העבודה המומלצת
> **לא משתמשים ב־root user אלא אם חייבים.** AWS ממליצה בחום לא להשתמש בפרטי הגישה שלו לעבודה יומיומית.

במקום זה יוצרים עם IAM משתמשים נוספים, ונותנים להם הרשאות לפי **עקרון ההרשאה המינימלית**:

- אם צריך הרשאות ניהול, יוצרים IAM user עם גישה מלאה ועובדים איתו. אם צריך לבטל או לשנות את ההרשאות, מוחקים או משנים את ה־policies שלו.
- אם כמה אנשים צריכים גישה, יוצרים **פרטי גישה ייחודיים לכל אחד**, וקובעים למה כל אחד ניגש. למשל, משתמשים עם גישת קריאה בלבד למי שצריך רק לקרוא.
- **לא משתפים** את אותם פרטי גישה בין כמה אנשים.

> [!למבחן] פעולות שרק ה־root user יכול לעשות
> - לעדכן את **הסיסמה של ה־root user**.
> - לשנות את **תוכנית ה־AWS Support**.
> - **לשחזר הרשאות** של IAM user.
> - לשנות **הגדרות חשבון** (למשל פרטי קשר, ‏Regions מותרים).

## 23.2 צעד 1: להפסיק להשתמש ב־root user

![[deck4-slide46.png]]

ל־root user יש גישה **בלתי מוגבלת** לכל המשאבים, ולכן מפסיקים להשתמש בו **כמה שיותר מהר**:

1. כשאתם מחוברים כ־root user, יוצרים **IAM user לעצמכם**, עם גישה ל־Console (עוד בלי הרשאות). שומרים את ה־access keys שלו אם צריך.
2. יוצרים **IAM group** (למשל FullAccess), מצמידים לו policies עם גישה מלאה לפחות לחלק מהשירותים שתשתמשו בהם, ומוסיפים אליו את המשתמש.
3. **משביתים ומוחקים** את ה־access keys של ה־root user, אם יש.
4. מפעילים **password policy** לכל המשתמשים. מעתיקים את **קישור ההתחברות** של IAM users מה־IAM Dashboard, ומתנתקים מה־root user.
5. נכנסים לקישור ומתחברים עם פרטי ה־IAM user החדש.
6. שומרים את פרטי הגישה של ה־root user **במקום מאובטח**.

## 23.3 צעד 2: להפעיל MFA

![[deck4-slide47.png]]

- דורשים MFA ל**root user** ול**כל ה־IAM users**.
- אפשר להשתמש ב־MFA גם כדי לשלוט בגישה ל־**APIs** של השירותים (גישה תכנותית).

אפשרויות לקבלת ה־MFA token:

| סוג | דוגמאות |
| --- | --- |
| **אפליקציות MFA וירטואליות** | Google Authenticator, ‏Authy Authenticator |
| **מכשירי U2F security key** | YubiKey |
| **MFA בחומרה** | key fob או display card של Gemalto |

## 23.4 צעד 3: להשתמש ב־AWS CloudTrail

> [!הגדרה] AWS CloudTrail
> שירות ש**רושם את כל בקשות ה־API** למשאבים בחשבון, בכל השירותים הנתמכים. כך הוא **עוקב אחרי פעילות המשתמשים** ומאפשר ביקורת תפעולית (operational auditing) על החשבון.

![[deck4-slide48.png]]

- **Event history בסיסי מופעל כברירת מחדל ובחינם** בכל חשבון, ומכיל את אירועי הניהול של **90 הימים האחרונים** (פעולות יצירה, שינוי ומחיקה).
- **לצפייה:** נכנסים ל־CloudTrail ב־Console, ובוחרים **Event history** כדי לראות, לסנן ולחפש אירועים מ־90 הימים האחרונים.
- **מעבר ל־90 יום, או התראות על אירועים מסוימים:** יוצרים **trail**. בדף ה־trails בוחרים Create trail, נותנים שם, מחילים על **כל ה־Regions**, ויוצרים **S3 bucket חדש** לשמירת הלוגים. מגדירים הגבלות גישה ל־bucket (למשל, רק מנהלים).

## 23.5 צעד 4: להפעיל דוח חיוב

![[deck4-slide49.png]]

- **דוחות חיוב** נותנים מידע על השימוש במשאבי AWS ועל העלויות המשוערות שלו.
- AWS שולחת את הדוחות ל־**S3 bucket** שאתם בוחרים, ומעדכנת אותם **לפחות פעם ביום**.
- ה־**AWS Cost and Usage Report** עוקב אחרי השימוש בחשבון ונותן חיובים משוערים, **לפי שעה או לפי יום** ([[ב - כלכלת ענן וחיובים/07 - ניהול חיובים ועלויות#7.3 ארבעת הכלים|ראינו אותו בנושא 2]]).

## 23.6 סטטוס האבטחה ב־IAM Dashboard

כשמתחברים כ־root user ונכנסים ל־**Dashboard** של IAM, יש פאנל **Security Status** עם חמש בדיקות. המטרה: **וי ירוק** ליד כל אחת.

![[deck4-slide51.png]]

בצילום רק בדיקה אחת מתוך חמש הושלמה (Delete your root access keys). חמש הבדיקות:

1. **Delete your root access keys**
2. **Activate MFA on your root account**
3. **Create individual IAM users**
4. **Use groups to assign permissions**
5. **Apply an IAM password policy**

יש גם **קישור התחברות** ייחודי (sign-in link) לחשבון, שאפשר לשלוח למשתמשים אחרי שיוצרים אותם. עם **Customize** אפשר לשנות את השם בקישור, כדי שלא יציג את מספר החשבון.

![[deck4-slide63.png]]

> [!לא-קריטי]- המעבר המלא במסך, צעד אחר צעד
> **הפעלת MFA ל־root user** (לפני שיוצרים IAM users):
> 1. בוחרים Activate MFA on your root account, ואז Manage MFA.
> 2. בוחרים Assign MFA device. יש שלוש אפשרויות: Virtual MFA device, ‏U2F security key, ‏Other hardware MFA device. בהדגמה בוחרים **Virtual MFA device**.
> 3. מורידים אפליקציה (כמו Google Authenticator), ובוחרים Show QR code.
> 4. באפליקציה בוחרים `+`, סורקים את הברקוד ומזינים את קוד האימות הראשון. מחכים לקוד השני ומזינים גם אותו.
> 5. בוחרים Assign MFA, ‏Finish, ומרעננים. ב־Security Status מופיע וי ירוק.
>
> **יצירת IAM user** (כל משתמש מקבל login משלו, כדי שלא יתחבר כ־root או עם פרטי גישה של מישהו אחר):
> 1. בוחרים Create individual IAM users → Manage Users → **Add user**, ונותנים שם (**בלי רווחים**).
> 2. בוחרים **Access type** (אפשר אחד או שניהם):
>    - **Programmatic access:** גישה מה־CLI. נוצר **access key פעם אחת**, וחייבים לשמור אותו.
>    - **AWS Management Console access:** התחברות ל־Console. בוחרים סיסמה שנוצרת אוטומטית או סיסמה מותאמת.
> 3. בוחרים Next: Permissions. יש שלוש דרכים לתת הרשאות: **Add user to group**, ‏**Copy permissions from existing user**, ‏**Attach existing policies directly**. בוחרים Add user to group ואז Create group.
> 4. נותנים שם לקבוצה (בדוגמה Administrators, עם ה־policy ‏AdministratorAccess) ובוחרים Create group.
> 5. Next: Review ואז Create user.
>
> **Password policy:** סט של כללים שקובע **איזה סוג סיסמה** IAM user יכול להגדיר. בוחרים את הכללים ו־Apply password policy.

> [!מלכודת] הסוד מוצג פעם אחת בלבד
> כשיוצרים משתמש (עם שני סוגי הגישה), נוצרים: **access key ID** ו־**secret access key** (לחתימה על קריאות API מה־CLI וה־SDKs), ו**סיסמה** ל־Console. זו **ההזדמנות היחידה** להוריד אותם (Download .csv). **אי אפשר לקבל שוב את ה־secret access key** אחרי המסך הזה, אז מורידים או לפחות מעתיקים אותו למקום בטוח.
>
> **לעולם לא שומרים** את פרטי הגישה במקום ציבורי (למשל בקוד שעולה ל־GitHub). אם חושדים שנחשפו, מתחברים כמשתמש עם הרשאות ניהול IAM, **מוחקים את ה־access key** הקיים, ואפשר ליצור חדש.

## 23.7 סיכום: שיטות העבודה המומלצות

![[deck4-slide64.png]]

> [!למבחן] איך מאבטחים חשבון AWS
> - **מאבטחים התחברויות** עם MFA.
> - **מוחקים** את ה־access keys של ה־root user.
> - **יוצרים IAM users** נפרדים, ונותנים הרשאות לפי **עקרון ההרשאה המינימלית**.
> - **משתמשים בקבוצות** כדי לתת הרשאות למשתמשים.
> - **מגדירים password policy** חזקה.
> - **מאצילים עם roles** במקום לשתף פרטי גישה.
> - **מנטרים** את הפעילות בחשבון עם **AWS CloudTrail**.

> [!מעבדה]- מעבדה 1: מבוא ל־AWS IAM
> ![[deck4-slide67.png]]
>
> במעבדה (כ־40 דקות):
> 1. חוקרים את ה־users וה־groups שנוצרו מראש, ובודקים את ה־policies של הקבוצות.
> 2. מוסיפים משתמשים לקבוצות עם יכולות מסוימות, לפי תרחיש מהעולם האמיתי.
> 3. מוצאים את ה־URL להתחברות של IAM, מתחברים ובודקים את ההשפעה של ה־policies על הגישה למשאבים.
>
> בתוצר הסופי יש שלושה משתמשים ושלוש קבוצות: **S3-Support** (‏IAM managed policy עם קריאה בלבד ל־S3, ‏user-1), ‏**EC2-Support** (קריאה בלבד ל־EC2, ‏user-2), ו־**EC2-Admin** (‏IAM inline policy שמאפשרת לראות, להפעיל ולעצור EC2, ‏user-3).

> [!אמלק] אמל"ק
> - ל־**root user** יש גישה מלאה שאי אפשר להגביל. משתמשים בו רק למשימות שרק הוא יכול: שינוי סיסמת root, שינוי תוכנית Support, שחזור הרשאות של IAM user, ושינוי הגדרות חשבון.
> - **ארבעה צעדים לחשבון חדש:** (1) להפסיק להשתמש ב־root (IAM user וקבוצה, מחיקת root access keys, ‏password policy), ‏(2) **MFA**, ‏(3) **CloudTrail** (‏90 יום בחינם, trail ליותר), ‏(4) **דוח חיוב** (‏Cost and Usage Report ל־S3).
> - ב־**IAM Dashboard** יש חמש בדיקות Security Status, והמטרה היא שכולן יהיו ירוקות.
> - ה־**secret access key** מוצג **פעם אחת**. לא שומרים אותו בקוד או במקום ציבורי.

## 23.8 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which service can identify the user who made the API call when an Amazon EC2 instance was terminated?
>
> - A. AWS Trusted Advisor
> - B. AWS CloudTrail
> - C. AWS X-Ray
> - D. AWS IAM

> [!תשובה]- תשובה
> התשובה: **B**. ‏CloudTrail **רושם את כל בקשות ה־API** בחשבון, כולל מי ביצע אותן ([[#23.4 צעד 3: להשתמש ב־AWS CloudTrail|23.4]]).
> - **C:** ‏X-Ray עוקב אחרי בקשות **בתוך אפליקציה** ([[י - Serverless עם Lambda/43 - ניטור ודיבוג#43.4 AWS X-Ray|43.4]]).
> - **A** נותן המלצות, ו־**D** מנהל זהויות והרשאות, אבל לא רושם מי עשה מה.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן CLF-C01](https://d1.awsstatic.com/training-and-certification/docs-cloud-practitioner/AWS-Certified-Cloud-Practitioner_Sample-Questions.pdf), שאלה 8 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Which of the following is NOT a best practice for managing AWS access credentials?
>
> - A. Enable MFA for privileged users
> - B. Create individual IAM users
> - C. Rotate access credentials regularly
> - D. Create an access key and secret access key for the root user

> [!תשובה]- תשובה
> התשובה: **D**. ההמלצה היא הפוכה: **להשבית ולמחוק** את ה־access keys של ה־root user ([[#23.2 צעד 1: להפסיק להשתמש ב־root user|23.2]]). זו גם הבדיקה הראשונה ב־Security Status ([[#23.6 סטטוס האבטחה ב־IAM Dashboard|23.6]]).
> - **A** ו־**B** הן שיטות מומלצות מהחלק הזה ([[#23.3 צעד 2: להפעיל MFA|23.3]]).
> - **C:** החלפה קבועה של פרטי גישה היא שיטה מומלצת נוספת.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM best practices](https://jayendrapatil.com/aws-iam-best-practices/), שאלה 4 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> A CTO is worried about the security of the company's AWS account.
>
> What is the best way to prevent attackers from taking over the account?
>
> - A. Use a short but complex password on the root account and on all administrators
> - B. Use an IAM geo-lock that allows sign-in only from one city
> - C. Use MFA on all users and accounts, especially on the root account
> - D. Do not write down or remember the root password after the account is created

> [!תשובה]- תשובה
> התשובה: **C**. דורשים MFA ל**root user** ול**כל ה־IAM users** ([[#23.3 צעד 2: להפעיל MFA|23.3]]). גם אם הסיסמה דלפה, בלי הגורם השני אי אפשר להתחבר.
> - **A:** סיסמה **קצרה** היא חולשה, גם אם היא מורכבת.
> - **B:** אין ב־IAM תכונה כזו.
> - **D:** פרטי הגישה של ה־root user נשמרים **במקום מאובטח**, לא נשכחים.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על IAM best practices](https://jayendrapatil.com/aws-iam-best-practices/), שאלה 5 (בניסוח חופשי).
