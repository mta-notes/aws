---
publish: true
url: dynamodb/23-tables-keys-and-indexes
description: איך DynamoDB מארגן נתונים - טבלאות, פריטים ו-attributes, ה-primary key (simple ו-composite), איך ה-partition key קובע איפה הנתונים נשמרים, ו-secondary indexes (local ו-global) לחיפוש לפי attributes אחרים.
---
# חלק 23: טבלאות, מפתחות ואינדקסים ב־DynamoDB

הפרק הזה מסביר **איך DynamoDB מארגן נתונים**. הרעיון המרכזי: DynamoDB מוצא כל פריט לפי ה־**key** שלו, ולכן ה־key הוא הדבר הכי חשוב בטבלה. הפרק עונה על ארבע שאלות:

- ממה בנויה טבלה, ומה אפשר לשמור בה? ([[#23.1 טבלה, פריט ו־attribute|23.1]], [[#23.2 מה אפשר לשמור ב־attribute|23.2]])
- איך מזהים כל פריט? ([[#23.3 ה־primary key|23.3]])
- איפה הנתונים נשמרים בפועל? ([[#23.4 Partitions: איפה הנתונים נשמרים|23.4]])
- ואיך מחפשים לפי משהו שאינו ה־key? ([[#23.5 Secondary indexes: חיפוש לפי attributes אחרים|23.5]], [[#23.6 דוגמה: טבלת Music|23.6]])

## 23.1 טבלה, פריט ו־attribute

DynamoDB שומר נתונים ב**טבלאות**. כל טבלה מכילה **פריטים**, וכל פריט מכיל **attributes**. הכי קל להבין את זה מדוגמה: טבלה בשם `Music`, שבה כל פריט הוא שיר.

![[dynamodb-table-items-attributes.svg|הטבלה Music עם שלושה פריטים, וכל פריט הוא שיר. בכל פריט יש attributes, וכל attribute הוא שם וערך. Artist ו־SongTitle הם ה־key שמזהה את הפריט. לפריט הראשון אין Year, לשני אין Price, ולשלישי אין CriticRating ו־Year|800]]

בציור מסומנים שלושה מושגים. אם אתם מכירים מסד רלציוני ([[ז - NoSQL עם DynamoDB/22 - מסדי נתונים ב-AWS#22.1 שני סוגי מסדי נתונים|22.1]]), לכל אחד מהם יש מקביל שם:

- ① **Table** (טבלה): המקום ש־DynamoDB שומר בו נתונים. בטבלה יש אפס פריטים או יותר. כמו **טבלה** במסד רלציוני.
- ② **Item** (פריט): קבוצה של attributes שאפשר לזהות באופן ייחודי מבין כל שאר הפריטים בטבלה. בציור, שיר אחד. כמו **שורה**.
- ③ **Attribute**: רכיב נתונים בסיסי, משהו שלא צריך לפרק ליותר חלקים. כל פריט מורכב מ־attribute אחד או יותר. בציור, למשל `Genre` עם הערך `Country`. כמו **עמודה**.

יש כאן הבדל אחד גדול ממסד רלציוני:

> [!חשוב] בלי סכמה מוגדרת מראש
> במסד רלציוני קובעים מראש אילו עמודות יש, וכל שורה חייבת להתאים להן. ב־DynamoDB **אין סכמה**: לפריט יכול להיות **כל מספר של attributes**, ופריטים שונים **באותה טבלה** יכולים להיות עם attributes שונים. בציור, לשיר הראשון אין `Year`, לשני אין `Price`, ולשלישי אין `CriticRating` ו־`Year`, וזה בסדר.
>
> הדבר היחיד שחייב להיות בכל פריט הוא ה־**key** שלו, ה־attributes עם סמל המפתח בציור ([[#23.3 ה־primary key|23.3]]).

## 23.2 מה אפשר לשמור ב־attribute

לכל attribute יש **שם וערך**. הערך הוא אחד משלושה סוגים, מהפשוט למורכב:

- **Scalar**: ערך בודד. האפשרויות: Number, ‏String, ‏Binary, ‏Boolean, ‏Null.
- **Set**: כמה ערכים מאותו סוג. האפשרויות: String set, ‏Number set, ‏Binary set.
- **Document**: מבנה בתוך מבנה. האפשרויות: **List** (רשימה) ו־**Map** (קבוצת שדות עם שמות).

בטבלה `Music` כל ה־attributes הם Scalar: טקסט כמו `Genre`, או מספר כמו `Price`. ברוב המקרים זה מספיק.

**הגודל של פריט** הוא סכום האורכים של **השמות והערכים** של כל ה־attributes שלו. פריט יכול להיות **עד 400 KB**.

> [!לא-קריטי]- לא קריטי: key-value item ו־document item
> לפי סוגי הערכים יש שני סגנונות של פריטים: **key-value item**, שורה פשוטה עם attributes רגילים, ו־**document item**, שיש בו attributes מסוג List או Map, כמו ב־JSON.
>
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

## 23.3 ה־primary key

אם אין סכמה, איך DynamoDB יודע איזה פריט מחפשים? בעזרת ה־**primary key**: לכל פריט יש key, ואין שני פריטים עם אותו key. את ה־key מגדירים כשיוצרים את הטבלה.

> [!הגדרה] Primary key
> ה־attribute (או שני attributes) ש**מזהים באופן ייחודי כל פריט** בטבלה. **אין שני פריטים עם אותו primary key.**

ל־primary key יש שני חלקים: **partition key** (חובה) ו־**sort key** (אופציונלי). לפי זה יש שני סוגים:

> [!הגדרה] Simple primary key
> מורכב מ**attribute אחד**, שנקרא **partition key**. כל פריט מזוהה לפי **ערך ה־partition key** שלו, ולכן הערך הזה חייב להיות **ייחודי**.

> [!הגדרה] Composite primary key
> מורכב **משני attributes**: ה־**partition key** וה־**sort key**. **שני פריטים יכולים להיות עם אותו partition key**, אבל אז הם **חייבים להיות עם sort key שונה**. **השילוב** של שניהם הוא שמזהה פריט באופן ייחודי.

![[dynamodb-simple-vs-composite-key.svg|למעלה, simple primary key: בטבלה SensorLocation כל SensorId מופיע פעם אחת, SensorA ו־SensorB, ולכל אחד מיקום אחד. למטה, composite primary key: בטבלה SensorReadings יש ל־SensorA שתי קריאות עם sort key שונה, וזה מותר, ל־SensorB קריאה אחת, ופריט נוסף עם SensorA ואותו Time אסור|800]]

> [!דוגמה] לדוגמה: חיישנים עם simple key
> בטבלה `SensorLocation` ה־primary key הוא `SensorId` בלבד, ולכן הוא ה־partition key. כל ערך מופיע פעם אחת (`SensorA`, ‏`SensorB`), ולכל חיישן יש **בדיוק מיקום אחד**: קו רוחב וקו אורך.

> [!דוגמה] לדוגמה: קריאות של חיישנים עם composite key
> בטבלה `SensorReadings` ה־primary key הוא `SensorId` (‏partition key) ו־`Time` (‏sort key). לכל חיישן יש **הרבה פריטים**, קריאה אחת לכל זמן, וה**שילוב** של `SensorId` ו־`Time` מזהה כל פריט. כך אפשר **לשאול את הטבלה על כל הקריאות של חיישן מסוים**.

אפשר לחשוב על זה כך: ה־primary key (‏partition key, ו־sort key אם יש) הוא ה־**key**, ושאר ה־attributes הם ה־**value** שמתאים לו. לכן DynamoDB הוא גם **key-value store** (מחפשים לפי key ומקבלים value) וגם **document store**.

> [!לא-קריטי]- לא קריטי: מה DynamoDB בונה בשביל ה־key
> ב־**simple key** DynamoDB בונה **אינדקס לא ממוין** על ה־partition key, וכל פריט מזוהה לפי **ערך ה־partition key** שלו.
>
> ב־**composite key** DynamoDB בונה **אינדקס לא ממוין** על ה־partition key, ו**אינדקס ממוין** על ה־sort key.

## 23.4 Partitions: איפה הנתונים נשמרים

עד עכשיו ראינו מה רואים מבחוץ: טבלה, פריטים ו־keys. מה קורה מתחת? DynamoDB לא שומר טבלה גדולה במקום אחד, אלא מחלק אותה ל־**partitions**, וכל פריט יושב באחד מהם.

> [!הגדרה] Partition
> **הקצאה של אחסון** לטבלה, על כונני **SSD** (solid state drives), שמשוכפלת **אוטומטית על פני כמה Availability Zones** ב־Region ([[ג - התשתית הגלובלית של AWS/11 - Regions ו-Availability Zones#11.4 Availability Zones|11.4]]).

את ניהול ה־partitions DynamoDB עושה **לגמרי בעצמו**: אין צורך להקים אותם או לתחזק אותם. זה חלק ממה ש"שירות מנוהל" אומר ([[א - מושגי ענן/05 - מודל האחריות המשותפת#5.1 מי אחראי על מה|5.1]]).

נשאר לשאול: מי קובע באיזה partition הפריט ישב? ה־**partition key**, בעזרת hash function.

> [!הגדרה] Hash function
> פונקציה של DynamoDB שמקבלת את **ערך ה־partition key** כקלט, והפלט שלה **קובע לאיזה partition** הנתונים ייכנסו.

כשמוסיפים פריט, DynamoDB מחשב את ה־**hash** של ה־partition key כדי לדעת לאיזה partition לשים אותו. וכשקוראים פריט, אותו חישוב מוביל ישר ל־partition הנכון. את פונקציית ה־hash **אתם לא כותבים**: DynamoDB משתמש בפונקציה **פנימית** משלו.

בגלל זה ל־keys יש עוד שמות: ה־**partition key** נקרא גם **hash attribute**, וה־**sort key** נקרא גם **range attribute** (בקוד של `CreateTable` תראו אותם כ־`HASH` ו־`RANGE`, ב־[[ז - NoSQL עם DynamoDB/24 - הפעולות של DynamoDB#24.2 יצירת טבלה: CreateTable|24.2]]).

![[dynamodb-partition-hash.svg|מוסיפים לטבלה Pets את הפריט Dog ו־Rover. DynamoDB מחשב hash של Dog, וה־hash בוחר את Partition 2 מבין שלושה partitions. שם כבר יש Dog ו־Fido וגם Dog ו־Spot, ולכן Rover נכתב ביניהם, כי הפריטים ב־partition ממוינים בסדר עולה לפי ה־sort key|800]]

מה קורה בתוך ה־partition תלוי בסוג ה־key:

- **Simple primary key:** ה־partition נבחר לפי ה־hash של ה־partition key. הפריטים **לא ממוינים**.
- **Composite primary key:** ה־partition נבחר לפי ה־hash של ה־partition key. כל הפריטים עם אותו partition key נשמרים **קרוב פיזית** זה לזה, **ממוינים בסדר עולה** לפי ה־sort key.

> [!דוגמה] לדוגמה: הטבלה Pets
> **עם simple key** (‏`AnimalType`): כשמוסיפים פריט של `Dog`, DynamoDB מחשב את ה־hash של המחרוזת `Dog`, ולפיו בוחר partition. הפריטים לא נשמרים בסדר ממוין.
>
> **עם composite key** (‏`AnimalType` כ־partition key ו־`Name` כ־sort key), כמו בציור: DynamoDB שוב מחשב את ה־hash של `Dog` כדי לבחור partition. ב־partition הזה כבר יש כמה פריטים עם `Dog`, ולכן הוא שומר את הפריט החדש **ביניהם**, בסדר עולה לפי ה־sort key. הפריט `Dog` + `Rover` נכתב בין `Fido` ל־`Spot`.

## 23.5 Secondary indexes: חיפוש לפי attributes אחרים

שאילתה רגילה עובדת לפי ה־**primary key**. אבל מה אם רוצים לחפש לפי attribute שהוא **לא** ב־key, למשל את כל השירים של ז'אנר מסוים בטבלה `Music`? בלי עזרה, האפשרות היחידה היא **Scan**: לעבור על **כל הפריטים** בטבלה, וזה איטי ויקר ([[ז - NoSQL עם DynamoDB/24 - הפעולות של DynamoDB#24.5 קריאה: GetItem, Query ו־Scan|24.5]]). בשביל זה יש secondary indexes.

> [!הגדרה] Secondary index
> אינדקס שמגדיר **key חלופי** (alternate key), כדי להריץ שאילתות לפי attributes **שאינם חלק מה־primary key** של הטבלה, בנוסף לשאילתות לפי ה־primary key.

אפשר לחשוב עליו כעל **עותק של הטבלה, מסודר לפי key אחר**. מה יש בו:

- את ה־attributes של ה־**key החלופי**.
- את ה־attributes של ה־**primary key** של הטבלה (‏partition key ו־sort key).
- אם רוצים, גם attributes אחרים מטבלת הבסיס (**projected attributes**). כשיוצרים את האינדקס בוחרים אילו attributes **יועתקו** אליו. לכל הפחות, DynamoDB מעתיק את attributes ה־key.

יש שני סוגים של אינדקסים:

> [!הגדרה] Local secondary index (LSI)
> אינדקס עם **אותו partition key** כמו טבלת הבסיס, אבל **sort key שונה**. הוא **local** כי כל partition שלו מוגבל ל־partition של טבלת הבסיס עם אותו ערך partition key.

> [!הגדרה] Global secondary index (GSI)
> אינדקס עם partition key ו־sort key ש**שניהם יכולים להיות שונים** מה־keys של טבלת הבסיס. הוא **global** כי שאילתות עליו יכולות להתפרס על **כל הנתונים** בטבלה, **בכל ה־partitions**.

> [!חשוב] איך מחליטים
> אם ה־partition key **נשאר אותו דבר** ורק רוצים למיין או לחפש לפי attribute אחר → **LSI**. אם צריך **partition key אחר** → **GSI**.

![[dynamodb-lsi-vs-gsi-keys.svg|שלוש שורות של keys. בטבלה Music ה־partition key הוא Artist וה־sort key הוא SongTitle. ב־LSI ה־partition key נשאר Artist ורק ה־sort key משתנה, ל־AlbumTitle. ב־GSI ה־partition key משתנה ל־Genre, וכאן גם ה־sort key משתנה, ל־AlbumTitle|800]]

| | **Local secondary index** | **Global secondary index** |
| --- | --- | --- |
| **Partition key** | **אותו** כמו בטבלה | יכול להיות **שונה** |
| **Sort key** | **שונה** (כל attribute סקלרי) | יכול להיות **שונה** |
| **טווח** | partition אחד של הטבלה | כל הנתונים, בכל ה־partitions |
| **Provisioned throughput** | **משותף** עם הטבלה | **נפרד**, הגדרות קריאה/כתיבה משלו |

Provisioned throughput הוא כמה קריאות וכתיבות מותר לטבלה (RCU ו־WCU, ראו [[ז - NoSQL עם DynamoDB/24 - הפעולות של DynamoDB#24.2 יצירת טבלה: CreateTable|24.2]]).

> [!לא-קריטי]- לא קריטי: מגבלות הגודל והמספר של אינדקסים
> | | **Local secondary index** | **Global secondary index** |
> | --- | --- | --- |
> | **מגבלת גודל** | סך הפריטים המאונדקסים לכל ערך partition key **עד 10 GB** | **אין** מגבלת גודל |
> | **כמה אפשר לטבלה** | עד **5** | עד **20** (ברירת מחדל) |

שואלים אינדקס עם **Query**, כמעט כמו ששואלים את הטבלה עצמה.

## 23.6 דוגמה: טבלת Music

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
> - **LSI** = אותו partition key, sort key שונה, throughput משותף. **GSI** = partition key ו־sort key שונים, על כל הנתונים, throughput נפרד. המגבלות (10 GB, ‏5 מול 20) בהערה הסגורה ב־[[#23.5 Secondary indexes: חיפוש לפי attributes אחרים|23.5]].

## 23.7 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which component is part of an Amazon DynamoDB table?
>
> - A. A predefined schema
> - B. SQL-based queries
> - C. Attributes
> - D. Columns

> [!תשובה]- תשובה
> התשובה: **C**. הרכיבים של DynamoDB הם טבלאות, פריטים, **attributes** ו־primary keys (ראה [[#23.1 טבלה, פריט ו־attribute|23.1]]).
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
> התשובה: **C**. הנתונים נשמרים **בטבלאות**, טבלה מכילה **פריטים**, וכל פריט הוא קבוצה של **attributes** עם primary key שמזהה אותו (ראה [[#23.1 טבלה, פריט ו־attribute|23.1]]).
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
> התשובה: **D**. כשיש partition key ו־sort key, **השילוב** שלהם הוא ה־primary key, והוא חייב להיות **ייחודי** לכל פריט (ראה [[#23.3 ה־primary key|23.3]]).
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
> התשובה: **B**. ה־partition key נקרא גם **hash attribute**, וה־hash שלו קובע באיזה partition הפריט נשמר (ראה [[#23.4 Partitions: איפה הנתונים נשמרים|23.4]]).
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
> התשובה: **B**. כדי לשאול לפי attributes **שונים** מה־partition key וה־sort key, צריך **GSI**: הוא יכול להיות על שני attributes אחרים לגמרי, בלי לשנות את ה־primary key של הטבלה (ראה [[#23.5 Secondary indexes: חיפוש לפי attributes אחרים|23.5]]).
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
> התשובה: **A**. ל־GSI יכולים להיות partition key ו־sort key **שונים** מאלה של הטבלה. רק ל־LSI חייב להיות אותו partition key (ראה [[#23.5 Secondary indexes: חיפוש לפי attributes אחרים|23.5]]).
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
> התשובה: **B** ו־**D**. כדי לשאול לפי attribute **אחר** מה־partition key של הטבלה צריך **GSI** (ראה [[#23.5 Secondary indexes: חיפוש לפי attributes אחרים|23.5]]). כאן `orderStatus` הוא ה־partition key של האינדקס ו־`orderDate` ה־sort key, שקובע את המיון. אחר כך עושים **Query** על האינדקס, כי Scan קורא את **כל** הפריטים ולכן יקר.
> - **A:** ‏Scan נשאר Scan, גם על אינדקס.
> - **C:** משלמים יותר על אותה פעולה יקרה.
> - **E:** ‏DynamoDB לא מאנדקס attributes לפי השם שלהם.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 2 (בניסוח חופשי).
