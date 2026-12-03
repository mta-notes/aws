---
publish: true
url: dynamodb/27-dynamodb-key-concepts
description: הרכיבים של DynamoDB (טבלה, פריט, attribute ו-primary key), simple מול composite primary key, וסוגי ה-attributes.
---
# חלק 27: מושגי יסוד ב־DynamoDB

## 27.1 הרכיבים הבסיסיים

![[deck5-slide16.png]]

> [!הגדרה] Table (טבלה)
> DynamoDB שומר נתונים **בטבלאות**. טבלה מכילה **פריטים** עם **attributes**.

> [!הגדרה] Item (פריט)
> בכל טבלה יש **אפס פריטים או יותר**. פריט הוא **קבוצה של attributes** שאפשר לזהות באופן ייחודי מבין כל שאר הפריטים.

> [!הגדרה] Attribute
> כל פריט מורכב מ־attribute אחד או יותר. attribute הוא **רכיב נתונים בסיסי**, משהו שלא צריך לפרק יותר.

> [!הגדרה] Primary key
> לטבלה יש primary key ש**מזהה באופן ייחודי כל פריט** בה. **אין שני פריטים עם אותו key.**

> [!tip] השוואה למסד רלציוני
> **פריטים** מקבילים ל**שורות**, ו־**attributes** מקבילים ל**עמודות**.

ה־primary key מורכב מ־**partition key** (חובה) ומ־**sort key** (אופציונלי).

## 27.2 שני סוגי primary key

![[deck5-slide17.png]]

> [!הגדרה] Simple primary key
> מורכב מ**attribute אחד**, שנקרא **partition key**. DynamoDB בונה **אינדקס לא ממוין** על ה־attribute הזה. כל פריט מזוהה באופן ייחודי לפי **ערך ה־partition key** שלו.

> [!דוגמה] הטבלה SensorLocation
> ה־primary key הוא **partition key** בלבד, כי הוא מורכב מ־attribute אחד: `SensorId`. כל פריט מזוהה לפי הערך שלו (`SensorA`, ‏`SensorB`), ולכל חיישן יש **בדיוק מיקום אחד**, שמבוטא בקו רוחב וקו אורך.

> [!הגדרה] Composite primary key
> מורכב **משני attributes**: ה־**partition key** וה־**sort key**. DynamoDB בונה **אינדקס לא ממוין** על ה־partition key ו**אינדקס ממוין** על ה־sort key.

> [!חשוב] מה חייב להיות ייחודי?
> בטבלה עם partition key ו־sort key, **שני פריטים יכולים להיות עם אותו partition key**, אבל אז הם **חייבים להיות עם sort key שונה**. **השילוב** של שניהם הוא שמזהה פריט באופן ייחודי.

> [!דוגמה] הטבלה SensorReadings
> ה־primary key מורכב מ־`SensorId` (‏partition key) ומ־`Time` (‏sort key). לכל `SensorId` יכולים להיות **הרבה פריטים**, קריאות של החיישן בזמנים שונים. **השילוב** של `SensorId` ו־`Time` מזהה כל פריט. עם התכנון הזה אפשר **לשאול את הטבלה על כל הקריאות של חיישן מסוים**.

ובעברית פשוטה: DynamoDB הוא גם **key-value store** וגם **document store**. בדוגמאות, ה־primary key (‏partition key, ו־sort key אם יש) הוא ה־**key**, ושאר ה־attributes הם ה־**value** שמתאים לו.

## 27.3 פריטים וסוגי attributes

![[deck5-slide20.png]]

> [!חשוב] בלי סכמה מוגדרת מראש
> בניגוד למסד רלציוני, DynamoDB **לא מוגבל בסכמה מוגדרת מראש**. לפריט יכול להיות **כל מספר של attributes**, עם סוגי ערכים שונים. פריטים שונים **באותה טבלה** יכולים להיות עם **מספר שונה של attributes**.

לכל attribute יש **שם וערך**. הערך יכול להיות:

| סוג | אפשרויות |
| --- | --- |
| **Scalar** | Number, ‏String, ‏Binary, ‏Boolean, ‏Null |
| **Set** (כמה ערכים) | String set, ‏Number set, ‏Binary set |
| **Document** | **List** ו־**Map** |

בתרשים יש שני סוגי פריטים: **key-value item** (שורה עם attributes כמו `Title` כ־String, ‏`Price` כ־Number ו־`InCirculation` כ־Boolean), ו־**document item** ב־JSON, עם **Map** (‏`next_anniversary` שמכיל year, ‏month ו־day) ו־**List** (‏`children`).

> [!למבחן] גודל פריט
> **הגודל של פריט** הוא סכום האורכים של **השמות והערכים** של ה־attributes שלו. פריט יכול להיות **עד 400 KB**.

> [!מעבדה]- הדגמה מוקלטת: ה־Console של DynamoDB
> ההדגמה (קצת יותר מ־2 דקות) מראה איך יוצרים טבלה ב־DynamoDB מה־Console, ואיך עובדים איתה מה־AWS CLI: שאילתות על הטבלה והוספת נתונים.

> [!אמלק] אמל"ק
> - **רכיבים:** טבלה → פריטים (כמו שורות) → attributes (כמו עמודות). ה־**primary key** מזהה כל פריט באופן ייחודי.
> - **Simple primary key** = רק **partition key** (אינדקס לא ממוין). כל ערך מופיע פעם אחת.
> - **Composite primary key** = **partition key + sort key** (אינדקס ממוין על ה־sort key). אותו partition key יכול לחזור, אבל **השילוב** ייחודי.
> - **בלי סכמה:** לכל פריט יכול להיות מספר שונה של attributes.
> - **סוגים:** Scalar (מספר, מחרוזת, בינארי, בוליאני, null), ‏Set, ‏Document (‏List, ‏Map).
> - פריט עד **400 KB**.
