---
publish: true
url: cognito/25-user-pools-and-identity-pools
description: יכולות האבטחה של user pools, זרימת האימות, שלושת ה-tokens (ID, access, refresh), identity pools ושתי דוגמאות זרימה עם API Gateway ועם IAM.
---
# חלק 25: User pools ו־identity pools

## 25.1 User pools: יכולות אבטחה

> [!הגדרה] User pool
> **ספרייה של משתמשים** ב־Amazon Cognito, שנותנת להם **התחברות** ([[24 - Amazon Cognito ומושגי בקרת גישה#24.4 User pools מול identity pools|ראינו בחלק 24]]).

![[deck4b-slide11.png]]

מה user pool נותן:

- **שירותי הרשמה והתחברות** (sign-up, sign-in).
- **ממשק התחברות web מובנה** שאפשר להתאים.
- **שליטה במי ניגש ל־API** שלכם.
- **בדיקה של פרטי גישה שנחשפו** (compromised credentials check).
- **אימות טלפון ומייל**.
- **אימות אדפטיבי** (adaptive authentication).

## 25.2 זרימת האימות ב־user pool

![[deck4b-slide12.png]]

1. המשתמש **מתחבר** ישירות דרך ה־user pool, או דרך **IdP חיצוני** (social sign-in). ההתחברות היא חילופי הודעות: InitiateAuth, ‏Challenge, ‏Respond, ובסוף **Return tokens**. אפשר גם **workflow אימות מותאם** עם פונקציית **AWS Lambda**.
2. הוא **מתאמת בהצלחה** ומקבל **tokens** מ־Amazon Cognito.
3. האפליקציה **משתמשת ב־tokens** כדי:
   - **לקבל AWS credentials** כדי לגשת למשאבי backend ולשירותי AWS (כמו S3 ו־DynamoDB).
   - **לשלוט בגישה** למשאבים בצד השרת דרך **API Gateway**.

## 25.3 שלושת ה־tokens

> [!חשוב] שלושה JWTs
> כשמתחברים דרך user pool, **לא משנה איפה הזהות נמצאת** (ב־pool עצמו, או אצל IdP חיצוני מאוחד), Cognito נותן **שלושה JWTs** (JSON Web Tokens).

![[deck4b-slide13.png]]

| Token | מה הוא עושה | אבטחה |
| --- | --- | --- |
| **Identity token** (ID token) | **מאשר קריאות API**. מכיל **claims על הזהות** של המשתמש (למשל שם ומייל) | **חתום** (signed) |
| **Access token** | **מאשר קריאות API** לפי ה־**custom scopes** של משאבים מוגנים מסוימים | **חתום** (signed) |
| **Refresh token** | מכיל את המידע שצריך כדי **לקבל ID token או access token חדש** | **מוצפן** (encrypted) |

> [!tip] התפקיד של המפתח
> לקחת את ה־**ID token** וה־**access token**, ולהעביר אותם הלאה כדי **לאשר גישה** למשאבי האפליקציה.

## 25.4 דוגמה: user pool עם API Gateway

![[deck4b-slide14.png]]

> [!דוגמה] אפליקציית מובייל → API Gateway → Lambda → DynamoDB
> 1. האפליקציה **מתאמתת** מול ה־user pool של Cognito.
> 2. היא **מקבלת את ה־JWTs**.
> 3. היא **קוראת למשאב** ב־API Gateway (ושולחת את ה־token).
> 4. API Gateway **מאמת את ה־ID token** מול ה־user pool.
> 5. API Gateway **מפעיל פונקציית Lambda**.
> 6. ה־Lambda **ניגשת למשאבי AWS** (‏DynamoDB).

## 25.5 Identity pools

> [!הגדרה] Identity pool
> רכיב של Cognito (נקרא גם **federated identities**) שנותן למשתמשים **פרטי גישה זמניים** כדי לגשת לשירותי AWS.

![[deck4b-slide16.png]]

המשתמש יכול להתחבר עם פרטי גישה של הרבה סוגי IdPs: **Amazon Cognito user pools**, ‏**Facebook**, ‏**Google**, ‏**Amazon**, ‏**SAML**, ‏**OIDC**, וגם **זהויות שאומתו על ידי המפתח** (developer-authenticated identities). הזרימה:

1. המשתמש **מתחבר** עם פרטי הגישה של ה־IdP.
2. הוא **מקבל הרשאות** דרך **role של AWS STS** (‏AWS Security Token Service, [[ו - אבטחת גישה עם IAM/21 - אימות עם IAM#21.3 Multi-factor authentication (MFA)|השירות שמנפיק פרטי גישה זמניים]]).
3. הוא **ניגש לשירותי AWS**.

## 25.6 דוגמה: הרשאות IAM דרך identity pool

![[deck4b-slide17.png]]

> [!דוגמה] אפליקציית מובייל → DynamoDB ישירות
> 1. האפליקציה **מתאמתת** מול ה־user pool.
> 2. היא **מקבלת את ה־JWTs**.
> 3. היא **מבקשת AWS credentials** מה־identity pool (‏Amazon Cognito federated identities).
> 4. ה־identity pool **מאמת את ה־ID token** מול ה־user pool.
> 5. ה־identity pool **נותן פרטי גישה זמניים**.
> 6. האפליקציה **חותמת על הבקשה** (sign the payload) עם פרטי הגישה ושולחת אותה ל־DynamoDB.
> 7. נבדקת ה־**IAM policy** (ב־IAM).
> 8. DynamoDB **מחזיר את הנתונים** שביקשו.

> [!למבחן] ההבדל בין שתי הדוגמאות
> - **בדוגמה עם API Gateway** (‏25.4), האפליקציה משתמשת ב־**JWT** מה־user pool, ו־API Gateway מאמת אותו. האפליקציה **לא** ניגשת ישירות לשירותי AWS.
> - **בדוגמה עם identity pool** (‏25.6), האפליקציה **מחליפה** את ה־JWT ב־**פרטי גישה זמניים של AWS**, וניגשת **ישירות** ל־DynamoDB, לפי ה־IAM policy.

> [!מעבדה]- מעבדה: אימות באפליקציה עם Amazon Cognito
> במעבדה (Implementing Application Authentication Using Amazon Cognito) מאבטחים חלק מהאתר של בית הקפה עם Amazon Cognito.

> [!אמלק] אמל"ק
> - **User pool** = ספריית משתמשים: הרשמה והתחברות, ממשק התחברות מובנה, שליטה בגישה ל־API, בדיקת credentials שנחשפו, אימות טלפון ומייל, ואימות אדפטיבי.
> - **זרימה:** מתחברים (ישירות או דרך IdP) → מקבלים tokens → משתמשים בהם כדי לקבל AWS credentials או לגשת דרך API Gateway.
> - **שלושה JWTs:** ‏**ID token** (‏claims על הזהות, חתום), ‏**access token** (‏scopes, חתום), ‏**refresh token** (לקבלת tokens חדשים, מוצפן).
> - **Identity pool** = פרטי גישה **זמניים** ל־AWS, דרך role של **AWS STS**, עם הרבה סוגי IdPs.
> - משתמשים ב־Cognito כדי לנהל גישה של משתמשים למשאבי AWS: **user pools** הם ספריות משתמשים, ו־**identity pools** מקשרים משתמשים לפרטי גישה.

## 25.7 שאלות לתרגול

> [!שאלה|ltr] Question 1
> Users of an application sign in either through a SAML identity provider or with Facebook. After sign-in, the application must access a DynamoDB table directly.
>
> Which solution requires the least coding?
>
> - A. AWS AppSync
> - B. Amazon Cognito identity pools
> - C. Amazon Cognito user pools
> - D. Lambda@Edge

> [!תשובה]- תשובה
> התשובה: **B**. ‏identity pool מקבל זהות שאומתה אצל IdP חיצוני, ונותן לה **פרטי גישה זמניים של AWS**, שאיתם ניגשים ישירות ל־DynamoDB ([[#25.5 Identity pools|25.5]]).
> - **C:** ‏user pool **מאמת** משתמשים ומנפיק tokens, אבל לא נותן פרטי גישה לשירותי AWS ([[ז - אפליקציות מאובטחות עם Cognito/24 - Amazon Cognito ומושגי בקרת גישה#24.4 User pools מול identity pools|24.4]]).
> - **A** ו־**D** לא נותנים פרטי גישה ל־DynamoDB, וידרשו עוד קוד.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על Cognito](https://jayendrapatil.com/amazon-cognito/), שאלה 2 (בניסוח חופשי).
