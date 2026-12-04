---
publish: true
url: dynamodb/26-databases-on-aws
description: מסדי נתונים רלציוניים מול לא רלציוניים (NoSQL), מתי לבחור כל אחד, והאפשרויות של AWS - RDS, Aurora, DynamoDB, ElastiCache ו-Neptune.
---
# חלק 26: מסדי נתונים ב־AWS

## 26.1 התרחיש: מידע דינמי

> [!מוטיבציה] הבעיה
> לבית הקפה יש כבר אתר בסיסי. סופיה רוצה לשנות אותו כך ש**המידע יתעדכן באופן דינמי**, ושהעובדים יוכלו **לקבל מידע על מלאי המוצרים**.

סופיה מחליטה לשמור את המידע הזה במסד נתונים של **DynamoDB**. כהוכחת היתכנות, היא כותבת סקריפט אחד שמחזיר **את כל פריטי המלאי** מהטבלה, וסקריפט שני שמחזיר **רשומה אחת** לפי שם מוצר.

![[deck5-slide5.png]]

בתרשים, החלק המודגש הוא **מסד נתונים ב־DynamoDB** שמאחסן את טבלת המוצרים.

## 26.2 שני סוגי מסדי נתונים

![[deck5-slide7.png]]

מסדי נתונים הם פתרון מצוין ל**אחסון קבוע** (persistent storage). יש שני סוגים עיקריים:

> [!הגדרה] Relational database (מסד נתונים רלציוני)
> אחסון קבוע שבו לנתונים יש **קשרים** (relationships) לנתונים אחרים. דוגמאות מסורתיות: Microsoft SQL Server, ‏Oracle Database, ‏MySQL.

בגלל הקשרים, צריך **לאכוף את הסכמה** (schema, ההגדרות של הנתונים בטבלה) וגם **איך הטבלאות קשורות** זו לזו. לכן **לשנות את הסכמה** בשביל דרישות חדשות יכול להיות אתגר.

> [!הגדרה] Nonrelational database (NoSQL)
> אחסון **בלי סכמה** (schemaless), שבו הפריטים **לא חייבים לעמוד בכללים**. דוגמאות מסורתיות: MongoDB, ‏Cassandra, ‏Redis.

לא נדיר לראות **שורות עם attributes שונים** באותה טבלה של מסד לא רלציוני. מסדים כאלה יכולים להשתמש ב**זוגות key-value**.

## 26.3 מתי לבחור כל סוג

![[deck5-slide8.png]]

**בוחרים מסד רלציוני כש:**

- צריך **כללי סכמה קפדניים** ולאכוף **איכות נתונים**.
- המסד **לא צריך יכולת קריאה/כתיבה קיצונית**.
- יש נתונים רלציוניים שלא צריכים ביצועים קיצוניים: אז **RDBMS** (relational database management solution) יכול להיות הפתרון **שדורש הכי פחות מאמץ**.

מסדים רלציוניים יכולים להיות מהירים, אבל לביצועים **קיצוניים** (latency של מילי־שניות או מיקרו־שניות) מסד לא רלציוני עשוי להתאים יותר.

![[deck5-slide9.png]]

**בוחרים מסד לא רלציוני כש:**

- צריך ש**המסד יגדל אופקית** (scale horizontally).
- הנתונים **לא מתאימים לסכמות מסורתיות**.
- קצב הקריאה/כתיבה **גבוה מדי** בשביל מסדי SQL מסורתיים **במחיר סביר**.

> [!מוטיבציה] למה NoSQL גדל טוב?
> בזכות התכנון שלהם, מסדים לא רלציוניים גדלים על ידי **הוספת כוח חישוב** לתשתית: כשהביקוש עולה מוסיפים שרתים, וכשהוא יורד מכבים אותם כדי לחסוך. הם גם נותנים **ביצועים טובים יותר ביחס לעלות** ממסדי SQL מסורתיים.

## 26.4 השוואה

![[deck5-slide10.png]]

> [!למבחן] SQL מול NoSQL
> | | **Relational / SQL** | **Nonrelational / NoSQL** |
> | --- | --- | --- |
> | **אחסון נתונים** | שורות ועמודות | key-value, מסמכים וגרפים |
> | **סכמה** | **קבועה** | **דינמית** |
> | **שאילתות** | שאילתות SQL | מתמקדות באוסף של מסמכים |
> | **גדילה** | **אנכית** (vertical) | **אופקית** (horizontal) |

## 26.5 האפשרויות של AWS: רלציוני

![[deck5-slide11.png]]

> [!הגדרה] Amazon Relational Database Service (Amazon RDS)
> שירות מסד נתונים רלציוני, עם אופטימיזציות שונות (זיכרון, ביצועים ו־I/O), ועם **שישה מנועי מסד נתונים**.

| מנוע | מה הוא |
| --- | --- |
| **Amazon Aurora** | מסד שנבנה לענן, תואם ל־**MySQL ול־PostgreSQL** |
| **PostgreSQL** | פריסה של PostgreSQL מדרגי, עם חומרה שאפשר לשנות את הגודל שלה |
| **MySQL** | פריסה של MySQL |
| **MariaDB** | מנוע MariaDB מדרגי |
| **Oracle Database** | מסד מסחרי מנוהל לגמרי, להקמה, תפעול ופריסה של Oracle בענן |
| **Microsoft SQL Server** | הקמה, תפעול והגדלה של SQL Server (‏2012, 2014, 2016, 2017, 2021) |

> [!הגדרה] Amazon Aurora
> מסד שנבנה לענן, תואם ל־MySQL ול־PostgreSQL, ו**מנוהל לגמרי**.

> [!למבחן] המספרים של Aurora
> - עד **פי 5 מהיר** מ־MySQL רגיל.
> - עד **פי 3 מהיר** מ־PostgreSQL רגיל.
> - אבטחה, זמינות ואמינות בערך ב**עשירית מהעלות** של מסדים מסחריים.

> [!מעבדה]- הדגמה מוקלטת: ה־Console של Amazon RDS
> ההדגמה מראה איך מגדירים ב־Console התקנה של Amazon RDS עם מנוע MySQL, ואיך מתחברים למסד עם MySQL client.

## 26.6 האפשרויות של AWS: לא רלציוני

![[deck5-slide12.png]]

> [!הגדרה] Amazon DynamoDB
> מסד נתונים **key-value ומסמכים** (document). הוא **multi-Region**, ‏**multi-active** ועמיד, עם ביצועים של **מילי־שניות בספרה אחת**, ומתאים לאפליקציות בקנה מידה של האינטרנט.

DynamoDB תומך בטרנזקציות **ACID** (atomicity, consistency, isolation, durability), ולכן גם אפליקציות עסקיות קריטיות יכולות להשתמש בו לאחסון קבוע.

> [!הגדרה] Amazon ElastiCache
> מאגר נתונים **בזיכרון** (in-memory) ש**משפר את הביצועים** של מסדי נתונים. מתאים ל־caching, ‏session stores, משחקים, שירותים גיאו־מרחביים, ניתוח בזמן אמת ותורים.

> [!הגדרה] Amazon Neptune
> מנוע מסד נתונים **גרפי**, שמותאם לאחסון **מיליארדי קשרים**, עם שאילתות ב־latency של מילי־שניות. משמש למנועי המלצות, זיהוי הונאות, גילוי תרופות, אבטחת רשתות ופתרונות אחרים שצריכים קשרים מורכבים.

AWS מציעה עוד מסדי נתונים, ואלה רק הדוגמאות הנפוצות.

> [!אמלק] אמל"ק
> - **רלציוני:** קשרים בין נתונים, **סכמה קפדנית**, לא צריך ביצועים קיצוניים, גדילה **אנכית**, שאילתות SQL.
> - **לא רלציוני (NoSQL):** **בלי סכמה** (פריטים יכולים להיות עם attributes שונים), גדילה **אופקית**, קצב קריאה/כתיבה גבוה בעלות סבירה.
> - **רלציוני ב־AWS:** ‏**Amazon RDS** עם שישה מנועים, ו־**Aurora** (תואם MySQL ו־PostgreSQL, עד פי 5 / פי 3 מהיר, עשירית מהעלות).
> - **לא רלציוני ב־AWS:** ‏**DynamoDB** (‏key-value ומסמכים, מילי־שניות בספרה אחת, ACID), ‏**ElastiCache** (בזיכרון), **Neptune** (גרפי).

## 26.7 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which statement best describes Amazon DynamoDB?
>
> - A. An in-memory data store that can boost the performance of databases
> - B. A graph database engine that is optimized for storing billions of relationships
> - C. A relational database built for the cloud and compatible with MySQL and PostgreSQL
> - D. A key-value and document database that scales horizontally and suits internet-scale applications

> [!תשובה]- תשובה
> התשובה: **D**. ‏DynamoDB הוא מסד key-value ומסמכים, ‏multi-Region, ‏multi-active ועמיד, עם ביצועים של מילי־שניות בספרה אחת ([[#26.6 האפשרויות של AWS: לא רלציוני|26.6]]).
> - **A** מתאר את **ElastiCache** (בזיכרון, לא קבוע).
> - **B** מתאר את **Neptune**, המסד הגרפי.
> - **C** מתאר את **Aurora** ([[#26.5 האפשרויות של AWS: רלציוני|26.5]]).
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 2
> A web application queries a relational database for the same product catalog data on almost every page load. During peak hours, the database is under heavy read load.
>
> The team wants to put an application-level cache in front of the database. Which AWS service is designed for this?
>
> - A. AWS Secrets Manager, storing the catalog as a versioned secret
> - B. Amazon EventBridge, re-running the catalog query on a schedule
> - C. Amazon ElastiCache, as an in-memory cache that the application checks before the database
> - D. AWS CloudTrail, replaying earlier query results from the trail

> [!תשובה]- תשובה
> התשובה: **C**. ‏ElastiCache הוא מאגר נתונים **בזיכרון** שמשפר את הביצועים של מסדי נתונים, ומתאים ל־**caching** ([[#26.6 האפשרויות של AWS: לא רלציוני|26.6]]). האפליקציה בודקת קודם ב־cache, ופונה למסד רק כשהנתון לא שם.
> - **D:** ‏CloudTrail רושם קריאות API לצורכי ביקורת, ולא שומר תוצאות של שאילתות.
> - **A** ו־**B:** לא שירותי cache.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 35 (בניסוח חופשי).
