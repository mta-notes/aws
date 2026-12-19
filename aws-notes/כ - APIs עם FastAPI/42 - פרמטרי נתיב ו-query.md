---
publish: true
url: fastapi/42-path-and-query-parameters
description: שתי הדרכים להעביר ערכים בכתובת URL - פרמטרי נתיב ופרמטרי query - איך FastAPI ממירה ומאמתת אותם לפי ה-type hint, למה סדר הנתיבים חשוב, וערכי ברירת מחדל, פרמטרים אופציונליים ונדרשים.
---
# חלק 42: פרמטרי נתיב ו־query

כבר למדנו ש**נקודת קצה** מחברת פעולת HTTP, נתיב ופונקציה ([[כ - APIs עם FastAPI/41 - יישום FastAPI ראשון#41.6 שלב 3: Path, operation וה־decorator|41.6]]). בפרק הזה לומדים **להשתמש בערכים מתוך כתובת ה־URL** כדי לבקש מידע ממוקד יותר. בסוף הפרק תדעו:

- להבחין בין **פרמטר נתיב** (path parameter) ל**פרמטר שאילתה** (query parameter). ([[#42.1 שתי דרכים להעביר ערכים בכתובת|42.1]])
- להגדיר פרמטר נתיב, ולהבין איך FastAPI **מעבירה, ממירה ומאמתת** את ערכו. ([[#42.2 פרמטרי נתיב|42.2]] עד [[#42.5 שני פרמטרי נתיב וסדר הנתיבים|42.5]])
- להגדיר פרמטרי query **נדרשים ואופציונליים**, עם או בלי ערכי ברירת מחדל. ([[#42.6 פרמטרי query|42.6]] עד [[#42.8 פרמטר query אופציונלי ונדרש|42.8]])
- **לשלב** פרמטרי נתיב ו־query, ולבדוק אותם ב־Swagger UI. ([[#42.9 שילוב פרמטרים|42.9]])

## 42.1 שתי דרכים להעביר ערכים בכתובת

נקודת ההתחלה: נקודת קצה שמחזירה **את אוסף המוצרים**:

```python
products = [
    {"id": 1, "name": "Keyboard", "price": 120},
    {"id": 2, "name": "Monitor", "price": 850},
]

@app.get("/api/products")
def read_products():
    return products
```

כשמגיעה בקשת `GET /api/products`, ‏FastAPI מפעילה את `read_products()` ומחזירה את רשימת המוצרים כ־JSON.

לפעמים נרצה לבקש **מידע ממוקד יותר**, למשל:

- **מוצר מסוים** לפי מזהה.
- **מוצרים שעומדים בתנאי סינון**.

בכתובת URL של API אפשר להעביר ערכים **בשתי דרכים עיקריות**:

| | פרמטר נתיב (Path Parameter) | פרמטר שאילתה (Query String Parameter) |
| --- | --- | --- |
| **מה הוא עושה** | **מזהה** בדרך כלל **משאב מסוים** | **מסנן, מחפש או ממיין** בדרך כלל **אוסף** |
| **דוגמה** | `GET /api/products/5` | `GET /api/products?min_price=500` |
| **המשמעות** | מבקשים את המוצר שמזהה 5 | מסננים את אוסף המוצרים לפי מחיר מינימלי |

> [!טיפ] כלל אצבע
> פרמטר נתיב מציין בדרך כלל **איזה משאב** מבקשים. פרמטר שאילתה עוזר **למקד את התוצאות** שחוזרות.

## 42.2 פרמטרי נתיב

> [!הגדרה] פרמטר נתיב (Path Parameter)
> ערך שמופיע **בתוך נתיב ה־URL**, ובדרך כלל **מזהה משאב מסוים**. למשל, ב־`GET /api/products/123` הערך 123 מזהה את המוצר המבוקש.

ב־FastAPI מסמנים את מקום הערך בתבנית הנתיב באמצעות **סוגריים מסולסלים `{}`**:

```python
@app.get("/api/products/{product_id}")
def read_product(product_id):
    return {"product_id": product_id}
```

הערך שבמקום `{product_id}` **מועבר לפונקציה** כארגומנט `product_id`.

> [!מלכודת] בלי type hint, הערך הוא מחרוזת
> **ללא הגדרת טיפוס, הערך מתקבל כמחרוזת.**

וזה יוצר באג. נניח שהפונקציה מחפשת את המוצר ברשימה:

```python
@app.get("/api/products/{product_id}")
def read_product(product_id):
    for product in products:
        if product["id"] == product_id:
            return product
    raise HTTPException(status_code=404, detail="Product not found")
```

בקשה ל־`http://127.0.0.1:8000/api/products/1` מחזירה:

```json
{"detail":"Product not found"}
```

**למה?** כי `product_id` הוא המחרוזת `"1"`, והמזהה ברשימה הוא המספר `1`. השוואה בין מחרוזת למספר תמיד נכשלת.

## 42.3 פרמטרי נתיב עם טיפוסים

אפשר להגדיר את **הטיפוס** של פרמטר נתיב באמצעות **Type Hint** של Python:

```python
@app.get("/api/products/{product_id}")
def read_product(product_id: int):
    for product in products:
        if product["id"] == product_id:
            return product
    raise HTTPException(status_code=404, detail="Product not found")
```

- כאן `product_id` מוגדר כ־`int`.
- הגדרת הטיפוס **עוזרת ל־IDE** להציע השלמה אוטומטית ולזהות שגיאות אפשריות.
- ‏FastAPI **משתמשת בה גם כדי להבין** את סוג הערך שהפרמטר אמור לקבל.

ועכשיו `http://127.0.0.1:8000/api/products/1` מחזיר:

```json
{"id":1,"name":"Keyboard","price":120}
```

## 42.4 המרה ואימות של נתונים

**המרת נתונים (Data Conversion):** מכיוון שהגדרנו את `product_id` כ־`int`, ‏FastAPI **ממירה את הערך** שמגיע מהנתיב לפני שהיא מעבירה אותו לפונקציה. בבקשה `GET /api/products/3`, בתוך הפונקציה `product_id` הוא **מספר** מסוג `int` של Python, ולא המחרוזת `"3"`. לכן הפונקציה מחזירה את הערך כמספר ב־JSON:

```json
{
  "product_id": 3
}
```

**אימות נתונים (Data Validation):** אם נשלח ערך שאינו מספר שלם, למשל `GET /api/products/foo`, ‏FastAPI תחזיר **שגיאת אימות** שמציינת **היכן הערך נכשל ומה היה הערך שנשלח**. תגובה לדוגמה (**HTTP 422**):

```json
{
  "detail": [
    {
      "type": "int_parsing",
      "loc": ["path", "product_id"],
      "msg": "Input should be a valid integer, unable to parse string as an integer",
      "input": "foo"
    }
  ]
}
```

גם ערך עשרוני כמו `4.2` **אינו מספר שלם**, ולכן אינו מתאים ל־`int`.

> [!חשוב] type hint אחד, שתי מטרות
> ‏FastAPI משתמשת באותו type hint כדי **להמיר** ערך תקין, וכדי **לאמת ולהחזיר שגיאה** כשהערך אינו מתאים.

**Pydantic מאחורי הקלעים:** ‏FastAPI משתמשת ב־**Pydantic** כדי לבדוק נתונים שמגיעים בבקשות. כך היא יכולה לזהות אם הערך מתאים לטיפוס שהגדרנו. אפשר להשתמש בהערות טיפוס כמו `int`, ‏`float`, ‏`str` ו־`bool`, וגם בטיפוסים מורכבים יותר. בהמשך הקורס נשתמש בטיפוסים ובמודלים מורכבים יותר ([[כ - APIs עם FastAPI/43 - גוף הבקשה ומודלים של Pydantic|פרק 43]]).

**תיעוד אוטומטי ב־Swagger UI:** בכתובת `http://127.0.0.1:8000/docs` רואים את התיעוד **באופן אינטראקטיבי**. עבור נקודת הקצה `GET /api/products/{product_id}` הוא מציג את הפרמטר `product_id` כ־**integer**. אפשר ללחוץ על **Try it out**, להזין ערך ולשלוח בקשה לבדיקה. ‏FastAPI יצרה את התיעוד **על בסיס הגדרת הטיפוס** שכתבנו: `def read_product(product_id: int):`.

## 42.5 שני פרמטרי נתיב וסדר הנתיבים

**שני פרמטרי נתיב:** אפשר להגדיר **כמה פרמטרי נתיב** באותו URL. הראשון, `product_id`, מזהה מוצר, והשני, `review_id`, מזהה ביקורת של אותו מוצר:

```python
@app.get("/api/products/{product_id}/reviews/{review_id}")
def read_product_review(review_id: int,
                        product_id: int):
    return {
        "product_id": product_id,
        "review_id": review_id,
    }
```

בבקשה `GET /api/products/5/reviews/2`, הערכים בפונקציה יהיו `product_id = 5` ו־`review_id = 2`. ‏FastAPI **מזהה אותם לפי שם**, גם אם סדרם בהגדרת הפונקציה **שונה מסדרם בנתיב**.

**לסדר הגדרת הנתיבים יש חשיבות.** נניח שיש לנו **נתיב קבוע** למוצרים מומלצים, ו**נתיב דינמי** למוצר לפי מזהה:

```python
@app.get("/api/products/featured")
def read_featured_products():
    return {"message": "Featured products"}

@app.get("/api/products/{product_id}")
def read_product(product_id: int):
    return {"product_id": product_id}
```

> [!מלכודת] נתיב קבוע לפני נתיב דינמי
> צריך להגדיר את **הנתיב הקבוע לפני הנתיב שמכיל** פרמטר. אם נגדיר קודם את `/api/products/{product_id}`, הבקשה `GET /api/products/featured` **תתאים אליו**. ‏FastAPI תנסה להעביר את `featured` כ־`product_id`, **והאימות ייכשל** כי הערך אינו מספר שלם.

> [!מלכודת] אותה פעולה ואותו נתיב פעמיים
> **אין להגדיר שתי פונקציות לאותה פעולת HTTP ולאותו נתיב.** אם מגדירים פעמיים `GET /api/products`, ‏FastAPI **תשתמש בהתאמה הראשונה**.

## 42.6 פרמטרי query

> [!הגדרה] מחרוזת שאילתה (Query String)
> החלק בכתובת שמופיע **אחרי הסימן `?`**. היא יכולה להכיל **פרמטרים בעלי שם וערך**.

למשל, בכתובת `GET /api/products?min_price=500&max_price=1500`:

| חלק בכתובת | משמעות |
| --- | --- |
| `?` | **מתחיל** את מחרוזת השאילתה |
| `min_price=500` | פרמטר בשם `min_price` עם הערך 500 |
| `&` | **מפריד** בין פרמטרי שאילתה |
| `max_price=1500` | פרמטר בשם `max_price` עם הערך 1500 |

**ב־FastAPI**, פרמטרים שמוגדרים בפונקציה ו**אינם חלק מהנתיב** מזוהים **אוטומטית** כפרמטרי query:

```python
products = [
    {"id": 1, "name": "Keyboard", "price": 120},
    {"id": 2, "name": "Monitor", "price": 850},
]

@app.get("/api/products")
def read_products(min_price: int = 0, max_price: int = 10_000):
    matching_products = []
    for product in products:
        if min_price <= product["price"] <= max_price:
            matching_products.append(product)
    return matching_products
```

- הערכים שמגיעים מה־URL **הם טקסט**. מכיוון שהגדרנו את `min_price` ואת `max_price` כ־`int`, ‏FastAPI **ממירה אותם למספרים שלמים** ומוודאת שאפשר לפרש אותם כך.
- הפרמטרים מופיעים **אחרי `?`** ומופרדים באמצעות `&`. **הם אינם חלק מהנתיב** `/api/products`.
- בבקשה `GET /api/products?min_price=100&max_price=500` הרשימה המוחזרת תכיל את **המקלדת**, שמחירה 120.

## 42.7 ערכי ברירת מחדל

פרמטרי query **אינם חלק קבוע מהנתיב**, ולכן אפשר **להשמיט** אותם ולהגדיר להם **ערכי ברירת מחדל**:

```python
def read_products(min_price: int = 0, max_price: int = 10_000):
```

לכן הבקשות הבאות **שקולות**:

```
GET /api/products
GET /api/products?min_price=0&max_price=10000
```

ואם שולחים רק `GET /api/products?min_price=150`, הערכים יהיו:

- `min_price = 150`: הערך שנשלח בכתובת.
- `max_price = 10000`: ערך ברירת המחדל.

## 42.8 פרמטר query אופציונלי ונדרש

**פרמטר אופציונלי:** אפשר להגדיר פרמטר query כאופציונלי באמצעות **ערך ברירת מחדל `None`**. נרחיב את סינון המוצרים, ונוסיף **מסנן אופציונלי לפי שם**:

```python
@app.get("/api/products")
def read_products(
    min_price: int = 0,
    max_price: int = 10_000,
    name: str | None = None,
):
    matching_products = []
    for product in products:
        matches_price = min_price <= product["price"] <= max_price
        matches_name = (
            name is None
            or name.lower() in product["name"].lower()
        )
        if matches_price and matches_name:
            matching_products.append(product)
    return matching_products
```

- **בלי `name`**, הפונקציה מסננת **לפי טווח המחירים בלבד**.
- אם שולחים `GET /api/products?name=Keyboard`, ‏FastAPI מעבירה את `name` כמחרוזת, והפונקציה מסננת **גם לפי שם**.

**פרמטר נדרש:** אם פרמטר query **מוגדר ללא ערך ברירת מחדל**, הוא **נדרש**. בדוגמה הזו נעדכן את `read_products` כך שתחפש מוצרים לפי שם. זו גרסת הדוגמה שבה `name` הוא חובה:

```python
@app.get("/api/products")
def read_products(name: str):
    matching_products = []

    for product in products:
        if name.lower() in product["name"].lower():
            matching_products.append(product)

    return matching_products
```

לדוגמה: `GET /api/products?name=Keyboard`.

> [!מלכודת] בלי ערך ברירת מחדל = חובה
> מכיוון ש־`name` אינו חלק מהנתיב, הוא **פרמטר query**. **ללא ערך ברירת מחדל חובה לשלוח אותו.** בקשת `GET /api/products?` **בלי `name`** תחזיר **שגיאת אימות**, כי הפרמטר הנדרש חסר.

**שילוב נדרשים ואופציונליים:** אפשר לשלב באותה פונקציה פרמטר query **נדרש**, פרמטר **עם ערך ברירת מחדל** ופרמטר **אופציונלי**. בדוגמה הזו הפונקציה **מחזירה את הערכים** כדי להמחיש את המיפוי; היא **אינה מבצעת סינון**:

```python
@app.get("/api/products")
def read_products(
    name: str,
    min_price: int = 0,
    max_price: int | None = None,
):
    return {
        "name": name,
        "min_price": min_price,
        "max_price": max_price,
    }
```

- `name` **נדרש**: אין לו ערך ברירת מחדל.
- `min_price` מקבל **0** כברירת מחדל.
- `max_price` **אופציונלי**: אם לא נשלח ערך, הוא יהיה `None`.

בבקשה `GET /api/products?name=Keyboard&max_price=500`, הערכים בפונקציה יהיו `name = "Keyboard"`, ‏`min_price = 0` ו־`max_price = 500`.

## 42.9 שילוב פרמטרים

אפשר לקבל **באותה פונקציה** פרמטרי נתיב **וגם** פרמטרי query. ‏FastAPI **מזהה אותם לפי שמותיהם**: פרמטרים שמופיעים בתבנית הנתיב מגיעים **מהנתיב**, ופרמטרים אחרים מגיעים **מה־query**:

```python
@app.get("/api/products/{product_id}/reviews/{review_id}")
def read_product_review(
    review_id: int,
    product_id: int,
    min_rating: int | None = None,
):
    return {
        "product_id": product_id,
        "review_id": review_id,
        "min_rating": min_rating,
    }
```

בבקשה `GET /api/products/5/reviews/2?min_rating=4`:

- `product_id = 5`: **מתוך הנתיב**.
- `review_id = 2`: **מתוך הנתיב**.
- `min_rating = 4`: **מתוך ה־query**.

סדר פרמטרי הנתיב בהגדרת הפונקציה **אינו חייב** להיות זהה לסדרם בנתיב. ‏FastAPI מזהה אותם **לפי שם**.

> [!לא-קריטי]- לא קריטי: הדוגמה לא מסננת
> בדוגמה הזו הפונקציה **מחזירה את הערכים שקיבלה** כדי להמחיש את המיפוי. היא אינה מאחזרת ביקורת ואינה מסננת ביקורות לפי `min_rating`.

את כל נקודות הקצה והפרמטרים אפשר **לבדוק ב־Swagger UI** בכתובת `/docs`.

> [!אמלק] אמל"ק
> - **פרמטר נתיב** מופיע **בתוך הנתיב** ומזהה **משאב מסוים**: `GET /api/products/5`. מגדירים אותו בתבנית עם `{}`: ‏`"/api/products/{product_id}"`.
> - **בלי type hint הוא מחרוזת.** עם `product_id: int`, ‏FastAPI **ממירה** ל־int, ואם הערך לא תקין (`foo`, ‏`4.2`) מחזירה **שגיאת אימות 422**. מאחורי הקלעים: **Pydantic**. הטיפוס מופיע גם ב־Swagger UI.
> - כמה פרמטרי נתיב מזוהים **לפי שם**, לא לפי סדר. **נתיב קבוע לפני נתיב דינמי** (`/featured` לפני `/{product_id}`), ואין לשכפל אותה פעולה ואותו נתיב.
> - **פרמטר query** מופיע **אחרי `?`** ומשמש **לסינון או מיקוד** של אוסף: `GET /api/products?min_price=100&max_price=500`. ב־FastAPI: כל פרמטר בפונקציה **שאינו בנתיב** הוא query.
> - **ברירת מחדל** (`min_price: int = 0`) מאפשרת להשמיט את הפרמטר. **`None`** כברירת מחדל = אופציונלי. **בלי ברירת מחדל = חובה**, ובלעדיו מתקבלת שגיאת אימות.
> - אפשר **לשלב** פרמטרי נתיב ו־query באותה פונקציה, ולבדוק הכל ב־**Swagger UI** (`/docs`).
