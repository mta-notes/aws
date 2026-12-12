---
publish: true
url: dynamodb/23-databases-on-aws
description: ההבדל בין מסד נתונים רלציוני ל-NoSQL, מתי בוחרים כל אחד, והשירותים של AWS - RDS, Aurora, DynamoDB, ElastiCache ו-Neptune.
---
# חלק 23: מסדי נתונים ב־AWS

כל אפליקציה צריכה מקום לשמור בו נתונים **לאורך זמן**. מסד נתונים הוא בדיוק זה. הפרק עונה על שלוש שאלות:

- מה ההבדל בין מסד נתונים **רלציוני** למסד **NoSQL**? ([[#23.1 שני סוגי מסדי נתונים|23.1]])
- מתי כדאי לבחור כל אחד מהם? ([[#23.2 מתי בוחרים כל סוג|23.2]])
- איזה שירות של AWS מתאים לכל סוג? ([[#23.3 מסדים רלציוניים ב־AWS|23.3]], [[#23.4 מסדי NoSQL ב־AWS|23.4]])

אחרי הפרק הזה נתמקד ב־**DynamoDB**, מסד ה־NoSQL המרכזי של AWS: איך הוא מארגן נתונים ([[ז - NoSQL עם DynamoDB/24 - טבלאות, מפתחות ואינדקסים ב-DynamoDB|פרק 24]]), אילו פעולות יש בו ([[ז - NoSQL עם DynamoDB/25 - הפעולות של DynamoDB|פרק 25]]), ומה הוא נותן סביב הטבלה ([[ז - NoSQL עם DynamoDB/26 - Streams, global tables וגיבוי|פרק 26]]).

## 23.1 שני סוגי מסדי נתונים

> [!הגדרה] Relational database (מסד נתונים רלציוני)
> אחסון קבוע שבו לנתונים יש **קשרים** (relationships) לנתונים אחרים: הנתונים נשמרים בטבלאות, והטבלאות קשורות זו לזו. דוגמאות מסורתיות: Microsoft SQL Server, ‏Oracle Database, ‏MySQL.

כדי שהקשרים יעבדו, צריך להגדיר מראש **סכמה** (schema): אילו עמודות יש בכל טבלה, ואיך הטבלאות קשורות זו לזו. המסד **אוכף** את הסכמה, ולכן **לשנות אותה** בשביל דרישות חדשות יכול להיות אתגר.

> [!הגדרה] Nonrelational database (NoSQL)
> אחסון **בלי סכמה** (schemaless), שבו הפריטים **לא חייבים לעמוד בכללים** קבועים. דוגמאות מסורתיות: MongoDB, ‏Cassandra, ‏Redis.

במסד כזה לא נדיר שבאותה טבלה יש **שורות עם attributes שונים**. הוא יכול לשמור את הנתונים כ**זוגות key-value**: מפתח, וערך שמתאים לו.

ההבדלים בין שני הסוגים:

| | **Relational / SQL** | **Nonrelational / NoSQL** |
| --- | --- | --- |
| **אחסון נתונים** | שורות ועמודות | key-value, מסמכים וגרפים |
| **סכמה** | **קבועה** | **דינמית** |
| **שאילתות** | שאילתות SQL | מתמקדות באוסף של מסמכים |
| **גדילה** | **אנכית** (vertical): שרת חזק יותר | **אופקית** (horizontal): עוד שרתים |

## 23.2 מתי בוחרים כל סוג

**בוחרים מסד רלציוני כש:**

- צריך **כללי סכמה קפדניים**, ורוצים לאכוף **איכות נתונים**.
- המסד **לא צריך יכולת קריאה וכתיבה קיצונית**. אם הנתונים רלציוניים ולא צריכים ביצועים קיצוניים, **RDBMS** (relational database management solution) הוא בדרך כלל הפתרון **שדורש הכי פחות מאמץ**.

מסד רלציוני יכול להיות מהיר, אבל כשצריך ביצועים **קיצוניים** (latency של מילי־שניות או מיקרו־שניות), מסד לא רלציוני עשוי להתאים יותר.

**בוחרים מסד NoSQL כש:**

- צריך שה**מסד יגדל אופקית** (scale horizontally).
- הנתונים **לא מתאימים לסכמות מסורתיות**.
- קצב הקריאה והכתיבה **גבוה מדי** בשביל מסד SQL מסורתי **במחיר סביר**.

למה NoSQL גדל טוב? בזכות התכנון שלו, הוא גדל על ידי **הוספת כוח חישוב** לתשתית: כשהביקוש עולה מוסיפים שרתים, וכשהוא יורד מכבים אותם כדי לחסוך. בנוסף הוא נותן **ביצועים טובים יותר ביחס לעלות** ממסד SQL מסורתי.

## 23.3 מסדים רלציוניים ב־AWS

> [!הגדרה] Amazon Relational Database Service (Amazon RDS)
> שירות מסד נתונים **רלציוני**, עם אופטימיזציות שונות (זיכרון, ביצועים ו־I/O), ועם **שישה מנועי מסד נתונים**: ‏Aurora, ‏PostgreSQL, ‏MySQL, ‏MariaDB, ‏Oracle Database ו־Microsoft SQL Server.

> [!הגדרה] Amazon Aurora
> מסד נתונים שנבנה לענן, תואם ל־**MySQL ול־PostgreSQL**, ו**מנוהל לגמרי**.

לפי AWS, ‏Aurora מציע:

- עד **פי 5 מהיר** מ־MySQL רגיל.
- עד **פי 3 מהיר** מ־PostgreSQL רגיל.
- אבטחה, זמינות ואמינות בערך ב**עשירית מהעלות** של מסדים מסחריים.

> [!לא-קריטי]- לא קריטי: מה כל מנוע ב־RDS
> | מנוע | מה הוא |
> | --- | --- |
> | **Amazon Aurora** | מסד שנבנה לענן, תואם ל־**MySQL ול־PostgreSQL** |
> | **PostgreSQL** | פריסה של PostgreSQL מדרגי, עם חומרה שאפשר לשנות את הגודל שלה |
> | **MySQL** | פריסה של MySQL |
> | **MariaDB** | מנוע MariaDB מדרגי |
> | **Oracle Database** | מסד מסחרי מנוהל לגמרי, להקמה, תפעול ופריסה של Oracle בענן |
> | **Microsoft SQL Server** | הקמה, תפעול והגדלה של SQL Server (‏2012, 2014, 2016, 2017, 2021) |

## 23.4 מסדי NoSQL ב־AWS

> [!הגדרה] Amazon DynamoDB
> מסד נתונים **key-value ומסמכים** (document). הוא **multi-Region**, ‏**multi-active** ועמיד, עם ביצועים של **מילי־שניות בספרה אחת**, ומתאים לאפליקציות בקנה מידה של האינטרנט.

DynamoDB תומך בטרנזקציות **ACID** (atomicity, consistency, isolation, durability). במילים פשוטות: פעולה שמורכבת מכמה שינויים מצליחה כולה או לא מתבצעת בכלל, והנתונים נשארים תקינים. לכן גם אפליקציות עסקיות קריטיות יכולות להשתמש בו לאחסון קבוע ([[ז - NoSQL עם DynamoDB/25 - הפעולות של DynamoDB#25.7 הרבה פריטים בבת אחת: batch וטרנזקציות|25.7]]). את ה־multi-Region וה־multi-active נראה ב־[[ז - NoSQL עם DynamoDB/26 - Streams, global tables וגיבוי#26.2 Global tables: טבלה אחת בכמה Regions|global tables]].

שני שירותים נוספים שכדאי להכיר:

> [!הגדרה] Amazon ElastiCache
> מאגר נתונים **בזיכרון** (in-memory) ש**משפר את הביצועים** של מסדי נתונים. מתאים ל־caching, ‏session stores, משחקים, שירותים גיאו־מרחביים, ניתוח בזמן אמת ותורים.

> [!הגדרה] Amazon Neptune
> מנוע מסד נתונים **גרפי**, שמותאם לאחסון **מיליארדי קשרים**, עם שאילתות ב־latency של מילי־שניות. משמש למנועי המלצות, זיהוי הונאות, גילוי תרופות, אבטחת רשתות ופתרונות אחרים שצריכים קשרים מורכבים.

AWS מציעה עוד מסדי נתונים, ואלה רק הדוגמאות הנפוצות. איפה כל אחד מהם נמצא בין שאר השירותים: [[ג - התשתית הגלובלית של AWS/12 - קטגוריות השירותים#12.4 מסדי נתונים|12.4]].

> [!דוגמה] לדוגמה: מידע דינמי באתר בית הקפה
> לבית הקפה כבר יש אתר בסיסי. סופיה רוצה לשנות אותו כך ש**המידע יתעדכן באופן דינמי**, ושהעובדים יוכלו **לקבל מידע על מלאי המוצרים**.
>
> סופיה מחליטה לשמור את המידע הזה במסד נתונים של **DynamoDB**. כהוכחת היתכנות, היא כותבת שני סקריפטים: אחד שמחזיר **את כל פריטי המלאי** מהטבלה, והשני שמחזיר **רשומה אחת** לפי שם מוצר.
>
> החלק של האפליקציה שבונים כאן הוא **מסד נתונים ב־DynamoDB** שמאחסן את טבלת המוצרים. בהמשך הנושא נראה איך מארגנים אותה ואיך שולפים ממנה נתונים, ו[[ט - Serverless עם Lambda/31 - מחשוב serverless#31.3 אפליקציות serverless מודרניות|בנושא על Lambda]] סופיה מחברת אותה לאתר.

> [!אמלק] אמל"ק
> - **רלציוני:** קשרים בין נתונים, **סכמה קפדנית**, לא צריך ביצועים קיצוניים, גדילה **אנכית**, שאילתות SQL.
> - **לא רלציוני (NoSQL):** **בלי סכמה** (פריטים יכולים להיות עם attributes שונים), גדילה **אופקית**, קצב קריאה/כתיבה גבוה בעלות סבירה.
> - **רלציוני ב־AWS:** ‏**Amazon RDS** עם שישה מנועים, ו־**Aurora** (תואם MySQL ו־PostgreSQL, עד פי 5 / פי 3 מהיר, עשירית מהעלות).
> - **לא רלציוני ב־AWS:** ‏**DynamoDB** (‏key-value ומסמכים, מילי־שניות בספרה אחת, ACID), ‏**ElastiCache** (בזיכרון), **Neptune** (גרפי).

## 23.5 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which statement best describes Amazon DynamoDB?
>
> - A. An in-memory data store that can boost the performance of databases
> - B. A graph database engine that is optimized for storing billions of relationships
> - C. A relational database built for the cloud and compatible with MySQL and PostgreSQL
> - D. A key-value and document database that scales horizontally and suits internet-scale applications

> [!תשובה]- תשובה
> התשובה: **D**. ‏DynamoDB הוא מסד key-value ומסמכים, ‏multi-Region, ‏multi-active ועמיד, עם ביצועים של מילי־שניות בספרה אחת (ראה [[#23.4 מסדי NoSQL ב־AWS|23.4]]).
> - **A** מתאר את **ElastiCache** (בזיכרון, לא קבוע).
> - **B** מתאר את **Neptune**, המסד הגרפי.
> - **C** מתאר את **Aurora** (ראה [[#23.3 מסדים רלציוניים ב־AWS|23.3]]).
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
> התשובה: **C**. ‏ElastiCache הוא מאגר נתונים **בזיכרון** שמשפר את הביצועים של מסדי נתונים, ומתאים ל־**caching** (ראה [[#23.4 מסדי NoSQL ב־AWS|23.4]]). האפליקציה בודקת קודם ב־cache, ופונה למסד רק כשהנתון לא שם.
> - **D:** ‏CloudTrail רושם קריאות API לצורכי ביקורת, ולא שומר תוצאות של שאילתות.
> - **A** ו־**B:** לא שירותי cache.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 35 (בניסוח חופשי).
