---
publish: true
url: s3-storage/15-creating-buckets
description: הכללים לשמות של buckets, בחירת Region ל-bucket, גישה ל-bucket עם virtual-host-style URL, ומבנה תיקיות עם prefixes.
---
# חלק 15: יצירת buckets

## 15.1 שמות של buckets

![[deck3-slide12.png]]

כשיוצרים S3 bucket נותנים לו שם, ויש כללים:

> [!חשוב] שם ייחודי גלובלית
> שם של bucket חייב להיות **ייחודי בכל העולם**: מרחב השמות **משותף לכל חשבונות AWS**. אחרי שנוצר bucket, אף חשבון AWS אחר לא יכול להשתמש בשם שלו, **באף Region**, עד שה־bucket נמחק.

כדי להבטיח ייחודיות, אפשר להוסיף לשם את התאריך, את שם האפליקציה או מספר אקראי. בנוסף, השם:

- חייב להיות באורך **3 עד 63 תווים**.
- יכול להכיל **אותיות קטנות, ספרות ומקפים** (`-`).
- **אסור** שיכיל **אותיות גדולות** או **קו תחתון** (`_`).

> [!מלכודת] אי אפשר לשנות שם
> אחרי שיוצרים bucket **אי אפשר לשנות את השם שלו**, אז בוחרים בזהירות.

## 15.2 בחירת Region ל־bucket

![[deck3-slide13.png]]

כשיוצרים bucket **חייבים לציין Region**. בבחירה שוקלים את מה שיכול להשפיע על הנתונים ב־bucket ([[ג - התשתית הגלובלית של AWS/09 - Regions ו-Availability Zones#9.3 איך בוחרים Region|כמו שראינו בפרק 9.3]]):

- **Latency**
- **עלות**
- **דרישות רגולציה**

> [!מלכודת] גם Region אי אפשר לשנות
> אחרי שיוצרים bucket **אי אפשר לשנות את ה־Region שלו**.

כשמתחברים לשירות AWS באופן תכנותי, מתחברים ל־URL שהוא ה־**endpoint** של השירות. ל־S3 יש endpoints לכל Region.

## 15.3 גישה ל־bucket עם URL

ניגשים ל־bucket דרך ה־**S3 console** או באופן תכנותי. לאובייקטים ניגשים עם **virtual-host-style URL**.

![[deck3-slide14.png]]

> [!הגדרה] Virtual-host-style URL
> URL שבו **שם ה־bucket הוא חלק משם הדומיין**.

```text
http://<bucket-name>.s3.<aws-region>.amazonaws.com/<object-key>
http://DOC-EXAMPLE-BUCKET.s3.eu-west-1.amazonaws.com/cat.jpg
```

ה־URL הזה שימושי כשמשתמשים ב־bucket כדי **לארח אתר סטטי**. מגדירים את ה־bucket לאירוח אתר, ומעלים אליו את התוכן של האתר. במקרה הזה התבנית היא:

```text
http://<bucket-name>.s3-website-<aws-region>.amazonaws.com
http://DOC-EXAMPLE-BUCKET.s3-website-eu-west-1.amazonaws.com
```

> [!מלכודת] אירוח אתר צריך הפעלה
> אירוח אתר סטטי צריך **להפעיל במפורש** (must be enabled), ול־bucket חייבת להיות **הרשאת קריאה ציבורית** (public read access).

## 15.4 מבנה תיקיות עם prefixes

> [!הגדרה] Prefix
> **מחרוזת משותפת** שבה מתחילים השמות של כמה אובייקטים. S3 משתמש ב־prefixes כדי **ליצור רושם של מבנה תיקיות**.

![[deck3-slide15.png]]

ב־S3 המשאבים העיקריים הם **buckets ואובייקטים**, והאובייקטים נמצאים ב־buckets. כדי לארגן אותם בצורה פשוטה, S3 תומך במושג של **תיקייה** (folder) לקיבוץ אובייקטים, אבל זה בעצם prefix משותף:

- כשיוצרים תיקייה, ה־S3 console יוצר **אובייקט** ששמו הוא שם התיקייה **ואחריו `/`**, ומציג את האובייקט הזה כתיקייה.
- כששולחים שאילתה ל־bucket עם prefix, מקבלים **רק את האובייקטים שמתחילים ב־prefix הזה**.

> [!דוגמה] לדוגמה: ציוני תלמידים
> ב־bucket יש אובייקטים עם ציוני אנגלית ומתמטיקה של תלמידים לשנת 2021, למשל `2021/DOC-EXAMPLE-BUCKET/english/john.txt` ו־`2021/DOC-EXAMPLE-BUCKET/math/maria.txt`. כדי לקבל (GET) את כל ה־keys של ציוני המתמטיקה ל־2021, מציינים את ה־prefix ‏`2021/DOC-EXAMPLE-BUCKET/math`, ומקבלים:
> - `2021/DOC-EXAMPLE-BUCKET/math/john.txt`
> - `2021/DOC-EXAMPLE-BUCKET/math/maria.txt`

ובעברית פשוטה: ב־S3 אין באמת תיקיות. יש רק keys, ו־`/` בתוך ה־key נותן לנו לעבוד כאילו יש תיקיות.

> [!אמלק] אמל"ק
> - שם של bucket הוא **ייחודי גלובלית** (משותף לכל החשבונות), באורך **3–63**, עם **אותיות קטנות, ספרות ומקפים** בלבד, ואי אפשר לשנות אותו.
> - כל bucket נמצא ב־**Region** (לפי latency, עלות ורגולציה), ואי אפשר לשנות אותו.
> - ניגשים לאובייקטים עם **virtual-host-style URL**, שבו שם ה־bucket הוא חלק מהדומיין. לאתר סטטי יש URL של `s3-website`, וצריך להפעיל אירוח ולתת הרשאת קריאה ציבורית.
> - **Prefixes** יוצרים רושם של **מבנה תיקיות**, ושאילתה עם prefix מחזירה רק את האובייקטים שמתחילים בו.

## 15.5 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which storage service can be used as a low-cost option for hosting static websites?
>
> - A. Amazon S3 Glacier
> - B. Amazon DynamoDB
> - C. Amazon EFS
> - D. Amazon S3

> [!תשובה]- תשובה
> התשובה: **D**. מגדירים S3 bucket לאירוח אתר סטטי, מעלים אליו את קבצי האתר, וניגשים אליו ב־URL של `s3-website` (ראה [[#15.3 גישה ל־bucket עם URL|15.3]]).
> - **A:** ‏Glacier הוא ארכיון, והשליפה ממנו לא מיידית.
> - **B** ו־**C:** מסד נתונים ומערכת קבצים, לא אירוח אתרים.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q552 (בניסוח חופשי).
