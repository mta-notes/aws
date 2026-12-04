---
publish: true
url: cognito/24-amazon-cognito
description: המושגים authentication, authorization ו-IdP, התקנים SAML, OIDC ו-JWT, מה זה Amazon Cognito, וההבדל בין user pools ל-identity pools.
---
# חלק 24: Amazon Cognito ומושגי בקרת גישה

## 24.1 התרחיש: התחברות לעובדים

> [!מוטיבציה] הבעיה
> סופיה רוצה לשנות את האתר של בית הקפה כך שתהיה בו **התחברות לעובדי בית הקפה**, שתיתן להם גישה ליכולות **שלא זמינות למשתמשים חיצוניים**.

![[deck4b-slide5.png]]

בתרשים האפליקציה, **Amazon Cognito** מספק **token** לבקשות של עובדי בית הקפה לדוחות (report requests).

## 24.2 מושגי מפתח בבקרת גישה

![[deck4b-slide7.png]]

> [!הגדרה] Authentication
> **אימות הזהות** של המשתמש.

> [!הגדרה] Authorization
> **אימות ההרשאות** של המשתמש: מה מותר לו לעשות.

את ההבדל ביניהם ראינו [[ו - אבטחת גישה עם IAM/20 - מבוא ל-IAM#20.2 אימות מול הרשאה|בנושא 6]].

> [!הגדרה] Identity provider (IdP)
> **ספק זהות**: מנהל את מידע הזהות ונותן **שירותי אימות**.

יש שלושה **תקנים פתוחים** שחשוב להכיר:

| תקן | מה הוא |
| --- | --- |
| **SAML** (Security Assertion Markup Language) | תקן פתוח ל**החלפת נתוני אימות והרשאה** בין צדדים |
| **OIDC** (OpenID Connect) | תקן פתוח ש־**IdPs חיצוניים** משתמשים בו, כדי שחברות ואתרים אחרים יוכלו לאמת דרכם משתמשים **בלי לתחזק מסד נתונים של משתמשים** משלהם |
| **JWT** (JSON Web Token) | תקן פתוח ל**העברה מאובטחת של מידע** בין שני צדדים |

ובעברית פשוטה: עם OIDC האתר שלכם נותן ל־IdP חיצוני לאמת את המשתמשים, ולא צריך לשמור משתמשים בעצמו.

## 24.3 מה זה Amazon Cognito

> [!הגדרה] Amazon Cognito
> שירות שנותן **אימות, הרשאה וניהול משתמשים** לאפליקציות web ומובייל.

![[deck4b-slide8.png]]

- **מאמת זהויות** של משתמשים דרך IdPs חיצוניים שתומכים ב־**SAML או OIDC**, דרך **IdPs חברתיים** (social), ודרך **IdPs מותאמים** (custom).
- נותן **פרטי גישה זמניים** כדי לגשת למשאבים ולשירותים של AWS.

## 24.4 User pools מול identity pools

ל־Cognito יש שני רכיבים עיקריים:

![[deck4b-slide9.png]]

| | **User pools** | **Identity pools** (federated identities) |
| --- | --- | --- |
| **מה זה** | **ספרייה של משתמשים** (directory of users) | מאגר שנותן למשתמשים **פרטי גישה זמניים** |
| **מה עושה** | נותן **התחברות** (sign-in) למשתמשים | מאפשר ליצור **זהויות ייחודיות** ולאחד אותן (federate) עם ספקים שונים, למשל זהות OIDC או זהות Amazon |
| **Federation** | מקבל זהויות מאוחדות מ־Login with Amazon, ‏Google, ‏Facebook, או כל IdP של SAML או OIDC | |

> [!למבחן] איך לזכור
> - **User pool = מי אתה** (התחברות, ספריית משתמשים).
> - **Identity pool = לאיזה משאבי AWS מותר לך לגשת** (פרטי גישה זמניים ל־AWS).

נפרט על כל אחד בחלק הבא: [[25 - User pools ו-identity pools|User pools ו־identity pools]].

> [!אמלק] אמל"ק
> - **Authentication** = אימות זהות, **Authorization** = אימות הרשאות, **IdP** = מנהל זהויות ונותן אימות.
> - **SAML** = החלפת נתוני אימות והרשאה, **OIDC** = אימות דרך IdP חיצוני בלי מסד משתמשים משלכם, **JWT** = העברה מאובטחת של מידע.
> - **Amazon Cognito** = אימות, הרשאה וניהול משתמשים לאפליקציות web ומובייל, עם IdPs חיצוניים, ופרטי גישה זמניים ל־AWS.
> - **User pools** = ספריית משתמשים והתחברות. **Identity pools** = פרטי גישה זמניים ל־AWS.

## 24.5 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A company is building a social app for mobile and web. Users must be able to sign in on every platform, and the app must keep each user's preferences.
>
> Which service is the best fit?
>
> - A. Amazon Cognito
> - B. AWS Glue
> - C. Web Identity Federation
> - D. AWS IAM

> [!תשובה]- תשובה
> התשובה: **A**. ‏Cognito נותן **אימות, הרשאה וניהול משתמשים** לאפליקציות web ומובייל, ותומך בהתחברות דרך IdPs חברתיים ([[#24.3 מה זה Amazon Cognito|24.3]]).
> - **D:** ‏IAM מנהל זהויות של **AWS** (עובדים ואפליקציות), לא את משתמשי הקצה של האפליקציה.
> - **C** הוא מנגנון שצריך לבנות בעצמכם, ו־Cognito כבר עושה אותו.
> - **B** הוא שירות ETL, לא קשור להתחברות.
>
> מקור: [שאלות התרגול בבלוג של Jayendra Patil על Cognito](https://jayendrapatil.com/amazon-cognito/), שאלה 1 (בניסוח חופשי).
