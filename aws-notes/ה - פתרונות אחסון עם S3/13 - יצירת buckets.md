---
publish: true
url: s3-storage/13-creating-buckets
description: הכללים לשמות של buckets, בחירת Region ל-bucket, גישה ל-bucket עם virtual-host-style URL, ומבנה תיקיות עם prefixes.
---
# חלק 13: יצירת buckets

## 13.1 שמות של buckets

כשיוצרים S3 bucket נותנים לו שם, ויש כללים:

> [!חשוב] שם ייחודי גלובלית
> שם של bucket חייב להיות **ייחודי בכל העולם**: מרחב השמות **משותף לכל חשבונות AWS**. אחרי שנוצר bucket, אף חשבון AWS אחר לא יכול להשתמש בשם שלו, **באף Region**, עד שה־bucket נמחק.

כדי להבטיח ייחודיות, אפשר להוסיף לשם את התאריך, את שם האפליקציה או מספר אקראי. בנוסף, השם:

- חייב להיות באורך **3 עד 63 תווים**.
- יכול להכיל **אותיות קטנות, ספרות ומקפים** (`-`).
- **אסור** שיכיל **אותיות גדולות** או **קו תחתון** (`_`).

> [!מלכודת] אי אפשר לשנות שם
> אחרי שיוצרים bucket **אי אפשר לשנות את השם שלו**, אז בוחרים בזהירות.

## 13.2 בחירת Region ל־bucket

כשיוצרים bucket **חייבים לציין Region**. בבחירה שוקלים את מה שיכול להשפיע על הנתונים ב־bucket ([[ג - התשתית הגלובלית של AWS/09 - Regions ו-Availability Zones#9.3 איך בוחרים Region|כמו שראינו בפרק 9.3]]):

- **Latency**
- **עלות**
- **דרישות רגולציה**

> [!מלכודת] גם Region אי אפשר לשנות
> אחרי שיוצרים bucket **אי אפשר לשנות את ה־Region שלו**.

## 13.3 גישה ל־bucket עם URL

ניגשים ל־bucket דרך ה־**S3 console** או באופן תכנותי. בנוסף, לכל אובייקט יש כתובת (**URL**) משלו.

### איך בנוי ה־URL

> [!הגדרה] Virtual-host-style URL
> URL שבו **שם ה־bucket הוא חלק משם הדומיין**. זו הצורה המומלצת לגשת לאובייקט.

```text
https://<bucket-name>.s3.<aws-region>.amazonaws.com/<object-key>
```

למשל, האובייקט `cat.jpg` ב־bucket בשם `my-photos`, שנמצא באירלנד:

```text
https://my-photos.s3.eu-west-1.amazonaws.com/cat.jpg
```

| החלק ב־URL      | מה זה                 |
| --------------- | --------------------- |
| `my-photos`     | שם ה־bucket           |
| `s3.eu-west-1`  | השירות (S3) וה־Region |
| `amazonaws.com` | הדומיין של AWS        |
| `cat.jpg`       | ה־key של האובייקט     |

> [!מלכודת] יש URL, אבל לא בהכרח יש גישה
> כברירת מחדל האובייקטים **פרטיים**. מי שפותח את ה־URL בדפדפן בלי הרשאה מקבל **‏403: Access Denied**.

> [!חשוב] buckets הם אזוריים
> כל bucket נמצא ב־**Region** אחד, ולכן קוד ה־Region (למשל `eu-west-1`) מופיע ב־URL. האובייקטים **לא יוצאים מה־Region**, אלא אם מעבירים אותם במפורש.

### URL של אתר סטטי

כשמשתמשים ב־bucket כדי **לארח אתר סטטי**, האתר מקבל כתובת נוספת, שונה במקצת: במקום `s3` כתוב `s3-website`.

```text
http://<bucket-name>.s3-website-<aws-region>.amazonaws.com
```

למשל:

```text
http://my-photos.s3-website-eu-west-1.amazonaws.com
```

בחלק מה־Regions יש נקודה במקום המקף (`s3-website.<aws-region>`).

| | כתובת של אובייקט | כתובת של אתר |
| --- | --- | --- |
| **בדומיין כתוב** | `s3` | `s3-website` |
| **מה מקבלים** | את האובייקט שה־key שלו ב־URL | את דפי האתר. בכתובת הראשית מוחזר דף הבית (למשל `index.html`) |
| **HTTPS** | נתמך | **לא** נתמך, רק HTTP |

כדי שהאתר יעבוד צריך **להפעיל** ב־bucket אירוח אתר סטטי, ולתת **הרשאת קריאה ציבורית** לקבצים.

## 13.4 מבנה תיקיות עם prefixes

**ב־S3 אין באמת תיקיות.** ב־bucket יש רק אובייקטים, זה לצד זה, ולכל אחד key. כשה־key מכיל `/`, ה־console **מציג** את זה כאילו יש תיקיות.

![[s3-folders-vs-keys.svg|מימין, ה־console מציג תיקיות photos ו־docs עם קבצים בתוכן, ואת הקובץ readme.txt באותה רמה כמו התיקיות. משמאל, ב־bucket שמורים בפועל ארבעה אובייקטים בלי תיקיות, עם keys כמו photos/cat.jpg|800]]

כלומר `photos/cat.jpg` הוא **לא** קובץ בשם `cat.jpg` בתוך תיקייה. זה אובייקט אחד, שה־key **המלא** שלו הוא `photos/cat.jpg`.

> [!הגדרה] Prefix
> **ההתחלה של key**. לכמה אובייקטים יכולה להיות התחלה משותפת, למשל `photos/`, וזה מה שנראה כמו תיקייה.

אפשר לבקש מ־S3 רק את האובייקטים שה־key שלהם מתחיל ב־prefix מסוים:

![[s3-prefix-filter.svg|בקשה עם ה־prefix‏ photos/ מחזירה את photos/cat.jpg ואת photos/dog.jpg, ולא את docs/report.pdf ואת readme.txt|800]]

> [!אמלק] אמל"ק
> - שם של bucket הוא **ייחודי גלובלית** (משותף לכל החשבונות), באורך **3–63**, עם **אותיות קטנות, ספרות ומקפים** בלבד, ואי אפשר לשנות אותו.
> - כל bucket נמצא ב־**Region** (לפי latency, עלות ורגולציה), ואי אפשר לשנות אותו.
> - לכל אובייקט יש **URL**. ב־**virtual-host-style** שם ה־bucket הוא חלק מהדומיין. אתר סטטי מקבל כתובת של `s3-website` (רק HTTP), וצריך להפעיל אירוח ולתת הרשאת קריאה ציבורית.
> - **אין באמת תיקיות:** יש רק keys. **Prefix** הוא התחלה של key, ושאילתה עם prefix מחזירה רק את האובייקטים שמתחילים בו.

## 13.5 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which storage service can be used as a low-cost option for hosting static websites?
>
> - A. Amazon S3 Glacier
> - B. Amazon DynamoDB
> - C. Amazon EFS
> - D. Amazon S3

> [!תשובה]- תשובה
> התשובה: **D**. מגדירים S3 bucket לאירוח אתר סטטי, מעלים אליו את קבצי האתר, וניגשים אליו ב־URL של `s3-website` (ראה [[#13.3 גישה ל־bucket עם URL|13.3]]).
> - **A:** ‏Glacier הוא ארכיון, והשליפה ממנו לא מיידית.
> - **B** ו־**C:** מסד נתונים ומערכת קבצים, לא אירוח אתרים.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q552 (בניסוח חופשי).
