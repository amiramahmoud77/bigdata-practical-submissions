# Ahmed — Big Data practical (CRUD on Node + Express + MongoDB)

مشروع بسيط لمكتبة كتب: صفحة واحدة تعرض الكتب من MongoDB، وتقدر تضيف وتعدل وتحذف منها.

## المتطلبات

- Node.js
- MongoDB شغال على الجهاز (خدمة MongoDB أو Docker)

## التشغيل على الجهاز

1. افتح الفولدر `ahmed` في التيرمنال.
2. نزّل الحزم:

```
npm install
```

3. اعمل ملف `.env` في نفس الفولدر واكتب فيه:

```
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/ahmed_lab
```

(أو انسخ `.env.example` وغيّر الاسم لـ `.env`)

4. املا الداتا الأولية (7 كتب):

```
npm run seed
```

5. شغّل السيرفر:

```
npm start
```

6. افتح المتصفح على: `http://localhost:3000`

## التشغيل بـ Docker

```
docker compose -p ahmed up --build
```

- الصفحة: `http://localhost:3000`
- مونجو بتشتغل جوه Docker على بورت 27018 من بره (عشان متتعارضش مع MongoDB اللي على الجهاز)
- البيانات محفوظة في volume اسمه `mongo-data`، فمش بتضيع لما تعمل down
- بعد ما الكونتينرات تقوم، املا الداتا مرة واحدة:

```
docker exec -it ahmed-web npm run seed
```

- لإيقاف كل حاجة:

```
docker compose -p ahmed down
```

## التاسكات الأربعة فين في المشروع

| التاسك | الملفات |
| --- | --- |
| التاسك 1: الاتصال بقاعدة البيانات والبيانات الأولية | `config/db.js` و `models/Book.js` و `seed.js` |
| التاسك 2: عرض البيانات في صفحة | `routes/books.js` (GET) و `public/index.html` |
| التاسك 3: إضافة كتاب من فورم | `routes/books.js` (POST) والفورم في `public/index.html` |
| التاسك 4: تعديل وحذف مع معالجة الأخطاء | `routes/books.js` (PATCH و DELETE) و `public/app.js` |

## تنظيم المشروع

| الملف | بيعمل إيه |
| --- | --- |
| `config/db.js` | الاتصال بـ MongoDB |
| `models/Book.js` | شكل بيانات الكتاب |
| `routes/books.js` | GET / POST / PATCH / DELETE |
| `public/` | الصفحة (HTML + CSS + JS) |
| `seed.js` | بيانات البداية |
| `server.js` | تشغيل Express وربط كل حاجة |

## الـ API

| العملية | المسار |
| --- | --- |
| عرض كل الكتب | `GET /api/books` |
| عرض كتاب واحد | `GET /api/books/:id` |
| إضافة كتاب | `POST /api/books` |
| تعديل كتاب | `PATCH /api/books/:id` |
| حذف كتاب | `DELETE /api/books/:id` |

مثال للإضافة:

```
curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d "{\"title\":\"Dune\",\"author\":\"Frank Herbert\",\"genre\":\"Science Fiction\",\"year\":1965,\"copies\":3}"
```

## معالجة الأخطاء

- `400` لو الـ id مش صحيح، أو لو مفيش عنوان أو مؤلف
- `404` لو الكتاب مش موجود
- `500` لو حصل خطأ في السيرفر

## ملاحظات

- اسم الداتابيز `ahmed_lab` مختلف عن أي داتابيز تانية، فـ `npm run seed` بيمسح كتب المشروع ده بس.
- الكود كله من غير كومنتات.
