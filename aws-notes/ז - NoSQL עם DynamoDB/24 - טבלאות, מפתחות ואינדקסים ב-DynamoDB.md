---
publish: true
url: dynamodb/24-tables-keys-and-indexes
description: איך DynamoDB מארגן נתונים - טבלאות, פריטים ו-attributes, ה-primary key (simple ו-composite), איך ה-partition key קובע איפה הנתונים נשמרים, ו-secondary indexes (local ו-global) לחיפוש לפי attributes אחרים.
---
# חלק 24: טבלאות, מפתחות ואינדקסים ב־DynamoDB

הפרק הזה מסביר **איך DynamoDB מארגן נתונים**, ובמיוחד למה ה־**key** של הטבלה הוא הדבר הכי חשוב בה. הוא עונה על ארבע שאלות:

- ממה בנויה טבלה, ומה אפשר לשמור בה? ([[#24.1 טבלה, פריט ו־attribute|24.1]], [[#24.2 מה אפשר לשמור ב־attribute|24.2]])
- איך מזהים כל פריט? ([[#24.3 ה־primary key|24.3]])
- איפה הנתונים נשמרים בפועל? ([[#24.4 Partitions: איפה הנתונים נשמרים|24.4]])
- ואיך מחפשים לפי משהו שאינו ה־key? ([[#24.5 Secondary indexes: חיפוש לפי attributes אחרים|24.5]], [[#24.6 דוגמה: טבלת Music|24.6]])

## 24.1 טבלה, פריט ו־attribute

DynamoDB שומר נתונים ב**טבלאות**. כל טבלה בנויה משלוש שכבות:

> [!הגדרה] Table (טבלה)
> המקום ש־DynamoDB שומר בו נתונים. טבלה מכילה **פריטים**.

> [!הגדרה] Item (פריט)
> **קבוצה של attributes** שאפשר לזהות באופן ייחודי מבין כל שאר הפריטים בטבלה. בטבלה יש אפס פריטים או יותר.

> [!הגדרה] Attribute
> **רכיב נתונים בסיסי**: משהו שלא צריך לפרק ליותר חלקים. כל פריט מורכב מ־attribute אחד או יותר.

אם אתם מכירים מסד רלציוני ([[ז - NoSQL עם DynamoDB/23 - מסדי נתונים ב-AWS#23.1 שני סוגי מסדי נתונים|23.1]]): **פריט** מקביל ל**שורה**, ו־**attribute** מקביל ל**עמודה**.

> [!חשוב] בלי סכמה מוגדרת מראש
> בניגוד למסד רלציוני, ב־DynamoDB **אין סכמה** שקובעת מראש אילו attributes יש בטבלה. לפריט יכול להיות **כל מספר של attributes**, ופריטים שונים **באותה טבלה** יכולים להיות עם attributes שונים. הדבר היחיד שחייב להיות בכל פריט הוא ה־**key** שלו ([[#24.3 ה־primary key|24.3]]).

## 24.2 מה אפשר לשמור ב־attribute

לכל attribute יש **שם וערך**. הערך יכול להיות משלושה סוגים:

| סוג | מה זה | אפשרויות |
| --- | --- | --- |
| **Scalar** | ערך בודד | Number, ‏String, ‏Binary, ‏Boolean, ‏Null |
| **Set** | כמה ערכים מאותו סוג | String set, ‏Number set, ‏Binary set |
| **Document** | מבנה בתוך מבנה | **List** (רשימה) ו־**Map** (קבוצת שדות עם שמות) |

לפי זה יש שני סגנונות של פריטים: **key-value item**, שורה פשוטה עם attributes רגילים, ו־**document item**, שיש בו attributes מסוג List או Map, כמו ב־JSON.

**הגודל של פריט** הוא סכום האורכים של **השמות והערכים** של כל ה־attributes שלו. פריט יכול להיות **עד 400 KB**.

> [!לא-קריטי]- לא קריטי: דוגמה לכל אחד משני סוגי הפריטים
> **Key-value item:** שורה אחת עם attributes פשוטים. `Title` הוא String, ‏`Price` הוא Number, ו־`InCirculation` הוא Boolean.
>
> | ItemNumber | Title | LeadActor | Price | InCirculation |
> | --- | --- | --- | --- | --- |
> | 12 | My Favorite Video | Mateo Jackson | 5.00 | true |
>
> **Document item** ב־JSON: `next_anniversary` הוא **Map** (שדות year, ‏month ו־day), ו־`children` הוא **List**.
>
> ```json
> {
>     "person_id": 123,
>     "last_name": "Doe",
>     "first_name": "John",
>     "next_anniversary": {
>         "year": 2021,
>         "month": 5,
>         "day": 30
>     },
>     "children": ["Paulo", "Richard", "Jane", "Mary"]
> }
> ```

## 24.3 ה־primary key

> [!הגדרה] Primary key
> ה־attribute (או שני attributes) ש**מזהים באופן ייחודי כל פריט** בטבלה. **אין שני פריטים עם אותו primary key.**

ל־primary key יש שני חלקים: **partition key** (חובה) ו־**sort key** (אופציונלי). לפי זה יש שני סוגים:

> [!הגדרה] Simple primary key
> מורכב מ**attribute אחד**, שנקרא **partition key**. DynamoDB בונה **אינדקס לא ממוין** על ה־attribute הזה, וכל פריט מזוהה לפי **ערך ה־partition key** שלו.

> [!הגדרה] Composite primary key
> מורכב **משני attributes**: ה־**partition key** וה־**sort key**. DynamoDB בונה **אינדקס לא ממוין** על ה־partition key, ו**אינדקס ממוין** על ה־sort key.

> [!חשוב] מה חייב להיות ייחודי?
> ב־simple key, **ערך ה־partition key** חייב להיות ייחודי. ב־composite key **שני פריטים יכולים להיות עם אותו partition key**, אבל אז הם **חייבים להיות עם sort key שונה**. **השילוב** של שניהם הוא שמזהה פריט באופן ייחודי.

> [!דוגמה] לדוגמה: חיישנים עם simple key
> בטבלה `SensorLocation` ה־primary key הוא `SensorId` בלבד, ולכן הוא ה־partition key. כל ערך מופיע פעם אחת (`SensorA`, ‏`SensorB`), ולכל חיישן יש **בדיוק מיקום אחד**: קו רוחב וקו אורך.
>
> | SensorId (partition key) | Latitude | Longitude |
> | --- | --- | --- |
> | SensorA | 40.712784 | -74.005941 |
> | SensorB | 35.689488 | 139.691706 |

> [!דוגמה] לדוגמה: קריאות של חיישנים עם composite key
> בטבלה `SensorReadings` ה־primary key הוא `SensorId` (‏partition key) ו־`Time` (‏sort key). לכל חיישן יש **הרבה פריטים**, קריאה אחת לכל זמן, וה**שילוב** של `SensorId` ו־`Time` מזהה כל פריט. כך אפשר **לשאול את הטבלה על כל הקריאות של חיישן מסוים**.
>
> | SensorId (partition key) | Time (sort key) | Value |
> | --- | --- | --- |
> | SensorA | 2021-01-03T10:15:30 | 30 |
> | SensorA | 2021-01-04T10:19:30 | 35 |
> | SensorB | 2021-03-04T11:21:20 | 28 |

אפשר לחשוב על זה כך: ה־primary key (‏partition key, ו־sort key אם יש) הוא ה־**key**, ושאר ה־attributes הם ה־**value** שמתאים לו. לכן DynamoDB הוא גם **key-value store** וגם **document store**.

## 24.4 Partitions: איפה הנתונים נשמרים

עד עכשיו ראינו מה רואים מבחוץ: טבלה, פריטים ו־keys. מה קורה מתחת?

> [!הגדרה] Partition
> **הקצאה של אחסון** לטבלה, על כונני **SSD** (solid state drives), שמשוכפלת **אוטומטית על פני כמה Availability Zones** ב־Region ([[ג - התשתית הגלובלית של AWS/11 - Regions ו-Availability Zones#11.4 Availability Zones|11.4]]).

את ניהול ה־partitions DynamoDB עושה **לגמרי בעצמו**: אין צורך להקים אותם או לתחזק אותם. זה חלק ממה ש"שירות מנוהל" אומר ([[א - מושגי ענן/05 - מודל האחריות המשותפת#5.1 מי אחראי על מה|5.1]]).

טבלה גדולה מתפרסת על **כמה partitions**, וכל פריט יושב באחד מהם. מי קובע באיזה? ה־**partition key**.

> [!הגדרה] Hash function
> פונקציה של DynamoDB שמקבלת את **ערך ה־partition key** כקלט, והפלט שלה **קובע לאיזה partition** הנתונים ייכנסו.

כשמוסיפים פריט, DynamoDB מחשב את ה־**hash** של ה־partition key כדי לדעת לאיזה partition לשים אותו. וכשקוראים פריט, אותו חישוב מוביל ישר ל־partition הנכון. את פונקציית ה־hash **אתם לא כותבים**: DynamoDB משתמש בפונקציה **פנימית** משלו.

בגלל זה ל־keys יש עוד שמות: ה־**partition key** נקרא גם **hash attribute**, וה־**sort key** נקרא גם **range attribute** (בקוד של `CreateTable` תראו אותם כ־`HASH` ו־`RANGE`, ב־[[ז - NoSQL עם DynamoDB/25 - הפעולות של DynamoDB#25.2 יצירת טבלה: CreateTable|25.2]]).

מה קורה בתוך ה־partition תלוי בסוג ה־key:

| סוג ה־primary key | איך נבחר ה־partition | הסדר של הפריטים |
| --- | --- | --- |
| **Simple** | לפי ה־hash של ה־partition key | **לא ממוינים** |
| **Composite** | לפי ה־hash של ה־partition key. כל הפריטים עם אותו partition key נשמרים **קרוב פיזית** זה לזה | **ממוינים בסדר עולה** לפי ה־sort key |

> [!דוגמה] לדוגמה: הטבלה Pets
> **עם simple key** (‏`AnimalType`): כשמוסיפים פריט של `Dog`, DynamoDB מחשב את ה־hash של המחרוזת `Dog`, ולפיו בוחר partition. הפריטים לא נשמרים בסדר ממוין.
>
> **עם composite key** (‏`AnimalType` כ־partition key ו־`Name` כ־sort key): DynamoDB שוב מחשב את ה־hash של `Dog` כדי לבחור partition. ב־partition הזה כבר יש כמה פריטים עם `Dog`, ולכן הוא שומר את הפריט החדש **ביניהם**, בסדר עולה לפי ה־sort key. הפריט `Dog` + `Rover` נכתב בין `Fido` ל־`Spot`.

## 24.5 Secondary indexes: חיפוש לפי attributes אחרים

שאילתה רגילה עובדת לפי ה־**primary key**. אבל מה אם רוצים לחפש לפי attribute שהוא **לא** ב־key? בלי עזרה, האפשרות היחידה היא **Scan**: לעבור על **כל הפריטים** בטבלה, וזה איטי ויקר ([[ז - NoSQL עם DynamoDB/25 - הפעולות של DynamoDB#25.5 קריאה: GetItem, Query ו־Scan|25.5]]). בשביל זה יש secondary indexes.

> [!הגדרה] Secondary index
> אינדקס שמגדיר **key חלופי** (alternate key), כדי להריץ שאילתות לפי attributes **שאינם חלק מה־primary key** של הטבלה, בנוסף לשאילתות לפי ה־primary key.

אפשר לחשוב עליו כעל עותק של הטבלה שמסודר לפי key אחר. מה יש בו:

- את ה־attributes של ה־**key החלופי**.
- את ה־attributes של ה־**primary key** של הטבלה (‏partition key ו־sort key).
- **תת־קבוצה אופציונלית** של attributes אחרים מטבלת הבסיס (**projected attributes**). כשיוצרים אינדקס, בוחרים אילו attributes **יועתקו** אליו. לכל הפחות, DynamoDB מעתיק את attributes ה־key.

יש שני סוגים של אינדקסים:

> [!הגדרה] Local secondary index (LSI)
> אינדקס עם **אותו partition key** כמו טבלת הבסיס, אבל **sort key שונה**. הוא **local** כי כל partition שלו מוגבל ל־partition של טבלת הבסיס עם אותו ערך partition key.

> [!הגדרה] Global secondary index (GSI)
> אינדקס עם partition key ו־sort key ש**שניהם יכולים להיות שונים** מה־keys של טבלת הבסיס. הוא **global** כי שאילתות עליו יכולות להתפרס על **כל הנתונים** בטבלה, **בכל ה־partitions**.

> [!חשוב] איך מחליטים
> אם ה־partition key **נשאר אותו דבר** ורק רוצים למיין או לחפש לפי attribute אחר → **LSI**. אם צריך **partition key אחר** → **GSI**.

| | **Local secondary index** | **Global secondary index** |
| --- | --- | --- |
| **Partition key** | **אותו** כמו בטבלה | יכול להיות **שונה** |
| **Sort key** | **שונה** (כל attribute סקלרי) | יכול להיות **שונה** |
| **טווח** | partition אחד של הטבלה | כל הנתונים, בכל ה־partitions |
| **מגבלת גודל** | סך הפריטים המאונדקסים לכל ערך partition key **עד 10 GB** | **אין** מגבלת גודל |
| **Provisioned throughput** (כמה קריאות וכתיבות מותר לטבלה, ראו RCU ו־WCU ב־[[ז - NoSQL עם DynamoDB/25 - הפעולות של DynamoDB#25.2 יצירת טבלה: CreateTable\|25.2]]) | **משותף** עם הטבלה | **נפרד**, הגדרות קריאה/כתיבה משלו |
| **כמה אפשר לטבלה** | עד **5** | עד **20** (ברירת מחדל) |

שואלים אינדקס עם **Query**, כמעט כמו ששואלים את הטבלה עצמה.

## 24.6 דוגמה: טבלת Music

לטבלה `Music` יש partition key ‏`Artist` ו־sort key ‏`SongTitle`. אפשר לשאול לפי `Artist`, או לפי `Artist` ו־`SongTitle`.

| Artist (partition key) | SongTitle (sort key) | AlbumTitle | Genre | Price | CriticRating | Year |
| --- | --- | --- | --- | --- | --- | --- |
| No One You Know | My Dog Spot | Hey Now | Country | 1.98 | 8.4 | |
| No One You Know | Somewhere Down the Road | Somewhat Famous | Country | | 8.4 | 1984 |
| The Acme Band | Look Out, World | The Buck Starts Here | Rock | 0.99 | | |

**רוצים לשאול לפי `Artist` ו־`AlbumTitle` → LSI.** ה־partition key נשאר `Artist`, ורק ה־sort key משתנה ל־`AlbumTitle`. יוצרים **local secondary index** בשם `ArtistAlbumTitle`:

| Artist (partition key) | AlbumTitle (sort key) | SongTitle | Genre |
| --- | --- | --- | --- |
| No One You Know | Hey Now | My Dog Spot | Country |
| No One You Know | Somewhat Famous | Somewhere Down the Road | Country |
| The Acme Band | The Buck Starts Here | Look Out, World | Rock |

**רוצים לשאול לפי `Genre` ו־`AlbumTitle` → GSI.** `Genre` הוא לא ה־partition key של `Music`, ולכן **אי אפשר** לשאול לפיו על הטבלה. יוצרים **global secondary index** בשם `GenreAlbumTitle`, שבו `Genre` הוא ה־partition key ו־`AlbumTitle` הוא ה־sort key:

| Genre (partition key) | AlbumTitle (sort key) | Artist | SongTitle |
| --- | --- | --- | --- |
| Country | Hey Now | No One You Know | My Dog Spot |
| Country | Somewhat Famous | No One You Know | Somewhere Down the Road |
| Rock | The Buck Starts Here | The Acme Band | Look Out, World |

שימו לב: השילוב של `Genre` ו־`AlbumTitle` **לא חייב להיות ייחודי**, כי כמה אלבומים יכולים להיות באותו ז'אנר.

> [!אמלק] אמל"ק
> - **טבלה** → **פריטים** (כמו שורות) → **attributes** (כמו עמודות). **בלי סכמה:** לפריטים שונים יכולים להיות attributes שונים. פריט עד **400 KB**.
> - **סוגי ערכים:** Scalar (מספר, מחרוזת, בינארי, בוליאני, null), ‏Set, ‏Document (‏List, ‏Map).
> - **Primary key** מזהה כל פריט. **Simple** = partition key בלבד. **Composite** = **partition key + sort key**: אותו partition key יכול לחזור, אבל **השילוב** ייחודי.
> - **Partition** = הקצאת אחסון על SSD, משוכפלת בין AZs ומנוהלת על ידי DynamoDB. ה־**hash** של ה־**partition key** (‏hash attribute) קובע את ה־partition. עם composite key, הפריטים באותו partition **ממוינים לפי ה־sort key** (‏range attribute).
> - **Secondary index** = key חלופי לחיפוש לפי attributes שאינם ב־primary key, עם projected attributes.
> - **LSI** = אותו partition key, sort key שונה, עד 10 GB לכל ערך partition key, throughput משותף, עד 5. **GSI** = partition key ו־sort key שונים, על כל הנתונים, בלי מגבלת גודל, throughput נפרד, עד 20.

## 24.7 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which component is part of an Amazon DynamoDB table?
>
> - A. A predefined schema
> - B. SQL-based queries
> - C. Attributes
> - D. Columns

> [!תשובה]- תשובה
> התשובה: **C**. הרכיבים של DynamoDB הם טבלאות, פריטים, **attributes** ו־primary keys (ראה [[#24.1 טבלה, פריט ו־attribute|24.1]]).
> - **A:** ‏DynamoDB הוא NoSQL **בלי סכמה** קבועה.
> - **B:** ‏DynamoDB משתמש ב־PartiQL, לא ב־SQL רגיל.
> - **D:** "עמודות" זה מונח של מסדים רלציוניים. המקבילה ב־DynamoDB היא attributes.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 2
> What is the DynamoDB data model?
>
> - A. Items have keys and attributes, and an attribute has a name and a value
> - B. Database, then tables, then items, then attributes
> - C. A table is a collection of items, each item has a key and one or more attributes, and an attribute has a name and a value
> - D. A database is a collection of tables, tables have keys and attributes, and an attribute has a name and a value

> [!תשובה]- תשובה
> התשובה: **C**. הנתונים נשמרים **בטבלאות**, טבלה מכילה **פריטים**, וכל פריט הוא קבוצה של **attributes** עם primary key שמזהה אותו (ראה [[#24.1 טבלה, פריט ו־attribute|24.1]]).
> - **A:** חסרה הטבלה, שמכילה את הפריטים.
> - **B** ו־**D:** אין ב־DynamoDB רמה של "database" מעל הטבלאות. ב־**D** גם המפתחות שייכים לפריטים, לא לטבלה.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על DynamoDB](https://jayendrapatil.com/aws-dynamodb/), שאלה 11 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> A DynamoDB table named SensorReadings stores sensor readings. A sensor ID attribute is the partition key, and a timestamp attribute is the sort key.
>
> Which statement is true?
>
> - A. The sensor ID together with the timestamp is a simple primary key
> - B. No two items in the table can have the same partition key
> - C. No two items in the table can have the same sort key
> - D. No two items in the table can have the same primary key

> [!תשובה]- תשובה
> התשובה: **D**. כשיש partition key ו־sort key, **השילוב** שלהם הוא ה־primary key, והוא חייב להיות **ייחודי** לכל פריט (ראה [[#24.3 ה־primary key|24.3]]).
> - **A:** ‏simple primary key הוא רק partition key. כאן זה **composite**.
> - **B:** פריטים **יכולים** לחלוק partition key, אם ה־sort keys שלהם שונים.
> - **C:** ‏sort keys **יכולים** לחזור, כל עוד ה־partition keys שונים.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 4
> Which statement about partitions in Amazon DynamoDB is true?
>
> - A. DynamoDB stores data in partitions and chooses the partition based on the range attribute
> - B. If a table has a simple primary key, DynamoDB stores and retrieves each item based on its hash attribute
> - C. If a table has a composite primary key, DynamoDB sorts the items by the sort key before it chooses a partition
> - D. The developer writes a hash function that tells DynamoDB how to partition the items

> [!תשובה]- תשובה
> התשובה: **B**. ה־partition key נקרא גם **hash attribute**, וה־hash שלו קובע באיזה partition הפריט נשמר (ראה [[#24.4 Partitions: איפה הנתונים נשמרים|24.4]]).
> - **A:** ה־range attribute (‏sort key) **לא** קובע את ה־partition.
> - **C:** ה־partition נבחר לפי ה־hash של ה־partition key. המיון לפי ה־sort key קורה **בתוך** ה־partition.
> - **D:** ‏DynamoDB משתמש בפונקציית hash **פנימית** משלו.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 5
> A developer has a restaurants table that can be queried by name (the partition key), or by name and location (the sort key). The developer also wants to query by type of cuisine and average customer rating.
>
> What should the developer do?
>
> - A. Set up a local secondary index on cuisine and customer rating
> - B. Set up a global secondary index on cuisine and customer rating
> - C. Change the table's primary key to a composite key of cuisine and customer rating
> - D. Run a query that uses the cuisine and average customer rating attributes

> [!תשובה]- תשובה
> התשובה: **B**. כדי לשאול לפי attributes **שונים** מה־partition key וה־sort key, צריך **GSI**: הוא יכול להיות על שני attributes אחרים לגמרי, בלי לשנות את ה־primary key של הטבלה (ראה [[#24.5 Secondary indexes: חיפוש לפי attributes אחרים|24.5]]).
> - **A:** ‏LSI נותן רק sort key אחר **עם אותו partition key**, וזה לא עוזר כאן.
> - **C:** שינוי ה־primary key היה **מבטל** את השאילתות המקוריות (לפי שם, או שם ומיקום).
> - **D:** אי אפשר לשאול ביעילות לפי attributes שאינם key בלי GSI. נשאר רק Scan, שלא יעיל.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 6
> True or false: a global secondary index can have a partition key and a sort key that are different from those of the base table.
>
> - A. True
> - B. False

> [!תשובה]- תשובה
> התשובה: **A**. ל־GSI יכולים להיות partition key ו־sort key **שונים** מאלה של הטבלה. רק ל־LSI חייב להיות אותו partition key (ראה [[#24.5 Secondary indexes: חיפוש לפי attributes אחרים|24.5]]).
>
> מקור: [שאלות לדוגמה של Whizlabs למבחן Developer Associate](https://www.whizlabs.com/blog/aws-developer-associate-exam-questions/), שאלה 11 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 7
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
> התשובה: **B** ו־**D**. כדי לשאול לפי attribute **אחר** מה־partition key של הטבלה צריך **GSI** (ראה [[#24.5 Secondary indexes: חיפוש לפי attributes אחרים|24.5]]). כאן `orderStatus` הוא ה־partition key של האינדקס ו־`orderDate` ה־sort key, שקובע את המיון. אחר כך עושים **Query** על האינדקס, כי Scan קורא את **כל** הפריטים ולכן יקר.
> - **A:** ‏Scan נשאר Scan, גם על אינדקס.
> - **C:** משלמים יותר על אותה פעולה יקרה.
> - **E:** ‏DynamoDB לא מאנדקס attributes לפי השם שלהם.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 2 (בניסוח חופשי).
