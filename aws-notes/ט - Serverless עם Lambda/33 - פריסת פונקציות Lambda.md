---
publish: true
url: lambda/33-deploying-lambda
description: איך אורזים ומעלים פונקציה (.zip או container image) והמגבלות, versions ו-aliases לניהול גרסאות, Lambda layers לספריות ותלויות משותפות, ופריסה מה-CLI.
---
# חלק 33: פריסת פונקציות Lambda

הפרק הזה מראה **איך מעלים פונקציה לאוויר, ואיך מנהלים את הגרסאות שלה**. הפונקציה כבר כתובה ([[ט - Serverless עם Lambda/32 - כתיבה והגדרה של פונקציות|פרק 32]]), ועכשיו צריך לארוז אותה ולשים אותה ב־Lambda. הפרק עונה על ארבע שאלות:

- איך אורזים פונקציה, ומה המגבלות? ([[#33.1 Deployment packages|33.1]], [[#33.2 העלאת .zip|33.2]], [[#33.3 פריסה כ־container image|33.3]])
- איך מחזיקים כמה גרסאות של אותה פונקציה, ואיך מקדמים גרסה בלי לשנות קוד? ([[#33.4 Versions|33.4]], [[#33.5 Aliases|33.5]])
- איך נותנים לפונקציה ספריות ותלויות, ואיך משתפים אותן בין כמה פונקציות? ([[#33.6 Lambda layers|33.6]])
- ואיך עושים את זה מה־CLI? ([[#33.7 פריסה מה־CLI|33.7]])

## 33.1 Deployment packages

> [!הגדרה] Deployment package
> החבילה שצריך ליצור כדי לפרוס פונקציה דרך ה־Lambda API, כלי שורת הפקודה או ה־SDKs. צריך אותה גם אם הפונקציה כתובה **בשפה מקומפלת**, או כדי **להוסיף תלויות**.

יש שני סוגים:

| | **.zip archive** | **Container image** |
| --- | --- | --- |
| **runtime** | בוחרים runtime **כשיוצרים את הפונקציה** | בוחרים runtime **והפצת Linux** כשיוצרים את ה־image |
| **איך** | דוחסים את קוד האפליקציה והתלויות, ומעלים ל־Lambda. כשכותבים ב־console, Lambda יוצר את ה־.zip **אוטומטית** | אורזים את הקוד והתלויות כ־container image, ומעלים ל־container registry ב־**Amazon ECR** (Elastic Container Registry) |
| **היתרון** | | אפשר להשתמש בכלים, ב־workflows ובתלויות **המוכרים של containers** |

## 33.2 העלאת .zip

יש שלוש דרכים לתת ל־Lambda חבילת .zip:

1. **העורך ב־Lambda console:** אם הקוד **לא צריך ספריות מותאמות** (חוץ מה־AWS SDK), עורכים אותו **inline** ב־console, וה־console דוחס אותו לחבילה. **אידיאלי למקרים פשוטים.**
2. **העלאה ישירה מה־IDE:** ברוב המקרים שבהם צריך ספריות מותאמות, יוצרים את החבילה ב־IDE ומעלים דרך ה־console.
3. **דחיסה והעלאה ל־S3 bucket:** מעלים את החבילה ל־S3, ומספקים את ה־bucket, ה־object key וגרסה אופציונלית. Lambda **טוען את הקוד ישירות מ־S3**.

> [!חשוב] מגבלות גודל של deployment package
> | מגבלה | גודל |
> | --- | --- |
> | **דחוס**, בהעלאה ישירה | **50 MB** |
> | **לא דחוס**, כולל layers | **250 MB** |
> | בעורך ה־console | **3 MB** |
> | קובץ בודד | **512 KB** |

## 33.3 פריסה כ־container image

הפריסה כ־container image עוברת שלושה שלבים:

1. **`docker push`:** מעלים את ה־image ל־**Amazon ECR**.
2. **CreateFunction** (סטטוס **PENDING**): שירות Lambda **מושך** את ה־image מ־ECR, **מבצע לו אופטימיזציה**, ו**פורס** אותו ל־Lambda.
3. **Invoke** (סטטוס **ACTIVE**): אחרי שהתהליך וההגדרות הסתיימו, הפונקציה **מוכנה להפעלה**.

## 33.4 Versions

> [!הגדרה] Version
> **עותק בלתי ניתן לשינוי** (immutable) של הקוד ושל ההגדרות של פונקציית Lambda.

- כשיוצרים פונקציה, יש **גרסה אחת בלבד**: **`$LATEST`**.
  `arn:aws:lambda:aws-region:acct-id:function:helloworld:$LATEST`
- כש**מפרסמים** (publish) גרסה חדשה, Lambda יוצר **snapshot** של `$LATEST`.
- **לכל גרסה יש ARN משלה**, עם **מספר גרסה רץ** חדש:
  `arn:aws:lambda:aws-region:acct-id:function:helloworld:1`

עם versions עובדים עם וריאציות שונות של הפונקציה בתהליך הפיתוח, כמו development, ‏beta ו־production.

## 33.5 Aliases

> [!הגדרה] Alias
> **מצביע שאפשר לשנות** (mutable) ל**גרסה מסוימת** של פונקציה. **לכל alias יש ARN משלו**.

משתמשים ב־alias ב־ARN כדי להפנות לגרסה שמשויכת אליו כרגע. כך קל **לקדם (promote) או להחזיר אחורה (roll back)** גרסאות **בלי לשנות קוד**, ולא צריך לדעת לאיזו גרסה מפנים. בדוגמה, ה־alias ‏`test` מצביע על **גרסה 2**:
`arn:aws:lambda:aws-region:acct-id:function:helloworld:test`

ההבדל בין version ל־alias:

- **Version** = snapshot **קבוע** (immutable), עם ARN עם מספר.
- **Alias** = **מצביע שאפשר להזיז** (mutable) לגרסה, עם ARN עם שם.

> [!דוגמה] לדוגמה: S3 מפעיל את הפונקציה
> S3 מפעיל את הפונקציה כשנוצרים אובייקטים חדשים ב־bucket. את המיפוי שומרים בהגדרות ה־**bucket notifications**, עם ה־ARN של הפונקציה.
> - **בלי aliases:** בכל פעם שמפרסמים גרסה חדשה, צריך **לעדכן את הגדרות ה־notification** ב־S3, כדי ש־S3 יפעיל את הגרסה הנכונה.
> - **עם aliases:** מציינים ב־notification את ה־**ARN של ה־alias** (למשל `PROD`). כשמקדמים גרסה חדשה ל־production, **רק מעדכנים את ה־alias** ‏`PROD` שיצביע על הגרסה היציבה האחרונה. **לא צריך לגעת ב־S3.**

ראינו שימוש דומה ב־aliases [[ח - REST APIs עם API Gateway/28 - פריסה והגנה על API#28.2 Stage variables|עם stage variables ב־API Gateway]].

## 33.6 Lambda layers

**הבעיה.** הפונקציה רצה בסביבה נקייה: יש בה את ה־runtime שבחרתם (למשל Python) ואת ה־AWS SDK, ולא הרבה מעבר. אם הקוד מייבא ספרייה חיצונית, כמו ספריית `openai`, והיא לא נמצאת שם, הפונקציה נכשלת בשגיאה שהמודול לא נמצא. הספרייה צריכה להגיע לפונקציה בדרך כלשהי, והשאלה היא **איפה היא גרה**.

יש שתי דרכים:

| | **בתוך ה־deployment package** | **ב־layer** |
| --- | --- | --- |
| **איפה הספרייה** | נארזת יחד עם הקוד, באותה חבילה | ב־.zip נפרד, שמצמידים לפונקציה |
| **כמה פונקציות צריכות אותה** | כל פונקציה אורזת עותק משלה | layer אחד, וכל הפונקציות משתמשות בו |
| **גודל החבילה** | גדל עם כל ספרייה, ועלול לעבור את המגבלות ([[#33.2 העלאת .zip\|33.2]]) | נשאר קטן: רק הקוד שלכם |
| **עדכון ספרייה** | פורסים מחדש כל פונקציה | מפרסמים גרסה חדשה של ה־layer, בלי לגעת בקוד של הפונקציות |

> [!הגדרה] Layer
> **ארכיון .zip** שמכיל ספריות, custom runtime ([[ט - Serverless עם Lambda/32 - כתיבה והגדרה של פונקציות#32.1 ממה מורכבת פונקציה|32.1]]) או תלויות אחרות. עם layers משתמשים בספריות בפונקציה **בלי לכלול אותן ב־deployment package**.

**איך זה עובד, בגדול:**

- **ה־layer נפרד מהפונקציה ומצורף אליה.** יוצרים אותו פעם אחת, ואחר כך מצמידים אותו לכל פונקציה שצריכה אותו. בזמן הריצה Lambda שם את התוכן שלו בסביבה של הפונקציה, והקוד מייבא את הספרייה כרגיל, בלי שינוי.
- **ה־layer מותאם ל־runtime.** כשיוצרים layer מציינים באילו runtimes הוא מיועד לשמש (למשל Python 3.12), כי ספרייה נבנית לגרסה מסוימת של השפה. הוא צריך להתאים ל־runtime של הפונקציה שמצמידים אותו אליה.
- **ל־layer יש גרסאות.** כל גרסה היא snapshot **בלתי ניתן לשינוי** (immutable) עם ARN משלה, כמו ב־versions של פונקציות ([[#33.4 Versions|33.4]]). פונקציה מצמידה **גרסה מסוימת** של ה־layer, ולא "את האחרונה". לכן עדכון ספרייה לא משנה פונקציות קיימות בהפתעה: מפרסמים גרסה חדשה, ומצמידים אותה לפונקציה כשמוכנים.

**מתי layer מתאים:**

- הקוד צריך **ספרייה של צד שלישי** שה־runtime לא כולל. זה המקרה של `openai` למעלה.
- יש **קוד או ספריות משותפים** לכמה פונקציות. פעם היה צריך לארוז ולפרוס אותם יחד עם כל פונקציה.
- רוצים **להפריד** בין הקוד שלכם לבין התלויות, ולעדכן כל אחד בנפרד.
- רוצים **חבילה קטנה** ופריסות **מהירות יותר**. גם נמנעים משגיאות שקורות כשמתקינים ואורזים תלויות עם הקוד.

**מתי layer לא רלוונטי:** layers עובדים רק עם פונקציות שנפרסו כ־**.zip**. פונקציה שנפרסה כ־container image אורזת את התלויות בתוך ה־image ([[#33.3 פריסה כ־container image|33.3]]).

שיטת העבודה המומלצת היא **חבילות קטנות**, ותלויות משותפות **ב־layers**. ב־Node.js, ‏Python ו־Ruby, אם החבילה **מתחת ל־3 MB**, אפשר לפתח את הקוד ב־Lambda console.

המגבלות של layers:

- עד **5 layers** לפונקציה.
- הגודל הכולל אחרי פריסה של הפונקציה **וכל ה־layers** לא יכול לעבור **250 MB**.

> [!לא-קריטי]- לא קריטי: layer ציבורי לדוגמה
> AWS פרסמה layer ציבורי עם **NumPy ו־SciPy**, ספריות מדעיות ל־Python, שעוזר לאפליקציות של עיבוד נתונים ו־machine learning.

## 33.7 פריסה מה־CLI

שתי פקודות מכסות את רוב העבודה: **`create-function`** יוצרת פונקציה חדשה מקובץ .zip (עם ה־runtime, ה־handler וה־execution role), ו־**`update-function-code`** מעלה קוד חדש לפונקציה קיימת. שתיהן מחזירות את ההגדרות של הפונקציה, ובהן `FunctionArn`, ‏`"Version": "$LATEST"`, ‏`"Timeout": 3`, ה־`Handler` וה־`Runtime`.

> [!לא-קריטי]- לא קריטי: הפקודות והפלט
> **יצירת פונקציה:**
>
> ```bash
> aws lambda create-function \
>     --function-name my-function \
>     --runtime nodejs10.x \
>     --zip-file fileb://my-function.zip \
>     --handler my-function.handler \
>     --role arn:aws:iam::123456789012:role/service-role/MyTestFunction-role-tges6bf4
> ```
>
> הפלט:
>
> ```json
> {
>     "TracingConfig": {
>         "Mode": "PassThrough"
>     },
>     "CodeSha256": "PFn4S+er27qk+UuZSTKEQfNKG/XNn7QJs90mJgq6oH8=",
>     "FunctionName": "my-function",
>     "CodeSize": 308,
>     "RevisionId": "873282ed-4cd3-4dc8-a069-d0c647e470c6",
>     "MemorySize": 128,
>     "FunctionArn": "arn:aws:lambda:us-west-2:123456789012:function:my-function",
>     "Version": "$LATEST",
>     "Role": "arn:aws:iam::123456789012:role/service-role/MyTestFunction-role-zgur6bf4",
>     "Timeout": 3,
>     "LastModified": "2019-08-14T22:26:11.234+0000",
>     "Handler": "my-function.handler",
>     "Runtime": "nodejs10.x"
> }
> ```
>
> הפלט כולל, בין השאר, את `FunctionArn`, ‏`"Version": "$LATEST"`, ‏`"MemorySize": 128`, ‏`"Timeout": 3`, ה־`Handler` וה־`Runtime`.
>
> **עדכון קוד של פונקציה קיימת:**
>
> ```bash
> aws lambda update-function-code \
>     --function-name my-function \
>     --zip-file fileb://my-function.zip
> ```
>
> הפלט:
>
> ```json
> {
>     "FunctionName": "my-function",
>     "LastModified": "2019-09-26T20:28:40.438+0000",
>     "RevisionId": "e52502d4-9320-4688-9cd6-152a6ab7490d",
>     "MemorySize": 256,
>     "Version": "$LATEST",
>     "Role": "arn:aws:iam::123456789012:role/service-role/my-function-role-uy3l9qyq",
>     "Timeout": 3,
>     "Runtime": "nodejs10.x",
>     "TracingConfig": {
>         "Mode": "PassThrough"
>     },
>     "CodeSha256": "5tT2qgzYUHaqwR716pZ2dpkn/0J1FrzJmlKidWoaCgk=",
>     "CodeSize": 304,
>     "FunctionArn": "arn:aws:lambda:us-west-2:123456789012:function:my-function",
>     "Handler": "index.handler"
> }
> ```

> [!אמלק] אמל"ק
> - **Deployment package:** ‏**.zip** (runtime בזמן יצירת הפונקציה) או **container image** (ב־**ECR**).
> - **.zip** מעלים מה־console (פשוט), מה־IDE, או דרך **S3**. **מגבלות:** ‏50 MB דחוס, ‏250 MB לא דחוס (עם layers), ‏3 MB ב־console, ‏512 KB לקובץ.
> - **Versions** = snapshots **קבועים** עם ARN ממוספר. מתחילים מ־`$LATEST`, ו־publish יוצר גרסה חדשה.
> - **Aliases** = מצביעים **שאפשר להזיז** לגרסה, עם ARN משלהם. מקדמים או מחזירים גרסאות בלי לשנות קוד או הגדרות (למשל ב־S3).
> - **Layers** = ספריות ותלויות משותפות ב־.zip (גם custom runtime), שמצמידים לפונקציה במקום לארוז אותן בחבילה. לכל layer יש **גרסאות** בלתי ניתנות לשינוי, והוא מתאים ל־runtime מסוים. עד **5** לפונקציה, ועד **250 MB** ביחד, ורק ל־.zip (לא ל־container image).
> - **CLI:** ‏`create-function` ו־`update-function-code`.

## 33.8 שאלות לתרגול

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
> התשובה: **D**. ‏**Lambda layer** הוא ארכיון נפרד עם ספריות ותלויות, שמצמידים לפונקציה. כך ה־deployment package עצמו נשאר קטן (ראה [[#33.6 Lambda layers|33.6]]).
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
> התשובה: **B** ו־**D**. ‏deployment package הוא **קוד האפליקציה וכל התלויות והספריות** שהיא צריכה (ראה [[ט - Serverless עם Lambda/32 - כתיבה והגדרה של פונקציות#32.1 ממה מורכבת פונקציה|32.1]], [[#33.1 Deployment packages|33.1]]).
> - **A** ו־**C:** הגדרות שצריך לשנות בלי פריסה מחדש לא שמים בחבילה. מעבירים אותן מבחוץ, למשל ב־environment variables (ראה [[ט - Serverless עם Lambda/32 - כתיבה והגדרה של פונקציות#32.6 הגדרות נוספות|32.6]]). וגם לא שומרים credentials בתוך הקוד (ראה [[ה - אבטחת גישה עם IAM/17 - מבוא ל-IAM#17.5 איפה שומרים פרטי גישה: קובץ credentials ו־profiles|17.5]]).
> - **E:** נתונים שמתעדכנים כל כמה שעות היו מחייבים פריסה חדשה בכל עדכון.
>
> מקור: [שאלות הדוגמה החינמיות של CertSafari למבחן Developer Associate (DVA-C02)](https://www.certsafari.com/aws/developer-associate/practice-questions), שאלה 19 (בניסוח חופשי).
