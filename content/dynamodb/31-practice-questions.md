---
title: "שאלות תרגול על DynamoDB"
group: "NoSQL עם DynamoDB"
topic: 8
description: "עשר שאלות התרגול על DynamoDB מהשיעור, עם התשובות וההסבר למה כל מסיח שגוי."
---

אלה עשר השאלות לדוגמה על שיעור 5. נסו לענות לפני שאתם פותחים את התשובה.

## 31.1 מה זה DynamoDB

[!שאלה]
איזה משפט מתאר הכי טוב את Amazon DynamoDB?

- A. מאגר נתונים בזיכרון שיכול לשפר את הביצועים של מסדי נתונים
- B. מנוע מסד נתונים גרפי שמותאם לאחסון מיליארדי קשרים
- C. מסד נתונים רלציוני שנבנה לענן ותואם ל־MySQL ול־PostgreSQL
- D. מסד נתונים key-value ומסמכים שגדל אופקית ומתאים לאפליקציות בקנה מידה של האינטרנט

[!תשובה]
התשובה הנכונה היא **D**. DynamoDB הוא מסד key-value ומסמכים, multi-Region, ‏multi-active ועמיד, עם ביצועים של מילי־שניות בספרה אחת ([[dynamodb/26-databases-on-aws#26.6 האפשרויות של AWS: לא רלציוני|חלק 26]]).
- **A** מתאר את **ElastiCache** (בזיכרון, לא קבוע).
- **B** מתאר את **Neptune**, המסד הגרפי.
- **C** מתאר את **Aurora**.

## 31.2 הרכיבים של טבלה

[!שאלה]
איזה רכיב הוא חלק מטבלת Amazon DynamoDB?

- A. סכמה מוגדרת מראש
- B. שאילתות SQL
- C. Attributes
- D. עמודות

[!תשובה]
התשובה הנכונה היא **C**. הרכיבים של DynamoDB הם טבלאות, פריטים, **attributes** ו־primary keys ([[dynamodb/27-dynamodb-key-concepts#27.1 הרכיבים הבסיסיים|חלק 27]]).
- **A:** DynamoDB הוא NoSQL **בלי סכמה**.
- **B:** DynamoDB משתמש ב־PartiQL, לא ב־SQL רגיל.
- **D:** "עמודות" זה מונח של מסדים רלציוניים. המקבילה ב־DynamoDB היא attributes.

## 31.3 primary key מורכב

[!שאלה]
בטבלה `SensorReadings` יש attribute של מזהה חיישן שמשמש כ־partition key, ו־attribute של חותמת זמן שהוא ה־sort key. איזה משפט נכון?

- A. מזהה החיישן יחד עם חותמת הזמן הם simple primary key
- B. אי אפשר ששני פריטים בטבלה יהיו עם אותו partition key
- C. אי אפשר ששני פריטים בטבלה יהיו עם אותו sort key
- D. אי אפשר ששני פריטים בטבלה יהיו עם אותו primary key

[!תשובה]
התשובה הנכונה היא **D**. כשיש partition key ו־sort key, **השילוב** שלהם הוא ה־primary key, והוא חייב להיות **ייחודי** לכל פריט.
- **A:** simple primary key הוא רק partition key. כאן זה **composite**.
- **B:** פריטים **יכולים** לחלוק partition key, אם ה־sort keys שלהם שונים.
- **C:** sort keys **יכולים** לחזור, כל עוד ה־partition keys שונים.

## 31.4 Partitions

[!שאלה]
איזה משפט על partitions ב־Amazon DynamoDB נכון?

- A. DynamoDB שומר נתונים ב־partitions ובוחר את ה־partition לפי ה־range attribute
- B. אם לטבלה יש simple primary key (רק partition key), ‏DynamoDB שומר ומחזיר כל פריט לפי ה־hash attribute שלו
- C. אם לטבלה יש composite primary key, ‏DynamoDB ממיין את הפריטים לפי ה־sort key לפני שהוא בוחר partition
- D. המפתח כותב פונקציית hash שאומרת ל־DynamoDB איך לחלק את הפריטים

[!תשובה]
התשובה הנכונה היא **B**. ה־partition key נקרא גם **hash attribute**, וה־hash שלו קובע את ה־partition ([[dynamodb/28-partitions-and-secondary-indexes#28.1 Partitions|חלק 28]]).
- **A:** ה־range attribute (‏sort key) **לא** קובע את ה־partition.
- **C:** ה־partition נבחר לפי ה־hash של ה־partition key. המיון קורה **בתוך** ה־partition.
- **D:** DynamoDB משתמש בפונקציית hash **פנימית** משלו.

## 31.5 שאילתה לפי attributes אחרים

[!שאלה]
למפתח יש טבלת מסעדות שאפשר לשאול לפי שם (‏partition key), או לפי שם ומיקום (‏sort key). מה הוא צריך לעשות אם הוא רוצה לשאול גם לפי **סוג מטבח ודירוג ממוצע**?

- A. להגדיר local secondary index על סוג המטבח והדירוג
- B. להגדיר global secondary index על סוג המטבח והדירוג
- C. לשנות את ה־primary key של הטבלה ל־primary key מורכב לפי סוג מטבח ודירוג
- D. להריץ query שמשתמשת ב־attributes של סוג המטבח והדירוג

[!תשובה]
התשובה הנכונה היא **B**. כדי לשאול לפי attributes **שונים** מה־partition key וה־sort key הקיימים, צריך **GSI**: הוא יכול להיות על שני attributes שונים לגמרי, בלי לשנות את ה־primary key של הטבלה ([[dynamodb/28-partitions-and-secondary-indexes#28.5 Local מול global|חלק 28]]).
- **A:** ‏LSI מאפשר רק sort key אחר **על אותו partition key**, וזה לא עוזר כאן.
- **C:** שינוי ה־primary key היה **מבטל** את דפוס השאילתה המקורי (לפי שם, או שם ומיקום).
- **D:** אי אפשר לשאול ביעילות לפי attributes שאינם key בלי GSI או Scan, ו־Scan לא יעיל.

## 31.6 עדכונים של הכל או כלום

[!שאלה]
מפתח משחק וידאו שמשתמש ב־DynamoDB רוצה לוודא שהפרופילים של השחקנים מתעדכנים נכון כשהם קונים בתוך המשחק. התהליך דורש **כמה עדכונים** כחלק מפעולה אחת של המשתמש. מה הבחירה הכי טובה לניהול שינויים מורכבים של **הכל או כלום**?

- A. להוסיף cluster של Amazon DynamoDB Accelerator (DAX)
- B. לממש global tables
- C. לכתוב קוד שבודק שכל חלקי הטרנזקציה נכתבו בהצלחה, ומבטל את העדכון אם חלק נכשל
- D. להשתמש ב־DynamoDB transactions

[!תשובה]
התשובה הנכונה היא **D**. טרנזקציות של DynamoDB מאפשרות שינויים **מתואמים, הכל או כלום**, בכמה פריטים בתוך טבלה ובין טבלאות ([[dynamodb/30-table-operations#30.11 טרנזקציות|חלק 30]]).
- **A:** ‏DAX הוא שכבת caching לביצועי קריאה, לא לשלמות כתיבה.
- **B:** global tables נותנות שכפול בין Regions, לא שלמות טרנזקציונית.
- **C:** לוגיקת ביטול ידנית מוסיפה מורכבות ונוטה לשגיאות.

## 31.7 מקרי שימוש ל־Streams

[!שאלה]
אילו תרחישים הם מקרי שימוש ל־Amazon DynamoDB Streams? (בחרו **שניים**.)

- A. אפליקציה שצריכה את זמן התגובה המהיר ביותר לקריאות, לתמיכה במכרזים בזמן אמת
- B. אפליקציה שצריכה קריאות חוזרות של כמות גדולה של נתוני מזג אוויר אזוריים לניתוח ארוך
- C. אפליקציה ששולחת אוטומטית התראות למכשירים של כל החברים בקבוצה כשחבר מעלה תמונה חדשה
- D. אפליקציה שצריכה לנטר שינויים בטבלת DynamoDB ולפעול על שינויים מסוימים כשערך מגיע לסף
- E. אפליקציה שצריכה מאגר נתונים בזיכרון

[!תשובה]
התשובות הנכונות הן **C ו־D**. ‏DynamoDB Streams לוכד **רצף מסודר לפי זמן** של שינויים בטבלה, ואפשר להשתמש בו כדי **לשלוח התראות** כשפריט נוסף, או **לבצע פעולה אוטומטית** לפי סף ([[dynamodb/29-streams-global-tables-and-backup#29.1 DynamoDB Streams|חלק 29]]).

## 31.8 Global tables

[!שאלה]
איזה משפט על global tables נכון?

- A. global tables נותנות פתרון מנוהל לשכפול טבלאות בתוך Region אחד
- B. global tables משתמשות ב־Amazon S3 כדי להעביר שינויים בין replicas
- C. כשיוצרים global table, ‏DynamoDB עושה את כל העבודה כדי ליצור טבלאות זהות ולהעביר את השינויים ל־Regions שצוינו
- D. ב־global table, ‏DynamoDB תומך בשכפול חלקי של חלק מהפריטים

[!תשובה]
התשובה הנכונה היא **C** ([[dynamodb/29-streams-global-tables-and-backup#29.2 Global tables|חלק 29]]).
- **A:** global tables משכפלות **בין** Regions, לא בתוך Region אחד.
- **B:** הן משתמשות ב־**DynamoDB Streams**, לא ב־S3.
- **D:** **אין** שכפול חלקי. כל הנתונים משוכפלים לכל ה־Regions.

## 31.9 Point-in-time recovery

[!שאלה]
כמה ימים אחורה אפשר לשחזר טבלת DynamoDB עם point-in-time recovery?

- A. השבוע האחרון
- B. 10 הימים האחרונים
- C. 35 הימים האחרונים
- D. החודש הקלנדרי האחרון

[!תשובה]
התשובה הנכונה היא **C**. ‏PITR מאפשר לשחזר טבלה לכל נקודת זמן ב־**35 הימים** האחרונים, ומגן מפני כתיבה או מחיקה בטעות ([[dynamodb/29-streams-global-tables-and-backup#29.5 גיבוי ושחזור|חלק 29]]). ‏D מטעה: אורך חודש קלנדרי משתנה, ו־PITR נותן חלון **קבוע** של 35 יום.

## 31.10 Control operations

[!שאלה]
איזה משפט מתאר את ה־**control operations** ב־API של Amazon DynamoDB?

- A. יצירה וניהול של טבלאות DynamoDB
- B. יצירה, קריאה, עדכון ומחיקה של נתונים בטבלה
- C. קבלה וכתיבה של קבוצות פריטים בטבלה
- D. שינויים מתואמים, הכל או כלום, בכמה פריטים בתוך טבלאות ובין טבלאות

[!תשובה]
התשובה הנכונה היא **A**. control operations מנהלות טבלאות ואינדקסים (למשל `CreateTable`, ‏`DeleteTable`, ‏`UpdateTable`) ([[dynamodb/30-table-operations#30.1 ארבעה סוגי פעולות|חלק 30]]).
- **B** מתאר **data operations**.
- **C** מתאר **batch operations** (‏`BatchGetItem`, ‏`BatchWriteItem`).
- **D** מתאר **transactions**.

> [!אמלק] אמל"ק
> - **DynamoDB** = key-value ומסמכים. ElastiCache = בזיכרון, Neptune = גרפי, Aurora = רלציוני.
> - **ב־composite key** רק **השילוב** חייב להיות ייחודי.
> - ה־**hash של ה־partition key** (‏hash attribute) קובע את ה־partition, עם פונקציה פנימית של DynamoDB.
> - **שאילתה לפי attributes אחרים לגמרי** → **GSI**.
> - **הכל או כלום** → **transactions**.
> - **Streams** → התראות ופעולות אוטומטיות על שינויים.
> - **Global tables** → בין Regions, דרך Streams, בלי שכפול חלקי.
> - **PITR** → 35 יום.
> - **Control** = טבלאות, **Data** = ‏CRUD, **Batch** = קבוצות, **Transaction** = הכל או כלום.
