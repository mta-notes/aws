---
publish: true
url: lambda/42-deploying-lambda
description: deployment packages (.zip או container image) והמגבלות שלהם, versions ו-aliases, custom runtimes, Lambda layers ופריסה מה-CLI.
---
# חלק 42: פריסת פונקציות Lambda

## 42.1 Deployment packages

> [!הגדרה] Deployment package
> החבילה שצריך ליצור כדי לפרוס פונקציה דרך ה־Lambda API, כלי שורת הפקודה או ה־SDKs. צריך אותה גם אם הפונקציה כתובה **בשפה מקומפלת**, או כדי **להוסיף תלויות**.

![[deck7-slide59.png]]

יש שני סוגים:

| | **.zip archive** | **Container image** |
| --- | --- | --- |
| **runtime** | בוחרים runtime **כשיוצרים את הפונקציה** | בוחרים runtime **והפצת Linux** כשיוצרים את ה־image |
| **איך** | דוחסים את קוד האפליקציה והתלויות, ומעלים ל־Lambda. כשכותבים ב־console, Lambda יוצר את ה־.zip **אוטומטית** | אורזים את הקוד והתלויות כ־container image, ומעלים ל־container registry ב־**Amazon ECR** (Elastic Container Registry) |
| **היתרון** | | אפשר להשתמש בכלים, ב־workflows ובתלויות **המוכרים של containers** |

## 42.2 העלאת .zip

![[deck7-slide60.png]]

יש שלוש דרכים לתת ל־Lambda חבילת .zip:

1. **העורך ב־Lambda console:** אם הקוד **לא צריך ספריות מותאמות** (חוץ מה־AWS SDK), עורכים אותו **inline** ב־console, וה־console דוחס אותו לחבילה. **אידיאלי למקרים פשוטים.**
2. **העלאה ישירה מה־IDE:** ברוב המקרים שבהם צריך ספריות מותאמות, יוצרים את החבילה ב־IDE ומעלים דרך ה־console.
3. **דחיסה והעלאה ל־S3 bucket:** מעלים את החבילה ל־S3, ומספקים את ה־bucket, ה־object key וגרסה אופציונלית. Lambda **טוען את הקוד ישירות מ־S3**.

> [!למבחן] מגבלות גודל של deployment package
> | מגבלה | גודל |
> | --- | --- |
> | **דחוס**, בהעלאה ישירה | **50 MB** |
> | **לא דחוס**, כולל layers | **250 MB** |
> | בעורך ה־console | **3 MB** |
> | קובץ בודד | **512 KB** |

## 42.3 פריסה כ־container image

![[deck7-slide61.png]]

1. **`docker push`:** מעלים את ה־image ל־**Amazon ECR**.
2. **CreateFunction** (סטטוס **PENDING**): שירות Lambda **מושך** את ה־image מ־ECR, **מבצע לו אופטימיזציה**, ו**פורס** אותו ל־Lambda.
3. **Invoke** (סטטוס **ACTIVE**): אחרי שהתהליך וההגדרות הסתיימו, הפונקציה **מוכנה להפעלה**.

## 42.4 Versions

> [!הגדרה] Version
> **עותק בלתי ניתן לשינוי** (immutable) של הקוד ושל ההגדרות של פונקציית Lambda.

![[deck7-slide62.png]]

- כשיוצרים פונקציה, יש **גרסה אחת בלבד**: **`$LATEST`**.
  `arn:aws:lambda:aws-region:acct-id:function:helloworld:$LATEST`
- כש**מפרסמים** (publish) גרסה חדשה, Lambda יוצר **snapshot** של `$LATEST`.
- **לכל גרסה יש ARN משלה**, עם **מספר גרסה רץ** חדש:
  `arn:aws:lambda:aws-region:acct-id:function:helloworld:1`

עם versions עובדים עם וריאציות שונות של הפונקציה בתהליך הפיתוח, כמו development, ‏beta ו־production.

## 42.5 Aliases

> [!הגדרה] Alias
> **מצביע שאפשר לשנות** (mutable) ל**גרסה מסוימת** של פונקציה. **לכל alias יש ARN משלו**.

![[deck7-slide63.png]]

משתמשים ב־alias ב־ARN כדי להפנות לגרסה שמשויכת אליו כרגע. כך קל **לקדם (promote) או להחזיר אחורה (roll back)** גרסאות **בלי לשנות קוד**, ולא צריך לדעת לאיזו גרסה מפנים. בדוגמה, ה־alias ‏`test` מצביע על **גרסה 2**:
`arn:aws:lambda:aws-region:acct-id:function:helloworld:test`

![[deck7-slide64.png]]

> [!דוגמה] S3 מפעיל את הפונקציה
> S3 מפעיל את הפונקציה כשנוצרים אובייקטים חדשים ב־bucket. את המיפוי שומרים בהגדרות ה־**bucket notifications**, עם ה־ARN של הפונקציה.
> - **בלי aliases:** בכל פעם שמפרסמים גרסה חדשה, צריך **לעדכן את הגדרות ה־notification** ב־S3, כדי ש־S3 יפעיל את הגרסה הנכונה.
> - **עם aliases:** מציינים ב־notification את ה־**ARN של ה־alias** (למשל `PROD`). כשמקדמים גרסה חדשה ל־production, **רק מעדכנים את ה־alias** ‏`PROD` שיצביע על הגרסה היציבה האחרונה. **לא צריך לגעת ב־S3.**

> [!למבחן] version מול alias
> - **Version** = snapshot **קבוע** (immutable), עם ARN עם מספר.
> - **Alias** = **מצביע שאפשר להזיז** (mutable) לגרסה, עם ARN עם שם.

ראינו שימוש דומה ב־aliases [[ט - REST APIs עם API Gateway/35 - פריסה ובקרת גישה#35.2 Stage variables|עם stage variables ב־API Gateway]].

## 42.6 Custom runtimes

![[deck7-slide65.png]]

- עם **custom runtimes** אפשר להשתמש **בשפות אחרות** ב־Lambda.
- Lambda נותן **runtime interface** לקבלת אירועים ולשליחת תשובות.
- קובץ ה־**`bootstrap`** הוא **נקודת הכניסה** של ה־runtime.
- אפשר לפרוס custom runtime **ליד קוד הפונקציה**, או **ב־layer**.

## 42.7 Lambda layers

> [!מוטיבציה] הבעיה
> כשבונים אפליקציות serverless, נפוץ שיש **קוד משותף** לכמה פונקציות: קוד מותאם שכמה פונקציות משתמשות בו, או ספרייה סטנדרטית. פעם היה צריך **לארוז ולפרוס את הקוד המשותף יחד עם כל פונקציה** שמשתמשת בו.

> [!הגדרה] Layer
> **ארכיון .zip** שמכיל ספריות, custom runtime או תלויות אחרות. עם layers משתמשים בספריות בפונקציה **בלי לכלול אותן ב־deployment package**.

![[deck7-slide66.png]]

היתרונות: **ניהול מרכזי** של קוד ונתונים משותפים, **חבילות קטנות יותר**, ופריסות **מהירות יותר**. גם נמנעים משגיאות שקורות כשמתקינים ואורזים תלויות עם הקוד.

> [!tip] שיטת העבודה המומלצת
> **חבילות קטנות**, ותלויות משותפות **ב־layers**. ב־Node.js, ‏Python ו־Ruby, אם החבילה **מתחת ל־3 MB**, אפשר לפתח את הקוד ב־Lambda console.

> [!למבחן] המגבלות של layers
> - עד **5 layers** לפונקציה.
> - הגודל הכולל אחרי פריסה של הפונקציה **וכל ה־layers** לא יכול לעבור **250 MB**.

> [!לא-קריטי]- layer ציבורי לדוגמה
> AWS פרסמה layer ציבורי עם **NumPy ו־SciPy**, ספריות מדעיות ל־Python, שעוזר לאפליקציות של עיבוד נתונים ו־machine learning.

## 42.8 פריסה מה־CLI

**יצירת פונקציה:**

![[deck7-slide67.png]]

```bash
aws lambda create-function \
    --function-name my-function \
    --runtime nodejs10.x \
    --zip-file fileb://my-function.zip \
    --handler my-function.handler \
    --role arn:aws:iam::123456789012:role/service-role/MyTestFunction-role-tges6bf4
```

הפלט כולל, בין השאר, את `FunctionArn`, ‏`"Version": "$LATEST"`, ‏`"MemorySize": 128`, ‏`"Timeout": 3`, ה־`Handler` וה־`Runtime`.

**עדכון קוד של פונקציה קיימת:**

![[deck7-slide68.png]]

```bash
aws lambda update-function-code \
    --function-name my-function \
    --zip-file fileb://my-function.zip
```

> [!אמלק] אמל"ק
> - **Deployment package:** ‏**.zip** (runtime בזמן יצירת הפונקציה) או **container image** (ב־**ECR**).
> - **.zip** מעלים מה־console (פשוט), מה־IDE, או דרך **S3**. **מגבלות:** ‏50 MB דחוס, ‏250 MB לא דחוס (עם layers), ‏3 MB ב־console, ‏512 KB לקובץ.
> - **Versions** = snapshots **קבועים** עם ARN ממוספר. מתחילים מ־`$LATEST`, ו־publish יוצר גרסה חדשה.
> - **Aliases** = מצביעים **שאפשר להזיז** לגרסה, עם ARN משלהם. מקדמים או מחזירים גרסאות בלי לשנות קוד או הגדרות (למשל ב־S3).
> - **Custom runtimes** = שפות אחרות, עם קובץ **bootstrap**.
> - **Layers** = קוד משותף ב־.zip, עד **5** לפונקציה, ועד **250 MB** ביחד.

## 42.9 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A developer deployed an application to a Lambda function. To stay under the deployment package size quota, the developer did not include the dependencies, and now the function fails because they are missing.
>
> Which solution fixes this?
>
> - A. Add the missing dependencies with the Lambda console editor
> - B. Put the missing dependencies in another .zip file inside the original deployment package
> - C. Reference the missing dependencies in the function's environment variables
> - D. Create a layer that contains the missing dependencies and attach it to the function

> [!תשובה]- תשובה
> התשובה: **D**. ‏**Lambda layer** הוא ארכיון נפרד עם ספריות ותלויות, שמצמידים לפונקציה. כך ה־deployment package עצמו נשאר קטן ([[#42.7 Lambda layers|42.7]]).
> - **A** ו־**B** מכניסים את התלויות בחזרה לחבילה, ושוב חורגים מהמכסה.
> - **C:** משתני סביבה מכילים ערכים, לא קוד.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן DVA-C02](https://d1.awsstatic.com/training-and-certification/docs-dev-associate/AWS-Certified-Developer-Associate_Sample-Questions.pdf), שאלה 10 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> A team is packaging its application. It must decide what goes inside the deployment package and what the function should get from an external service at runtime.
>
> Which items belong inside the deployment package? (Select TWO.)
>
> - A. Database credentials and API keys
> - B. The source code files that implement the handler and the business logic
> - C. Feature flag values that product managers want to change without a new deployment
> - D. Third-party library dependencies that the application imports
> - E. An exchange rate table that an external job updates every few hours

> [!תשובה]- תשובה
> התשובה: **B** ו־**D**. ‏deployment package הוא **קוד האפליקציה וכל התלויות והספריות** שהיא צריכה ([[י - Serverless עם Lambda/38 - מבוא ל-AWS Lambda#38.5 ממה מורכבת פונקציה|38.5]], [[#42.1 Deployment packages|42.1]]).
> - **A** ו־**C:** הגדרות שצריך לשנות בלי פריסה מחדש לא שמים בחבילה. מעבירים אותן מבחוץ, למשל ב־environment variables ([[י - Serverless עם Lambda/41 - כתיבה והגדרה של פונקציות#41.5 הגדרות קוד|41.5]]). וגם לא שומרים credentials בתוך הקוד ([[ו - אבטחת גישה עם IAM/21 - אימות עם IAM#21.6 קובץ ה־credentials ו־profiles|21.6]]).
> - **E:** נתונים שמתעדכנים כל כמה שעות היו מחייבים פריסה חדשה בכל עדכון.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 19 (בניסוח חופשי).
