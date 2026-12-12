---
publish: true
url: dynamodb/24-dynamodb-operations
description: ארבעת סוגי הפעולות ב-API של DynamoDB - יצירת טבלה, כתיבה (PutItem, UpdateItem, DeleteItem) ו-condition expressions, קריאה (GetItem, Query, Scan), הגבלת התוצאות, batch וטרנזקציות.
---
# חלק 24: הפעולות של DynamoDB

יש טבלה, ויש לה key. עכשיו צריך לעבוד איתה: ליצור אותה, לכתוב פריטים ולקרוא אותם. כל זה נעשה דרך ה־**API** של DynamoDB. הפרק עונה על חמש שאלות:

- אילו סוגי פעולות יש? ([[#24.1 ארבעה סוגי פעולות|24.1]])
- איך יוצרים טבלה? ([[#24.2 יצירת טבלה: CreateTable|24.2]])
- איך מוסיפים, משנים ומוחקים פריטים? ([[#24.3 כתיבה: PutItem, UpdateItem ו־DeleteItem|24.3]], [[#24.4 תנאים על כתיבה: condition expressions|24.4]])
- איך קוראים? ([[#24.5 קריאה: GetItem, Query ו־Scan|24.5]], [[#24.6 לשלוט במה שחוזר מהקריאה|24.6]])
- ואיך עובדים על הרבה פריטים בבת אחת? ([[#24.7 הרבה פריטים בבת אחת: batch וטרנזקציות|24.7]])

## 24.1 ארבעה סוגי פעולות

ב־API של DynamoDB יש ארבעה סוגי פעולות שאפליקציה יכולה להפעיל:

| סוג | מה עושה | דוגמאות |
| --- | --- | --- |
| **Control operations** | **יוצרות ומנהלות טבלאות**, וגם אינדקסים, streams ואובייקטים אחרים שתלויים בטבלאות | `CreateTable`, ‏`DescribeTable`, ‏`DeleteTable` |
| **Data operations** | **יצירה, קריאה, עדכון ומחיקה** (CRUD) של נתונים בטבלה. חלק מהן קוראות גם מ־secondary index | כתיבה: `PutItem`, ‏`UpdateItem`, ‏`DeleteItem`. קריאה: `GetItem`, ‏`Query`, ‏`Scan` |
| **Batch operations** | **קריאה וכתיבה של קבוצות** של פריטים | `BatchGetItem`, ‏`BatchWriteItem` |
| **Transaction operations** | שינויים **מתואמים, הכל או כלום** (all-or-nothing) בכמה פריטים, בתוך טבלה ובין טבלאות | `TransactWriteItems`, ‏`TransactGetItems` |

הדוגמאות בקוד בפרק הזה הן ב־**Boto3**, ה־SDK של Python ([[א - מושגי ענן/03 - שלושת הדרכים לעבוד עם AWS#3.4 AWS SDK|3.4]]), על טבלה בשם `users`.

## 24.2 יצירת טבלה: CreateTable

לפני שכותבים פריטים צריך טבלה. את ה־key שלה מגדירים כבר ביצירה. כאן `username` הוא ה־partition key ו־`last_name` הוא ה־sort key, כלומר זה composite primary key ([[ז - NoSQL עם DynamoDB/23 - טבלאות, מפתחות ואינדקסים ב-DynamoDB#23.3 ה־primary key|23.3]]).

```python
table = dynamodb.create_table(
    TableName = 'users',
    KeySchema = [
        {'AttributeName': 'username', 'KeyType': 'HASH'},
        {'AttributeName': 'last_name', 'KeyType': 'RANGE'}
    ],
    AttributeDefinitions = [
        {'AttributeName': 'username', 'AttributeType': 'S'},
        {'AttributeName': 'last_name', 'AttributeType': 'S'}
    ],
    ProvisionedThroughput = {
        'ReadCapacityUnits': 5,
        'WriteCapacityUnits': 5
    }
)
```

| פרמטר | מה הוא |
| --- | --- |
| `TableName` | שם הטבלה |
| `KeySchema` | ה־attributes שמרכיבים את ה־primary key. כאן `username` הוא **HASH** (‏partition key) ו־`last_name` הוא **RANGE** (‏sort key) |
| `AttributeDefinitions` | מערך שמתאר את סוג ה־attributes של ה־key (כאן שניהם `S`, כלומר מחרוזת) |
| `ProvisionedThroughput` | כמה קריאות וכתיבות הטבלה יכולה לבצע: כאן **5 RCUs** (‏read capacity units) ו־**5 WCUs** (‏write capacity units) |

אפשר להגדיר secondary indexes ([[ז - NoSQL עם DynamoDB/23 - טבלאות, מפתחות ואינדקסים ב-DynamoDB#23.5 Secondary indexes: חיפוש לפי attributes אחרים|23.5]]) כבר כחלק מ־`CreateTable`.

> [!חשוב] CreateTable הוא אסינכרוני
> כש־DynamoDB מקבל בקשת `CreateTable`, הוא **מיד** מחזיר `TableStatus` של **`CREATING`**. אחרי שהטבלה נוצרה, הסטטוס הופך ל־**`ACTIVE`**. אפשר לקרוא ולכתוב **רק לטבלה ב־`ACTIVE`**.

## 24.3 כתיבה: PutItem, UpdateItem ו־DeleteItem

שלוש פעולות כתיבה: להוסיף פריט, לשנות פריט ולמחוק פריט.

| פעולה | מה היא עושה |
| --- | --- |
| **PutItem** | **יוצר פריט חדש**, או **מחליף (דורס)** פריט קיים עם אותו primary key |
| **UpdateItem** | **עורך attributes** של פריט קיים (מוסיף, קובע או מסיר ערכים), או **מוסיף פריט חדש** אם הוא לא קיים |
| **DeleteItem** | **מוחק פריט אחד** בטבלה, לפי ה־**primary key** שלו |

> [!מלכודת] PutItem דורס את כל הפריט
> אם בטבלה כבר יש פריט עם **אותו primary key**, ‏`PutItem` **מחליף אותו לגמרי**, ולא משנה רק חלק מה־attributes. כדי לשנות attribute אחד משתמשים ב־`UpdateItem`. כדי לא לדרוס בטעות, אפשר להוסיף **תנאי** ([[#24.4 תנאים על כתיבה: condition expressions|24.4]]).

**הוספת פריט עם `PutItem`:**

```python
table.put_item(
    Item = {
        'username': 'janedoe',
        'first_name': 'Jane',
        'last_name': 'Doe',
        'age': 25,
        'account_type': 'standard_user'
    }
)
```

`Item` הוא map של זוגות שם־ערך, אחד לכל attribute. **רק attributes ה־primary key חובה**, והשאר אופציונליים.

**עדכון פריט עם `UpdateItem`:**

```python
table.update_item(
    Key = {'username': 'janedoe', 'last_name': 'Doe'},
    UpdateExpression = 'SET age = :val1',
    ExpressionAttributeValues = {':val1': 26}
)
```

- `Key`: ה־primary key של הפריט לעדכון.
- `UpdateExpression`: מה לעדכן (כאן, הגיל ל־26).
- `ExpressionAttributeValues`: הערכים שמוצבים בביטוי (כאן `:val1`).

**מחיקת פריט עם `DeleteItem`:**

```python
table.delete_item(
    Key = {'username': 'janedoe', 'last_name': 'Doe'}
)
```

בשלוש הפעולות אפשר להוסיף גם את הפרמטר `ReturnValues`, כדי לקבל בחזרה את הערכים של הפריט. ב־`UpdateItem` אפשר לבחור לקבל את הערכים **מלפני** העדכון או **מאחריו**.

## 24.4 תנאים על כתיבה: condition expressions

> [!הגדרה] Condition expression
> תנאי שאפשר לצרף ל־`PutItem`, ‏`UpdateItem` ו־`DeleteItem`, כדי לקבוע **אילו פריטים ישתנו**. אם התנאי **אמת**, הפעולה מצליחה. אחרת היא **נכשלת**.

מה אפשר לעשות עם זה:

- **PUT מותנה:** להוסיף פריט **רק אם** אין כבר פריט עם אותו primary key (כך לא דורסים), או להחליף פריט קיים רק אם יש לו ערכים מסוימים.
- **עדכון מותנה:** לעדכן רק אם התנאי מתקיים.
- **מחיקה מותנית:** למחוק רק אם לפריט יש ערך מסוים.

> [!דוגמה] לדוגמה: נעילת חשבון
> בטבלה `AccountStatus`, אפשר לשנות את `accountLocked` ל־`N` **רק אם** ניסיון ההתחברות הכושל האחרון היה **לפני יותר מ־24 שעות**:
> - Primary key: `userId = 1`
> - Set: `accountLocked = N`
> - ConditionExpression: `currentLoginTime > lastFailedLoginTime + 24 hours`

## 24.5 קריאה: GetItem, Query ו־Scan

שלוש פעולות קריאה. הדרך לבחור ביניהן היא לשאול: **כמה פריטים אני צריך, והאם אני יודע את ה־key?**

| פעולה | מה היא קוראת | מתי משתמשים |
| --- | --- | --- |
| **GetItem** | **פריט אחד**, לפי ה־primary key המלא | יודעים בדיוק איזה פריט רוצים |
| **Query** | **רק פריטים שמתאימים ל־primary key**, מטבלה או מ־secondary index | רוצים כמה פריטים לפי ה־key, למשל כל הקריאות של חיישן אחד |
| **Scan** | **כל הפריטים** בטבלה או באינדקס | אין key שמתאים. זו פעולה **יקרה** |

> [!חשוב] Query עדיף על Scan
> ‏Scan **קורא את כל הפריטים** בטבלה, ולכן הוא **יקר**. יעיל יותר לעשות **Query** עם key condition expression מתאים, שמחזיר רק את מה שהאפליקציה צריכה. אם בכל זאת חייבים Scan, עושים **parallel scan** כשאפשר.

**`GetItem`** קורא פריט אחד:

```python
response = table.get_item(
    Key = {'username': 'janedoe', 'last_name': 'Doe'}
)
item = response['Item']
print(item)
```

- **חובה** לציין את שם הטבלה ואת **ה־primary key המלא** (‏partition key, ו־sort key אם יש).
- התוצאה היא אובייקט JSON עם כל ה־attributes של הפריט.

> [!לא-קריטי]- לא קריטי: איך נראה הפלט של get_item
> ```text
> {u'username': u'janedoe', u'first_name': u'Jane', u'last_name': u'Doe', u'account_type': u'standard_user', u'age': Decimal('25')}
> ```

**`Query`** קורא את הפריטים שמתאימים ל־key:

```python
response = table.query(
    KeyConditionExpression = Key('username').eq('johndoe')
)
```

הדוגמה מחזירה את כל הפריטים בטבלת `users` עם primary key ששווה ל־`johndoe`.

- ה־primary key מצוין ב־**key condition expression**. אם יש גם **filter expression**, היא מצמצמת עוד את התוצאות.
- **חובה** לציין במפורש את שם הטבלה או ה־secondary index.
- אם אף פריט לא מתאים, מוחזרת **קבוצה ריקה**.

**`Scan`** דומה ל־Query, אבל קורא את **כל** הפריטים. אפשר לצמצם את התוצאות עם filter expression:

```python
response = table.scan(
    FilterExpression = Attr('age').lt(27)
)
```

הדוגמה מחזירה את כל המשתמשים שהגיל שלהם **קטן מ־27**. שימו לב שה־filter מצמצם את מה שחוזר, אבל Scan עדיין קורא את כל הטבלה.

אם נחזור לסקריפטים של סופיה ([[ז - NoSQL עם DynamoDB/22 - מסדי נתונים ב-AWS#22.4 מסדי NoSQL ב־AWS|22.4]]): הסקריפט שמחזיר **את כל פריטי המלאי** דומה ל־Scan, והסקריפט שמחזיר **רשומה אחת לפי שם מוצר** דומה ל־GetItem.

## 24.6 לשלוט במה שחוזר מהקריאה

כדי לשפר ביצועים ולחסוך בעלות, מבקשים מ־DynamoDB להחזיר **רק את מה שצריך**:

- **Projection expression:** קובע **אילו attributes יחזרו**. בלעדיו חוזרים **כל** ה־attributes של הפריט. זה הפרמטר `ProjectionExpression`.
- **Consistent read:** כברירת מחדל קריאה היא **eventually consistent read**, כלומר ייתכן שהיא עדיין לא תראה כתיבה שהסתיימה ממש עכשיו. אפשר לבקש **strongly consistent read** (הפרמטר `ConsistentRead`), שמחזירה את הערך העדכני.
- **מגבלת הדפדוף של 1 MB:** כברירת מחדל DynamoDB מחלק את התוצאות ל**דפים של עד 1 MB**. האפליקציה מעבדת דף ראשון, אחר כך שני, וכן הלאה. Query או Scan בודד מחזיר רק תוצאות שנכנסות ב־1 MB. עוברים בין דפים בעזרת `LastEvaluatedKey` (מסמן איפה נעצרנו) ו־`ExclusiveStartKey` (ממנו ממשיכים).
- **`Limit`:** קובע את **מספר הפריטים המקסימלי** ש־Query או Scan מחזירים.

## 24.7 הרבה פריטים בבת אחת: batch וטרנזקציות

שתי דרכים לעבוד על כמה פריטים בבקשה אחת. ההבדל ביניהן הוא **מה קורה כשמשהו נכשל**:

| | **Batch** | **טרנזקציה** |
| --- | --- | --- |
| **למה** | לעבוד **מהר** על הרבה פריטים | שינויים **מתואמים, הכל או כלום** |
| **כשל של פעולה אחת** | **לא** מכשיל את כל הפעולה. מנסים שוב רק את מה שנכשל | **מכשיל את כל הטרנזקציה** |
| **פעולות** | `BatchGetItem`, ‏`BatchWriteItem` | `TransactGetItems`, ‏`TransactWriteItems` |

**Batch: לעבוד מהר על הרבה פריטים.** היתרונות של פעולות batch:

- **throughput גבוה יותר:** כותבים, מוחקים או מחליפים כמה פריטים **בבקשה אחת**.
- **מקביליות** בלי לנהל threads בעצמכם.
- **latency ממוצע נמוך יותר** לעומת הרבה פעולות `PutItem` או `DeleteItem` בודדות.

| פעולה | מה עושה | מגבלות |
| --- | --- | --- |
| **BatchGetItem** | מחזיר attributes של פריט אחד או יותר, מטבלה אחת או יותר, לפי primary key | עד **16 MB**, עד **100 פריטים** |
| **BatchWriteItem** | מכניס או **מוחק** כמה פריטים בטבלה אחת או יותר | עד **16 MB**, עד **25 בקשות PUT או DELETE**. כל פריט עד **400 KB** |

> [!חשוב] כשל חלקי ב־batch
> אם בקשה אחת ב־batch **נכשלת**, הפעולה כולה **לא נכשלת**. הפעולה מחזירה את ה־keys והנתונים שנכשלו, ומנסים שוב רק אותם.

**טרנזקציות: הכל או כלום.** טרנזקציות מיועדות לתהליכים עסקיים מורכבים שצריכים להוסיף, לעדכן או למחוק כמה פריטים כפעולה **אחת, הכל או כלום**. למשל, מפתח משחק וידאו רוצה לוודא שהפרופילים של השחקנים מתעדכנים נכון כשהם **מחליפים פריטים** במשחק או **קונים** בתוכו.

| פעולה | מה היא מכילה | מה מיוחד |
| --- | --- | --- |
| **TransactWriteItems** | **write set**: פעולת `PutItem`, ‏`UpdateItem` או `DeleteItem` אחת או יותר, על כמה טבלאות | יכולה לבדוק **תנאים מקדימים** לפני העדכונים. אם תנאי לא מתקיים, הטרנזקציה **נדחית** |
| **TransactGetItems** | **read set**: פעולת `GetItem` אחת או יותר, על כמה טבלאות | אם היא נשלחת על פריט שחלק מטרנזקציית כתיבה **פעילה**, היא **מבוטלת**. כדי לקבל את הערך הקודם, משתמשים בקריאה רגילה |

> [!אמלק] אמל"ק
> - **ארבעה סוגי פעולות:** ‏**Control** (טבלאות), ‏**Data** (‏CRUD על נתונים), ‏**Batch** (כמה פריטים), ‏**Transaction** (הכל או כלום).
> - **CreateTable** אסינכרוני: `CREATING` ואז `ACTIVE`, ורק אז קוראים וכותבים. ‏KeySchema עם **HASH** (‏partition) ו־**RANGE** (‏sort).
> - **PutItem** יוצר או **דורס**, ‏**UpdateItem** עורך או יוצר, ‏**DeleteItem** מוחק לפי primary key. לשלושתם יש **condition expressions** ו־`ReturnValues`.
> - **GetItem** = פריט אחד לפי **primary key מלא** (‏eventually consistent כברירת מחדל, אפשר strongly). ‏**Query** = רק פריטים שמתאימים ל־key. ‏**Scan** = **כל** הפריטים, יקר. Query יעיל יותר.
> - **הגבלת תוצאות:** ‏`ProjectionExpression` (אילו attributes), דפים של **1 MB**, ו־`Limit`.
> - **BatchGetItem** עד 100 פריטים / 16 MB, ‏**BatchWriteItem** עד 25 בקשות / 16 MB. כשל של בקשה אחת לא מכשיל את הכל.
> - **טרנזקציות** (`TransactWriteItems`, ‏`TransactGetItems`): כשל אחד מכשיל את הכל.

## 24.8 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A video game developer uses DynamoDB and wants players' profiles to be updated correctly when they make in-game purchases. One user action requires several updates.
>
> What is the best way to manage these complex, all-or-nothing changes?
>
> - A. Add an Amazon DynamoDB Accelerator (DAX) cluster
> - B. Implement global tables
> - C. Write application code that checks every part of the transaction and rolls back the update if any part failed
> - D. Use DynamoDB transactions

> [!תשובה]- תשובה
> התשובה: **D**. טרנזקציות של DynamoDB מאפשרות שינויים **מתואמים, הכל או כלום**, בכמה פריטים בתוך טבלה ובין טבלאות (ראה [[#24.7 הרבה פריטים בבת אחת: batch וטרנזקציות|24.7]]).
> - **A:** ‏DAX הוא שכבת caching לקריאות, לא שלמות של כתיבות.
> - **B:** ‏global tables משכפלות בין Regions (ראה [[ז - NoSQL עם DynamoDB/25 - Streams, global tables וגיבוי#25.2 Global tables: טבלה אחת בכמה Regions|25.2]]), ולא נותנות שלמות טרנזקציונית.
> - **C:** לוגיקת ביטול ידנית מוסיפה מורכבות ונוטה לשגיאות.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 2
> Which statement describes the control operations of the Amazon DynamoDB API?
>
> - A. Create and manage DynamoDB tables
> - B. Create, read, update, and delete data in a table
> - C. Get and write batches of items in a table
> - D. Make coordinated, all-or-nothing changes to multiple items within and across tables

> [!תשובה]- תשובה
> התשובה: **A**. ‏control operations מנהלות טבלאות ואינדקסים, למשל `CreateTable` ו־`DeleteTable` (ראה [[#24.1 ארבעה סוגי פעולות|24.1]]).
> - **B** מתאר **data operations**.
> - **C** מתאר **batch operations** (‏`BatchGetItem`, ‏`BatchWriteItem`).
> - **D** מתאר **transactions**.
>
> מקור: ה־Knowledge Check של מודול 5 בקורס (AWS Academy Cloud Development).

___

> [!שאלה|ltr] Question 3
> A developer wants a DynamoDB read to return only some of the attributes of an item.
>
> What should the developer use?
>
> - A. Update expressions
> - B. Condition expressions
> - C. Projection expressions
> - D. Expression attribute names

> [!תשובה]- תשובה
> התשובה: **C**. ‏projection expression קובע **אילו attributes יחזרו**. בלעדיו חוזרים כל ה־attributes (ראה [[#24.6 לשלוט במה שחוזר מהקריאה|24.6]]).
> - **B:** ‏condition expression קובע **אם** פעולת כתיבה תתבצע (ראה [[#24.4 תנאים על כתיבה: condition expressions|24.4]]).
> - **A** מגדיר מה לשנות בעדכון, ו־**D** הוא שם חלופי ל־attribute בתוך ביטוי.
>
> מקור: [שאלות לדוגמה של Whizlabs למבחן Developer Associate](https://www.whizlabs.com/blog/aws-developer-associate-exam-questions/), שאלה 29 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 4
> Which DynamoDB API call retrieves multiple items in a single call?
>
> - A. GetItem
> - B. BatchGetItem
> - C. GetMultipleItems
> - D. GetItemRange

> [!תשובה]- תשובה
> התשובה: **B**. ‏`BatchGetItem` קורא כמה פריטים, מטבלה אחת או יותר, בקריאה אחת (ראה [[#24.7 הרבה פריטים בבת אחת: batch וטרנזקציות|24.7]]).
> - **A** קורא פריט **אחד** (ראה [[#24.5 קריאה: GetItem, Query ו־Scan|24.5]]).
> - **C** ו־**D** לא קיימות.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על DynamoDB](https://jayendrapatil.com/aws-dynamodb/), שאלה 20 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 5
> Which of the following is NOT a DynamoDB operation?
>
> - A. BatchWriteItem
> - B. DescribeTable
> - C. BatchGetItem
> - D. BatchDeleteItem

> [!תשובה]- תשובה
> התשובה: **D**. אין פעולה כזו: מחיקה של כמה פריטים נעשית עם `BatchWriteItem`, שמכניס **או מוחק** כמה פריטים (ראה [[#24.7 הרבה פריטים בבת אחת: batch וטרנזקציות|24.7]]).
> - **B** היא control operation, ‏**A** ו־**C** הן batch operations (ראה [[#24.1 ארבעה סוגי פעולות|24.1]]).
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על DynamoDB](https://jayendrapatil.com/aws-dynamodb/), שאלה 19 (בניסוח חופשי).
