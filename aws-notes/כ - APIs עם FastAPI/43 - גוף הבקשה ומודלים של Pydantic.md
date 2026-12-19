---
publish: true
url: fastapi/43-request-body
description: מה זה request body ומתי צריך אותו, איך מגדירים מודל Pydantic עם שדות נדרשים ואופציונליים, מה FastAPI עושה עם המודל, ואיך משלבים גוף בקשה, פרמטרי נתיב ופרמטרי query באותה פעולה.
---
# חלק 43: גוף הבקשה ומודלים של Pydantic

עד עכשיו כל המידע הגיע בכתובת ([[כ - APIs עם FastAPI/42 - פרמטרי נתיב ו-query|פרק 42]]). בפרק הזה לומדים **לשלוח נתונים בגוף הבקשה**. בסוף הפרק תדעו:

- להסביר מה זה **Request Body**, ומה ההבדל בינו לבין **Response Body**. ([[#43.1 מה זה request body|43.1]])
- להגדיר **מודל נתונים** באמצעות Pydantic, ולזהות שדות **נדרשים ואופציונליים**. ([[#43.3 הגדרת מודל Product|43.3]])
- לקבל נתוני **JSON** בבקשה, ולהבין את תהליך **ההמרה והאימות**. ([[#43.4 המודל כפרמטר של פעולת API|43.4]], [[#43.5 מה FastAPI עושה עבורנו|43.5]])
- להבחין בין נתונים שמגיעים **מה־Path, מה־Query ומה־Body**. ([[#43.7 שילוב Body, Path ו־Query|43.7]])

## 43.1 מה זה request body

> [!הגדרה] Request Body
> **נתונים שהלקוח שולח ל־API** כחלק מבקשת HTTP.

> [!הגדרה] Response Body
> **הנתונים שה־API מחזיר** ללקוח בתגובה.

- **לא כל בקשה כוללת גוף.** בקשות **לקריאת מידע** משתמשות לרוב ב**פרמטרי נתיב ו־query**.
- **לשליחת נתונים** משתמשים בדרך כלל ב־**POST** או ב־**PUT**.
- **שליחת גוף בבקשת GET אינה מומלצת**, ותמיכתה **אינה אחידה**.

## 43.2 למה צריך גוף בקשה

כדי **ליצור** משאב או **להחליף** את הנתונים שלו, הלקוח צריך לשלוח ל־API **את הנתונים עצמם**:

```http
POST /api/products
Content-Type: application/json

{
  "id": 3,
  "name": "Keyboard",
  "price": 100
}
```

- **כתובת הבקשה** מציינת **איזו פעולה** מבקשים לבצע.
- **גוף הבקשה** מכיל **את נתוני המוצר**.

**פעולות HTTP בהקשר של CRUD:**

| פעולה | בקשה | מה קורה |
| --- | --- | --- |
| **Create** | `POST /api/products` | **יצירת** מוצר. בדרך כלל נתוני המוצר נשלחים **בגוף הבקשה** |
| **Read** | `GET /api/products/5` | **קריאת** מוצר. המזהה מופיע **בנתיב** |
| **Update** | `PUT /api/products/5` | **החלפת** נתוני מוצר 5. שולחים **את הנתונים המלאים** של המוצר |
| **Delete** | `DELETE /api/products/5` | **מחיקת** מוצר. המזהה מופיע **בנתיב** |

## 43.3 הגדרת מודל Product

> [!הגדרה] מודל Pydantic
> מחלקה שמתארת את **מבנה הנתונים ואת הטיפוסים** שלהם. יורשת מ־`BaseModel`.

```python
from pydantic import BaseModel

class Product(BaseModel):
    id: int
    name: str
    price: int
    description: str | None = None
```

- ‏`id`, ‏`name` ו־`price` הם **שדות נדרשים**, כי לא הוגדר להם ערך ברירת מחדל.
- ‏`description` הוא **שדה אופציונלי**. אם הוא חסר, ערכו יהיה `None`.

לדוגמה, **שני גופי ה־JSON הבאים תקינים**:

```json
{
  "id": 3,
  "name": "Keyboard",
  "price": 100,
  "description": "Wireless keyboard"
}
```

```json
{
  "id": 3,
  "name": "Keyboard",
  "price": 100
}
```

(על `str | None = None`, ראו [[כ - APIs עם FastAPI/40 - Type hints ו-CORS#40.3 הטיפוסים שנפגוש|40.3]].)

## 43.4 המודל כפרמטר של פעולת API

כאשר פרמטר הפונקציה **מוגדר מטיפוס `Product`**, ‏FastAPI **קוראת את נתוני ה־JSON מגוף הבקשה** ויוצרת מהם **אובייקט `Product`**:

```python
from fastapi import FastAPI
from pydantic import BaseModel

class Product(BaseModel):
    id: int
    name: str
    price: int
    description: str | None = None

app = FastAPI()

@app.post("/api/products")
def create_product(product: Product):
    return product
```

אפשר להריץ את הדוגמה ב־**CMD** באמצעות:

```bash
curl.exe -X POST "http://localhost:8000/api/products" -H "Content-Type: application/json" -d "{\"id\":1,\"name\":\"Laptop\",\"price\":3500,\"description\":\"A new laptop\"}"
```

והתשובה:

```json
{"id":1,"name":"Laptop","price":3500,"description":"A new laptop"}
```

## 43.5 מה FastAPI עושה עבורנו

כשמגיעה בקשה עם גוף, FastAPI עושה חמישה דברים, לפי הסדר:

1. **קוראת את גוף הבקשה** ומפרשת אותו כ־**JSON**.
2. **ממירה ערכים** לטיפוסים שהוגדרו במודל, **כשאפשר**.
3. **מאמתת את הנתונים**, ומחזירה **שגיאה מפורטת** כשהם אינם תקינים.
4. **מעבירה לפונקציה** אובייקט `Product` עם **שדות וטיפוסים ידועים**.
5. **יוצרת JSON Schema** ומשלבת אותו בסכמת **OpenAPI**.

## 43.6 שימוש במודל ותמיכה בעורך

**המודל בתיעוד האוטומטי:** בכתובת `/docs` אפשר לראות את פעולת ה־API ואת **מבנה גוף הבקשה**:

- ‏Swagger UI מציג את **השדות במודל ואת הטיפוסים** שלהם.
- אפשר לראות אילו שדות **נדרשים** ואילו **אופציונליים**.
- אפשר **לנסות לשלוח בקשה** מתוך התיעוד.
- התיעוד **נוצר מתוך טיפוס הפרמטר** `Product` ומודל Pydantic.

**שימוש בנתוני המודל:** אפשר **לקרוא את שדות האובייקט ישירות**, או **להמיר אותו למילון Python** באמצעות `model_dump()`:

```python
@app.post("/api/products")
def create_product(product: Product):
    product_data = product.model_dump()
    return product_data
```

הדוגמה **מחזירה את הנתונים שהתקבלו**, אך **עדיין אינה שומרת את המוצר במאגר**.

**תמיכה בעורך הקוד:** בתוך הפונקציה אפשר **לגשת לשדות `Product` ישירות** (`product.name`, ‏`product.price` וכו'), ולקבל **השלמה אוטומטית ובדיקות טיפוסים**.

## 43.7 שילוב Body, Path ו־Query

**Request body יחד עם path parameter:** בבקשת PUT, ה**מזהה** מגיע מהנתיב, ו**נתוני המוצר** מגוף הבקשה:

```python
from fastapi import FastAPI
from pydantic import BaseModel

class ProductReplacement(BaseModel):
    name: str
    price: int
    description: str | None

app = FastAPI()

@app.put("/api/products/{product_id}")
def replace_product(product_id: int,
                    product: ProductReplacement):
    return {"product_id": product_id,
            **product.model_dump()}
```

- ‏FastAPI לוקחת את `product_id` **מהנתיב**, ואת נתוני `ProductReplacement` **מגוף הבקשה**.
- למשל, בבקשה `PUT /api/products/5`, הערך **5** מגיע מה־Path, ונתוני המוצר מגיעים מה־Body.
- ‏**PUT מחליפה את נתוני המוצר המלאים**. לכן `name` ו־`price` **נדרשים**. ‏`description` יכול להיות `null`, אבל **יש לכלול אותו** בגוף הבקשה (אין לו ערך ברירת מחדל, ראו [[כ - APIs עם FastAPI/40 - Type hints ו-CORS#40.3 הטיפוסים שנפגוש|40.3]]).

> [!טיפ] מה עושים שני הכוכבים
> ‏`**` **פורש מילון**: הוא מכניס את כל זוגות המפתח־ערך שלו למילון אחר. כך `{"product_id": product_id, **product.model_dump()}` הוא מילון אחד עם המזהה וכל שדות המוצר.

**Request body יחד עם path ו־query:** ‏FastAPI **מזהה את מקור הנתונים** לפי ההתאמה לנתיב, טיפוס המודל ושאר הפרמטרים:

```python
@app.put("/api/products/{product_id}")
def replace_product(
    product_id: int,
    product: ProductReplacement,
    send_notification: bool = False,
):
    return {
        "product_id": product_id,
        "product": product.model_dump(),
        "send_notification": send_notification,
    }
```

ובקשה לדוגמה:

```http
PUT /api/products/5?send_notification=true
Content-Type: application/json

{
  "name": "Keyboard",
  "price": 120,
  "description": "Wireless keyboard"
}
```

| פרמטר | מאיפה הוא מגיע | למה |
| --- | --- | --- |
| `product_id` | **Path** | מופיע בתבנית הנתיב |
| `product` | **Body** | מטיפוס של **מודל Pydantic** |
| `send_notification` | **Query** | פרמטר פשוט שאינו בנתיב |

הערך `False` כברירת מחדל **הופך את `send_notification` לאופציונלי**.

> [!אמלק] אמל"ק
> - **Request Body** = נתונים שהלקוח שולח ל־API. **Response Body** = הנתונים שה־API מחזיר. גוף נשלח בדרך כלל ב־**POST** וב־**PUT**; ב־GET זה לא מומלץ.
> - **CRUD:** ‏Create = `POST` (נתונים בגוף), Read = `GET /{id}`, Update = `PUT /{id}` (כל הנתונים בגוף), Delete = `DELETE /{id}`.
> - **מודל Pydantic** (`class Product(BaseModel)`) מגדיר את מבנה הנתונים והטיפוסים. **בלי ברירת מחדל = נדרש**, עם `= None` = אופציונלי.
> - פרמטר מטיפוס מודל = **גוף הבקשה**. ‏FastAPI **קוראת JSON, ממירה, מאמתת** (שגיאה מפורטת), מעבירה **אובייקט**, ו**יוצרת JSON Schema** ל־OpenAPI.
> - המודל מופיע ב־**Swagger UI** (שדות, טיפוסים, נדרש או אופציונלי). ‏`model_dump()` ממיר את האובייקט ל־dict.
> - **מאיפה מגיע כל פרמטר:** בתבנית הנתיב = **Path**, מודל Pydantic = **Body**, פרמטר פשוט שאינו בנתיב = **Query**. אפשר לשלב את שלושתם באותה פעולה.
