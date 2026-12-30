فرصة عمل - خطوات التشغيل

الملفات:
- index.html  صفحة الباحثين عن عمل
- admin.html  صفحتك انت (نشر الإعلانات واستلام الطلبات)

للتجربة: ارفع الملفات كما هي، يشتغل بوضع التجربة (البيانات على جهازك فقط).

للتشغيل الحقيقي:
1) console.firebase.google.com ← مشروع جديد (الخطة المجانية Spark).
2) Firestore Database ← Create database (production mode).
3) Firestore ← Rules: امسح الموجود والصق محتوى firestore.rules ثم Publish.
4) Authentication ← Sign-in method ← فعّل Email/Password، ثم Users ← Add user (إيميلك وكلمة سر). انسخ User UID.
5) Firestore ← Data ← Start collection اسمها admins، و Document ID = الـUID، وأضف حقل name = admin.
6) Project settings ← Your apps ← Web (</>) وانسخ الإعدادات إلى firebase-config.js.
7) GitHub: مستودع جديد، ارفع كل الملفات، ثم Settings ← Pages ← Deploy from branch (main).
8) Authentication ← Settings ← Authorized domains: أضف اسمك.github.io
