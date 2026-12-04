---
publish: true
url: cloud-economics/06-aws-organizations
description: " ניהול מרכזי של כמה חשבונות AWS: המבנה של root, OU וחשבונות, מדיניות SCP ו-Consolidated Billing."
---
# חלק 6: AWS Organizations

## 6.1 מה זה AWS Organizations

> [!מוטיבציה] הבעיה
> לארגון גדול יש בדרך כלל **הרבה חשבונות AWS** (למשל לכל צוות או מחלקה). איך מנהלים הרשאות, חשבונות וחיובים של כולם ממקום אחד?

> [!הגדרה] AWS Organizations
> שירות **חינמי** לניהול חשבונות, שמאפשר לאחד כמה חשבונות AWS ל**ארגון** (organization) אחד, שאתם יוצרים ומנהלים באופן מרכזי.

השירות כולל יכולות של **חיוב מאוחד** וניהול חשבונות, שעוזרות לעמוד בצרכים של התקציב, האבטחה והציות לרגולציה (compliance) בארגון. היתרונות העיקריים:

- מדיניות גישה שמנוהלת **באופן מרכזי** על פני כמה חשבונות.
- גישה מבוקרת לשירותי AWS.
- יצירה וניהול של חשבונות באופן **אוטומטי**.
- **חיוב מאוחד** (consolidated billing) לכל החשבונות.

## 6.2 המבנה: root, OU וחשבונות

![[deck1-slide65.png]]

הארגון בנוי כמו **עץ הפוך**:

- **Root:** השורש, בראש העץ. הוא מייצג את הארגון כולו.
- **Organizational Unit (OU):** מיכל לחשבונות בתוך ה־root. OU יכול להכיל גם OUs אחרים, וכך נוצרת היררכיה. הענפים הם OUs ילדים שיורדים למטה.
- **Account:** חשבון AWS רגיל שמכיל את המשאבים שלכם. החשבונות הם ה"עלים" של העץ.

בדוגמה בתרשים יש ארגון עם שבעה חשבונות, שמאורגנים בארבעה OUs.

> [!חשוב] מדיניות זורמת למטה
> כש**מצמידים מדיניות (policy)** לצומת בהיררכיה, היא **זורמת למטה** ומשפיעה על כל הענפים והעלים שמתחתיו. אפשר גם להצמיד מדיניות ישירות לחשבון, ואז היא חלה רק עליו.

> [!מלכודת] כללי ההיררכיה
> ל־OU יש **הורה אחד בלבד**, וכל חשבון יכול להיות חבר ב**OU אחד בדיוק**.

## 6.3 מה אפשר לעשות עם Organizations

| יכולת                            | מה זה אומר                                                                                     |
| -------------------------------- | ---------------------------------------------------------------------------------------------- |
| **ניהול חשבונות מבוסס מדיניות**  | יוצרים **Service Control Policies (SCPs)**, ששולטים באופן מרכזי בשירותי AWS על פני כמה חשבונות |
| **ניהול חשבונות מבוסס קבוצות**   | יוצרים קבוצות של חשבונות ומצמידים להן מדיניות, כדי שהמדיניות הנכונה תחול על כל החשבונות        |
| **APIs שמאוטמטים ניהול חשבונות** | יצירה וניהול של חשבונות חדשים דרך API                                                          |
| **Consolidated billing**         | אמצעי תשלום **אחד** לכל החשבונות בארגון, תצוגה משולבת של החיובים, והנחות על השימוש המצטבר      |

> [!הגדרה] Service Control Policy (SCP)
> מדיניות של AWS Organizations ששולטת באופן מרכזי באילו שירותים ופעולות מותר להשתמש בחשבונות.

ובעברית פשוטה: Organizations מאפשר **להגביל** מה מותר לעשות בחשבונות ו**לשלם** על כולם יחד.

> [!אמלק] אמל"ק
> - **AWS Organizations** הוא שירות חינמי שמאחד כמה חשבונות AWS לארגון אחד עם ניהול מרכזי.
> - **המבנה** הוא עץ: root למעלה, OUs באמצע (OU יכול להכיל OUs), וחשבונות בעלים.
> - **מדיניות שמוצמדת לצומת זורמת למטה** לכל מה שמתחתיו. ל־OU יש הורה אחד, וחשבון שייך ל־OU אחד בדיוק.
> - **SCPs** שולטים באופן מרכזי בשירותים ובפעולות המותרים בחשבונות.
> - **Consolidated billing:** אמצעי תשלום אחד, תצוגה משולבת והנחות נפח.

## 6.4 שאלות לתרגול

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
> התשובה: **B**. ‏SCPs הן מדיניות של Organizations ששולטת **באופן מרכזי** באילו שירותים ופעולות מותר להשתמש בחשבונות ([[#6.3 מה אפשר לעשות עם Organizations|6.3]]).
> - **C:** מדיניות IAM נותנת הרשאות ל־users, ‏groups ו־roles ([[ו - אבטחת גישה עם IAM/20 - מבוא ל-IAM#20.3 Users, groups, roles ו־policies|20.3]]), ולא שולטת בחשבונות של הארגון.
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
> התשובה: **D** ו־**E**. ‏Organizations מאחד כמה חשבונות לארגון אחד עם **ניהול מרכזי**, כולל מדיניות ששולטת במה שמותר בחשבונות, ו**חיוב מאוחד** ([[#6.1 מה זה AWS Organizations|6.1]], [[#6.3 מה אפשר לעשות עם Organizations|6.3]]).
> - **C:** בדיקות אבטחה אוטומטיות עושה Trusted Advisor ([[ב - כלכלת ענן וחיובים/08 - תמיכה טכנית#8.2 שלושה סוגי עזרה|8.2]]).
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
> התשובה: **C**. חיוב מאוחד נותן **הנחות על השימוש המצטבר** של כל החשבונות בארגון ([[#6.3 מה אפשר לעשות עם Organizations|6.3]]). ב־S3 התמחור מדורג: ככל שמשתמשים ביותר, משלמים פחות לכל GB ([[ב - כלכלת ענן וחיובים/04 - עקרונות התמחור#4.5 משלמים פחות כשמשתמשים ביותר|4.5]]). כשהשימוש של כל החשבונות נספר יחד, מגיעים מהר יותר למדרגות הזולות.
> - **A** ו־**B:** אז לא היה שום יתרון לחיוב המאוחד.
> - **D:** זה קורה אוטומטית.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Cloud Practitioner (CLF-C02)](https://www.certsafari.com/aws/cloud-practitioner-foundational/practice-questions), שאלה 33 (בניסוח חופשי).
