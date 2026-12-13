---
publish: true
url: iam/19-aws-organizations
description: " ניהול מרכזי של כמה חשבונות AWS: המבנה של root, OU וחשבונות, מדיניות SCP ו-Consolidated Billing."
---
# חלק 19: AWS Organizations

עד עכשיו עבדנו בתוך חשבון AWS אחד: ב־IAM קבענו מי נכנס ומה מותר לו. הפרק הזה עולה שלב אחד למעלה, לרמה של **החשבונות** עצמם.

לחברה גדולה יש הרבה חשבונות AWS, ו־AWS Organizations מאפשר לנהל את כולם ממקום אחד.

מה בעיקר צריך לזכור:

- המבנה הוא עץ: **root** למעלה, **OUs** (כמו תיקיות) באמצע, ו**חשבונות** בקצוות.
- כלל שמוצמד למקום בעץ חל על כל מה שמתחתיו.
- **SCP** מגביל מה מותר לעשות בחשבונות.
- **Consolidated billing** נותן תשלום אחד לכולם.

## 19.1 מה זה AWS Organizations

לארגון גדול יש בדרך כלל **הרבה חשבונות AWS**, למשל חשבון לכל צוות או מחלקה. קשה להגדיר הרשאות ולשלם בכל חשבון בנפרד.

> [!הגדרה] AWS Organizations
> שירות **חינמי** לניהול חשבונות, שמאפשר לאחד כמה חשבונות AWS ל**ארגון** (organization) אחד, שאתם יוצרים ומנהלים באופן מרכזי.

השירות מנהל את החשבונות ואת התשלום עליהם יחד. זה עוזר לארגון לשמור על התקציב, על האבטחה ועל החוקים והתקנות שהוא חייב לקיים (compliance). היתרונות העיקריים:

- כותבים כללי גישה (מדיניות) **במקום אחד**, והם חלים על כמה חשבונות.
- שולטים באילו שירותי AWS מותר להשתמש.
- יצירה וניהול של חשבונות באופן **אוטומטי**.
- **חיוב מאוחד** (consolidated billing) לכל החשבונות.

## 19.2 המבנה: root, OU וחשבונות

![[deck1-slide65.png]]

הארגון בנוי כמו **עץ הפוך**: השורש למעלה, והענפים יורדים למטה. אפשר לדמיין תיקיות במחשב.

- **Root:** השורש, בראש העץ. הוא מייצג את הארגון כולו.
- **Organizational Unit (OU):** כמו תיקייה ששמים בה חשבונות, בתוך ה־root. אפשר לשים OU בתוך OU, וכך נוצרות רמות (היררכיה). אלה ה"ענפים" של העץ.
- **Account:** חשבון AWS רגיל שמכיל את המשאבים שלכם. החשבונות הם ה"עלים" של העץ.

בדוגמה בתרשים יש ארגון עם שבעה חשבונות, שמאורגנים בארבעה OUs.

כש**מצמידים מדיניות (policy)** למקום מסוים בעץ, היא **זורמת למטה** וחלה על כל ה־OUs והחשבונות שמתחתיו. אפשר גם להצמיד מדיניות ישירות לחשבון אחד, ואז היא חלה רק עליו.

מדיניות כזאת נקראת **SCP**:

> [!הגדרה] Service Control Policy (SCP)
> מדיניות של Organizations שקובעת **מה מותר לכל היותר** בחשבון. היא לא נותנת הרשאות בעצמה, אלא שמה גבול.

למשל, מצמידים ל־OU של הסטודנטים SCP שאוסר להשתמש בשירות מסוים, והוא חל על כל החשבונות שב־OU הזה. גם מי שיש לו הרשאה מלאה בחשבון לא יוכל להשתמש בשירות. את ההרשאות עצמן, לאנשים ולתוכנות, נותנים עם IAM, כמו שלמדנו [[ה - אבטחת גישה עם IAM/18 - הרשאות עם IAM#18.1 מה זה policy ואיך היא נראית|בפרק 18.1]]. איך ה־SCP ו־IAM עובדים יחד ראינו ב־[[ה - אבטחת גישה עם IAM/18 - הרשאות עם IAM#18.4 הרשאות ו־Organizations: שתי שכבות|18.4]].

ל־OU יש **הורה אחד בלבד**, וכל חשבון יכול להיות חבר ב**OU אחד בדיוק**.

> [!tip] בפועל: גם בפרויקט קטן פותחים Organization
> היום גם בפרויקטים קטנים, עם מעט אנשים, נהוג לפתוח Organization רק כדי שיהיה אפשר **לפתוח חשבונות נוספים**, ולא לעבוד בחשבון ה־root עצמו. פותחים חשבונות מתחתיו (אחד לפיתוח, אחד לייצור, אחד לכל צוות) ומצמידים להם **הגבלות**.
>
> הגבלות הן לא דבר רע, אנחנו דווקא **אוהבים** אותן. מי שלא אמור להיות לו גישה למחוק דברים, לא יוכל למחוק, ולכן גם לא יעשה נזק. מי שלא יכול להפעיל שירותים יקרים, לא יפתיע אותנו בחשבונית גבוהה בסוף החודש...

## 19.3 היתרונות של Organizations

- **חוסך עבודה ידנית.** מגדירים כלל פעם אחת, והוא חל לבד על כל מה שמתחתיו, בזכות הירושה. לא צריך להיכנס לכל חשבון ולהגדיר אותו מחדש, וחשבון חדש שמצטרף ל־OU מקבל את הכללים שלו מיד.
- **עושה סדר.** מחלקים את החשבונות ל־OUs לפי צוות, מחלקה או תקציב, ורואים הכול ממקום אחד.
- **חיוב מאוחד (consolidated billing).** אמצעי תשלום **אחד** לכל הארגון, ותצוגה משולבת של כל החיובים.
- **הנחות.** השימוש של כל החשבונות נספר יחד, ולכן מקבלים הנחות על השימוש המצטבר.

> [!אמלק] אמל"ק
> - **AWS Organizations** הוא שירות חינמי שמאחד כמה חשבונות AWS לארגון אחד עם ניהול מרכזי.
> - **המבנה** הוא עץ: root למעלה, OUs באמצע (OU יכול להכיל OUs), וחשבונות בעלים.
> - **מדיניות שמוצמדת לצומת זורמת למטה** לכל מה שמתחתיו. ל־OU יש הורה אחד, וחשבון שייך ל־OU אחד בדיוק.
> - **SCPs** שולטים באופן מרכזי בשירותים ובפעולות המותרים בחשבונות.
> - **Consolidated billing:** אמצעי תשלום אחד, תצוגה משולבת והנחות נפח.

## 19.4 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A company manages all of its AWS accounts with AWS Organizations.
>
> What lets the company restrict which services and actions are allowed in each account?
>
> - A. IAM principals
> - B. Service control policies
> - C. IAM policies
> - D. AWS Fargate

> [!תשובה]- תשובה
> התשובה: **B**. ‏SCPs הן מדיניות של Organizations ששולטת **באופן מרכזי** באילו שירותים ופעולות מותר להשתמש בחשבונות (ראה [[#19.2 המבנה: root, OU וחשבונות|19.2]]).
> - **C:** מדיניות IAM נותנת הרשאות ל־users, ‏groups ו־roles (ראה [[ה - אבטחת גישה עם IAM/17 - מבוא ל-IAM#17.3 Users, groups, roles ו־policies|17.3]]), ולא שולטת בחשבונות של הארגון.
> - **A:** ‏principal הוא מי שמבקש גישה, לא מנגנון שמגביל.
> - **D:** ‏Fargate מריץ containers.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain4.json), שאלה q275 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Which features does AWS Organizations provide? (Select TWO.)
>
> - A. Real-time communication between members of a team
> - B. Support for NoSQL databases
> - C. Automated security checks
> - D. Consolidated billing
> - E. Governance of AWS accounts

> [!תשובה]- תשובה
> התשובה: **D** ו־**E**. ‏Organizations מאחד כמה חשבונות לארגון אחד עם **ניהול מרכזי**, כולל מדיניות ששולטת במה שמותר בחשבונות, ו**חיוב מאוחד** (ראה [[#19.1 מה זה AWS Organizations|19.1]], [[#19.3 היתרונות של Organizations|19.3]]).
> - **C:** בדיקות אבטחה אוטומטיות עושה Trusted Advisor (ראה [[ב - כלכלת ענן וחיובים/09 - תמיכה טכנית#9.2 ארבע תוכניות התמיכה|9.2]]).
> - **A** ו־**B:** שייכים לשירותים אחרים.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain4.json), שאלה q868 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> An organization has ten member accounts in AWS Organizations. Each account stores a moderate amount of data in Amazon S3.
>
> With consolidated billing, how does AWS decide whether the organization reaches the lower per-GB S3 pricing tiers?
>
> - A. It evaluates the S3 usage of each account separately, so no account benefits from the others
> - B. It gives the lower tiers only to the management account, and member accounts pay the highest rate
> - C. It combines the S3 usage of all accounts into one total, so the organization reaches the lower tiers faster
> - D. The organization must ask AWS Support every month to review its combined usage

> [!תשובה]- תשובה
> התשובה: **C**. חיוב מאוחד נותן **הנחות על השימוש המצטבר** של כל החשבונות בארגון (ראה [[#19.3 היתרונות של Organizations|19.3]]). ב־S3 התמחור מדורג: ככל שמשתמשים ביותר, משלמים פחות לכל GB (ראה [[ב - כלכלת ענן וחיובים/06 - עקרונות התמחור#6.3 שלוש דרכים לשלם פחות|6.3]]). כשהשימוש של כל החשבונות נספר יחד, מגיעים מהר יותר למדרגות הזולות.
> - **A** ו־**B:** אז לא היה שום יתרון לחיוב המאוחד.
> - **D:** זה קורה אוטומטית.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Cloud Practitioner (CLF-C02)](https://www.certsafari.com/aws/cloud-practitioner-foundational/practice-questions), שאלה 33 (בניסוח חופשי).
