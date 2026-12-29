# مرسل التنبيهات

ما انشر للحين. لما يوافق صاحب الحساب:

1. من هالمجلد: `npx wrangler d1 create waqti-alerts`، وينحط الرقم اللي يطلع بـ`database_id` داخل `wrangler.jsonc`.
2. `npx wrangler deploy`.
3. العنوان اللي يطلع ينحط بمكانين بنفس الوقت: `PUSH_URL` داخل `js/config.js`، و`connect-src` داخل `index.html`. وبعدها يتغير رقم `V` بـ`sw.js`.

الاختبار: `node tests/worker.mjs`.

كله ضمن المجاني: طلب كل دقيقة، وقاعدة بيانات صغيرة. ما يحتاج بطاقة.
