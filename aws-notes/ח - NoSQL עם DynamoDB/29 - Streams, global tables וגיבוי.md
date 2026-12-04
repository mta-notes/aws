---
publish: true
url: dynamodb/29-streams-global-tables-and-backup
description: DynamoDB Streams (stream records ו-shards), global tables (replicas ו-last writer wins), גיבויים לפי דרישה ו-point-in-time recovery.
---
# חלק 29: Streams, global tables וגיבוי

## 29.1 DynamoDB Streams

אפליקציות יכולות להרוויח מ**לכידת שינויים** בפריטים של טבלה **ברגע שהם קורים**. למשל, אפליקציה משנה העדפות משתמשים שנשמרות בטבלת DynamoDB, ואפליקציה **אחרת**, כמו שרת פרסומות, צריכה להגיב להעדפות החדשות ולהציג פרסומות אחרות.

> [!הגדרה] DynamoDB Streams
> יכולת **אופציונלית** שלוכדת **רצף מסודר לפי זמן** של שינויים ברמת הפריט בטבלת DynamoDB (הרצף נקרא **stream**), ושומרת את המידע הזה **עד 24 שעות**.

![[deck5-slide36.png]]

אפליקציות יכולות לראות את הפריטים **כמו שהיו לפני ואחרי** השינוי, **כמעט בזמן אמת**.

> [!הגדרה] Stream record
> רשומה שמייצגת **שינוי נתונים אחד** בטבלה. לכל stream record יש **מספר רצף** (sequence number), שמשקף את הסדר שבו הרשומה פורסמה ל־stream.

כשאפליקציה **יוצרת, מעדכנת או מוחקת** פריט, DynamoDB Streams כותב stream record עם **attributes ה־primary key** של הפריט שהשתנה. אפשר להגדיר שה־records ילכדו גם מידע נוסף, כמו **התמונה של הפריט לפני ואחרי** השינוי.

> [!הגדרה] Shard
> קבוצה של stream records: **מכל** לכמה stream records, עם המידע שצריך כדי לגשת אליהם ולעבור עליהם. ה־records ב־shard **נמחקים אוטומטית אחרי 24 שעות**.

> [!דוגמה] לדוגמה: ההעדפה של ג'יין
> בתרשים: `UpdateItem` משנה את `FavoriteExercise` של ג'יין מ־Walking ל־Cycling. העדכון נכתב **באופן אסינכרוני** ל־stream, ונוצר record עם שני המצבים: `Walking` לפני, `Cycling` אחרי.

> [!tip] מי צורך streams?
> streams יכולים להיצרך על ידי שירותי AWS אחרים, כמו **AWS Lambda**. מקרי שימוש טובים: **לשלוח התראות** כשמשהו נוסף לטבלה, או **לבצע פעולה אוטומטית** כשערך מגיע לסף מסוים.

## 29.2 Global tables

DynamoDB מפזר אוטומטית את הנתונים והתעבורה של הטבלאות על מספיק שרתים, כדי לעמוד בדרישות התעבורה והאחסון, עם ביצועים מהירים ועקביים. כל הנתונים על **SSD**, ומשוכפלים אוטומטית בין כמה **AZs** ב־Region, וכך יש **זמינות גבוהה ועמידות** מובנות. אבל מה עם **כמה Regions**?

> [!הגדרה] Global tables
> פתרון **מנוהל לגמרי** לפריסת מסד נתונים **multi-Region** ו־**multi-active**, שמסנכרן טבלאות DynamoDB **בין Regions**, **בלי** לבנות ולתחזק פתרון שכפול משלכם.

![[deck5-slide37.png]]

כשיוצרים global table, **מציינים את ה־Regions** שבהם הטבלה תהיה זמינה. DynamoDB עושה את כל העבודה כדי ליצור **טבלאות זהות** ב־Regions האלה, ולהעביר אליהן את כל השינויים בנתונים.

> [!דוגמה] לדוגמה: פרופילי לקוחות בשלוש יבשות
> יש לכם לקוחות בצפון אמריקה, אירופה ואסיה, והם מעדכנים את הפרופיל שלהם באפליקציה.
> - **בלי global tables:** יוצרים שלוש טבלאות `CustomerProfiles` זהות בשלושה Regions. הן **נפרדות לגמרי**, ושינוי באחת לא מופיע באחרות. אפשר לכתוב קוד שישכפל ביניהן, אבל זה **ארוך ומייגע**.
> - **עם global tables:** יוצרים global table משלוש הטבלאות, ו־DynamoDB **משכפל את השינויים אוטומטית**. בנוסף, אם Region אחד לא זמין זמנית, הלקוחות עדיין יכולים לגשת לנתונים ב־Regions האחרים.

## 29.3 איך השכפל עובד

> [!הגדרה] Replica table
> טבלת DynamoDB אחת שמתפקדת **כחלק מ־global table**. global table הוא אוסף של replicas.

![[deck5-slide39.png]]

- כל replica שומרת **את אותו סט של פריטים**, עם **אותו שם טבלה** ואותה **סכמת primary key**.
- לכל global table יכולה להיות **replica אחת בלבד לכל Region**.
- global tables משתמשים ב־**DynamoDB Streams** כדי להעביר שינויים: (1) שינוי ב־replica אחת (2) נרשם ב־stream (3) ומועבר לכל ה־replicas האחרות. פריט חדש מגיע בדרך כלל לכל ה־replicas **תוך שניות**.

> [!מלכודת] אין שכפול חלקי
> DynamoDB **לא תומך בשכפול חלקי** של רק חלק מהפריטים. כל replica מכילה את **כל** הפריטים.

## 29.4 עדכונים מקבילים

![[deck5-slide40.png]]

> [!הגדרה] Last writer wins
> מנגנון יישוב ההתנגשויות של global tables: כשאפליקציות מעדכנות **אותו פריט בכמה Regions בערך באותו זמן**, **העדכון האחרון גובר**.

DynamoDB עושה **מאמץ מיטבי** (best effort) לזהות את הכותב האחרון. כך כל ה־replicas **מסכימות על העדכון האחרון**, ומתכנסות למצב עם נתונים זהים. זו **eventual consistency**.

> [!דוגמה] לדוגמה: אדום או ירוק?
> ב־Replica 1 נכתב `Color = "Red"` ב־11:21:03, וב־Replica 2 נכתב `Color = "Green"` ב־11:21:04. אחרי ההתכנסות, בכל ה־replicas הערך הוא **`Green`**, כי הוא נכתב אחרון.

## 29.5 גיבוי ושחזור

![[deck5-slide43.png]]

אפשר לגבות ולשחזר מה־**Console**, מה־**CLI** או מה־**API** של DynamoDB.

> [!הגדרה] On-demand backup
> **גיבוי מלא** של טבלה לפי דרישה, למשל כדי לעמוד בדרישות של **שמירת נתונים לטווח ארוך** וארכיון לפי רגולציה.

- גיבוי ושחזור רצים עם **השפעה קטנה** על הביצועים והזמינות של הטבלה.
- כשיוצרים גיבוי, נרשם **סימן זמן** של הבקשה. הגיבוי נוצר **באופן אסינכרוני** על ידי החלת כל השינויים עד זמן הבקשה על ה־snapshot המלא האחרון של הטבלה.
- הבקשות מעובדות **כמעט מיד**, והגיבוי זמין לשחזור **תוך דקות**.
- בכל גיבוי **כל נתוני הטבלה** מגובים, ו**אין הגבלה** על מספר הגיבויים.
- גיבויים **לא צורכים provisioned throughput** של הטבלה.

> [!הגדרה] Point-in-time recovery (PITR)
> הגנה על טבלאות מפני **כתיבה או מחיקה בטעות**: אפשר **לשחזר את הטבלה לכל נקודת זמן** ב־**35 הימים האחרונים**. DynamoDB שומר **גיבויים מצטברים** (incremental) של הטבלה.

עם PITR **לא צריך** ליצור, לתחזק או לתזמן גיבויים לפי דרישה. למשל, אם סקריפט בדיקה כתב בטעות לטבלת production, משחזרים אותה לרגע שלפני.

המספרים של שני המנגנונים:

- **Streams:** המידע נשמר **עד 24 שעות**.
- **PITR:** שחזור לכל נקודה ב־**35 הימים האחרונים**.

> [!אמלק] אמל"ק
> - **DynamoDB Streams** = רצף מסודר לפי זמן של שינויים ברמת הפריט, נשמר **24 שעות**. מורכב מ־**stream records** (שינוי אחד, עם מספר רצף) שמאורגנים ב־**shards**. אפשר לראות לפני ואחרי, ו־Lambda יכולה לצרוך אותו.
> - **Global tables** = טבלאות multi-Region ו־multi-active, מנוהלות לגמרי. מציינים Regions, ו־DynamoDB יוצר replicas ומשכפל דרך **Streams**. replica אחת לכל Region, **בלי שכפול חלקי**.
> - **עדכונים מקבילים:** **last writer wins**, ‏eventual consistency.
> - **On-demand backup** = גיבוי מלא, בלי הגבלת כמות, בלי לצרוך throughput. **PITR** = שחזור לכל נקודה ב־**35 הימים** האחרונים.

## 29.6 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which scenarios are example use cases for Amazon DynamoDB Streams? (Choose TWO.)
>
> - A. An application that needs the fastest possible read response time, to support real-time bidding
> - B. An application that repeatedly reads a large set of regional weather data for a long-running analysis
> - C. An application that automatically notifies all friends in a group on their mobile devices when one friend uploads a new picture
> - D. An application that must monitor changes to a DynamoDB table and act on specific changes when a value reaches a threshold
> - E. An application that needs an in-memory data store

> [!תשובה]- תשובה
> התשובות: **C** ו־**D**. ‏DynamoDB Streams לוכד **רצף מסודר לפי זמן** של שינויים בטבלה. אפשר להשתמש בו כדי **לשלוח התראות** כשנוסף פריט, או **לבצע פעולה אוטומטית** לפי סף (ראה [[#29.1 DynamoDB Streams|29.1]]).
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
> התשובה: **C** (ראה [[#29.2 Global tables|29.2]]).
> - **A:** ‏global tables משכפלות **בין** Regions, לא בתוך Region אחד.
> - **B:** הן משתמשות ב־**DynamoDB Streams**, לא ב־S3 (ראה [[#29.3 איך השכפל עובד|29.3]]).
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
> התשובה: **C**. ‏PITR מאפשר לשחזר טבלה לכל נקודת זמן ב־**35 הימים** האחרונים, ומגן מפני כתיבה או מחיקה בטעות (ראה [[#29.5 גיבוי ושחזור|29.5]]).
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
> התשובה: **C**. ‏global table הוא פתרון **מנוהל**, ‏**multi-Region** ו־**multi-active**, שמסנכרן את הטבלאות בין ה־Regions בלי לבנות פתרון שכפול משלכם (ראה [[#29.2 Global tables|29.2]]).
> - **A:** טבלאות עם אותו שם לא מסתנכרנות לבד.
> - **B:** סנכרון שכותבים בעצמכם הוא בדיוק התקורה שרוצים לחסוך.
> - **D:** ב־global table אין טבלה ראשית ו־read replicas. כל replica מקבלת גם כתיבות.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן DOP-C02](https://d1.awsstatic.com/training-and-certification/docs-devops-pro/AWS-Certified-DevOps-Engineer-Professional_Sample-Questions.pdf), שאלה 8 (בניסוח חופשי).
