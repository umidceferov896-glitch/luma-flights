# Luma • 14 dekabr 2026

## 15 dekabr 2026 · Cari vəziyyət

Yeni qeydiyyat və demo kart yeniləməsi lokal sınaqdan keçdi. Ad, soyad, telefon nömrəsi və doğum tarixi həm brauzerdə, həm də serverdə məcburidir. İlk Google girişi zamanı profil tamamlanır. Əvvəldən mövcud hesablar saxlanılır. “Satın al” pəncərəsində şəxsi məlumat istənmir. İstifadəçi iki demo kartdan birini seçir. Server yalnız əvvəlcədən müəyyən edilmiş variantın adını qəbul edir. Admin panelində telefon, doğum tarixi və son seçilmiş demo kartın son dörd rəqəmi görünür. CVV, kart nömrəsi və bitmə tarixi serverə göndərilmir. “Təsdiq et” passivdir.

13 test və serverin TypeScript yoxlaması keçdi. [Vercel Production](https://vercel.com/luma-531b/luma-flights/CFAp32KGWQhJSEAizQ4gP1PYJqT8) Ready statusundadır. Canlı saytda qeydiyyatın 6 məcburi sahəsi, yalnız demo kart seçimi olan alış pəncərəsi, passiv təsdiq və adi istifadəçiyə admin girişinin rədd edilməsi yoxlanıldı. Lokal testdə həm qeydiyyat və kart seçiminin saxlanması, həm də ayrıca sınaq admini ilə bütün yeni sahələrin siyahıda görünməsi təsdiqləndi. Canlı admin sessiyası ilə yeni siyahıya baxılmayıb.

## Əvvəlki yayım və iş qovluğu

Bu nüsxə son yayımın mənbə kodunu və lokal işəsalma fayllarını ehtiva edir.

Google OAuth Production rejimindədir. Vercel-də GOOGLE_CLIENT_ID və GOOGLE_CLIENT_SECRET qorunan dəyişənlərdir. [Əvvəlki uğurlu yayım](https://vercel.com/luma-531b/luma-flights/7Lw5wfXzuHWgi5Gu4bcg18KAQnEE) üzərində əsas admin, təsdiqlənmiş e-poçt, çıxış və yenidən giriş yoxlanıb. SMTP sonraya saxlanıb.

Uçuş nəticələrində “Satın al” pəncərəsi açılır. Sərnişin adları, soyadları, telefon və e-poçt yalnız pəncərədə qalır. Təsdiq düyməsi passivdir. Gediş-dönüşdə əvvəlcə ən ucuz uyğun dönüş reysi göstərilir, seçim dəyişəndə yekun qiymət yenilənir. Əvvəlki axın “Demo bron” düyməsində saxlanılıb. Əlaqə bölməsində Facebook, Instagram, tel keçidi və passiv WhatsApp loqosu var.

11 avtomatik test keçdi. İstifadəçi Vercel təsdiqini tamamladı. [Yeni yayım](https://vercel.com/luma-531b/luma-flights/AQt3H2m7iDtyMujGcx9Pa6PUCndC) Ready statusundadır və luma-flights.vercel.app domenində işləyir. Lokal və canlı brauzerdə bir istiqamət, iki sərnişin üçün gediş-dönüş, qiymət dəyişikliyi, oturacaq xəritəsi, əlaqə keçidlərinin ünvanları və passiv düymələr yoxlanıb. İki nəfərlik Bakı–İstanbul axtarışında dönüş seçimi dəyişəndə cəm 778 ₼-dən 812 ₼-ə dəyişdi. Heç bir bron yaradılmadı, zəng edilmədi və mesaj göndərilmədi.

## 15 dekabr 2026 · Google girişi üzrə yoxlama

Google girişi canlıda aktiv deyil. Vercel Production mühitində Google OAuth açarları və SMTP ayarları yoxdur. Google Cloud ilk istifadə zamanı şərtlərin qəbulunu tələb etdi. Şərtlər qəbul edilmədi. Neon-un yalnız sınaq üçün nəzərdə tutulan ortaq açarları istifadə olunmadı.

Auth.js və giriş forması artıq eyni server ayarına əsaslanır. Qoşulmamış giriş üsulları gizlədilir. Google profilinin təsdiqi yoxlanır. Uğursuz giriş Luma formasına qayıdır. Girişdən sonra admin səhifəsinə və ya bron addımına qayıtmaq üçün kod yeniləndi. TypeScript və 11 test keçdi. Lokal brauzerdə admin bildirişi və uğursuz girişdən geri dönüş yoxlandı. Google ilə real giriş və təsdiqli admin sessiyası hələ yoxlanmayıb.

Yeniləmə paketi hazırlandı. Vercel luma-flights layihəsinin yenilənməsi üçün yenidən hesab təsdiqi istədi. Yayımın tamamlandığını yoxlamaq, sonra Google müştəri məlumatları mövcud olduqda real girişlə sınaq aparmaq qalır.

## 15 dekabr 2026 · Vercel önizləməsi

Son [Production yayımı](https://vercel.com/luma-531b/luma-flights/7M1RnRv19mvuxVvnwiiafjCYNygW) Ready statusundadır. İctimai ünvan https://luma-flights.vercel.app olaraq qalır. Əvvəlki versiyada önizləmə domenində “Serverlə əlaqə alınmadı” xətası təkrarlandı. API indi əsas ünvana və yalnız VERCEL_URL ilə uyğun gələn eyni yayımın sorğularına icazə verir. Şifrə bərpa məktubları əsas ünvandan istifadə edir. Həqiqi bağlantı xətaları üçün yenidən cəhd düyməsi əlavə edildi.

Ana səhifənin ilkin görünüşü serverdə və brauzerdə eyni public/landing.js faylı ilə hazırlanır. Hesab məlumatı ilkin HTML-ə daxil edilmir. Yeddi test keçdi. Son Vercel kartında təyyarə və axtarış forması göründü. Son ictimai versiyada Bakı–İstanbul axtarışından üç reys alındı. Yayım arxivi work/luma-home.zip faylıdır.

## 15 dekabr 2026 · İdarəetmə

Əsas admin ADMIN_EMAIL ilə seçilir. Yalnız həmin təsdiqlənmiş hesab digər təsdiqlənmiş aktiv hesablara adminlik verə və geri ala bilər. Rol filtri, axtarış, təsdiq pəncərəsi, qeydiyyat tarixi və son 20 dəyişiklik əlavə edilib. TypeScript və 4 avtomatik sınaq keçib. Ayrı lokal bazada adminlik vermək, geri almaq, bloklamaq, blokdan çıxarmaq və tarixçə brauzerdə yoxlanıb. Lokal Next.js icazəsiz rol sorğusunu 403 ilə rədd etdi. Canlı bazada rol dəyişdirilmədi.

İstifadəçi Vercel təsdiqini tamamladı. Admin dəyişiklikləri yayımlandı. Google OAuth və ya Gmail SMTP ilə admin ünvanının təsdiqi ayrıca lazımdır.

## Haradan davam etməli

Canlı sayt https://luma-flights.vercel.app ünvanında işləyir. Əsas qovluq Luma Lokal Next.js və PostgreSQL işləyir. Windows-da Luma-Next.cmd faylını aç. Server hazır olanda http://localhost:3000 avtomatik açılır. Alternativ SQLite demosu üçün npm.cmd run demo işlət. Qalan işlər Google OAuth, Gmail SMTP və təsdiqlənmiş admin girişidir.

## Mərhələlər

1. **İnfrastruktur qismən hazırdır.** Next.js, TypeScript, Tailwind, Prisma sxemi, PostgreSQL miqrasiyası, Docker Compose və .env.example yazılıb. Node 26.13, npm 11.20, Chrome 158 mövcuddur. npm install EACCES ilə bloklandı, keşdə lazımi paketlər yoxdur. Docker Desktop başlama vaxtını keçdi. Prisma quraşdırılmadığı üçün production build baş tutmadı. Əlavə asılılıqsız Node və SQLite demo serveri quruldu.
2. **Dizayn.** Orijinal Luma loqosu, lokal WebP hero və dörd şəhər, SVG ikonlar, lokal Roboto Mono, açıq və tünd mövzular. Chrome sınağında mobil kadr və Azərbaycan tarix formatı düzəldildi.
3. **Animasiya.** Lokal WebM arxa planı və SVG təyyarəsinin geriyə də işləyən scroll hərəkəti Chrome-da yoxlanıb. GSAP ScrollTrigger Next.js-də qoşulub. GSAP Vercel-də qurulmuş Next.js paketinə daxil edildi.
4. **Axtarış.** 36 hava limanı, 90 günlük dinamik cədvəl, 3 reys, hər reysdə 120 yer, saat və qiymət filtrləri, sıralama. Chrome-da saat filtri, şəhər axtarışı, tək və iki istiqamət sınaqdan keçib.
5. **Bron.** 2 nəfər və 2 istiqamət üzrə 4 yer seçildi. Test ödənişi, 4 səhifəli PDF endirilməsi, PDF strukturunun və ilk səhifəsinin yoxlanması, ləğv və çıxış tamamlandı.
6. **Hesab.** Şifrə heşi, sessiya, profil, 15 dəqiqəlik limit və birdəfəlik bərpa tokeni. SMTP ilə real e-poçt və Google OAuth hesabları hələ qoşulmayıb.
7. **Admin.** Ayrı test bazasında icazəsiz sorğu 403 qaytardı. Təsdiqlənmiş adminlə statistika, mesaj, hava limanı və uçuş redaktəsi, istifadəçi siyahısı yoxlandı. Uçuş formasının id konflikti düzəldildi.
8. **Yoxlama.** AZ, EN, RU, 320–1600 px arası 8 en, gecə rejimi, məlumat səhifələri və 404 yoxlandı. RU yazısı qısaldıldı. npm test ilə 3 qrup keçdi. 90 gün, rol, parol yenilənməsi, qiymətə müdaxilənin rəddi, oturacaq toqquşması və bronun sahiblik yoxlaması əhatə olunub.
9. **Yayımlandı.** [Luma](https://luma-flights.vercel.app) Vercel Hobby planındadır. [Yayım](https://vercel.com/luma-531b/luma-flights/Epcxn61TQtFXynSBemPmQqTz5Z4E) Ready statusundadır. Frankfurt bölgəsində [Neon Luma production](https://console.neon.tech/app/projects/sweet-darkness-25016440/branches/br-aged-rice-bhpicate) bazası PostgreSQL 18.7 ilə işləyir. Yeni layihə yaratma. Vercel Drop ilə Next.js uğurla quruldu. DATABASE_URL, DIRECT_URL, NEXTAUTH_URL, NEXTAUTH_SECRET və ADMIN_EMAIL yalnız Production mühitinə əlavə olundu. Lokal .env ayrıca admin ünvanı və lokal bağlantı ilə konfiqurasiya edilib. Canlı saytda ayrıca uydurma hesabla Bakı–İstanbul bronu yaradıldı, səhifəni yenilədikdən sonra bron göründü, PDF endirildi, bron ləğv edildi və hesabdan çıxıldı. Bazada sınaq hesabı və ləğv edilmiş bron qeydi qala bilər.
10. **Növbəti mərhələ.** Google Cloud layihəsində External və In production auditoriyası, https://luma-flights.vercel.app/api/auth/callback/google yönləndirməsi və Gmail SMTP üçün tətbiq şifrəsi lazımdır. Google və SMTP dəyərlərini Production mühitinə məxfi dəyişənlər kimi əlavə et. Sonra yenidən yayımla, təsdiqlənmiş admin girişi və bərpa məktubunu yoxla. Əvvəlki lokal npm xətası Vercel-də qurulmağa mane olmadı.

11. **İlkin lokal cəhd.** Docker Desktop işə düşdü və Engine running statusu göründü. Bu sessiyada Docker API-yə giriş rədd edildi. Luma-Next.cmd artıq əvvəlcədən ping tələb etmir, npm keşinə üstünlük verir və Next.js cavab verəndə brauzeri açmaq üçün yenilənib. Lokal baza ünvanlarının yoxlaması keçdi. npm install registry.npmjs.org üçün EACCES qaytardı. Lokal PostgreSQL, Next.js və brauzerin avtomatik açılması hələ sınaqdan keçməyib. Növbəti addım Windows-da layihə qovluğundakı Luma-Next.cmd faylını birbaşa açmaqdır. SQLite demosu http://127.0.0.1:3287 ünvanında işlədi, brauzerdə Bakı–İstanbul axtarışı 3 uçuş göstərdi.

12. **Lokal quraşdırma tamamlandı.** Windows-da Luma-Next.cmd işə salındı. npm install uğurla başa çatdı, Next.js 15.5.29 və Prisma 6.19.2 quraşdırıldı. TypeScript yoxlaması və 3 test keçdi. Docker-də PostgreSQL 17.12 işləyir. 127.0.0.1:5433 ünvanında luma bazasına 202612140001_luma miqrasiyası tətbiq edildi. Prisma yazma və oxuma sınağından sonra test tranzaksiyası geri qaytarıldı. API init sorğusuna 200 qaytardı. Opera-da http://localhost:3000 avtomatik açıldı. 21 dekabr üçün Bakı–İstanbul axtarışı 187, 204 və 229 ₼ qiymətində 3 reys göstərdi. Ana səhifəyə qayıdıldı. Lokal serveri dayandırmaq üçün terminalda Ctrl+C bas. Yenidən açmaq üçün Luma-Next.cmd faylını işə sal.

Lokal sınaq açarları arxivə daxil edilmir. Açarları yalnız .env və yerləşdirmə mühitinin qorunan dəyişənlərində saxla. Köhnə avia layihəsindən heç bir kod və material götürülməyib.

