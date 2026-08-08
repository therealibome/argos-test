# Professional Test Platform (Test Platformasi)

Professional darajadagi imtihon va bilimni sinovdan o‘tkazish veb-ilovasi. Ushbu platforma O‘zbekiston Respublikasining davlat tili va rasmiy uslubi, qonunchilik hamda informatika va axborot texnologiyalari yo‘nalishlaridagi savollar bazasi asosida to‘liq qurilgan.

## Asosiy Xususiyatlar
- **Dinamik bo‘limlar va savollar soni:** Foydalanuvchi istalgan bo‘limni yoki barcha bo‘limlarni tanlashi hamda savollar sonini (10, 20, 30, 50, 100 yoki BARCHA) belgilashi mumkin.
- **Randomizatsiya:** Har bir test boshlanganda Fisher-Yates algoritmi yordamida savollar va javob variantlari o‘rinlari aralashtiriladi (`correctOptionId` orqali to‘g‘ri javob xavfsiz aniqlanadi).
- **Interfeys va Navigatsiya:** Savollar bo‘ylab erkin sakrash, oldingi/keyingi savolga o‘tish, savollar holati paneli (joriy, javob berilgan, javob berilmagan).
- **Natijalar va tahlil:** Foizli natija, to‘g‘ri/notog‘ri javoblar statistikasi, xatolarni tahlil qilish uchun filtrlash (Barchasi, To‘g‘ri, Noto‘g‘ri, Javobsiz).
- **Lokal Saqlash (LocalStorage):** Sahifa yangilanganda testni davom ettirish imkoniyati, test tarixi (tarix, bo‘lim, to‘g‘ri javoblar foizi) va mavzu sozlamalari.
- **Qorong‘i Rejim (Dark Mode):** Kundungi va tungi rejimlar o‘rtasida qulay o‘tish.
- **Klaviatura Yorliqlari:** `1, 2, 3, 4` (variantlar uchun), `Chap/O‘ng strelkalar` (navigatsiya), `Enter` (keyingi savol).
- **Ma'lumotlar Bazasini Tekshirish:** `validateQuestionDatabase()` funksiyasi konsolda ma'lumotlar butunligini tekshiradi.

## Ishga tushirish
Loyihani ishga tushirish uchun `index.html` faylini istalgan zamonaviy veb-brauzerda ochish kifoya (lokal server orqali ochish tavsiya etiladi, masalan Live Server).