---
publish: true
url: ec2/37-lifecycle-and-monitoring
description: המצבים שבהם EC2 instance עובר, מה קורה לכתובות ה-IP כשעוצרים ומפעילים, מתי צריך Elastic IP, איך מנטרים instances עם CloudWatch, והדגמה של שרת web בפייתון על EC2.
---
# חלק 37: מחזור החיים, Elastic IP וניטור

אחרי שהקמנו instance ([[י - מחשוב עם EC2/36 - הקמת EC2 instance|פרק 36]]), הפרק הזה מסביר **מה קורה לו לאורך חייו**. הפרק עונה על ארבע שאלות:

- באילו מצבים instance עובר, ומה אפשר לעשות בכל אחד? ([[#37.1 מחזור החיים של instance|37.1]])
- מה קורה לכתובת ה־IP כשעוצרים ומפעילים, ומתי צריך Elastic IP? ([[#37.2 כתובות IP ו־Elastic IP|37.2]])
- איך מנטרים instances? ([[#37.3 ניטור עם CloudWatch|37.3]])
- ואיך זה נראה בפועל? ([[#37.4 הדגמה: שרת web בפייתון|37.4]])

## 37.1 מחזור החיים של instance

![[deck8-slide29.png|מחזור החיים של EC2 instance: מ־AMI עם Launch למצב pending ואז running. מ־running אפשר Reboot (rebooting וחזרה ל־running), Stop או Stop-Hibernate (stopping ואז stopped, ומשם Start חזרה ל־pending), או Terminate (shutting-down ואז terminated). עצירה אפשרית רק ב־instances שמגובים ב־EBS]]

המצבים, לפי הסדר:

| מצב | מה קורה |
| --- | --- |
| **pending** | ה־instance **עולה** אחרי Launch מ־AMI, או אחרי Start ממצב stopped |
| **running** | ה־instance **רץ** |
| **rebooting** | אחרי **Reboot**. בסוף חוזר ל־running |
| **stopping** → **stopped** | אחרי **Stop** או **Stop-Hibernate**. מ־stopped אפשר **Start** (חזרה ל־pending) או **Terminate** |
| **shutting-down** → **terminated** | אחרי **Terminate**. זה הסוף: ה־instance נמחק |

> [!חשוב] רק instances שמגובים ב־EBS אפשר לעצור
> המצבים stopping ו־stopped קיימים **רק ב־instances שמגובים ב־Amazon EBS**. זה מתאים למה שראינו באחסון: ב־**instance store** הנתונים נמחקים כשה־instance נעצר ([[י - מחשוב עם EC2/36 - הקמת EC2 instance#36.6 אחסון|36.6]]).

## 37.2 כתובות IP ו־Elastic IP

מה קורה לכתובות כשעושים reboot, ומה כשעוצרים ומפעילים:

| פעולה | כתובת IPv4 ציבורית ו־DNS חיצוני | כתובת IPv4 פרטית ו־DNS פנימי |
| --- | --- | --- |
| **Reboot** | **לא משתנות** | **לא משתנות** |
| **Stop ואז Start** | **משתנות** | לא משתנות |

> [!מלכודת] הכתובת הציבורית משתנה אחרי עצירה
> אחרי Stop ו־Start ה־instance מקבל **כתובת ציבורית חדשה**. כל מי שהשתמש בכתובת הישנה (משתמשים, קוד שמחובר אליה) יפסיק להגיע אליו.

**הפתרון:** אם צריך כתובת IP ציבורית **קבועה**, מצמידים ל־instance **Elastic IP address**.

> [!הגדרה] Elastic IP address
> כתובת IP ציבורית **קבועה**:
> - אפשר להצמיד אותה ל־instances **ב־Region**, לפי הצורך.
> - היא **נשארת מוקצית לחשבון** שלכם **עד שתבחרו לשחרר אותה**.

## 37.3 ניטור עם CloudWatch

מנטרים EC2 instances עם **Amazon CloudWatch**, שנותן:

- **מדדים כמעט בזמן אמת**.
- **גרפים** שאפשר לראות בלשונית **Monitoring** בקונסולה של EC2.
- **15 חודשים** של נתונים היסטוריים.

שתי רמות ניטור:

| | Basic monitoring | Detailed monitoring |
| --- | --- | --- |
| **מחיר** | **ברירת המחדל, בלי עלות נוספת** | **תעריף חודשי קבוע** לשבעה מדדים שנבחרו מראש |
| **תדירות** | נתונים נשלחים ל־CloudWatch **כל 5 דקות** | נתונים נשלחים **כל דקה** |

## 37.4 הדגמה: שרת web בפייתון

ההדגמה מהשיעור מריצה שרת web פשוט על instance (ובמעבדה עושים את אותו דבר, צעד אחר צעד).

**1. יוצרים דף HTML** בעורך `nano`:

```bash
nano index.html
```

ומדביקים:

```html
<html> <body> <h1>Hello from AWS EC2</h1> <p>This page is
served from a cloud virtual machine.</p> </body> </html>
```

שומרים ב־**CTRL + O** ואז **ENTER**, ויוצאים ב־**CTRL + X**.

**2. מריצים שרת web של פייתון** על פורט 8080:

```bash
python3 -m http.server 8080
```

**3. פותחים את הפורט ב־security group:** מוסיפים חוק מסוג **Custom TCP**, פורט **8080**, מקור **Anywhere** (`0.0.0.0/0`). בלי החוק, ה־security group חוסם את הבקשות ([[י - מחשוב עם EC2/36 - הקמת EC2 instance#36.8 Security group|36.8]]).

**4. פותחים את האתר** בדפדפן, עם ה־DNS הציבורי של ה־instance והפורט, למשל:

```
http://ec2-3-88-156-252.compute-1.amazonaws.com:8080/
```

> [!אמלק] אמל"ק
> - **מחזור החיים:** ‏Launch → **pending** → **running**. משם **Reboot** (rebooting וחזרה), **Stop/Hibernate** (stopping → **stopped**, ו־Start חזרה ל־pending), או **Terminate** (shutting-down → **terminated**).
> - **רק instances שמגובים ב־EBS** אפשר לעצור.
> - **Reboot** לא משנה כתובות. **Stop ו־Start** משנים את **הכתובת הציבורית וה־DNS החיצוני** (הפרטיים נשארים).
> - צריך כתובת ציבורית קבועה? **Elastic IP**: מוצמדת ל־instances ב־Region, ונשארת בחשבון עד ששחררים אותה.
> - **CloudWatch** מנטר instances: מדדים כמעט בזמן אמת, גרפים בלשונית Monitoring, ‏15 חודשים של היסטוריה. **Basic** = חינם, כל 5 דקות. **Detailed** = בתשלום, כל דקה.
> - **ההדגמה:** ‏`index.html` ב־nano, ‏`python3 -m http.server 8080`, חוק ל־8080 ב־security group, ופותחים `http://<DNS ציבורי>:8080/`.

## 37.5 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A company wants to monitor the CPU usage of its Amazon EC2 resources. Which AWS service should it use?
>
> - A. AWS CloudTrail
> - B. Amazon CloudWatch
> - C. AWS Cost and Usage Report
> - D. Amazon Simple Notification Service (Amazon SNS)

> [!תשובה]- תשובה
> התשובה: **B**. ‏**CloudWatch** מנטר EC2 instances, עם מדדים כמעט בזמן אמת וגרפים בלשונית Monitoring (ראה [[#37.3 ניטור עם CloudWatch|37.3]]).
> - **A:** ‏CloudTrail רושם **מי עשה מה** (קריאות API), לא מדדי ביצועים.
> - **C** ו־**D:** לא נכון.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain3.json), שאלה q704 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> You run several On-Demand EC2 instances for your development environment. What is the best way to reduce charges when these instances are not in use?
>
> - A. Delete all EBS volumes attached to the instances
> - B. You cannot reduce charges for On-Demand instances
> - C. Terminate the instances
> - D. Stop the instances

> [!תשובה]- תשובה
> התשובה: **D**. instance שמגובה ב־EBS אפשר **לעצור**, ואחר כך להפעיל שוב, והנתונים נשמרים (ראה [[#37.1 מחזור החיים של instance|37.1]]). זה גם אחד מעמודי האופטימיזציה של עלויות ([[י - מחשוב עם EC2/38 - מודלי תמחור ואופטימיזציה של עלויות#38.4 העמוד השני: הגדלת האלסטיות|38.4]]).
> - **C:** ‏terminate מוחק את ה־instance לגמרי, ואי אפשר להחזיר אותו.
> - **A:** מוחק את הנתונים.
> - **B:** לא נכון.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן Cloud Practitioner (CLF-C02)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/clf-c02/domain4.json), שאלה q413 (בניסוח חופשי).
