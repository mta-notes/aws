---
publish: true
url: dynamodb/25-streams-global-tables-and-backup
description: DynamoDB Streams (stream records ו-shards), global tables (replicas ו-last writer wins), גיבויים לפי דרישה ו-point-in-time recovery.
---
# חלק 25: Streams, global tables וגיבוי

הטבלה כבר עובדת: יוצרים, כותבים וקוראים ([[ז - NoSQL עם DynamoDB/24 - הפעולות של DynamoDB|פרק 24]]). הפרק הזה עוסק בשלושה דברים ש־DynamoDB נותן **סביב הטבלה**, וכל אחד פותר בעיה אחרת:

- **להגיב לשינויים** בטבלה ברגע שהם קורים: **DynamoDB Streams** ([[#25.1 DynamoDB Streams: להגיב לשינויים|25.1]])
- **להפעיל את הטבלה בכמה Regions** בבת אחת: **global tables** ([[#25.2 Global tables: טבלה אחת בכמה Regions|25.2]], [[#25.3 איך השכפול עובד|25.3]], [[#25.4 עדכונים מקבילים: last writer wins|25.4]])
- **להתגונן מטעויות** ולשחזר נתונים: **גיבוי ו־PITR** ([[#25.5 גיבוי ושחזור|25.5]])

## 25.1 DynamoDB Streams: להגיב לשינויים

לפעמים אפליקציה צריכה לדעת **מיד** שמשהו בטבלה השתנה. למשל, אפליקציה אחת משנה העדפות משתמשים שנשמרות בטבלת DynamoDB, ואפליקציה **אחרת**, כמו שרת פרסומות, צריכה להגיב להעדפות החדשות ולהציג פרסומות אחרות.

> [!הגדרה] DynamoDB Streams
> יכולת **אופציונלית** שלוכדת **רצף מסודר לפי זמן** של שינויים ברמת הפריט בטבלה (הרצף נקרא **stream**), ושומרת את המידע הזה **עד 24 שעות**.

אפליקציות יכולות לראות את הפריטים **כמו שהיו לפני ואחרי** השינוי, **כמעט בזמן אמת**.

ה־stream בנוי מ־records, וה־records מאורגנים ב־shards:

> [!הגדרה] Stream record
> רשומה שמייצגת **שינוי נתונים אחד** בטבלה. לכל stream record יש **מספר רצף** (sequence number), שמשקף את הסדר שבו הרשומה פורסמה ל־stream.

> [!הגדרה] Shard
> **קבוצה של stream records**, עם המידע שצריך כדי לגשת אליהם ולעבור עליהם. ה־records ב־shard **נמחקים אוטומטית אחרי 24 שעות**.

כשאפליקציה **יוצרת, מעדכנת או מוחקת** פריט, DynamoDB Streams כותב stream record עם **attributes ה־primary key** של הפריט שהשתנה. אפשר להגדיר שה־records ילכדו גם מידע נוסף, כמו **התמונה של הפריט לפני ואחרי** השינוי.

> [!דוגמה] לדוגמה: ההעדפה של ג'יין
> `UpdateItem` משנה את `FavoriteExercise` של ג'יין מ־Walking ל־Cycling. העדכון נכתב **באופן אסינכרוני** ל־stream, ונוצר record עם שני המצבים: `Walking` לפני, `Cycling` אחרי.

שירותי AWS אחרים, כמו **AWS Lambda**, יכולים לצרוך streams. מקרי שימוש טובים: **לשלוח התראות** כשמשהו נוסף לטבלה, או **לבצע פעולה אוטומטית** כשערך מגיע לסף מסוים. איך Lambda מתחבר ל־stream נלמד ב[[ט - Serverless עם Lambda/31 - הפעלת פונקציות והרשאות#31.4 Pull (polling)|פרק 31]].

## 25.2 Global tables: טבלה אחת בכמה Regions

DynamoDB מפזר אוטומטית את הנתונים והתעבורה של הטבלאות על מספיק שרתים כדי לעמוד בדרישות, עם ביצועים מהירים ועקביים. כל הנתונים נשמרים על SSD ומשוכפלים אוטומטית בין כמה **AZs** ב־Region ([[ז - NoSQL עם DynamoDB/23 - טבלאות, מפתחות ואינדקסים ב-DynamoDB#23.4 Partitions: איפה הנתונים נשמרים|23.4]]), ולכן יש זמינות גבוהה ועמידות מובנות. אבל מה אם רוצים את הנתונים בכמה **Regions** ([[ג - התשתית הגלובלית של AWS/11 - Regions ו-Availability Zones#11.2 AWS Regions|11.2]])?

> [!הגדרה] Global tables
> פתרון **מנוהל לגמרי** לפריסת מסד נתונים **multi-Region** ו־**multi-active**: DynamoDB מסנכרן טבלאות **בין Regions**, **בלי** שתצטרכו לבנות ולתחזק פתרון שכפול משלכם.

**Multi-active** אומר שאפשר גם **לכתוב** לטבלה בכל אחד מה־Regions, ולא רק לקרוא ממנו.

כשיוצרים global table, **מציינים את ה־Regions** שבהם הטבלה תהיה זמינה. DynamoDB עושה את כל העבודה: יוצר **טבלאות זהות** ב־Regions האלה ומעביר אליהן את כל השינויים בנתונים.

> [!דוגמה] לדוגמה: פרופילי לקוחות בשלוש יבשות
> יש לכם לקוחות בצפון אמריקה, אירופה ואסיה, והם מעדכנים את הפרופיל שלהם באפליקציה.
> - **בלי global tables:** יוצרים שלוש טבלאות `CustomerProfiles` זהות בשלושה Regions. הן **נפרדות לגמרי**, ושינוי באחת לא מופיע באחרות. אפשר לכתוב קוד שישכפל ביניהן, אבל זה **ארוך ומייגע**.
> - **עם global tables:** יוצרים global table משלוש הטבלאות, ו־DynamoDB **משכפל את השינויים אוטומטית**. בנוסף, אם Region אחד לא זמין זמנית, הלקוחות עדיין יכולים לגשת לנתונים ב־Regions האחרים.

## 25.3 איך השכפול עובד

> [!הגדרה] Replica table
> טבלת DynamoDB אחת שמתפקדת **כחלק מ־global table**. ה־global table הוא אוסף של replicas.

כללים שכדאי לזכור:

- כל replica שומרת **את אותו סט של פריטים**, עם **אותו שם טבלה** ואותה **סכמת primary key**.
- לכל global table יכולה להיות **replica אחת בלבד לכל Region**.
- השינויים עוברים דרך **DynamoDB Streams** ([[#25.1 DynamoDB Streams: להגיב לשינויים|25.1]]): (1) שינוי נעשה ב־replica אחת, (2) הוא נרשם ב־stream, (3) והוא מועבר לכל ה־replicas האחרות. פריט חדש מגיע בדרך כלל לכל ה־replicas **תוך שניות**.

> [!מלכודת] אין שכפול חלקי
> DynamoDB **לא תומך בשכפול חלקי** של רק חלק מהפריטים. כל replica מכילה את **כל** הפריטים.

## 25.4 עדכונים מקבילים: last writer wins

מה קורה אם שתי אפליקציות מעדכנות את **אותו פריט** בשני Regions בערך באותו זמן?

> [!הגדרה] Last writer wins
> מנגנון יישוב ההתנגשויות של global tables: כשאפליקציות מעדכנות **אותו פריט בכמה Regions בערך באותו זמן**, **העדכון האחרון גובר**.

DynamoDB עושה **מאמץ מיטבי** (best effort) לזהות את הכותב האחרון. כך כל ה־replicas **מסכימות על העדכון האחרון**, ומתכנסות למצב עם נתונים זהים. זו **eventual consistency**: לרגע ה־replicas יכולות להיות שונות, ובסוף הן זהות.

> [!דוגמה] לדוגמה: אדום או ירוק?
> ב־Replica 1 נכתב `Color = "Red"` ב־11:21:03, וב־Replica 2 נכתב `Color = "Green"` ב־11:21:04. אחרי ההתכנסות, בכל ה־replicas הערך הוא **`Green`**, כי הוא נכתב אחרון.

## 25.5 גיבוי ושחזור

שתי שיטות להגן על טבלה, ושתיהן אפשריות מה־**Console**, מה־**CLI** או מה־**API** של DynamoDB:

| | **On-demand backup** | **Point-in-time recovery (PITR)** |
| --- | --- | --- |
| **מה זה** | **גיבוי מלא** של הטבלה, שיוצרים **לפי דרישה** | **גיבויים מצטברים** (incremental) של הטבלה, ש־DynamoDB שומר |
| **משחזרים ל…** | הרגע שבו הגיבוי נוצר | **כל נקודת זמן** ב־**35 הימים האחרונים** |
| **בשביל מה** | **שמירת נתונים לטווח ארוך** וארכיון לפי רגולציה | הגנה מפני **כתיבה או מחיקה בטעות** |
| **צריך לתזמן?** | כן, יוצרים אותו | **לא**: אין צורך ליצור, לתחזק או לתזמן גיבויים |

למשל, אם סקריפט בדיקה כתב בטעות לטבלת production, משחזרים אותה עם PITR לרגע שלפני.

על גיבויים לפי דרישה:

- גיבוי ושחזור רצים עם **השפעה קטנה** על הביצועים והזמינות של הטבלה.
- בכל גיבוי **כל נתוני הטבלה** מגובים, ו**אין הגבלה** על מספר הגיבויים.
- גיבויים **לא צורכים provisioned throughput** של הטבלה.
- הבקשות מעובדות **כמעט מיד**, והגיבוי זמין לשחזור **תוך דקות**.

> [!לא-קריטי]- לא קריטי: איך גיבוי נוצר מאחורי הקלעים
> כשיוצרים גיבוי, נרשם **סימן זמן** של הבקשה. הגיבוי נוצר **באופן אסינכרוני**, על ידי החלת כל השינויים עד זמן הבקשה על ה־snapshot המלא האחרון של הטבלה.

> [!חשוב] שני המספרים שצריך לזכור
> - **Streams:** המידע נשמר **עד 24 שעות**.
> - **PITR:** שחזור לכל נקודה ב־**35 הימים האחרונים**.

> [!אמלק] אמל"ק
> - **DynamoDB Streams** = רצף מסודר לפי זמן של שינויים ברמת הפריט, נשמר **24 שעות**. מורכב מ־**stream records** (שינוי אחד, עם מספר רצף) שמאורגנים ב־**shards**. אפשר לראות לפני ואחרי, ו־Lambda יכולה לצרוך אותו.
> - **Global tables** = טבלאות multi-Region ו־multi-active, מנוהלות לגמרי. מציינים Regions, ו־DynamoDB יוצר replicas ומשכפל דרך **Streams**. replica אחת לכל Region, **בלי שכפול חלקי**.
> - **עדכונים מקבילים:** **last writer wins**, ‏eventual consistency.
> - **On-demand backup** = גיבוי מלא, בלי הגבלת כמות, בלי לצרוך throughput. **PITR** = שחזור לכל נקודה ב־**35 הימים** האחרונים.

## 25.6 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which scenarios are example use cases for Amazon DynamoDB Streams? (Choose TWO.)
>
> - A. An application that needs the fastest possible read response time, to support real-time bidding
> - B. An application that repeatedly reads a large set of regional weather data for a long-running analysis
> - C. An application that automatically notifies all friends in a group on their mobile devices when one friend uploads a new picture
> - D. An application that must monitor changes to a DynamoDB table and act on specific changes when a value reaches a threshold
> - E. An application that needs an in-memory data store

> [!תשובה]- תשובה
> התשובות: **C** ו־**D**. ‏DynamoDB Streams לוכד **רצף מסודר לפי זמן** של שינויים בטבלה. אפשר להשתמש בו כדי **לשלוח התראות** כשנוסף פריט, או **לבצע פעולה אוטומטית** לפי סף (ראה [[#25.1 DynamoDB Streams: להגיב לשינויים|25.1]]).
> - **A**, ‏**B** ו־**E** עוסקים בביצועי קריאה או במאגר בזיכרון, לא בתגובה לשינויים.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 2
> Which statement about DynamoDB global tables is true?
>
> - A. Global tables are a managed solution for replicating tables within a single AWS Region
> - B. Global tables use Amazon S3 to propagate changes between replicas
> - C. When a global table is created, DynamoDB does all the work to create identical tables and propagate ongoing changes to the specified Regions
> - D. With a global table, DynamoDB supports partial replication of some of the items in a table

> [!תשובה]- תשובה
> התשובה: **C** (ראה [[#25.2 Global tables: טבלה אחת בכמה Regions|25.2]]).
> - **A:** ‏global tables משכפלות **בין** Regions, לא בתוך Region אחד.
> - **B:** הן משתמשות ב־**DynamoDB Streams**, לא ב־S3 (ראה [[#25.3 איך השכפול עובד|25.3]]).
> - **D:** **אין** שכפול חלקי. כל replica מכילה את כל הפריטים.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 3
> How far back can an Amazon DynamoDB table be restored with point-in-time recovery?
>
> - A. The last week
> - B. The last 10 days
> - C. The last 35 days
> - D. The last calendar month

> [!תשובה]- תשובה
> התשובה: **C**. ‏PITR מאפשר לשחזר טבלה לכל נקודת זמן ב־**35 הימים** האחרונים, ומגן מפני כתיבה או מחיקה בטעות (ראה [[#25.5 גיבוי ושחזור|25.5]]).
> - **D** מטעה: אורך של חודש קלנדרי משתנה, ו־PITR נותן חלון **קבוע** של 35 יום.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 4
> An application has customers in three AWS Regions. Its DynamoDB table must be available in all three Regions for low-latency access, and changes made in one Region must propagate seamlessly to the others.
>
> Which configuration has the LEAST operational overhead?
>
> - A. Create a table with the same name in each of the three Regions
> - B. Create tables in the three Regions and synchronize the changes with the AWS SDK
> - C. Configure a multi-Region, multi-active global table that includes the three Regions
> - D. Use global tables with a primary table in one Region and a read replica in each of the other Regions

> [!תשובה]- תשובה
> התשובה: **C**. ‏global table הוא פתרון **מנוהל**, ‏**multi-Region** ו־**multi-active**, שמסנכרן את הטבלאות בין ה־Regions בלי לבנות פתרון שכפול משלכם (ראה [[#25.2 Global tables: טבלה אחת בכמה Regions|25.2]]).
> - **A:** טבלאות עם אותו שם לא מסתנכרנות לבד.
> - **B:** סנכרון שכותבים בעצמכם הוא בדיוק התקורה שרוצים לחסוך.
> - **D:** ב־global table אין טבלה ראשית ו־read replicas. כל replica מקבלת גם כתיבות.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן DOP-C02](https://d1.awsstatic.com/training-and-certification/docs-devops-pro/AWS-Certified-DevOps-Engineer-Professional_Sample-Questions.pdf), שאלה 8 (בניסוח חופשי).
