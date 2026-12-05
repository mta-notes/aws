---
publish: true
url: lambda/40-lambda-permissions
description: שני סוגי ההרשאות של Lambda - resource policy להפעלה, ו-execution role (IAM policy ו-trust policy) לגישה לשירותים אחרים.
---
# חלק 40: הרשאות ל־Lambda

## 40.1 שני סוגי הרשאות

> [!חשוב] Lambda צריך שני סוגי הרשאות
> 1. **הרשאה להפעיל את הפונקציה:** ה־**event source** צריך הרשאה להפעיל את פונקציית ה־Lambda.
> 2. **הרשאה לגשת לשירותים אחרים:** ה־**פונקציה** צריכה הרשאה לעבוד עם שירותים ומשאבים אחרים של AWS.
>
> את שתיהן מנהלים דרך **IAM** ([[ו - אבטחת גישה עם IAM/22 - הרשאות עם IAM|פרק 22]]).

## 40.2 הרשאות הפעלה: resource policy

> [!הגדרה] Resource policy (function policy)
> **IAM resource policy** שאומרת לשירות Lambda **אילו push event sources** מורשים להפעיל את הפונקציה. היא משויכת ל־event source סינכרוני או אסינכרוני, ומתירה לו את הפעולה **`lambda:InvokeFunction`**.

resource policies גם מקלות לתת גישה לפונקציה **בין חשבונות AWS**. למשל, אם S3 bucket בחשבון A צריך להפעיל פונקציה בחשבון B, יוצרים resource policy שמאפשרת לחשבון A להפעיל את הפונקציה בחשבון B.

> [!דוגמה] לדוגמה: S3 מפעיל את myFirstFunction
> ```json
> {
>   "Version": "2012-10-17",
>   "Id": "default",
>   "Statement": [
>     {
>       "Sid": "lambda-fd269e28-988b-4d2b-96ae-eabcd7dc399c",
>       "Effect": "Allow",
>       "Principal": { "Service": "s3.amazonaws.com" },
>       "Action": "lambda:InvokeFunction",
>       "Resource": "arn:aws:lambda:function:myFirstFunction",
>       "Condition": {
>         "ArnLike": { "AWS:SourceARN": "arn:aws:s3:::myBucket1" }
>       }
>     }
>   ]
> }
> ```
> ה־policy נותנת ל־**Amazon S3** (ה־`Principal`) הרשאה להפעיל (`lambda:InvokeFunction`) את הפונקציה `myFirstFunction`, **בתנאי** שהמקור הוא ה־bucket ‏`myBucket1`.

## 40.3 הרשאות גישה: execution role

> [!הגדרה] Lambda execution role
> תפקיד IAM ש**קובע מה מותר לפונקציה לעשות**: הוא נותן לה הרשאות לגשת לשירותים ולמשאבים של AWS. בוחרים או יוצרים אותו **כשיוצרים את הפונקציה**.

**פונקציה + execution role = פעולה מותרת.** למשל, להעלות קובץ ל־S3, לקרוא מטבלה ב־DynamoDB, לבדוק תור ב־SQS, או לכתוב לוגים ל־CloudWatch.

ל־execution role מוצמדות **שתי policies**:

| Policy | מה היא עושה |
| --- | --- |
| **IAM policy** | מגדירה **אילו פעולות** הפונקציה יכולה לבצע על שירות או משאב אחר, למשל לכתוב לטבלת DynamoDB |
| **Trust policy** | מתירה **לשירות Lambda לקבל (assume)** את ה־execution role |

> [!מלכודת] iam:PassRole
> כדי לתת ל־Lambda הרשאה לפעולה `AssumeRole`, **לכם** צריכה להיות הרשאה לפעולה **`iam:PassRole`**.

> [!חשוב] גם polling צריך execution role
> event sources של **polling** (streams ותורים) צריכים את ה־execution role כדי לתת לפונקציה הרשאה **לקרוא מהתור או מה־stream**. (ה־resource policy מ־40.2 היא ל־**push** event sources.)

## 40.4 דוגמה ל־execution role

policies **לא מוצמדות ישירות לפונקציה**. הן משויכות ל**תפקיד** שישות אחרת (כמו Lambda) יכולה לקבל.

**IAM policy:**

```json
{
  "Effect": "Allow",
  "Action": [
    "logs:CreateLogGroup",
    "logs:CreateLogStream",
    "logs:PutLogEvents"
  ],
  "Resource": "arn:aws:logs:*:*:*"
}
```

**Trust policy:**

```json
{
  "Effect": "Allow",
  "Principal": { "Service": "lambda.amazonaws.com" },
  "Action": "sts:AssumeRole"
}
```

- ה־**IAM policy** מתירה לפונקציה כמה פעולות של **CloudWatch Logs**: ליצור log group ו־log stream, ולכתוב ל־log stream.
- ה־**trust policy** נותנת לשירות Lambda (`lambda.amazonaws.com`) הרשאה **לקבל את התפקיד** (`sts:AssumeRole`) ולהפעיל את הפונקציה בשמכם.

> [!דוגמה] לדוגמה: אנלוגיה: כרטיס עובד
> דמיינו חברה:
> - **Trust policy** = החברה אומרת: "רק עובדים ממחלקת IT יכולים להשתמש בכרטיס הזה".
> - **IAM policy** = הכרטיס עצמו אומר: "עם הכרטיס הזה אפשר להיכנס לחדר השרתים ולהשתמש במחשבים".

## 40.5 הוספת הרשאות מה־CLI

לתת ל־**Amazon SNS** הרשאה להפעיל פונקציה:

```bash
aws lambda add-permission \
    --function-name my-function \
    --action lambda:InvokeFunction \
    --statement-id sns \
    --principal sns.amazonaws.com
```

הפלט:

```json
{
    "Statement": {
        "Sid": "sns",
        "Effect": "Allow",
        "Principal": {
            "Service": "sns.amazonaws.com"
        },
        "Action": "lambda:InvokeFunction",
        "Resource": "arn:aws:lambda:us-east-2:123456789012:function:my-function"
    }
}
```

התוצאה היא statement ב־policy עם `"Principal": {"Service": "sns.amazonaws.com"}` ו־`"Action": "lambda:InvokeFunction"` על הפונקציה `my-function`.

> [!אמלק] אמל"ק
> - ל־Lambda יש **שני סוגי הרשאות**: מי יכול **להפעיל** אותה, ומה **היא** יכולה לעשות. שתיהן דרך **IAM**.
> - **Resource (function) policy** = אילו **push event sources** יכולים להפעיל (`lambda:InvokeFunction`). שימושי גם בין חשבונות.
> - **Execution role** = מה הפונקציה רשאית לעשות. מכיל **IAM policy** (הפעולות) ו־**trust policy** (שמתירה ל־Lambda לקבל את התפקיד, `sts:AssumeRole`). צריך `iam:PassRole` כדי לתת אותו.
> - event sources של **polling** משתמשים ב־execution role כדי לקרוא מה־stream או התור.
> - **אנלוגיה:** trust policy = מי מורשה להשתמש בכרטיס, IAM policy = לאן הכרטיס מכניס.

## 40.6 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A new application converts text files to PDF files with a Lambda function. Another application writes the text files to a source S3 bucket, and the function must read them as they arrive. The developer has written an IAM policy that allows access to Amazon S3 and CloudWatch Logs.
>
> How should the developer give the function the correct permissions?
>
> - A. Create a Lambda execution role in IAM, attach the policy to the role, and assign the role to the function
> - B. Create a Lambda execution user in IAM, attach the policy to the user, and assign the user to the function
> - C. Create a Lambda execution role in IAM, attach the policy to the role, and store the role in an environment variable of the function
> - D. Create a Lambda execution user in IAM, attach the policy to the user, and store the user's credentials in environment variables of the function

> [!תשובה]- תשובה
> התשובה: **A**. ה־**execution role** קובע מה הפונקציה רשאית לעשות: מצמידים אליו את ה־policy, ונותנים אותו לפונקציה (ראה [[#40.3 הרשאות גישה: execution role|40.3]]).
> - **B** ו־**D:** לפונקציה לא מצמידים **משתמש**, ופרטי גישה קבועים במשתני סביבה הם סיכון.
> - **C:** את ה־role נותנים לפונקציה בהגדרות שלה, לא דרך משתנה סביבה.
>
> מקור: [שאלות הדוגמה הרשמיות של AWS למבחן DVA-C02](https://d1.awsstatic.com/training-and-certification/docs-dev-associate/AWS-Certified-Developer-Associate_Sample-Questions.pdf), שאלה 5 (בניסוח חופשי).
