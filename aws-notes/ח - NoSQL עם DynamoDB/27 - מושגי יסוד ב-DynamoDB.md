---
publish: true
url: dynamodb/27-dynamodb-key-concepts
description: הרכיבים של DynamoDB (טבלה, פריט, attribute ו-primary key), simple מול composite primary key, וסוגי ה-attributes.
---
# חלק 27: מושגי יסוד ב־DynamoDB

## 27.1 הרכיבים הבסיסיים

> [!הגדרה] Table (טבלה)
> DynamoDB שומר נתונים **בטבלאות**. טבלה מכילה **פריטים** עם **attributes**.

> [!הגדרה] Item (פריט)
> בכל טבלה יש **אפס פריטים או יותר**. פריט הוא **קבוצה של attributes** שאפשר לזהות באופן ייחודי מבין כל שאר הפריטים.

> [!הגדרה] Attribute
> כל פריט מורכב מ־attribute אחד או יותר. attribute הוא **רכיב נתונים בסיסי**, משהו שלא צריך לפרק יותר.

> [!הגדרה] Primary key
> לטבלה יש primary key ש**מזהה באופן ייחודי כל פריט** בה. **אין שני פריטים עם אותו key.**

בהשוואה למסד נתונים רלציוני, **פריטים** מקבילים ל**שורות**, ו־**attributes** מקבילים ל**עמודות**.

ה־primary key מורכב מ־**partition key** (חובה) ומ־**sort key** (אופציונלי).

לדוגמה, שתי טבלאות של נתוני חיישנים. `SensorLocation`:

| SensorId (partition key) | Latitude | Longitude |
| --- | --- | --- |
| SensorA | 40.712784 | -74.005941 |
| SensorB | 35.689488 | 139.691706 |

`SensorReadings`:

| SensorId (partition key) | Time (sort key) | Value |
| --- | --- | --- |
| SensorA | 2021-01-03T10:15:30 | 30 |
| SensorA | 2021-01-04T10:19:30 | 35 |
| SensorB | 2021-03-04T11:21:20 | 28 |

## 27.2 שני סוגי primary key

> [!הגדרה] Simple primary key
> מורכב מ**attribute אחד**, שנקרא **partition key**. DynamoDB בונה **אינדקס לא ממוין** על ה־attribute הזה. כל פריט מזוהה באופן ייחודי לפי **ערך ה־partition key** שלו.

> [!דוגמה] לדוגמה: הטבלה SensorLocation
> ה־primary key הוא **partition key** בלבד, כי הוא מורכב מ־attribute אחד: `SensorId`. כל פריט מזוהה לפי הערך שלו (`SensorA`, ‏`SensorB`), ולכל חיישן יש **בדיוק מיקום אחד**, שמבוטא בקו רוחב וקו אורך.

> [!הגדרה] Composite primary key
> מורכב **משני attributes**: ה־**partition key** וה־**sort key**. DynamoDB בונה **אינדקס לא ממוין** על ה־partition key ו**אינדקס ממוין** על ה־sort key.

> [!חשוב] מה חייב להיות ייחודי?
> בטבלה עם partition key ו־sort key, **שני פריטים יכולים להיות עם אותו partition key**, אבל אז הם **חייבים להיות עם sort key שונה**. **השילוב** של שניהם הוא שמזהה פריט באופן ייחודי.

> [!דוגמה] לדוגמה: הטבלה SensorReadings
> ה־primary key מורכב מ־`SensorId` (‏partition key) ומ־`Time` (‏sort key). לכל `SensorId` יכולים להיות **הרבה פריטים**, קריאות של החיישן בזמנים שונים. **השילוב** של `SensorId` ו־`Time` מזהה כל פריט. עם התכנון הזה אפשר **לשאול את הטבלה על כל הקריאות של חיישן מסוים**.

ובעברית פשוטה: DynamoDB הוא גם **key-value store** וגם **document store**. בדוגמאות, ה־primary key (‏partition key, ו־sort key אם יש) הוא ה־**key**, ושאר ה־attributes הם ה־**value** שמתאים לו.

## 27.3 פריטים וסוגי attributes

> [!חשוב] בלי סכמה מוגדרת מראש
> בניגוד למסד רלציוני, DynamoDB **לא מוגבל בסכמה מוגדרת מראש**. לפריט יכול להיות **כל מספר של attributes**, עם סוגי ערכים שונים. פריטים שונים **באותה טבלה** יכולים להיות עם **מספר שונה של attributes**.

לכל attribute יש **שם וערך**. הערך יכול להיות:

| סוג | אפשרויות |
| --- | --- |
| **Scalar** | Number, ‏String, ‏Binary, ‏Boolean, ‏Null |
| **Set** (כמה ערכים) | String set, ‏Number set, ‏Binary set |
| **Document** | **List** ו־**Map** |

בדוגמה יש שני סוגי פריטים: **key-value item** (שורה עם attributes כמו `Title` כ־String, ‏`Price` כ־Number ו־`InCirculation` כ־Boolean), ו־**document item** ב־JSON, עם **Map** (‏`next_anniversary` שמכיל year, ‏month ו־day) ו־**List** (‏`children`).

**Key-value item:**

| ItemNumber | Title | LeadActor | Price | InCirculation |
| --- | --- | --- | --- | --- |
| 12 | My Favorite Video | Mateo Jackson | 5.00 | true |

**Document item:**

```json
{
    "person_id": 123,
    "last_name": "Doe",
    "first_name": "John",
    "next_anniversary": {
        "year": 2021,
        "month": 5,
        "day": 30
    },
    "children": ["Paulo", "Richard", "Jane", "Mary"]
}
```

**הגודל של פריט** הוא סכום האורכים של **השמות והערכים** של ה־attributes שלו. פריט יכול להיות **עד 400 KB**.

> [!אמלק] אמל"ק
> - **רכיבים:** טבלה → פריטים (כמו שורות) → attributes (כמו עמודות). ה־**primary key** מזהה כל פריט באופן ייחודי.
> - **Simple primary key** = רק **partition key** (אינדקס לא ממוין). כל ערך מופיע פעם אחת.
> - **Composite primary key** = **partition key + sort key** (אינדקס ממוין על ה־sort key). אותו partition key יכול לחזור, אבל **השילוב** ייחודי.
> - **בלי סכמה:** לכל פריט יכול להיות מספר שונה של attributes.
> - **סוגים:** Scalar (מספר, מחרוזת, בינארי, בוליאני, null), ‏Set, ‏Document (‏List, ‏Map).
> - פריט עד **400 KB**.

## 27.4 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which component is part of an Amazon DynamoDB table?
>
> - A. A predefined schema
> - B. SQL-based queries
> - C. Attributes
> - D. Columns

> [!תשובה]- תשובה
> התשובה: **C**. הרכיבים של DynamoDB הם טבלאות, פריטים, **attributes** ו־primary keys (ראה [[#27.1 הרכיבים הבסיסיים|27.1]]).
> - **A:** ‏DynamoDB הוא NoSQL **בלי סכמה** קבועה.
> - **B:** ‏DynamoDB משתמש ב־PartiQL, לא ב־SQL רגיל.
> - **D:** "עמודות" זה מונח של מסדים רלציוניים. המקבילה ב־DynamoDB היא attributes.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 2
> A DynamoDB table named SensorReadings stores sensor readings. A sensor ID attribute is the partition key, and a timestamp attribute is the sort key.
>
> Which statement is true?
>
> - A. The sensor ID together with the timestamp is a simple primary key
> - B. No two items in the table can have the same partition key
> - C. No two items in the table can have the same sort key
> - D. No two items in the table can have the same primary key

> [!תשובה]- תשובה
> התשובה: **D**. כשיש partition key ו־sort key, **השילוב** שלהם הוא ה־primary key, והוא חייב להיות **ייחודי** לכל פריט (ראה [[#27.2 שני סוגי primary key|27.2]]).
> - **A:** ‏simple primary key הוא רק partition key. כאן זה **composite**.
> - **B:** פריטים **יכולים** לחלוק partition key, אם ה־sort keys שלהם שונים.
> - **C:** ‏sort keys **יכולים** לחזור, כל עוד ה־partition keys שונים.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 3
> What is the DynamoDB data model?
>
> - A. Items have keys and attributes, and an attribute has a name and a value
> - B. Database, then tables, then items, then attributes
> - C. A table is a collection of items, each item has a key and one or more attributes, and an attribute has a name and a value
> - D. A database is a collection of tables, tables have keys and attributes, and an attribute has a name and a value

> [!תשובה]- תשובה
> התשובה: **C**. הנתונים נשמרים **בטבלאות**, טבלה מכילה **פריטים**, וכל פריט הוא קבוצה של **attributes** עם primary key שמזהה אותו (ראה [[#27.1 הרכיבים הבסיסיים|27.1]]).
> - **A:** חסרה הטבלה, שמכילה את הפריטים.
> - **B** ו־**D:** אין ב־DynamoDB רמה של "database" מעל הטבלאות. ב־**D** גם המפתחות שייכים לפריטים, לא לטבלה.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על DynamoDB](https://jayendrapatil.com/aws-dynamodb/), שאלה 11 (בניסוח חופשי).
