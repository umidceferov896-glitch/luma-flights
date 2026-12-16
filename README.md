# Luma Flights · Başlamaq üçün

## Kodu harada dəyişmək olar?

ZIP-i tam çıxar. VS Code-da **File → Open Folder** seç və içində package.json olan Luma qovluğunu aç. Koda baxmaq və onu redaktə etmək üçün əlavə proqram paketləri quraşdırmağa ehtiyac yoxdur.

| Fayl | Nəyi dəyişir |
| --- | --- |
| public/landing.js | Ana səhifə, menyu və uçuş axtarış forması |
| public/main.js | Bilet pəncərəsi, qeydiyyat, profil, əlaqə və admin paneli |
| public/style.css | Rənglər, ölçülər və mobil görünüş |
| public/media | Şəkillər, video və şrift |
| public/ticket.js | PDF bilet |
| server/core.ts | Hesablar, səlahiyyətlər və bron qaydaları |
| server/schedule.ts | Hava limanları, cədvəl və qiymətlər |
| app və prisma | Next.js səhifələri, API və PostgreSQL sxemi |

## Kompüterdə necə yoxlamaq olar?

1. Windows-da Node.js 24 və ya daha yeni versiya quraşdırılıbsa, Luma.cmd faylını aç. Lokal demo http://127.0.0.1:3287 ünvanında işləyir. macOS və Linux-da layihə qovluğunda npm run demo əmrindən istifadə et.
2. Faylı dəyişib yadda saxla və səhifəni yenilə. Server kodunu dəyişmisənsə, terminalda Ctrl+C basıb proqramı yenidən aç.
3. Tam Next.js və PostgreSQL mühiti üçün Windows-da Docker Desktop və Node.js lazımdır. Luma-Next.cmd faylını aç. İlk dəfə paketləri yükləmək üçün internet lazımdır. Sayt http://localhost:3000 ünvanında açılır.
4. Avtomatik testlər üçün layihənin terminalında npm test yaz.

Lokal demo ayrıca baza yaradır. Real istifadəçi qeydləri və gizli açarlar arxivdə yoxdur. Google girişi canlı saytda aktivdir. Lokal Next.js versiyasında bu giriş üçün ayrıca OAuth ayarları lazımdır. Lokal dəyişikliklər Vercel-dəki sayta avtomatik keçmir.

# Luma • uçuş axtarışı və bron

Luma tədris demosudur. Real kart məlumatı daxil edilmir. PDF səyahət sənədi deyil. Hər sərnişin üçün uydurma ad və soyad yaz.

## Canlı sayt

**Canlı saytda Google girişi aktivdir.** Vercel-ə giriş üçün gələn kod yalnız saytın yenilənməsini təsdiqləyir. Luma hesabının e-poçtunu təsdiqləmir. Yeni versiyada serverdə Google üçün lazımi ayarlar yoxdursa, giriş və qeydiyyat səhifələrində həmin düymə görünmür. Şifrə bərpası da yalnız poçt xidməti qoşulanda göstərilir.

Google girişini yoxlayarkən əvvəlcə `/#admin` səhifəsini açın. Giriş tamamlananda həmin səhifəyə qayıtmalısınız. Adi istifadəçi idarəetmə panelinə daxil ola bilməməlidir. Giriş yarımçıq qalanda Luma xəta bildirişi ilə giriş formasını açır.

**[luma-flights.vercel.app](https://luma-flights.vercel.app)** — Vercel-də Next.js və Frankfurt bölgəsində Neon PostgreSQL. Saytın açılması üçün lokal serverə ehtiyac yoxdur. Test ödənişinə görə pul tutulmur.

[Layihə paneli](https://vercel.com/luma-531b/luma-flights) · [Neon bazası](https://console.neon.tech/app/projects/sweet-darkness-25016440/branches/br-aged-rice-bhpicate)

## Lokal demo

Windows-da ZIP faylını tam çıxar və **Luma.cmd** faylını iki dəfə kliklə. Terminal pəncərəsi açıq qalmalıdır. Node.js 24 və ya daha yeni versiya lazımdır. Bu versiya əlavə paket endirmədən işləyir.

Alternativ olaraq layihə qovluğunda bu əmri icra et.

```powershell
npm.cmd run demo
```

[Demo səhifəsini aç](http://127.0.0.1:3287/). Serveri dayandırmaq üçün terminalda Ctrl+C bas.

## İki iş rejimi

| İmkan | Lokal demo | Next.js tətbiqi |
| --- | --- | --- |
| Əmr | npm run demo | npm run local |
| Ünvan | http://127.0.0.1:3287 | http://localhost:3000 |
| Baza | Node SQLite, .data/demo.sqlite | Prisma ilə lokal PostgreSQL və ya Vercel-də Neon |
| İnterfeys | Eyni lokal CSS, JS, SVG, WebP və WebM | Next.js App Router, Tailwind və eyni interfeys |
| Animasiya | requestAnimationFrame | GSAP ScrollTrigger |
| Hesab | E-poçt və şifrə | E-poçt və şifrə, əlavə olaraq Auth.js ilə Google, Gmail ilə bərpa |

Canlı saytda e-poçt və şifrə ilə qeydiyyat, axtarış, yer seçimi, sınaq ödənişi, saxlanmış bronun yenidən açılması, PDF endirmə və ləğv yoxlanıb. Vercel-in Production mühitində admin ünvanı təyin olunub. Google OAuth aktivdir. Gmail SMTP qoşulmayıb. Admin hüququ üçün e-poçt ünvanı təsdiqlənməlidir. Lokal demo SQLite bazasından istifadə edir. Hesablar mühitlər arasında sinxronlaşmır.

## İlk bron

1. İstiqaməti, gediş tarixini, lazım gələrsə dönüş tarixini və 1–6 sərnişin seç.
2. Axtar düyməsini bas. Qiymətə, müddətə və saata görə sıralaya, saat aralığını və qiymət həddini seçə bilərsən.
3. Sınaq bronu üçün “Demo bron” düyməsi ilə reysləri və yerləri seç. “Satın al” pəncərəsində yalnız demo kart seçilir. Təsdiq passivdir.
4. Hesabın yoxdursa, qeydiyyatdan keç. Şifrə ən az 10 simvol olmalıdır. İlk sınaq üçün başqa xidmətlərdə istifadə etdiyin şifrəni yazma.
5. Uydurma sərnişin adlarını daxil et və test ödənişini təsdiqlə. Heç bir ödəniş sisteminə sorğu göndərilmir.
6. E-bileti endir. Hər sərnişin və uçuş üçün ayrıca PDF səhifəsi yaradılır. İlk uçuşadək “Bronlarım” bölməsindən bütün bronu ləğv edə bilərsən.

## Lokal PostgreSQL və Next.js

1. [Node.js](https://nodejs.org/) 24 LTS və [Docker Desktop](https://www.docker.com/products/docker-desktop/) olmalıdır. Docker Desktop-u aç, mühərrikin hazır olmasını gözlə.
2. Layihənin əsas qovluğunda PowerShell aç və `npm.cmd run local` yaz. İlk açılışda internet lazımdır.
3. Əmr çatışmayan lokal konfiqurasiyanı yaradır, PostgreSQL 17-ni yalnız 127.0.0.1:5433 ünvanında başladır, paketləri quraşdırır, Prisma miqrasiyasını tətbiq edir və Next.js-i açır.
4. [Next.js səhifəsinə keç](http://localhost:3000). Brauzer ünvanı NEXTAUTH_URL ilə eyni olmalıdır. Sonrakı açılışlarda baza işləyirsə `npm.cmd run dev` kifayətdir.
5. Bitirdikdə Ctrl+C, sonra `docker compose stop` yaz. Baza .data/pg qovluğunda qalır.

Mərhələləri ayrıca icra etmək üçün aşağıdakı əmrlərdən istifadə et.

```powershell
npm.cmd run setup
docker compose up -d --wait
npm.cmd install
npm.cmd run db:deploy
npm.cmd run check
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

## Admin hesabı

1. `.env` faylında ADMIN_EMAIL sətrinə adminin e-poçtunu yaz. Dəyişiklikdən sonra serveri yenidən başlat.
2. Lokal SQLite demosunda həmin ünvanla özün qeydiyyatdan keç. Yalnız öz hesabını yaratdığını yoxladıqdan sonra yeni terminalda `npm.cmd run admin:demo` icra et və səhifəni yenilə. Bu əmr yalnız lokal SQLite bazasına aiddir.
3. Next.js-də həmin e-poçtla Google-a daxil ol və ya Gmail SMTP ilə şifrə bərpasını tamamla. Sadə qeydiyyat avtomatik admin səlahiyyəti vermir.
4. Menyudakı İdarəetmə bölməsində uçuş və hava limanı əlavə et, dəyiş və ya deaktiv et. İstifadəçiləri blokla, bronlara və mesajlara bax. Reysi ləğv etmək ona bağlı bronların bütün hissələrini ləğv edir.

### Rollar və hesablar

[İdarəetmə](https://luma-flights.vercel.app/#admin) → **İstifadəçilər** bölməsində adı və ya e-poçtu axtar. Əsas admin təsdiqlənmiş və bloklanmamış hesabda **Admin et** düyməsinə basır və ünvanı yoxlayıb təsdiqləyir. **Adminliyi götür** hesabı adi istifadəçiyə qaytarır. Bu əməliyyat bronları silmir. Şifrə ilə daxil olmuş istifadəçi rol dəyişəndə yenidən giriş etməlidir. Google sessiyasında rol növbəti server sorğusunda yoxlanır.

- Əsas admini ADMIN_EMAIL təyin edir. Paneldən onun rolunu dəyişmək və ya hesabını bloklamaq olmur. Son 20 rol və bloklama dəyişikliyini yalnız əsas admin görür.
- Digər adminlər statistikaya, bütün bronlara və mesajlara baxa bilir. Onlar uçuşları, hava limanlarını və adi hesabların bloklanmasını idarə edir. Admini bloklamaq üçün əvvəlcə əsas admin onun adminliyini götürməlidir.
- Adi istifadəçi öz adını dəyişə, bronlarını görə, PDF yükləyə və uçuşdan əvvəl öz bronunu ləğv edə bilər.
- Təsdiq üçün Google girişindən istifadə et. Gmail SMTP qoşulubsa, profilində e-poçt təsdiqini seç, məktubdakı birdəfəlik keçidlə şifrə təyin et və yenidən daxil ol. Bu xidmətlər qoşulmayıbsa, təsdiqlənməmiş hesablar idarəetməyə daxil ola bilməz.

### Məlumatlar harada saxlanır?

İctimai versiya Neon PostgreSQL, lokal Next.js isə Docker-də ayrıca PostgreSQL istifadə edir. Prisma vasitəsilə RecordItem cədvəlində user bölməsində ad, e-poçt, rol, təsdiq və bloklama vəziyyəti saxlanılır. Yeni hesablar üçün qeydiyyat tarixi də yazılır. Şifrə ilə qeydiyyatda ayrıca təsadüfi duz və scrypt heşi saxlanılır. Panel şifrəni və heşi göstərmir. Bronlar booking, icazə dəyişiklikləri accessLog bölməsindədir. Lokal SQLite sınağı bunlardan ayrıdır.

## Mövcud saytı yeniləmək

Neon bazası və Vercel layihəsi artıq yaradılıb. Yalnız kodu dəyişmək üçün yeni baza yaratma. Vercel Drop ilə yeniləyərkən “Deploy to an existing project instead” seç və Luma komandasındakı luma-flights layihəsini göstər. Mənbə arxivinə app, server, public, prisma, scripts/build.mjs, package.json, tsconfig.json, vercel.json, next.config.mjs, tailwind.config.mjs və postcss.config.mjs daxil edilməlidir. .env, iş qovluqları və lokal bazaları yükləmə. Google üçün dəqiq istehsal ünvanı https://luma-flights.vercel.app/api/auth/callback/google olmalıdır.

## Yeni, ayrıca mühit qurmaq üçün təlimat

Bu hissədə şəxsi hesabına giriş lazımdır. Açarları çata, Git-ə, ZIP-ə və ya ekran görüntüsünə əlavə etmə. Lokal açarları yalnız .env faylında, onlayn açarları Vercel-in Production dəyişənlərində saxla.

### 1. Neon

1. [Neon panelinə](https://console.neon.tech/) daxil ol. New Project seç, Luma adlı ayrıca boş layihə yarat.
2. Connect düyməsini bas. Pooled bağlantını seç və bağlantı mətnini Vercel-də DATABASE_URL üçün saxla.
3. Pooling-i söndür və birbaşa bağlantını DIRECT_URL üçün götür. Neon-un verdiyi SSL parametrlərini saxla. Lokal .env-dəki ünvanların üzərinə yazma.
4. Vercel-də ilk production build zamanı Prisma boş bazada RecordItem cədvəlini yaradacaq. Mövcud real istifadəçi bazasını qoşma.

### 2. Vercel

1. [Vercel](https://vercel.com/dashboard) hesabına daxil ol. Terminalda `npx vercel login`, sonra layihə qovluğunda `npx vercel link` yaz. Yeni layihə yarat, kök qovluq üçün cari qovluğu seç.
2. Layihənin Settings → Domains bölməsində production domenini yoxla. Settings → Environment Variables bölməsində Production seç.
3. DATABASE_URL, DIRECT_URL, ADMIN_EMAIL və NEXTAUTH_URL əlavə et. NEXTAUTH_URL üçün production domeninin tam HTTPS ünvanını sonunda / olmadan yaz.
4. NEXTAUTH_SECRET üçün unikal və təsadüfi dəyər yarat. Məsələn, PowerShell-də `node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('hex'))" | Set-Clipboard` əmri dəyəri mübadilə buferinə köçürür. Dəyəri yalnız Vercel-də uyğun sahəyə yapışdır. Sonra buferi təmizlə.
5. Next.js framework-ünü seç. Build Command `npm run build` olmalıdır. Terminalda `npx vercel --prod` yaz. Build uğurlu olduqda verilən production ünvanını aç.
6. Settings → Deployment Protection bölməsində production domeninin giriş tələb etmədiyini yoxla. Linki gizli pəncərədə sına. Preview mühitinin qorunmasını dəyişməyə ehtiyac yoxdur.

### 3. Google ilə giriş

1. [Google Cloud Console](https://console.cloud.google.com/) daxilində ayrıca layihə yarat. Google Auth Platform → Branding bölməsində Luma adını, dəstək e-poçtunu və tələb olunan əlaqə məlumatlarını doldur.
2. Audience bölməsində **External** seç. Data Access üçün yalnız əsas giriş məlumatlarından istifadə et. Gmail oxuma icazəsi lazım deyil.
3. Clients → Create Client → Web application seç. Authorized redirect URIs sahəsinə lokal sınaq üçün `http://localhost:3000/api/auth/callback/google` və production üçün öz həqiqi HTTPS domeninin sonuna `/api/auth/callback/google` əlavə edərək yaz.
4. Verilən Client ID və Client Secret dəyərlərini GOOGLE_CLIENT_ID və GOOGLE_CLIENT_SECRET adları ilə saxla. Lokal test üçün .env, onlayn istifadə üçün Vercel Production bölməsini seç.
5. Audience → Publish app seç. Status **In production** olmalıdır. Google əlavə yoxlama tələb edərsə onu tamamla. Sonda test siyahısına daxil edilməmiş ayrıca hesabla girişi sına.

### 4. Gmail SMTP

1. [Google hesabının təhlükəsizlik səhifəsində](https://myaccount.google.com/security) iki mərhələli doğrulamanı aktivləşdir.
2. [App passwords](https://myaccount.google.com/apppasswords) səhifəsində Luma üçün ayrıca tətbiq şifrəsi yarat. Hesab siyasəti buna icazə vermirsə, adi Gmail şifrəsini yazma.
3. SMTP_USER üçün göndərən Gmail ünvanını, SMTP_PASS üçün yaradılan tətbiq şifrəsini boşluqsuz yaz. Hər iki dəyəri lazım olan mühitə əlavə et.
4. Vercel dəyişənlərini yenilədikdən sonra yenidən `npx vercel --prod` icra et. Qeydiyyatlı hesabla şifrə bərpasını yoxla. Link birdəfəlikdir və 20 dəqiqə qüvvədədir.

## Texniki qeydlər

- 36 hava limanı və Bakı tarixinə əsaslanan 90 günlük sürüşən cədvəl var. Hər istiqamət cütü üçün 3 nümunə reys dinamik yaranır. Real reys bazası ilə əlaqə yoxdur. Keçmiş uçuşlar axtarışdan çıxarılır.
- server/core.ts qiymətləri və yerləri yenidən yoxlayır. server/db.ts Prisma serializable tranzaksiyasından istifadə edir. SQLite yazıları növbəyə alınır. Standart reyslər kodda hesablanır, redaktələr, sessiyalar, hesablar və bronlar bazada qalır.
- Şifrələr scrypt və hər hesab üçün ayrıca təsadüfi duzla saxlanır. Giriş cəhdlərinə 15 dəqiqəlik məhdudiyyət qoyulub. Server hər idarəetmə sorğusunda təsdiqi və admin səlahiyyətini yoxlayır. Rol dəyişmək yalnız əsas adminə icazəlidir.
- Lokal hesab üçün HttpOnly sessiyası, Google üçün Auth.js istifadə olunur. Əlaqə forması mesajları admin panelinə yazır. Gmail yalnız şifrə bərpasına xidmət edir.
- `npm.cmd test` əlavə paketlərsiz işləyir. İstehsaldan əvvəl `npm.cmd run check` və `npm.cmd run build` yoxlamalarını tamamla. Sadə demo saxlanma modeli və hesab məhdudiyyətləri böyük kommersiya sistemi üçün nəzərdə tutulmayıb.

## Rəsmi təlimatlar

[Neon bağlantısı](https://neon.com/docs/connect/connect-from-any-app) · [Vercel CLI](https://vercel.com/docs/cli/deploy) · [Vercel dəyişənləri](https://vercel.com/docs/environment-variables/managing-environment-variables) · [Vercel giriş qoruması](https://vercel.com/docs/deployments/deployment-protection) · [Google auditoriyası](https://support.google.com/cloud/answer/15549945) · [Google giriş ünvanları](https://next-auth.js.org/providers/google) · [Gmail tətbiq şifrəsi](https://support.google.com/accounts/answer/185833)

