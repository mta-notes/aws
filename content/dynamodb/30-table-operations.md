---
title: "פעולות על טבלאות"
group: "NoSQL עם DynamoDB"
topic: 8
description: "ארבעת סוגי הפעולות ב-API של DynamoDB, יצירת טבלה, PutItem, UpdateItem, DeleteItem, condition expressions, GetItem, Query מול Scan, הגבלת תוצאות, batch וטרנזקציות."
---

## 30.1 ארבעה סוגי פעולות

![[deck5-slide46.png]]

ב־API של DynamoDB יש ארבעה סוגי פעולות שאפליקציה יכולה להפעיל:

| סוג | מה עושה | דוגמאות |
| --- | --- | --- |
| **Control operations** | **יצירה וניהול של טבלאות**, וגם עבודה עם אינדקסים, streams ואובייקטים אחרים שתלויים בטבלאות | `CreateTable` |
| **Data operations** | **יצירה, קריאה, עדכון ומחיקה** (CRUD) של נתונים בטבלה. חלק מהן קוראות גם מ־secondary index | כתיבה: `PutItem`, ‏`UpdateItem`, ‏`DeleteItem`. קריאה: `GetItem`, ‏`Query`, ‏`Scan` |
| **Batch operations** | **קריאה וכתיבה של קבוצות** של פריטים | `BatchGetItem`, ‏`BatchWriteItem` |
| **Transaction operations** | שינויים **מתואמים, הכל או כלום** (all-or-nothing) בכמה פריטים, בתוך טבלה ובין טבלאות | `TransactWriteItems`, ‏`TransactGetItems` |

כל הדוגמאות כאן ב־**Boto3** (‏AWS SDK for Python), על טבלה בשם `users`.

## 30.2 יצירת טבלה: CreateTable

![[deck5-slide47.png]]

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
| `AttributeDefinitions` | מערך של attributes שמתאר את סכמת ה־key (כאן שניהם `S`, מחרוזת) |
| `ProvisionedThroughput` | הגדרות ה־throughput: כאן **5 RCUs** (‏read capacity units) ו־**5 WCUs** (‏write capacity units) |

> [!חשוב] CreateTable הוא אסינכרוני
> כש־DynamoDB מקבל בקשת `CreateTable`, הוא **מיד** מחזיר `TableStatus` של **`CREATING`**. אחרי שהטבלה נוצרה, הסטטוס הופך ל־**`ACTIVE`**. אפשר לקרוא ולכתוב **רק לטבלה ב־`ACTIVE`**. אפשר גם להגדיר secondary indexes כחלק מ־`CreateTable`.

## 30.3 יצירת פריט: PutItem

![[deck5-slide48.png]]

> [!הגדרה] PutItem
> **יוצר פריט חדש**, או **מחליף (דורס)** פריט קיים. אם יש בטבלה פריט עם **אותו primary key**, הפריט החדש **מחליף אותו לגמרי**.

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

- `Item` הוא map של זוגות שם־ערך, אחד לכל attribute. **רק attributes ה־primary key חובה**, והשאר אופציונליים.
- אפשר לעשות **PUT מותנה**: להוסיף פריט רק אם אין פריט עם אותו primary key, או להחליף פריט קיים רק אם יש לו ערכים מסוימים.
- עם הפרמטר `ReturnValues` אפשר לקבל את ערכי ה־attributes באותה פעולה.

## 30.4 עדכון פריט: UpdateItem

![[deck5-slide49.png]]

> [!הגדרה] UpdateItem
> **עורך attributes** של פריט קיים (מוסיף, קובע או מסיר ערכים), או **מוסיף פריט חדש** אם הוא לא קיים.

```python
table.update_item(
    Key = {'username': 'janedoe', 'last_name': 'Doe'},
    UpdateExpression = 'SET age = :val1',
    ExpressionAttributeValues = {':val1': 26}
)
```

- `Key`: ה־primary key של הפריט לעדכון.
- `UpdateExpression`: ה־attributes לעדכון (כאן הגיל ל־26).
- `ExpressionAttributeValues`: ערכים שמוצבים בביטוי (כאן `:val1`).
- אפשר **עדכון מותנה**, ואפשר לקבל עם `ReturnValues` את הערכים **מלפני או מאחרי** העדכון.

## 30.5 מחיקת פריט: DeleteItem

![[deck5-slide50.png]]

> [!הגדרה] DeleteItem
> **מוחק פריט אחד** בטבלה, לפי ה־**primary key** שלו.

```python
table.delete_item(
    Key = {'username': 'janedoe', 'last_name': 'Doe'}
)
```

אפשר **מחיקה מותנית** (מוחקים רק אם לפריט יש ערך מסוים), ואפשר לקבל את ערכי הפריט עם `ReturnValues`.

## 30.6 Condition expressions

![[deck5-slide51.png]]

> [!הגדרה] Condition expression
> תנאי שאפשר לצרף ל־`PutItem`, ‏`UpdateItem` ו־`DeleteItem`, כדי לקבוע **אילו פריטים ישתנו**. אם התנאי **אמת**, הפעולה מצליחה. אחרת היא **נכשלת**.

> [!דוגמה] נעילת חשבון
> בטבלה `AccountStatus`, אפשר לשנות את `accountLocked` ל־`N` **רק אם** ניסיון ההתחברות הכושל האחרון היה **לפני יותר מ־24 שעות**:
> - Primary key: `userId = 1`
> - Set: `accountLocked = N`
> - ConditionExpression: `currentLoginTime > lastFailedLoginTime + 24 hours`

## 30.7 קריאת פריט: GetItem

![[deck5-slide52.png]]

> [!הגדרה] GetItem
> **קורא פריט אחד** מהטבלה.

```python
response = table.get_item(
    Key = {'username': 'janedoe', 'last_name': 'Doe'}
)
item = response['Item']
print(item)
```

- **חובה** לציין את שם הטבלה ואת **ה־primary key המלא** (‏partition key, ו־sort key אם יש).
- **אופציונלי:** **projection expression**, כדי לקבל רק חלק מה־attributes. כברירת מחדל מוחזרים **כל** ה־attributes.
- אפשר לבקש **strongly consistent read** במקום ברירת המחדל, **eventually consistent read**.
- התוצאה היא אובייקט JSON עם כל ה־attributes של הפריט.

## 30.8 Query מול Scan

![[deck5-slide53.png]]

> [!הגדרה] Query
> קורא **רק את הפריטים שמתאימים ל־primary key**, מטבלה או מ־secondary index. ה־primary key מצוין ב־**key condition expression**.

- אם יש **filter expression**, היא מצמצמת עוד את התוצאות.
- **חובה** לציין במפורש את שם הטבלה או ה־secondary index.
- אופציונלי: `ProjectionExpression`, ‏`ConsistentRead`.
- אם אף פריט לא מתאים, מוחזרת **קבוצה ריקה**.

```python
response = table.query(
    KeyConditionExpression = Key('username').eq('johndoe')
)
```

הדוגמה מחזירה את כל הפריטים בטבלת `users` עם primary key ששווה ל־`johndoe`.

![[deck5-slide54.png]]

> [!הגדרה] Scan
> דומה ל־Query, אבל **קורא את כל הפריטים** בטבלה או באינדקס. אפשר לצמצם את התוצאות עם filter expression.

```python
response = table.scan(
    FilterExpression = Attr('age').lt(27)
)
```

הדוגמה מחזירה את כל המשתמשים שהגיל שלהם **קטן מ־27**.

> [!למבחן] Query יעיל יותר מ־Scan
> Scan **קורא את כל הפריטים**, ולכן הוא פעולה **יקרה**. יעיל יותר לעשות **Query** עם key condition expression מתאים, שמחזיר רק את מה שהאפליקציה צריכה. אם חייבים Scan, עושים **parallel scan** כשאפשר.

## 30.9 הגבלת הנתונים שחוזרים

![[deck5-slide55.png]]

כדי לשפר ביצועים ולחסוך בעלות, מגבילים את כמות הנתונים ש־Query ו־Scan מחזירים. שני גורמים משפיעים:

- **מגבלת הדפדוף של 1 MB:** כברירת מחדל, DynamoDB מחלק את התוצאות ל**דפים של עד 1 MB**. האפליקציה מעבדת דף ראשון, אחר כך שני, וכן הלאה. Query או Scan בודד מחזיר רק תוצאות שנכנסות ב־1 MB (בתרשים מופיעים `LastEvaluatedKey` ו־`ExclusiveStartKey`, שבעזרתם עוברים בין דפים).
- **הפרמטר `Limit`:** קובע את **מספר הפריטים המקסימלי** ש־Query או Scan מחזירים.

## 30.10 Batch operations

![[deck5-slide56.png]]

> [!מוטיבציה] למה batch?
> - **throughput גבוה יותר:** כותבים, מוחקים או מחליפים כמה פריטים **בבקשה אחת**.
> - **מקביליות** בלי לנהל threads בעצמכם.
> - **latency ממוצע נמוך יותר** לעומת הרבה פעולות `PutItem` או `DeleteItem` בודדות.

| פעולה | מה עושה | מגבלות |
| --- | --- | --- |
| **BatchGetItem** | מחזיר attributes של פריט אחד או יותר, מטבלה אחת או יותר, לפי primary key | עד **16 MB**, עד **100 פריטים** |
| **BatchWriteItem** | מכניס או מוחק כמה פריטים בטבלה אחת או יותר | עד **16 MB**, עד **25 בקשות PUT או DELETE**. כל פריט עד **400 KB** |

> [!חשוב] כשל חלקי ב־batch
> אם בקשה אחת ב־batch **נכשלת**, הפעולה כולה **לא נכשלת**. מנסים שוב עם ה־keys והנתונים שנכשלו, שהפעולה מחזירה.

## 30.11 טרנזקציות

![[deck5-slide57.png]]

> [!מוטיבציה] למה טרנזקציות?
> לתהליכים עסקיים מורכבים שצריכים להוסיף, לעדכן או למחוק כמה פריטים כפעולה **אחת, הכל או כלום**. למשל, מפתח משחק וידאו רוצה לוודא שהפרופילים של השחקנים מתעדכנים נכון כשהם **מחליפים פריטים** במשחק או **קונים** בתוכו.

| פעולה | מה היא מכילה | מה מיוחד |
| --- | --- | --- |
| **TransactWriteItems** | **write set**: פעולת `PutItem`, ‏`UpdateItem` או `DeleteItem` אחת או יותר, על כמה טבלאות | יכולה לבדוק **תנאים מקדימים** לפני העדכונים. אם תנאי לא מתקיים, הטרנזקציה **נדחית** |
| **TransactGetItems** | **read set**: פעולת `GetItem` אחת או יותר, על כמה טבלאות | אם היא נשלחת על פריט שחלק מטרנזקציית כתיבה **פעילה**, היא **מבוטלת**. כדי לקבל את הערך הקודם, משתמשים בקריאה רגילה |

> [!למבחן] batch מול טרנזקציה
> - **Batch:** כשל של בקשה אחת **לא** מכשיל את כל הפעולה.
> - **טרנזקציה:** כשל של פעולה אחת **מכשיל את כל הטרנזקציה**.

> [!מעבדה]- מעבדה 5: עבודה עם Amazon DynamoDB
> במעבדה (כ־30 דקות):
> 1. מכינים את המעבדה.
> 2. יוצרים טבלת DynamoDB עם ה־Console וה־CLI.
> 3. מוסיפים ומשנים פריט עם ה־**SDK**.
> 4. מוסיפים ומשנים פריט עם ה־**CLI**.

> [!אמלק] אמל"ק
> - **ארבעה סוגי פעולות:** ‏**Control** (טבלאות), ‏**Data** (‏CRUD על נתונים), ‏**Batch** (כמה פריטים), ‏**Transaction** (הכל או כלום).
> - **CreateTable** אסינכרוני: `CREATING` ואז `ACTIVE`, ורק אז קוראים וכותבים. ‏KeySchema עם **HASH** (‏partition) ו־**RANGE** (‏sort).
> - **PutItem** יוצר או **דורס**, ‏**UpdateItem** עורך או יוצר, ‏**DeleteItem** מוחק לפי primary key. לשלושתם יש **condition expressions** ו־`ReturnValues`.
> - **GetItem** = פריט אחד לפי **primary key מלא** (‏eventually consistent כברירת מחדל, אפשר strongly).
> - **Query** = רק פריטים שמתאימים ל־key. **Scan** = **כל** הפריטים, יקר. Query יעיל יותר.
> - **הגבלת תוצאות:** דפים של **1 MB** ו־`Limit`.
> - **BatchGetItem** עד 100 פריטים / 16 MB, ‏**BatchWriteItem** עד 25 בקשות / 16 MB. כשל של בקשה אחת לא מכשיל את הכל.
> - **טרנזקציות** (`TransactWriteItems`, ‏`TransactGetItems`): כשל אחד מכשיל את הכל.
