---
publish: true
url: dynamodb/27-partitions-and-secondary-indexes
description: איך DynamoDB מחלק נתונים ל-partitions לפי ה-hash של ה-partition key, ושני סוגי ה-secondary indexes - local ו-global.
---
# חלק 27: Partitions ו־secondary indexes

## 27.1 Partitions

> [!הגדרה] Partition
> **הקצאה של אחסון** לטבלה. היא מגובה בכונני **SSD** (solid state drives), ומשוכפלת **אוטומטית על פני כמה Availability Zones** ב־Region. את ניהול ה־partitions DynamoDB עושה **לגמרי בעצמו**.

> [!חשוב] ה־partition key קובע את ה־partition
> נתוני הטבלה נשמרים ב־partitions **לפי ה־partition key**.
> - **Simple primary key:** DynamoDB שומר ומחזיר כל פריט לפי **ערך ה־partition key** שלו.
> - **Composite primary key:** DynamoDB שומר את כל הפריטים עם **אותו partition key** **קרוב פיזית** זה לזה, ו**ממיין** אותם בתוך ה־partition לפי ה־sort key.

ל־keys יש גם שמות נוספים:

- ה־**partition key** נקרא גם **hash attribute**.
- ה־**sort key** נקרא גם **range attribute**.

## 27.2 דוגמה: simple primary key

לטבלה `Pets` יש **simple primary key** (‏`AnimalType`), והיא מתפרסת על כמה partitions.

> [!הגדרה] Hash function
> פונקציה של DynamoDB שמקבלת את **ערך ה־partition key** כקלט, והפלט שלה **קובע לאיזה partition** הנתונים ייכנסו.

כשמוסיפים פריט, DynamoDB מחשב את ה־**hash** של ה־partition key (כאן, של המחרוזת `Dog`) כדי לקבוע באיזה partition לשים אותו. שימו לב: **הפריטים לא נשמרים בסדר ממוין**.

## 27.3 דוגמה: composite primary key

עכשיו ל־`Pets` יש **composite primary key**: ‏`AnimalType` (‏partition key) ו־`Name` (‏sort key).

1. DynamoDB שוב מחשב את ה־hash של ה־partition key, כדי לקבוע באיזה partition לשים את הפריט.
2. ב־partition הזה כבר יש כמה פריטים עם אותו partition key.
3. לכן DynamoDB שומר את הפריט החדש **בין הפריטים עם אותו partition key**, **בסדר עולה לפי ה־sort key**.

בדוגמה, הפריט עם `Dog` ו־`Rover` נכתב בין `Fido` ל־`Spot`.

לסיכום, כך עובדים partitions:

- עם **simple primary key**, ה־key קובע לאיזה partition הפריט נכנס.
- עם **composite primary key**, ה־partition key **עדיין** קובע את ה־partition, אבל **הסדר בתוכו** נקבע לפי ה־sort key.
- **המפתח לא כותב את פונקציית ה־hash**: DynamoDB משתמש בפונקציה **פנימית** משלו.

## 27.4 Secondary indexes

שאילתה רגילה עובדת לפי ה־**primary key**. מה אם רוצים לחפש לפי **attributes אחרים**?

> [!הגדרה] Secondary index
> אינדקס שמגדיר **key חלופי** (alternate key), כדי להריץ שאילתות לפי attributes **שאינם חלק מה־primary key** של הטבלה, בנוסף לשאילתות לפי ה־primary key.

secondary index מכיל:

- את ה־attributes של ה־**key החלופי**.
- את ה־attributes של ה־**primary key** (‏partition key ו־sort key).
- **תת־קבוצה אופציונלית** של attributes אחרים מטבלת הבסיס (**projected attributes**). כשיוצרים אינדקס, קובעים אילו attributes **יועתקו** (projected) אליו. לכל הפחות, DynamoDB מעתיק את attributes ה־key.

## 27.5 Local מול global

> [!הגדרה] Local secondary index (LSI)
> אינדקס עם **אותו partition key** כמו טבלת הבסיס, אבל **sort key שונה**. הוא **local** כי כל partition שלו מוגבל ל־partition של טבלת הבסיס עם אותו ערך partition key.

> [!הגדרה] Global secondary index (GSI)
> אינדקס עם partition key ו־sort key, ש**שניהם יכולים להיות שונים** מה־keys של טבלת הבסיס. הוא **global** כי שאילתות עליו יכולות להתפרס על **כל הנתונים** בטבלה, **בכל ה־partitions**.

> [!חשוב] LSI מול GSI
> | | **Local secondary index** | **Global secondary index** |
> | --- | --- | --- |
> | **Partition key** | **אותו** כמו בטבלה | יכול להיות **שונה** |
> | **Sort key** | **שונה** (כל attribute סקלרי) | יכול להיות **שונה** |
> | **טווח** | partition אחד של הטבלה | כל הנתונים, בכל ה־partitions |
> | **מגבלת גודל** | סך הפריטים המאונדקסים לכל ערך partition key **עד 10 GB** | **אין** מגבלת גודל |
> | **Provisioned throughput** | **משותף** עם הטבלה | **נפרד**, הגדרות קריאה/כתיבה משלו |
> | **כמה אפשר לטבלה** | עד **5** | עד **20** (ברירת מחדל) |

## 27.6 דוגמאות

לטבלה `Music` יש partition key ‏`Artist` ו־sort key ‏`SongTitle`. אפשר לשאול לפי `Artist`, או לפי `Artist` ו־`SongTitle`.

> [!דוגמה] לדוגמה: LSI: לפי אמן ואלבום
> טבלת `Music`:
>
> | Artist (partition key) | SongTitle (sort key) | AlbumTitle | Genre | Price | CriticRating | Year |
> | --- | --- | --- | --- | --- | --- | --- |
> | No One You Know | My Dog Spot | Hey Now | Country | 1.98 | 8.4 | |
> | No One You Know | Somewhere Down the Road | Somewhat Famous | Country | | 8.4 | 1984 |
> | The Acme Band | Look Out, World | The Buck Starts Here | Rock | 0.99 | | |
>
> האינדקס `ArtistAlbumTitle`:
>
> | Artist (partition key) | AlbumTitle (sort key) | SongTitle | Genre |
> | --- | --- | --- | --- |
> | No One You Know | Hey Now | My Dog Spot | Country |
> | No One You Know | Somewhat Famous | Somewhere Down the Road | Country |
> | The Acme Band | The Buck Starts Here | Look Out, World | Rock |
>
> רוצים לשאול לפי `Artist` **ו־`AlbumTitle`**. יוצרים **local secondary index** בשם `ArtistAlbumTitle` מטבלת `Music`: **אותו partition key** (‏`Artist`), אבל **sort key אחר** (‏`AlbumTitle`).

> [!דוגמה] לדוגמה: GSI: לפי ז'אנר ואלבום
> האינדקס `GenreAlbumTitle`:
>
> | Genre (partition key) | AlbumTitle (sort key) | Artist | SongTitle |
> | --- | --- | --- | --- |
> | Country | Hey Now | No One You Know | My Dog Spot |
> | Country | Somewhat Famous | No One You Know | Somewhere Down the Road |
> | Rock | The Buck Starts Here | The Acme Band | Look Out, World |
>
> רוצים לשאול לפי `Genre` ו־`AlbumTitle`. **אי אפשר** לעשות את זה על טבלת `Music`. לכן יוצרים **global secondary index** בשם `GenreAlbumTitle`, שבו `Genre` הוא ה־partition key ו־`AlbumTitle` הוא ה־sort key, ושואלים את האינדקס כמעט כמו שואלים את הטבלה.
>
> שימו לב: השילוב של `Genre` ו־`AlbumTitle` **לא חייב להיות ייחודי**, כי כמה אלבומים יכולים להיות באותו ז'אנר.

> [!חשוב] איך מחליטים
> אם ה־partition key **נשאר אותו דבר** ורק רוצים למיין או לחפש לפי attribute אחר → **LSI**. אם צריך **partition key אחר** → **GSI**.

> [!אמלק] אמל"ק
> - **Partition** = הקצאת אחסון לטבלה, על SSD, משוכפלת בין AZs, ומנוהלת לגמרי על ידי DynamoDB.
> - ה־**hash** של ה־**partition key** (‏hash attribute) קובע את ה־partition. עם composite key, הפריטים באותו partition **ממוינים לפי ה־sort key** (‏range attribute).
> - **Secondary index** = key חלופי לשאילתות לפי attributes שאינם ב־primary key, עם projected attributes.
> - **LSI** = אותו partition key, sort key שונה, עד 10 GB לכל ערך partition key, throughput משותף, עד 5.
> - **GSI** = partition key ו־sort key שונים, על כל הנתונים, בלי מגבלת גודל, throughput נפרד, עד 20.

## 27.7 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which statement about partitions in Amazon DynamoDB is true?
>
> - A. DynamoDB stores data in partitions and chooses the partition based on the range attribute
> - B. If a table has a simple primary key, DynamoDB stores and retrieves each item based on its hash attribute
> - C. If a table has a composite primary key, DynamoDB sorts the items by the sort key before it chooses a partition
> - D. The developer writes a hash function that tells DynamoDB how to partition the items

> [!תשובה]- תשובה
> התשובה: **B**. ה־partition key נקרא גם **hash attribute**, וה־hash שלו קובע באיזה partition הפריט נשמר (ראה [[#27.1 Partitions|27.1]]).
> - **A:** ה־range attribute (‏sort key) **לא** קובע את ה־partition.
> - **C:** ה־partition נבחר לפי ה־hash של ה־partition key. המיון לפי ה־sort key קורה **בתוך** ה־partition.
> - **D:** ‏DynamoDB משתמש בפונקציית hash **פנימית** משלו.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 2
> A developer has a restaurants table that can be queried by name (the partition key), or by name and location (the sort key). The developer also wants to query by type of cuisine and average customer rating.
>
> What should the developer do?
>
> - A. Set up a local secondary index on cuisine and customer rating
> - B. Set up a global secondary index on cuisine and customer rating
> - C. Change the table's primary key to a composite key of cuisine and customer rating
> - D. Run a query that uses the cuisine and average customer rating attributes

> [!תשובה]- תשובה
> התשובה: **B**. כדי לשאול לפי attributes **שונים** מה־partition key וה־sort key, צריך **GSI**: הוא יכול להיות על שני attributes אחרים לגמרי, בלי לשנות את ה־primary key של הטבלה (ראה [[#27.5 Local מול global|27.5]]).
> - **A:** ‏LSI נותן רק sort key אחר **עם אותו partition key**, וזה לא עוזר כאן.
> - **C:** שינוי ה־primary key היה **מבטל** את השאילתות המקוריות (לפי שם, או שם ומיקום).
> - **D:** אי אפשר לשאול ביעילות לפי attributes שאינם key בלי GSI. נשאר רק Scan, שלא יעיל.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 3
> True or false: a global secondary index can have a partition key and a sort key that are different from those of the base table.
>
> - A. True
> - B. False

> [!תשובה]- תשובה
> התשובה: **A**. ל־GSI יכולים להיות partition key ו־sort key **שונים** מאלה של הטבלה. רק ל־LSI חייב להיות אותו partition key (ראה [[#27.5 Local מול global|27.5]]).
>
> מקור: [שאלות לדוגמה של Whizlabs למבחן Developer Associate](https://www.whizlabs.com/blog/aws-developer-associate-exam-questions/), שאלה 11 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> A DynamoDB table already has a GSI on `customerId`. Queries that filter on the non-key attribute `orderStatus` are slow and expensive at scale.
>
> The team wants queries by `orderStatus`, sorted by `orderDate`, to be fast. Which two actions should the developer take? (Select TWO.)
>
> - A. Project `orderStatus` into the existing `customerId` GSI, so Scans on that index run faster
> - B. Create a new GSI with `orderStatus` as the partition key and `orderDate` as the sort key
> - C. Raise the table's on-demand throughput, so Scans that filter on `orderStatus` don't use too much capacity
> - D. Change the code to Query the new index with a key condition, instead of a Scan with a filter
> - E. Rename `orderStatus` to `status`, so DynamoDB indexes it automatically

> [!תשובה]- תשובה
> התשובה: **B** ו־**D**. כדי לשאול לפי attribute **אחר** מה־partition key של הטבלה צריך **GSI** (ראה [[#27.5 Local מול global|27.5]]). כאן `orderStatus` הוא ה־partition key של האינדקס ו־`orderDate` ה־sort key, שקובע את המיון. אחר כך עושים **Query** על האינדקס, כי Scan קורא את **כל** הפריטים ולכן יקר (ראה [[ח - NoSQL עם DynamoDB/29 - פעולות על טבלאות#29.8 Query מול Scan|29.8]]).
> - **A:** ‏Scan נשאר Scan, גם על אינדקס.
> - **C:** משלמים יותר על אותה פעולה יקרה.
> - **E:** ‏DynamoDB לא מאנדקס attributes לפי השם שלהם.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 2 (בניסוח חופשי).
