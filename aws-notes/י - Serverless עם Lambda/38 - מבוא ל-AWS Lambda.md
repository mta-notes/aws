---
publish: true
url: lambda/38-introducing-lambda
description: מה זה AWS Lambda, איך הוא עובד, היכולות שלו, מקרי שימוש, מה מרכיב פונקציה, וסביבות ריצה זמניות ו-concurrency.
---
# חלק 38: מבוא ל־AWS Lambda

## 38.1 מה זה Lambda

> [!הגדרה] AWS Lambda
> **שירות חישוב serverless** שמריץ קוד **בלי להקצות או לנהל שרתים**.

![[deck7-slide14.png]]

היתרונות:

- מריץ קוד בלי להקצות או לנהל שרתים.
- **מפעיל את הקוד בתגובה לאירועים** (events) שמגדירים.
- **גדל אוטומטית** לפי הביקוש.
- **ניטור ולוגים מובנים** עם Amazon CloudWatch.

## 38.2 איך Lambda עובד

> [!הגדרה] Event source
> הישות ש**מפרסמת אירועים** ל־Lambda.

> [!הגדרה] Lambda function
> **הקוד המותאם** שאתם כותבים, ש**מעבד את האירועים**. Lambda מריץ את הפונקציה בשבילכם.

פונקציות ו־event sources הם **רכיבי הליבה** של Lambda.

![[deck7-slide15.png]]

1. **מעלים קוד** ל־Lambda, או כותבים קוד בעורך של Lambda.
2. **מגדירים מתי הקוד ירוץ:** כשקורים אירועים בשירותי AWS אחרים, בבקשות HTTP, כחלק מפעילות באפליקציה, כשצורכים אירועים מתור או stream, או לפי **לוח זמנים**.
3. Lambda **מריץ את הקוד רק כשהוא מופעל** על ידי אירוע, ומשתמש **רק במשאבי החישוב שנדרשים**.
4. **משלמים רק על זמן החישוב** שמשתמשים בו.

## 38.3 היכולות של Lambda

![[deck7-slide16.png]]

| יכולת | מה זה אומר |
| --- | --- |
| **הקוד שלכם** | לא צריך ללמוד שפה חדשה. הפיתוח **לא קשור הדוק ל־AWS**, אז קל להעביר קוד פנימה והחוצה. מביאים קוד ב־Node.js, ‏Java, ‏Python, ‏C#‎, ‏Go או Ruby, ‏custom runtimes וספריות |
| **משתלב ומרחיב שירותי AWS** | מתוך הפונקציה אפשר לעשות כל מה שאפליקציה רגילה עושה, למשל לקרוא ל־AWS SDK או ל־API של צד שלישי |
| **מודלים גמישים של משאבים ו־concurrency** | Lambda גדל בתגובה לאירועים. **מגדירים זיכרון**, ו־AWS מטפלת בשאר: CPU, רשת ו־I/O |
| **מודל הרשאות גמיש** | משתמש ב־**IAM** כדי לתת גישה מאובטחת למשאבים ושליטה מדויקת בהפעלת הפונקציות |
| **זמינות ועמידות בתקלות מובנות** | שירות מנוהל לגמרי, אז הן **מובנות**, בלי הגדרה נוספת |
| **לא משלמים על משאבים בטלים** | הפונקציות רצות רק כשמפעילים אותן |

## 38.4 מקרי שימוש

![[deck7-slide17.png]]

שני מקרי שימוש נפוצים:

> [!דוגמה] לדוגמה: אפליקציית web: מזג אוויר
> ה־front end של אפליקציית מזג האוויר מתארח ב־**S3**. משתמש בוחר באתר קישור למזג האוויר המקומי, והאפליקציה שולחת **קריאת REST API** ל־endpoint. הקריאה ל־endpoint ב־**API Gateway** מפעילה **Lambda**, שמריצה קוד שמביא את נתוני מזג האוויר מ־**DynamoDB** ומחזירה אותם.

> [!דוגמה] לדוגמה: עיבוד stream בזמן אמת: האשטגים
> stream של רשת חברתית נטען ל־**Kinesis** בזמן אמת. אירועי ה־stream מפעילים **Lambda**, שמריצה קוד שמייצר נתוני מגמות של האשטגים. הנתונים נשמרים ב־**DynamoDB**, וזמינים מיד למשתמשים עסקיים לשאילתות.

![[deck7-slide19.png]]

עוד מקרי שימוש:

| מקרה | איך |
| --- | --- |
| **Backends** | backends serverless לבקשות web, מובייל, IoT ו־APIs של צד שלישי. עם **API Gateway** מאמתים ומעבדים בקשות API |
| **עיבוד נתונים** | מריצים קוד בתגובה ל־**triggers**: שינויים בנתונים, במצב המערכת או פעולות של משתמשים. **S3 ו־DynamoDB** מפעילים Lambda ישירות. גם **Kinesis**, ‏**SNS** ו־**CloudWatch** יכולים, ו־**Step Functions** יכול לתזמר את Lambda ב־workflows |
| **Chatbots** | **Amazon Lex** בונה ממשקי שיחה בקול ובטקסט, עם אותה טכנולוגיית deep learning של Alexa, ומשתלב עם Lambda |
| **Amazon Alexa** | backend ל־Alexa skills מותאמים |
| **אוטומציה של IT** | תהליכים חוזרים, באירועים או **לפי לוח זמנים**: עדכון firmware, הפעלה ועצירה של EC2 instances, עדכוני security groups, ואוטומציה של ה־pipeline לבדיקות ופריסה |

> [!tip] איך מתחילים
> כמעט כל מה שעושים עם שרתים אפשר לעשות עם Lambda. ההמלצות: חפשו הזדמנויות להכניס serverless דרך מקרי שימוש נפוצים, בחרו משהו אמיתי, עשו איטרציות ולמדו ממנו, וצפו לשנות את דעתכם על הפתרון הכי טוב.

## 38.5 ממה מורכבת פונקציה

![[deck7-slide21.png]]

כמפתחים, אתם יוצרים פונקציות ששירות Lambda **מנהל**. כשיוצרים פונקציה:

1. **מגדירים הרשאות** לפונקציה (access permissions), וקובעים **אילו אירועים יפעילו** אותה (initiating events).
2. **בוחרים runtime** ויוצרים **deployment package**: קוד האפליקציה וכל התלויות והספריות שצריך.
3. **מגדירים פרמטרים** (configuration) כמו **זיכרון, timeout ו־concurrency**.

כשהפונקציה מופעלת, Lambda נותן **סביבת ריצה** לפי ה־runtime וההגדרות שבחרתם.

> [!הגדרה] Runtime
> הדרך שבה Lambda תומך בשפות: יש runtimes ל־**Node.js, ‏Python, ‏Ruby, ‏Java, ‏Go ו־.NET**. אפשר גם לממש **custom runtime** לשפה אחרת.

## 38.6 סביבות ריצה זמניות ו־concurrency

> [!הגדרה] Ephemeral environment
> כל הפעלה של פונקציה רצה בסביבה **זמנית**: היא **נוצרת לפי דרישה, נשארת זמן קצר, ואז נמחקת**. Lambda מנהל את היצירה והפירוק של הסביבות, ו**אין לכם שליטה ישירה** בהן.

> [!הגדרה] Concurrency
> **מספר ההפעלות של פונקציה שרצות באותו זמן**.

![[deck7-slide23.png]]

Lambda נותן סביבות **לפי דרישה** כשמגיעות בקשות, וכך הוא **גדל אופקית מהר**. בתרשים, ארבע בקשות במקביל = concurrency של 4.

מה משפיע על ה־concurrency:

| גורם | מה הוא |
| --- | --- |
| **Reserved concurrency** | ערך **אופציונלי לכל פונקציה**, ששומר לה חלק מהמכסה האזורית, וגם קובע את **המקסימום** של הפעלות במקביל |
| **Regional quota** | מספר ההפעלות הכולל שיכולות לרוץ במקביל **בכל הפונקציות בחשבון, לכל Region**. מכסה **רכה** |
| **Burst quota** | לכל Region יש מגבלת burst, שמונעת מה־concurrency לעלות **מהר מדי** בזינוק פתאומי של בקשות. **אי אפשר לשנות** אותה |
| **קצב בקשות ומשך הפונקציה** | כמה מהר מגיעות בקשות חדשות, יחד עם כמה זמן לוקח להריץ את הפונקציה |
| **ה־event source** | Lambda מנהל concurrency אחרת לפי סוג האירוע |

> [!אמלק] אמל"ק
> - **Lambda** = חישוב serverless: מריץ קוד **בתגובה לאירועים**, גדל אוטומטית, עם לוגים ב־CloudWatch.
> - **Event source** מפרסם אירועים, **Lambda function** = הקוד שמעבד אותם. משלמים **רק על זמן החישוב**.
> - **יכולות:** הקוד שלכם בשפה שלכם, משתלב עם שירותי AWS, מגדירים **זיכרון** (ו־AWS מטפלת ב־CPU), הרשאות עם **IAM**, זמינות מובנית.
> - **מקרי שימוש:** אפליקציות web ו־backends (עם API Gateway), עיבוד נתונים ו־streams, ‏chatbots, ‏Alexa ואוטומציה של IT.
> - **פונקציה** = הרשאות + אירועים מפעילים + runtime ו־deployment package + הגדרות (זיכרון, timeout, ‏concurrency).
> - הפונקציות רצות ב**סביבות זמניות**. **Concurrency** = הפעלות במקביל, ומושפע מ־reserved concurrency, ממכסה אזורית, מ־burst ומקצב הבקשות.

## 38.7 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Which AWS compute service runs code only when it is triggered by events?
>
> - A. Amazon EC2
> - B. Amazon CloudWatch
> - C. AWS Lambda
> - D. AWS Elastic Beanstalk

> [!תשובה]- תשובה
> התשובה: **C**. ‏Lambda **מפעיל את הקוד בתגובה לאירועים**, ומריץ אותו רק כשהוא מופעל (ראה [[#38.1 מה זה Lambda|38.1]], [[#38.2 איך Lambda עובד|38.2]]).
> - **A** ו־**D:** משאבים שרצים כל הזמן.
> - **B:** שירות ניטור, לא מריץ קוד.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q325 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> Which factors determine how you are charged for AWS Lambda? (Select TWO.)
>
> - A. Storage consumed
> - B. Number of requests to your functions
> - C. Number of volumes
> - D. Placement groups
> - E. Compute time consumed

> [!תשובה]- תשובה
> התשובה: **B** ו־**E**. ב־Lambda משלמים **רק על זמן החישוב** (ראה [[#38.2 איך Lambda עובד|38.2]]): לפי **מספר הבקשות** ולפי **משך הריצה** (ראה [[י - Serverless עם Lambda/41 - כתיבה והגדרה של פונקציות#41.3 הגדרות ביצועים|41.3]]).
> - **C** ו־**D:** מושגים של EC2, לא של Lambda.
> - **A:** לא חלק מהתמחור של Lambda.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain4.json), שאלה q506 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 3
> Which statements about the programming languages that AWS Lambda supports are true? (Select TWO.)
>
> - A. Lambda supports only Python and Node.js, and third-party plugins convert other languages
> - B. Lambda natively supports several languages, such as Node.js, Python, and Java
> - C. Lambda is AWS's own programming language for microservices
> - D. Lambda doesn't support programming languages, because it's a serverless compute service
> - E. Lambda can support any programming language through an API

> [!תשובה]- תשובה
> התשובה: **B** ו־**E**. ל־Lambda יש runtimes ל־Node.js, ‏Python, ‏Ruby, ‏Java, ‏Go ו־.NET, ולשפה אחרת מממשים **custom runtime** (ראה [[#38.5 ממה מורכבת פונקציה|38.5]]). ה־custom runtime מקבל אירועים ושולח תשובות דרך **runtime interface** ש־Lambda נותן (ראה [[י - Serverless עם Lambda/42 - פריסת פונקציות Lambda#42.6 Custom runtimes|42.6]]), ולכן כל שפה אפשרית.
> - **A:** יש הרבה יותר שפות מובנות.
> - **C:** ‏Lambda הוא שירות חישוב, לא שפה.
> - **D:** כותבים לו קוד בשפות רגילות (ראה [[#38.3 היכולות של Lambda|38.3]]).
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q391 (בניסוח חופשי).
