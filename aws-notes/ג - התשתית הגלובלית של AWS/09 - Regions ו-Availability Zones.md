---
publish: true
url: global-infrastructure/09-regions-and-availability-zones
description: Regions, איך בוחרים Region, Availability Zones, דאטה סנטרים, Points of Presence והתכונות של התשתית הגלובלית.
---
# חלק 9: Regions ו־Availability Zones

הפרק הזה מסביר **איפה בעולם** נמצאים השרתים של AWS ואיך הם מסודרים. זה פרק חשוב.

מה בעיקר צריך לזכור:

- **Region** הוא אזור בעולם, **Availability Zone** הוא חלק נפרד בתוך האזור, ו־**edge location** הוא נקודה קרובה למשתמשים ששומרת עותקים של תוכן.
- ארבעת השיקולים בבחירת Region.
- נתונים לא עוברים לבד מ־Region ל־Region.
- כדי שהמערכת לא תיפול, מפזרים אותה על כמה Availability Zones.

## 9.1 התשתית הגלובלית של AWS

> [!הגדרה] AWS Global Infrastructure
> התשתית הפיזית של AWS ברחבי העולם, שתוכננה ונבנתה כדי לספק סביבת ענן **גמישה, אמינה, ניתנת להגדלה ומאובטחת**, עם ביצועי רשת גלובליים באיכות גבוהה.

AWS מעדכנת את התשתית שלה כל הזמן. את המצב העדכני רואים במפת התשתית הגלובלית (AWS Global Infrastructure Map) ובעמוד Regions and Availability Zones באתר של AWS.

התשתית בנויה משלושה סוגי רכיבים:

1. [[#9.2 AWS Regions|Region]] מכיל כמה [[#9.4 Availability Zones|Availability Zones]].
2. כל Availability Zone מכיל [[#9.5 דאטה סנטרים|דאטה סנטר]] אחד או יותר. 
3. בנוסף יש [[#9.6 Points of Presence|Points of Presence]], נקודות קטנות יותר שפזורות בעולם. 

דוגמה כדי לדמיין: Region הוא כמו אזור שלם, Availability Zones הן כמה מתחמים נפרדים באותו אזור, ובכל מתחם יש בניינים עם שרתים (דאטה סנטרים).

## 9.2 AWS Regions

> [!הגדרה] AWS Region
> **אזור גיאוגרפי** פיזי, שיש בו Availability Zone אחת או יותר.

הענן של AWS בנוי סביב Regions (בזמן כתיבת המצגת היו 22 Regions בעולם). כמה תכונות חשובות:

- Region בדרך כלל מורכב משתי **Availability Zones** או יותר (למשל, ב־London יש שלוש).
- בכל Region יש **יתירות מלאה וחיבור מלא** לרשת. "יתירות" פירושה שיש גיבוי: אם רכיב אחד מתקלקל, יש עוד אחד.
- התקשורת בין Regions עוברת ברשת הפנימית של AWS (backbone).
- **אתם מחליטים אם להעתיק נתונים בין Regions.** ("שכפול" = שמירת עותק במקום נוסף.)

> [!חשוב] Regions מבודדים זה מזה
> כדי שתקלה באזור אחד לא תפגע באחרים, Regions **מבודדים** (נפרדים) זה מזה. משאבים ב־Region אחד **לא משוכפלים אוטומטית** ל־Regions אחרים, ונתונים שמאחסנים ב־Region מסוים לא משוכפלים מחוץ לו. **האחריות לשכפל נתונים בין Regions היא שלכם**, אם העסק צריך את זה.

## 9.3 איך בוחרים Region

כשמקימים משאב צריך לבחור באיזה Region הוא יהיה. יש ארבעה שיקולים:

1. **חוקים וכללים על מידע** (Data governance, legal requirements). לפעמים החוק מחייב לשמור מידע מסוים במדינה או באזור מסוים, ואז אפשר לבחור רק Regions שנמצאים שם. למשל, אם משרד החינוך מחייב לשמור מידע על תלמידים בישראל, חייבים להשתמש בשרתים שנמצאים בישראל. 
2. **קרבה ללקוחות** (latency). אם אין סיבה אחרת, עדיף לבחור את ה־Region **הכי קרוב** למשתמשים ולמערכות שפונים לאפליקציה. כך הם מחכים פחות לתשובה.
3. **השירותים הזמינים ב־Region.** **לא כל השירותים זמינים בכל ה־Regions.**
4. **עלויות.** המחיר של אותו שירות **משתנה בין Regions**. לדוגמה, בזמן כתיבת המצגת, אותו שרת (EC2 מסוג t3.medium עם Linux, בתשלום לפי שימוש) עלה 0.0416 דולר לשעה ב־US East (Ohio), ו־0.0544 דולר לשעה ב־Asia Pacific (Tokyo).

בדרך כלל קודם בודקים מה החוק מחייב (compliance), ואחר כך מה קרוב למשתמשים (latency).

## 9.4 Availability Zones

> [!הגדרה] Availability Zone (AZ)
> מיקום **מבודד** בתוך Region: חלוקה מבודדת לגמרי של התשתית של AWS, שמורכבת מדאטה סנטרים נפרדים.

![[deck1-slide97.png|308]]

במילים פשוטות: בכל Region יש כמה "אזורי משנה" נפרדים. אם באחד יש שריפה או הפסקת חשמל, האחרים ממשיכים לעבוד.

בתרשים: בתוך ה־Region ‏`eu-west-1` יש שלוש AZs, ‏`eu-west-1a`, ‏`eu-west-1b` ו־`eu-west-1c`, ובכל אחת כמה דאטה סנטרים. שימו לב לשמות: שם ה־AZ הוא שם ה־Region ועוד אות.

מה צריך לדעת על AZs:

- **כל Region כולל כמה AZs.** כל AZ יכולה לכלול כמה דאטה סנטרים (בדרך כלל שלושה), ובקנה מידה מלא מאות אלפי שרתים.
- **בנויות כך שתקלה לא תעבור מאחת לשנייה:** לכל AZ תשתית חשמל משלה, והן מופרדות פיזית במרחק של קילומטרים רבים זו מזו (אבל כולן בטווח של 100 ק"מ זו מזו).
- **מחוברות ביניהן** ברשת פרטית ומהירה: הרבה נתונים עוברים (רוחב פס גבוה), עם השהיה קטנה (latency נמוך), בסיבים מיוחדים ועם גיבוי. לכן אפשר לעשות ביניהן **שכפול סינכרוני**: כל נתון נשמר בשתיהן באותו זמן.
- **אתם בוחרים** באילו AZs המערכות שלכם ירוצו, ומערכת יכולה להתפרס על כמה AZs.

בעזרת AZs אפשר לבנות אפליקציות ומסדי נתונים שהם **זמינים יותר** (פחות נופלים), **עמידים יותר** בתקלות, ו**קלים יותר להגדלה**, לעומת דאטה סנטר אחד. כשאפליקציה מפוזרת על כמה AZs, היא מוגנת יותר מאירועים כמו ברקים, טורנדו ורעידות אדמה.

> [!חשוב] ההמלצה של AWS
> AWS ממליצה **לשכפל נתונים ומשאבים בין כמה Availability Zones**, כלומר להחזיק עותק ביותר מאחת (resiliency, יכולת להתאושש). כדאי לתכנן את המערכת כך שתמשיך לעבוד גם אם AZ שלמה נופלת לזמן קצר או ארוך.

## 9.5 דאטה סנטרים

בסוף הכל נמצא ב**דאטה סנטרים**: מבנים עם שרתים, שבהם הנתונים נשמרים והמחשבים עובדים.

- הם **מתוכננים לאבטחה**.
- לכל דאטה סנטר יש חשמל, רשת וחיבוריות **יתירים**, והוא נמצא במבנה נפרד.
- דאטה סנטר טיפוסי מכיל **50,000 עד 80,000** שרתים פיזיים.

> [!מלכודת] לא בוחרים דאטה סנטר
> לקוחות **לא** בוחרים דאטה סנטר לפריסת משאבים. **ה־Availability Zone היא הרמה הכי מדויקת** שלקוח יכול לבחור.

למה זה משנה? תקלות נדירות, אבל הן קורות, ויכולות להשפיע על כל ה־instances באותו מיקום. אם כל ה־instances שלכם במיקום אחד שנפגע, אף אחד מהם לא יהיה זמין.

## 9.6 Points of Presence

> [!הגדרה] Points of Presence (PoP)
> רשת גלובלית של מיקומים של AWS, שמורכבת מ**edge locations** ומכמות קטנה בהרבה של **Regional edge caches**.

![[deck1-slide100.png]]

ה־PoP נמצאים ברוב הערים הגדולות בעולם. הם מודדים כל הזמן את החיבוריות, הביצועים והחישוב, כדי לשלוח כל בקשה של משתמש בדרך הטובה ביותר, והמשתמש מקבל תשובה כמעט מיד.

שני שירותים חשובים משתמשים בנקודות האלה. CDN הוא רשת שמחזיקה עותקים של תוכן (תמונות, סרטונים, דפים) במקומות רבים בעולם. DNS הוא מה שמתרגם שם של אתר לכתובת של השרת.

> [!הגדרה] Amazon CloudFront
> **רשת להפצת תוכן** (Content Delivery Network, CDN) גלובלית, שמעבירה תוכן למשתמשי הקצה עם **latency נמוך**.

> [!הגדרה] Amazon Route 53
> שירות **DNS** (Domain Name System).

בקשות לאחד משני השירותים האלה מנותבות **אוטומטית ל־edge location הקרוב ביותר**, כדי להקטין את ה־latency. גם AWS Shield ו־AWS WAF (Web Application Firewall) משתמשים ב־PoP.

> [!הגדרה] Regional edge cache
> מטמון ש־CloudFront משתמש בו כברירת מחדל, לתוכן **שלא ניגשים אליו מספיק** כדי שיישאר ב־edge location.

ובעברית פשוטה: edge location שומר עותק (cache) של תוכן קרוב למשתמשים. תוכן שמבקשים הרבה נשאר שם. תוכן שמבקשים פחות עובר ל־Regional edge cache, שנמצא באמצע הדרך. כך לא צריך להביא אותו שוב מהשרת המקורי (origin server). למשל, סרטון פופולרי יגיע אליכם מנקודה בעיר קרובה, ולא משרת בצד השני של העולם.

## 9.7 התכונות של התשתית

שלוש תכונות, בעברית פשוטה: אפשר **לגדול ולקטון**, המערכת **ממשיכה לעבוד גם כשמשהו נשבר**, והיא **כמעט אף פעם לא מושבתת**.

| תכונה                          | מה היא אומרת                                                                                     |
| ------------------------------ | ------------------------------------------------------------------------------------------------ |
| **Elasticity and scalability** | התשתית **אלסטית** (מתאימה את הקיבולת באופן דינמי, למעלה ולמטה) ו**ניתנת להגדלה** (מסתגלת לצמיחה) |
| **Fault tolerance**            | ממשיכה לפעול כמו שצריך גם כשיש תקלה, בזכות **יתירות מובנית** של רכיבים                           |
| **High availability**          | רמת ביצועים תפעולית גבוהה, **זמן השבתה מינימלי**, ובלי התערבות אנושית                            |

> [!אמלק] אמל"ק
> - **התשתית הגלובלית** בנויה מ־Regions, שבכל אחד כמה Availability Zones, שבכל אחת דאטה סנטר אחד או יותר.
> - **Region** הוא אזור גיאוגרפי. Regions מבודדים, ונתונים **לא משוכפלים** ביניהם אוטומטית.
> - **בחירת Region:** חוקים ומשילות נתונים, latency, זמינות שירותים ועלות. בדרך כלל בוחרים לפי compliance או latency.
> - **Availability Zone:** מיקום מבודד ב־Region, עם חשמל, רשת וחיבוריות יתירים, ומחובר ל־AZs האחרות ברשת מהירה. AWS ממליצה לשכפל בין AZs.
> - **דאטה סנטר:** שם הנתונים נמצאים בפועל, אבל הלקוח בוחר לכל היותר AZ.
> - **Points of Presence** (edge locations ו־Regional edge caches) משפרים ביצועים בזכות caching של תוכן קרוב למשתמשים, ומשמשים את CloudFront ואת Route 53.
> - **תכונות התשתית:** אלסטית וניתנת להגדלה, עמידה בתקלות, וזמינה מאוד.

## 9.8 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which component of the AWS global infrastructure does Amazon CloudFront use to deliver content with low latency?
>
> - A. AWS Regions
> - B. Edge locations
> - C. Availability Zones
> - D. Amazon VPC

> [!תשובה]- תשובה
> התשובה: **B**. מילות המפתח: global infrastructure, CloudFront, low latency. ‏CloudFront שומר עותק של התוכן ב־**Points of Presence** (‏edge locations ו־Regional edge caches) קרוב למשתמשים, ובקשה מנותבת ל־edge location הקרוב ביותר (ראה [[#9.6 Points of Presence|9.6]]).
> - **A** ו־**C** הם המקומות שבהם השירותים רצים (ראה [[#9.2 AWS Regions|9.2]], [[#9.4 Availability Zones|9.4]]), לא שכבת ה־caching שקרובה למשתמש.
> - **D** הוא רשת וירטואלית (ראה [[ג - התשתית הגלובלית של AWS/10 - קטגוריות השירותים#10.7 רשת והפצת תוכן|10.7]]).
>
> מקור: המצגת של מודול 1 בקורס (AWS Academy Cloud Foundations), וגם [שאלות הדוגמה הרשמיות של AWS למבחן CLF-C01](https://d1.awsstatic.com/training-and-certification/docs-cloud-practitioner/AWS-Certified-Cloud-Practitioner_Sample-Questions.pdf), שאלה 6.

___

> [!שאלה|ltr] Question 2
> A company's disaster recovery plan says that if its primary AWS Region becomes completely unavailable, a standby environment in another Region takes over customer traffic within minutes.
>
> What does this plan rely on?
>
> - A. A single Region with more Availability Zones added for disaster recovery
> - B. Two separate AWS Regions, each with its own Availability Zones, that host redundant environments
> - C. One Availability Zone with a duplicate network interface
> - D. Edge locations that store full backups of the application

> [!תשובה]- תשובה
> התשובה: **B**. ‏Regions **מבודדים** זה מזה (ראה [[#9.2 AWS Regions|9.2]]), אז תקלה ב־Region אחד לא פוגעת באחר. אבל משאבים **לא משוכפלים** ביניהם אוטומטית, ולכן צריך סביבה נוספת ב־Region אחר.
> - **A:** כל ה־AZs נמצאות **בתוך** ה־Region (ראה [[#9.4 Availability Zones|9.4]]). אם כל ה־Region נופל, הן נופלות איתו.
> - **C:** ‏AZ אחת היא נקודת כשל אחת.
> - **D:** ‏edge locations שומרים cache של תוכן קרוב למשתמשים (ראה [[#9.6 Points of Presence|9.6]]), לא גיבויים של אפליקציה.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Cloud Practitioner (CLF-C02)](https://www.certsafari.com/aws/cloud-practitioner-foundational/practice-questions), שאלה 18 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> Which AWS feature should a customer use to achieve high availability for an application?
>
> - A. AWS Direct Connect
> - B. Availability Zones
> - C. Data centers
> - D. Amazon VPC

> [!תשובה]- תשובה
> התשובה: **B**. כל AZ היא מיקום מבודד עם חשמל, רשת וחיבוריות יתירים, ו־AWS ממליצה לשכפל בין AZs (ראה [[#9.4 Availability Zones|9.4]]). כך האפליקציה ממשיכה לעבוד גם אם AZ אחת נופלת.
> - **C:** הלקוח לא בוחר דאטה סנטר, לכל היותר AZ (ראה [[#9.5 דאטה סנטרים|9.5]]).
> - **A** ו־**D:** שירותי רשת, לא מנגנון של זמינות.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain1.json), שאלה q572 (בניסוח חופשי).
