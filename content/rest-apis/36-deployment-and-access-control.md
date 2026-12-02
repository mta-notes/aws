---
title: "פריסה ובקרת גישה"
group: "REST APIs עם API Gateway"
topic: 9
description: "stages, stage variables ו-canary deployments, ואיך מגינים על API מתעבורה לא רצויה - IAM resource policies, AWS WAF, CORS ו-throttling."
---

## 36.1 Stages

> [!הגדרה] Stage
> **תמונת מצב** (snapshot) של API. כל פריסה (deployment) משויכת ל־stage, ו**חייבים stage כדי לפרוס** את ה־API.

![[deck6-slide55.png]]

- נותנים לו **איזה שם שרוצים**.
- הוא מזוהה לפי **מזהה ה־API ושם ה־stage**.
- הוא **חלק מה־URL** שבו קוראים ל־API.

מפתחים יוצרים **כמה stages** כדי:

- **להבדיל בין גרסאות** לסביבות פיתוח שונות (כמו `dev` ו־`prod`).
- **לחבר stages שונים ל־backends שונים**, עם **stage variables**.
- **לבצע אופטימיזציה לפריסה מסוימת**, למשל להפעיל caching או throttling לכל stage.

![[deck6-slide56.png]]

> [!דוגמה] dev ו־prod
> - **`prod`** מריץ את גרסה 1.0.2, **החיה ללקוחות**: `https://api-id.execute-api.us-east-2.amazonaws.com/prod/products`
> - **`dev`** מריץ את גרסה 1.0.3, **רק בשבילכם**, עם עדכוני קוד ו־refactoring: `https://api-id.execute-api.us-east-2.amazonaws.com/dev/products`

## 36.2 Stage variables

![[deck6-slide57.png]]

> [!דוגמה] stage variable שבוחר alias של Lambda
> ב־API יש **stage variable** בשם `lambdaAlias`. בכל stage הוא מקבל ערך אחר: ב־`prod` הוא `prod`, ב־`beta` הוא `beta`, וב־`dev` הוא `dev`. בצד ה־Lambda יש **aliases** עם אותם שמות, שכל אחד מצביע על גרסה אחרת של הפונקציה (מ־v0.0.1 עד v0.0.9). כך **כל stage מחובר ל־backend אחר**, בלי לשנות את ה־API.

## 36.3 Canary deployments

> [!הגדרה] Canary release
> אסטרטגיית פיתוח שבה **גרסה חדשה** של API (או תוכנה אחרת) נפרסת **לצורכי בדיקה**, ומקבלת **רק אחוז מהתעבורה**.

![[deck6-slide58.png]]

```bash
aws apigateway create-deployment \
    --canary-settings '{
        "percentTraffic": 10.5,
        "useStageCache": false,
        "stageVariableOverrides": { "sv1": "val2", "sv2": "val3" }
    }' \
    --rest-api-id 4wk1k4onj3 \
    --stage-name prod
```

בדוגמה, **10.5% מהתעבורה** של `prod` הולכים ל־**Canary** (‏prod+1), והשאר ל־`prod` הקיים. המדדים נשלחים ל־**CloudWatch**, כך שאפשר לבדוק את הגרסה החדשה.

![[deck6-slide59.png]]

כדי לעדכן את ה־canary (למשל להעלות ל־25% מהתעבורה):

```bash
aws apigateway update-stage \
    --rest-api-id 4wk1k4onj3 \
    --stage-name prod \
    --patch-operations op=replace,path=/canarySettings/percentTraffic,value=25.0
```

## 36.4 הגנה מתעבורה לא רצויה

API Gateway תומך בארבע הגנות:

1. **Resource policies**
2. **AWS WAF**
3. **CORS**
4. **Throttling**

נעבור עליהן.

## 36.5 IAM resource policies

![[deck6-slide63.png]]

ב־**REST APIs** אפשר להשתמש ב־**IAM resource policies** כדי לשלוט בגישה ל־endpoint של ה־API ([[iam/22-authorizing-with-iam#22.2 מבוססת זהות מול מבוססת משאב|resource-based policies מנושא 6]]).

> [!דוגמה] שתי דוגמאות
> 1. **הרשאות IAM** שמאפשרות למשתמשים **בחשבון AWS אחר** לגשת ל־API שלכם.
> 2. **הגבלת הגישה ל־stage ‏`dev`** רק לאנשים **במשרד**, לפי **כתובת ה־IP** של רשת המשרד.

## 36.6 AWS WAF

> [!הגדרה] AWS WAF (Web Application Firewall)
> **firewall לאפליקציות web**, שעוזר להגן על אפליקציות web או APIs מפני **פרצות web נפוצות**. אפשר לפרוס אותו על API Gateway.

![[deck6-slide64.png]]

- מגן מפני פרצות נפוצות כמו **SQL injection** ו־**cross-site scripting (XSS)**.
- מזהה **מחרוזת או ביטוי רגולרי** מסוימים.
- חוסם בקשות לפי המקור שלהן:
  - **טווחי כתובות IP** מסוימים.
  - **מדינה או אזור** מסוימים.
  - **user agents** מסוימים, **בוטים רעים** ו־**content scrapers**.

## 36.7 CORS

> [!הגדרה] CORS (Cross-Origin Resource Sharing)
> **יכולת אבטחה של הדפדפן** ש**מגבילה בקשות HTTP בין origins**, שמתחילות מסקריפטים שרצים בדפדפן.

ראינו CORS [[s3-storage/17-data-protection-and-access#17.6 CORS|ב־S3]]. כאן ב־API Gateway:

![[deck6-slide65.png]]

> [!הגדרה] Origin
> **פרוטוקול + דומיין + פורט**. לכן אלה origins **שונים**:
> - `https://abc.com` → `https://api.abc.com` (**subdomain** שונה)
> - `https://abc.com` → `http://abc.com` (**פרוטוקול** שונה)
> - `https://abc.com` → `https://abc.com:3000` (**פורט** שונה)

> [!חשוב] מתי זה רלוונטי
> **הדפדפן** אוכף CORS, אז זה רלוונטי **רק אם ה־clients שלכם הם דפדפנים**. אם ה־API יקבל בקשות cross-origin, צריך **להפעיל תמיכה ב־CORS**. כך מקבלים את הבקשות שרוצים, וחוסמים בקשות cross-origin לדומיינים שלא התירו במפורש את ה־origin.

> [!הגדרה] AJAX
> **Asynchronous JavaScript And XML**: שליחת נתונים לשרת וממנו **ברקע**, בלי לרענן את הדף.

![[deck6-slide66.png]]

> [!דוגמה] בקשת cross-origin עם CORS
> דף ב־`www.abc.com` רוצה לשלוח בקשת AJAX ל־`abc.abc.com`:
> 1. הדפדפן שולח קודם בקשת **OPTIONS** (‏**pre-flight**).
> 2. השרת עונה: "כן, `www.abc.com` בסדר" (חתום על ידי `abc.abc.com`).
> 3. רק אז הדפדפן שולח את ה־**POST**, ומקבל **Response 200**.

![[deck6-slide67.png]]

עם **API Gateway**, הוא זה ש**יודע על `www.abc.com`** ועונה ל־pre-flight, ויכול גם **לבצע מניפולציות** אם צריך, לפני שהבקשה מגיעה ל־Lambda.

## 36.8 Throttling (הגבלת קצב)

> [!הגדרה] Throttling
> **הגבלת קצב** הבקשות ל־API. שגיאת **‏429 Too Many Requests** בתשובה מ־API Gateway מסמנת **שהבקשה הוגבלה** (throttled).

יש כמה רמות:

![[deck6-slide68.png]]

**1. רמת החשבון:** כל ה־APIs בחשבון **חולקים מכסה אזורית** (Region-wide) של **10,000 בקשות לשנייה** (rps). זו **מגבלה רכה** (soft limit), שאפשר להעלות לפי בקשה.

![[deck6-slide69.png]]

**2. stage ו־method או route:** קובעים קצב **לכל stage**, או **לכל method** (‏REST) או **route** (‏HTTP). הקצב **לא יכול להיות גבוה** מהמגבלה של רמת החשבון.

![[deck6-slide70.png]]

**3. לפי client, עם usage plan:** מגדירים throttling ברמת ה־API או ה־stage **לכל client**, דרך **usage plan** (‏REST). למשל, usage plan שונה למשתמשים, לשותפים ולשירותים.

![[deck6-slide71.png]]

**4. לפי client ו־method:** מגדירים throttling ברמת ה־method לכל client ב־usage plan (‏REST). למשל, מגבלות שונות ל־`/resource/GET`, ‏`/resource/POST` ו־`/resource/PUT`.

![[deck6-slide72.png]]

> [!למבחן] הסדר שבו API Gateway מחיל throttling
> ההגדרות מוחלות **בסדר מסוים, מהמפורטת ביותר לכללית ביותר**:
> 1. **client או method** (ב־usage plan)
> 2. **client**
> 3. **method**
> 4. **account** (‏10,000 rps)

> [!אמלק] אמל"ק
> - **Stage** = snapshot של API, חובה לפריסה, חלק מה־URL. משמש לסביבות (dev, ‏prod), ל־backends שונים (**stage variables**) ולאופטימיזציה לכל stage.
> - **Canary deployment** = שולחים **אחוז מהתעבורה** לגרסה חדשה כדי לבדוק אותה.
> - **ארבע הגנות:** ‏**IAM resource policies** (גישה בין חשבונות, הגבלה לפי IP), ‏**AWS WAF** (‏SQL injection, ‏XSS, חסימה לפי IP, מדינה ובוטים), ‏**CORS** (בדפדפן, ‏origin = פרוטוקול + דומיין + פורט, ‏pre-flight עם OPTIONS), ‏**Throttling**.
> - **Throttling:** ‏**429** = הוגבל. חשבון = **10,000 rps** (מגבלה רכה), ואפשר גם לפי stage, ‏method, ‏client (‏usage plan). מוחל **מהמפורט לכללי**.
