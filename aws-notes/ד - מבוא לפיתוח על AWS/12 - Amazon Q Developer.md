---
publish: true
url: developing-on-aws/12-amazon-q-developer
description: עוזר הקוד מבוסס ה-AI של AWS, איך הוא תומך בכל שלבי מחזור חיי הפיתוח, ודוגמה למימוש פיצ'ר חדש עם /dev.
---
# חלק 12: Amazon Q Developer

## 12.1 מה זה Amazon Q Developer

בכתיבת קוד יש אתגרים. כדי להקל על חלק מהם, AWS הציגה את Amazon Q Developer.

> [!הגדרה] Amazon Q Developer
> **עוזר קוד מבוסס בינה מלאכותית יוצרת** (generative AI-powered coding assistant) למפתחים ולאנשי IT. הוא מייצר קוד ועוזר להבין, לבנות, להרחיב ולתפעל אפליקציות AWS.

מה חשוב לדעת עליו:

- גם מי שאין לו **ניסיון רב** יכול להשתמש בו.
- הוא אומן על שנים של **דוגמאות ותיעוד** איכותיים של AWS, ואפשר לאמן אותו גם על **הקוד והמערכות של החברה** שלכם.
- הוא **מאובטח ופרטי** מעצם התכנון (secure and private by design).

מה הוא יודע לעשות:

- **לשוחח** על קוד.
- להשלים קוד **בתוך השורה** (in-line code completions).
- **לייצר** קוד חדש.
- **לסרוק** את הקוד ולמצוא **פרצות אבטחה** (security vulnerabilities).
- **לשדרג ולשפר** קוד: עדכוני גרסת שפה, דיבוג ואופטימיזציות.

> [!חשוב] גישת no-code
> אפשר **לתאר בשפה טבעית** את האפליקציה שרוצים, ו־Amazon Q Developer יציע את הקוד, כך שלא צריך לכתוב את כל הקוד בעצמכם. זה שימושי במיוחד ל**אפליקציות web פשוטות**, ל**אוטומציה של תהליכים עסקיים**, ול**אבות טיפוס והוכחות היתכנות** (prototypes, proofs of concept).

## 12.2 התמיכה לאורך מחזור חיי הפיתוח (SDLC)

Amazon Q תומך במפתחים בכל השלבים של **מחזור חיי פיתוח התוכנה** (Software Development Lifecycle, SDLC):

| שלב | איך Amazon Q עוזר |
| --- | --- |
| **Plan** | ב־**Console**: שואלים שאלות, מקבלים שיטות עבודה מומלצות והמלצות, עושים אופטימיזציה ל־EC2 instances ולומדים על ה־Well-Architected Framework. ב־**IDE**: עוזר להבין את בסיס הקוד ולהיכנס מהר לפרויקט. מסביר קוד בשיחה |
| **Create** | המלצות קוד **בתוך השורה** ב־IDE או ב־CLI, במגוון שפות. מימוש פיצ'רים חדשים משפה טבעית (הערות או prompts). שואלים שאלות בלי לצאת מה־IDE |
| **Test and secure** | עזרה בכתיבת **בדיקות יחידה** (unit tests), וסריקת הקוד כדי למצוא ולתקן **פרצות אבטחה** מוקדם יותר במחזור הפיתוח |
| **Operate** | פתרון **שגיאות**, למשל ב־AWS Lambda, ‏Amazon EC2 ו־Amazon ECS. ניתוח של חיבוריות ברשת (VPC Reachability Analyzer) וטיפים לדיבוג ואופטימיזציה |
| **Maintain and modernize** | ה־**Amazon Q Developer Agent for code transformation** משדרג פרויקטים לגרסאות שפה עדכניות יותר |

## 12.3 דוגמה: מימוש פיצ'ר חדש עם `/dev`

ב־IDE, Amazon Q Developer יכול לפתח פיצ'רים או לשנות קוד בפרויקט. מסבירים לו מה רוצים, והוא משתמש **בהקשר של הפרויקט הנוכחי** כדי לייצר **תוכנית מימוש** ואת הקוד שמממש אותה. הדוגמה: יצירת RESTful API endpoint לפרויקט Java קיים.

**1–2. שולחים prompt.** בוחרים את האייקון של Amazon Q, ושולחים prompt שמתחיל ב־`/dev`:

```text
/dev Create a RESTful API endpoint to expose the functionality through a web service
```

**3–4. מקבלים תוכנית.** Amazon Q **מנתח את כל הפרויקט** (זה יכול לקחת כמה דקות, לפי גודל הפרויקט) ומציג תוכנית צעד אחר צעד של השינויים בקוד. עוברים עליה, ובסוף בוחרים **Generate code**. זה עוד לא הצעד האחרון: תהיה הזדמנות לבדוק את השינויים לפני שהם נכנסים לקוד.

**5. בודקים את השינויים.** Amazon Q מציע שינויים: עורך קבצים קיימים או יוצר חדשים. הקוד מוצג כעץ, וקבצים שהשתנו או נוספו מופיעים בסוף הנתיב של התיקייה שלהם. ב־**diff view** קוד שנמחק מסומן **באדום** וקוד שנוסף **בירוק**. קובץ חדש (כמו `GreetingResource.java`) מושווה לקובץ ריק, ולכן כל הקוד שלו מוצג כתוספת.

```java
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Application;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;
import javax.servlet.http.HttpServletRequest;

@ApplicationPath("/api")
public class GreetingResource extends Application {

    @GET
    @Path("/greeting")
    @Produces(MediaType.TEXT_PLAIN)
    public String getGreeting(@Context HttpServletRequest request) {
        // Inject the Greeting instance and call getText()
        return "Hello World!";
    }
}
```

**6. מכניסים את הקוד.** בוחרים **Insert code**. אם ההצעה לא טובה, אפשר לבקש ממנו **לייצר מחדש**. אחרי העדכון סוגרים את הסשן.

**7. מריצים בדיקה.** מריצים validation כדי לוודא שהשינויים **לא שברו את ה־build**. בסוף התקנה נקייה הטרמינל מציג **BUILD SUCCESS**, והקוד מוכן ל־commit ולפריסה לסביבת בדיקות.

ובקיצור, זה התהליך: prompt עם `/dev` → תוכנית → Generate code → בדיקת ה־diff → Insert code → בדיקת build.

> [!אמלק] אמל"ק
> - **Amazon Q Developer** הוא עוזר קוד מבוסס **generative AI**, שאומן על דוגמאות ותיעוד של AWS (ואפשר לאמן אותו גם על הקוד שלכם).
> - הוא משוחח על קוד, משלים קוד בשורה, מייצר קוד, **סורק פרצות אבטחה** ומשדרג קוד.
> - **no-code:** מתארים בשפה טבעית והוא מייצר. טוב לאפליקציות פשוטות, לאוטומציה ולאבות טיפוס.
> - **SDLC:** Plan, ‏Create, ‏Test and secure, ‏Operate, ‏Maintain and modernize (עם ה־Agent for code transformation).
> - **`/dev` ב־IDE:** prompt → תוכנית → Generate code → בדיקת diff → Insert code → validation (‏BUILD SUCCESS).

## 12.4 שאלות לתרגול

> [!שאלה|ltr] Question 1
> A development team wants an AI assistant in its IDE that can answer questions about the codebase, explain existing code, and help troubleshoot problems.
>
> Which AWS service meets this requirement?
>
> - A. Amazon Comprehend
> - B. Amazon Q Developer
> - C. Amazon Textract
> - D. Amazon Transcribe

> [!תשובה]- תשובה
> התשובה: **B**. ‏Amazon Q Developer הוא עוזר קוד מבוסס generative AI, ש**משוחח על קוד** (ראה [[#12.1 מה זה Amazon Q Developer|12.1]]). ב־IDE הוא עוזר להבין את בסיס הקוד, מסביר קוד, ועוזר לפתור שגיאות (ראה [[#12.2 התמיכה לאורך מחזור חיי הפיתוח (SDLC)|12.2]]).
> - **A**, **C** ו־**D:** שירותים לניתוח טקסט, מסמכים ואודיו. הם לא עובדים על קוד.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן AI Practitioner (AIF-C01)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/aif-c01/domain1.json), שאלה aif-q357 (בניסוח חופשי).

___

> [!שאלה|ltr] Question 2
> A developer wants to create a test case and documentation for some code with the LEAST effort.
>
> Which solution meets this requirement?
>
> - A. Upload the code to an online coding assistant
> - B. Use Amazon Q Developer in an IDE
> - C. Build an application that uses foundation models
> - D. Research and write the test cases by hand, then add the documentation

> [!תשובה]- תשובה
> התשובה: **B**. ‏Amazon Q Developer עובד **בתוך ה־IDE** ועוזר לכתוב **בדיקות יחידה** (בשלב Test and secure, ראה [[#12.2 התמיכה לאורך מחזור חיי הפיתוח (SDLC)|12.2]]). אין צורך לצאת מסביבת העבודה.
> - **C:** לבנות אפליקציה משלכם זה הרבה יותר עבודה.
> - **D:** עבודה ידנית, ההפך מ"הכי מעט מאמץ".
> - **A:** מוסיף צעדים ידניים, ושולח את הקוד לשירות חיצוני.
>
> מקור: [מאגר השאלות הפתוח של CloudCertPrep למבחן AI Practitioner (AIF-C01)](https://github.com/nastaso/cloudcertprep/blob/main/src/data/aif-c01/domain2.json), שאלה aif-q309 (בניסוח חופשי).
