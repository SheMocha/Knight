# The Black Knight — 60 Bölümlük Orta Çağ Arcade Sistem Dokümantasyonu

Bu doküman, Three.js tabanlı **The Black Knight: Orta Çağ Altın Avı** oyununun 10 Dünya / 60 Bölümlük genişletilebilir mimarisini, korunan temel mekaniklerini, etkileşimli çevre nesnelerini, özel karakterlerini, 6 adet Boss savaşını ve mobil performans stratejilerini belgelemektedir.

---

## 1. Korunan Temel Oynanış Kuralı (Normal Bölümler vs Boss Bölümleri)

- **Normal Bölümler (54 Bölüm):**
  - Şövalye ekranda **sabit yatay konumda** durur; düşmanlar ve çevre objeleri sağ taraftan yaklaşır.
  - **Oyuncu can barı, oyuncu hasar alma sistemi ve serbest platform hareketi YOKTUR.**
  - Tek parmakla **basılı tut (şarj et) / bırak (vur)** mekaniği, birbirinden tamamen bağımsız **Skor** ve **Altın** ekonomisi, **Kombo Sistemi**, **Bonuslar**, **Cadı Domuz Laneti** ve **Düşük Güçte Fırlayan Objeler** aynen korunmuştur.
- **Özel Boss Bölümleri (Yalnızca 10, 20, 30, 40, 50 ve 60. Bölümler):**
  - Yalnızca bu 6 bölümde özel **Boss Arenası** açılır ve **serbest yatay hareket** aktif olur.
  - Mobilde sol altta çoklu dokunuş destekli **Sanal Joystick**, sağ altta dairesel şarj halkalı büyük **SALDIR** butonu görünür (masaüstünde `A/D` veya `←/→` + `Space`/`Enter`).
  - Üstte büyük **Boss HP Barı**, faz göstergesi (`FAZ X/Y`) ve saldırı uyarı bandı yer alır. Boss saldırıları ölümcül olmayan itme/sersemleme verir; oyuncunun can barı yoktur.

---

## 2. 10 Dünya · 60 Bölümlük Modüler Veri Mimarisi

`src/game/worlds.ts` ve `src/game/levels.ts` veri-odaklı (data-driven) şekilde yapılandırılmıştır. Her dünyada **6 benzersiz bölüm** (`bgVariant` 0–5, farklı ışık tonu, düşman/obje havuzu, dalga deseni ve özel bölüm olayı) bulunur:

| Dünya | Adı | Bölümler | Özel Boss |
| :--- | :--- | :--- | :--- |
| **I** | Orta Çağ Köyü (`village`) | 1 – 6 | — |
| **II** | Orta Çağ Pazarı (`market`) | 7 – 12 | **Bölüm 10:** Pazar Baronu (2 Faz) |
| **III** | Karanlık Orman (`forest`) | 13 – 18 | — |
| **IV** | Kale Kasabası (`castle`) | 19 – 24 | **Bölüm 20:** Demir Kale Komutanı (2 Faz) |
| **V** | Kralın Hazinesi (`throne`) | 25 – 30 | **Bölüm 30:** Altın Kraliyet Golemi (2 Faz) |
| **VI** | Buz Krallığı (`ice`) | 31 – 36 | — |
| **VII** | Çöl Krallığı (`desert`) | 37 – 42 | **Bölüm 40:** Çöl Firavunu (2 Faz) |
| **VIII** | Korsan Limanı (`pirate`) | 43 – 48 | — |
| **IX** | Lanetli Mezarlık (`graveyard`) | 49 – 54 | **Bölüm 50:** Lanetli Mezarlık Lordu (2 Faz) |
| **X** | Ejderha Kalesi (`dragon`) | 55 – 60 | **Bölüm 60:** Kadim Kızıl Ejderha Lordu (3 Faz Final!) |

**Bölüm İlerleme Menüsü (`ChaptersModal.tsx`):**
- Tamamlanan bölümler uzun listeler halinde kalabalık oluşturmaz.
- 10 Dünyalık kompakt ilerleme haritası, aktif dünyanın 6 bölüm düğümü, büyük aktif bölüm kartı ve hemen altında sıradaki kilitli bölüm önizlemesi gösterilir.

---

## 3. Parçalanabilir Çevre ve 13 Gerçek Etkileşimli Nesne

`src/game/BreakableCatalog.ts` içinde 48+ tematik kırılabilir nesne (önbelleğe alınmış prosedürel 256×256 sprite + fiziksel parçalanma havuzu) ve **13 özel etkileşimli nesne** bulunur:

1. **`tnt_crate` (TNT Sandığı):** Patlayarak etraftaki düşmanları ve yakındaki TNT/objeleri zincirleme havaya uçurur.
2. **`balloon` (Uçan Balon):** Patlama sesi ve konfeti/kıvılcımlarla sürpriz altın + skor saçar.
3. **`golden_statue` (Altın Heykel):** Dayanıklı 3 vuruşluk heykel; her vuruşta sikke döker, 3. vuruşta dev hazine patlaması yapar.
4. **`magic_chest` (Büyülü Sandık):** Kırıldığında garantili toplanabilir Bonus (Altın Yağmuru, 2X Skor, Süper Güç veya Ekstra Puan) fırlatır.
5. **`beehive` (Arı Kovanı):** Öfkeli arı sürüsü salarak yakındaki düşmanları panikletip ekstra puan kazandırır.
6. **`bird_nest` (Kuş Yuvası):** Kuşlar ve tüyler uçuşur, gizli altın yumurtalar düşer.
7. **`ice_block` (Buz Bloğu):** Kırılınca şok dalgasıyla sahnedeki düşmanları 3.5 saniye dondurup yavaşlatır.
8. **`pumpkin` (Balkabağı):** Kabak parçaları ve ekstra puan + altın patlaması.
9. **`firework_box` (Havai Fişek Kutusu):** Gökyüzüne yükselen renkli havai fişekler fırlatır ve büyük skor bonusu verir.
10. **`pirate_barrel` (Korsan Fıçısı):** Barut patlaması + korsan altını kesesi + yakındaki hedeflere alan hasarı.
11. **`bone_pile` (Kemik Yığını):** Zıplayan iskelet kemikleri ve ekstra kombo puanı.
12. **`ghost_jar` (Hayalet Kavanozu):** İçinden ürkütücü ama komik hayaletler fırlayıp ekranı aydınlatır ve büyük skor verir.
13. **`egg_basket` (Yumurta Sepeti):** Zıplayan yumurtalar ve altın civciv/sikke yağmuru.

---

## 4. 7 Özel Karakter (Special NPCs)

`src/game/SpecialNpcs.ts` içinde kafalarının üstünde net uyarı veya ödül rozeti taşıyan 7 özel karakter bulunur:

- **Vurulursa Bölüm Anında Biter (Anında Kayıp):**
  - `princess` → **"PRENSESİ ÖLDÜRDÜN!"**
  - `king` → **"KRALA SALDIRDIN!"**
  - `priest` → **"KUTSAL GÖREVİ İHLAL ETTİN!"**
  - `child` → **"MASUM BİRİNE VURDUN!"**
- **Ödüllü / Eğlenceli Özel Karakterler:**
  - `gold_merchant` (Altın Tüccarı): Bolca altın kesesi ve sikke yağmuru döker.
  - `chicken` (Tavuk): Gıdaklayarak tüy fırtınası çıkarır ve eğlenceli ekstra skor + altın verir.
  - `traveler` (Gizemli Gezgin): Rastgele bonus veya hazine kesesi bırakır.
- **Üst Uyarı/Ödül Rozetleri:** Tüm özel NPC yazıları (`ALTIN +`, `DOKUNMA!`, `MASUM! VURMA`, `KRAL! VURMA`, `Gıdak!`, `SÜRPRİZ?`), karakter dokusundan bağımsız yüksek çözünürlüklü (`512×128`, mipmap kapalı, kalın koyu konturlu) önbellekli ayrı bir rozet katmanında (`npcBadge`, `2.88 × 0.72` dünya birimi) tüm karakter boylarında eşit ve net okunabilir boyutta çizilir; `disposeSpecialNpcCache()` ile temizlenir.

---

## 5. Kombo, Bonus ve Bölüm Olayları

- **Kombo Sistemi (`COMBO_DECAY_DURATION = 2.2 sn`):** Arka arkaya isabetli vuruşlarda `x2`, `x3`, `x4+` (Alev Kombo), `x7+` (Efsane Kombo) skor çarpanı (`+%14` / adım).
- **4 Bonus Türü:** `gold_rush` (Altın Bonusu), `double_score` (7 sn 2X Skor), `power_surge` (6.5 sn Süper Güç), `extra_points` (+450 / +900 Anında Skor).
- **Bölüm İçi Dinamik Olaylar (`levelEvent`):** `gold_rain`, `sprinter_wave`, `tnt_chain`, `ghost_mist`, `meteor_shower`.

---

## 6. Three.js Mobil Performans Optimizasyonları

- **Doku Önbellekleme:** Tüm kırılabilir nesne (`BreakableCatalog.ts`), özel NPC (`SpecialNpcs.ts`), Boss (`BossSystem.ts`) ve karanlık fantezi çevre dokuları tek seferlik CanvasTexture olarak önbellekte tutulur ve `dispose()` anında tamamen serbest bırakılır.
- **Nesne Havuzları (Object Pooling):** Parçalanma enkazı (`debrisPool`, 56 slot), etkileşimli efektler (`interactiveFxPool`, 24 slot), Boss tehlike/mermileri (`hazardPool`, 12 slot), kıvılcım ve sikkeler çalışma zamanında yeni GPU bellek tahsisi yapmadan yeniden kullanılır.
- **UI Performansı:** Oyun içi aktif WebGL sahnesi üstünde (`GameHud.tsx` ve `BossControlsHud.tsx`) `backdrop-blur` kullanılmaz; çoklu dokunuş joystick ve saldırı butonu `pointerId` ile izole edilmiştir.
- **Android Demo APK Otomasyonu:** `@capacitor/android` ve `@capacitor/cli` (Capacitor 8, Java 21, AGP 8.13, Gradle 8.14.3, `compileSdk 36`) ile Android kaynak/wrapper kurulumu tamamlanmıştır. `.github/workflows/build-demo-apk.yml` iş akışı her `main`/`master` push'unda veya GitHub Actions'tan manuel tetiklendiğinde `app-debug.apk` (`kara-sovalye-demo-apk` artifact) üretir.

---

## 7. Merkezi Altın Ekonomisi ve Bölüm Başarısına Bağlı Ödül Sistemi

Altın kazanma, hesaplama, geçici bakiye takibi ve kalıcı ödül aktarımı `src/game/goldEconomy.ts` (`GoldEconomyManager`) ve `src/game/storage.ts` üzerinden tek merkezden yönetilir.

### 7.1 Tespit Edilen ve Giderilen Eski Enflasyon / Çift Ödeme Hataları
- **Üst Üste Çarpılan Çarpanlar:** Eskiden hedefler spawn anında `goldScale` (3.65x'e kadar) ile çarpılıyor, vuruş anında tekrar `goldMult` (2.04x) ve `goldPowerScale` (1.25x) ile katlanıyordu (~9.3x). Artık tüm kaynaklar tekil taban tablosu + bölüm kalibre ölçeği + üst tavanlı toplamsal altın çarpanı (`MAX_GOLD_MULTIPLIER = 1.65x`) ile hesaplanır.
- **Etkileşimli Nesne Çift Ödemeleri:** `golden_statue`, `balloon`, `pumpkin` ve `pirate_barrel` eskiden hem genel vuruşta hem etkileşimli efekt içinde ikinci kez altın saçıyordu. Artık `SELF_DISTRIBUTING_GOLD_BREAKABLES` koruması ve tekil `target_${entityId}` anahtarı ile yalnızca **bir kez** ödeme yapar.
- **TNT ve Zincir Patlama Çift Sayımı:** `allocateTntBlastGold`, normal vuruşlarla aynı `target_${entityId}` tekilleştirme anahtarını kullanır; bir hedef hem vuruş hem TNT veya zincir patlama ile asla iki kez altın üretemez.
- **Boss Sınırsız Vuruş ve Çift Yenilgi Ödülü:** Boss vuruş altını toplam boss ödülünün %25 bütçesiyle sınırlandı; yinelenen `onBossDefeated` kod bloğu tek `handleBossDefeated` metodunda birleştirildi ve `boss_defeat_${bossId}` anahtarıyla tekilleştirildi.
- **Skor / Kombo Ayrımı:** Kombo çarpanı, `2X Çift Skor`, `Süper Güç` ve `Ekstra Puan` bonusları altın hesaplamasına kesinlikle girmez.

### 7.2 60 Bölümlük Dengeli Altın Eğrisi (`computeLevelGoldCalibration`)
- **Mağaza Kalıcı Silah Toplam Maliyeti:** **28.950 Altın** (`Tahta Tokmak 750` + `Savaş Çekici 2.200` + `Savaş Baltası 4.500` + `Excalibur 8.000` + `Dikenli Gürz 13.500`).
- **Tüketilebilir İksir & Tılsım Fiyat Bandı:** Tekil adet fiyatları **140 – 220 Altın** (`Zırh Yağı 140`, `Şans Muskası 160`, `Güç İksiri 220`) olacak şekilde 60 bölümlük altın ekonomisine kalibre edilmiştir.
- **60 Bölüm Beklenen Toplam Kazanç (Tek Sefer Geçiş):** **37.790 Altın** (`29.760` bölüm içi + `8.030` tamamlama bonusu); üst tavanlı tam performansla **47.290 Altın**. Bu yapı, oyuncunun 60 bölüm boyunca tüm kalıcı silahları açarken kritik/zor bölümlerde veya Boss savaşlarında stokladığı tüketilebilir eşyaları taktiksel olarak kullanmasına imkân tanır.
- **Örnek Bölümler:**
  - Bölüm 1 (46 sn): ~120 bölüm içi (maks 160) + 30 tamamlama bonusu = **150 Altın**
  - Bölüm 10 (Boss): ~280 bölüm içi (maks 320) + 100 tamamlama bonusu = **380 Altın**
  - Bölüm 15 (50 sn): ~270 bölüm içi (maks 360) + 70 tamamlama bonusu = **340 Altın**
  - Bölüm 30 (Boss): ~620 bölüm içi (maks 710) + 220 tamamlama bonusu = **840 Altın** (ilk 30 bölüm kümülatif ~11.020 altın)
  - Bölüm 59 (69 sn): ~860 bölüm içi (maks 1.160) + 220 tamamlama bonusu = **1.080 Altın**
  - Bölüm 60 (Final Boss): ~1.300 bölüm içi (maks 1.490) + 500 tamamlama bonusu = **1.800 Altın**

### 7.3 Bölüm Bazlı Geçici Altın ve Atomik Aktarım Kuralları
1. **Bölüm Sırasında (`PLAYING`):** Toplanan her sikke yalnızca bellek içi geçici bakiyeyi (`GoldEconomyManager.temporaryGold`) artırır. Kalıcı bakiye (`SaveData.walletGold`) ve `localStorage` **değişmez**. HUD kalıcı bakiyeyi ve `+X Geçici` rozetini ayrı gösterir.
2. **Bölüm Başarısızlığında (`GAME_OVER`):** `failLevelSession()` geçici bakiyeyi ve havadaki sikkeleri tamamen sıfırlar. `recordLevelResult(..., won: false)` kalıcı `walletGold` ve `bestGold` değerlerini kesinlikle değiştirmez; altın başarımları tetiklenmez. Sonuç ekranında kazanılan altın `0` olarak, kaybedilen geçici altın ayrıca gösterilir.
3. **Bölüm Başarısında (`LEVEL_CLEAR` / `VICTORY`):** Havadaki kazanılmış sikkeler tamamlanır, `settleLevelVictory(runId)` `collectedLevelGold + completionBonusGold` toplamını tek işlemde hesaplar. `recordLevelResult` bu toplamı tek atomik yazmayla kalıcı `walletGold` bakiyesine ekler ve `runId` bilgisini `SaveData.settledRunIds` içinde saklayarak ikinci kez aktarımı engeller. `gold_earned` Google Play başarımı yalnızca bu kalıcı aktarım sonrasında tetiklenir.
4. **Uygulama Kapanması / Yeniden Başlatma:** Geçici altın yalnızca RAM'de tutulduğundan uygulama yarıda kapatılıp açıldığında kalıcı bakiyeye dönüşmez. Bölüm yeniden başlatıldığında `beginLevelSession()` geçici bakiyeyi `0` olarak sıfırlar.
5. **Ödüllü Reklam İzolasyonu:** Google AdMob `OnUserEarnedRewardListener` + benzersiz `grantToken` doğrulamasıyla kazanılan reklam altınları (`adConfig.ts`: mağaza +100, günlük +150, bölüm sonu %35 / min 50 / maks 300) geçici bölüm bakiyesinden tamamen bağımsız olarak `creditPermanentRewardedAdGold` ile tek seferlik kalıcı bakiyeye aktarılır.

---

## 8. Tüketilebilir İksir & Tılsım Envanteri (Consumable Inventory) ve Bölüm Hazırlığı

**Eski Silah Dükkanı (`UpgradeShop.tsx`)** iki ayrı satın alma modelini birlikte sunar:
- **Ağır Silahlar (Kalıcı):** Tek seferlik satın alınır ve istenildiği zaman kuşanılır (`28.950 Altın` toplam silah maliyeti).
- **İksir & Tılsımlar (Stoklanabilir / Tüketilebilir):** Eski kalıcı "Seviye 0/3 Yükseltme" yapısı kaldırılmış; yerine adet bazlı satın alınıp stoklanan tek kullanımlık envanter sistemi (`src/game/shop.ts`, `src/game/storage.ts`) getirilmiştir.

### 8.1 Tüketilebilir Eşya Kataloğu ve Ekonomi Kalibrasyonu

| Eşya (`CharmId`) | Tekil Fiyat | Bölüm İçi Pasif Etki | Ekonomi & Güvenlik Kuralı |
| :--- | :--- | :--- | :--- |
| **Şans Muskası** (`luckyAmulet`) | **160 Altın** | Bölüm boyunca düşen altınları **+%16** artırır | `goldEconomy.ts` içindeki `MAX_GOLD_MULTIPLIER (1.65x)` üst tavanına tabidir; envanterde bekleyen (kuşanılmamış) stoklar çarpanı artırmaz. |
| **Zırh Yağı** (`armorOil`) | **140 Altın** | Boşa sallama sersemleme süresini `1.50 sn` → **`0.65 sn`** (-%57) indirir | Yalnızca o bölüm için aktif edildiğinde geçerlidir. |
| **Güç İksiri** (`strengthTonic`) | **220 Altın** | Silah güç çubuğu dolum hızını **+%45** artırır (`~0.92 sn` → `~0.64 sn`) | Yalnızca o bölüm için aktif edildiğinde geçerlidir. |

- Oyuncu kalıcı altın bakiyesi yettiği sürece aynı eşyadan birden fazla adet satın alıp stoklayabilir (`MAX_CHARM_STOCK = 999`).
- Stok adetleri `SaveData.upgrades` (`luckyAmulet`, `armorOil`, `strengthTonic`) alanlarında `localStorage` içine anlık olarak kaydedilir (`purchaseConsumableCharm`).

### 8.2 Bölüm Öncesi Eşya Seçim (Hazırlık / Loadout) Akışı
- Oyuncu herhangi bir yerden bir bölümü başlatmak istediğinde (`Ana Menü`, `Bölüm Haritası`, `Mağaza`, `Bölüm Sonu`, `Oyun Bitti`, `Eğitim Çıkışı`), `hasAnyConsumableInStock()` kontrolü yapılır:
  - Envanterde **hiç** tüketilebilir eşya yoksa hazırlık penceresi atlanır ve bölüm doğrudan eşyasız başlatılır.
  - Envanterde **en az 1 adet** eşya varsa `backdrop-blur` kullanmayan kompakt **Bölüm Hazırlığı (`LevelLoadoutModal.tsx`)** penceresi açılır.
- Oyuncu bu ekranda envanterindeki eşyalardan o bölümde aktif etmek istediklerini seçebilir (**her eşya türünden bir bölümde en fazla 1 adet**).
- Oyuncu hiçbir eşya seçmeden **"Eşyasız Savaşa Başla"** diyebilir ya da seçtiği eşyalarla **"Savaşa Başla"** butonuna basarak bölüme girebilir.

### 8.3 Tüketim, HUD Gösterimi ve Game Over (Yanma) Kuralı
- **Anlık Tüketim:** Oyuncu hazırlık ekranında savaşı başlattığı anda `consumeLoadoutForLevelStart()` çalışır; seçili her eşyanın stoğundan **1 adet** düşülür ve anında `localStorage` içine kalıcı olarak kaydedilir.
- **Aktif Buff Gösterimi:** Tüketilip aktif edilen eşyalar o bölüm boyunca `BlackKnightEngine.activeConsumables` ve `GoldEconomyManager` içinde tutulur; `GameHud.tsx` üst bloğunda aktif buff rozetleri (`Şans +%16`, `Zırh Yağı`, `Güç +%45`) olarak görünür.
- **KESİN YANMA (İADE YOK) KURALI:** Bölüm **kazanılsa da**, **kaybedilse de** (`GAME_OVER` — süre bitimi, Boss yenilgisi veya Prenses/Kral/Rahip/Çocuk vurma) ya da **bölüm yarıda bırakılıp çıkılsa / uygulama kapatılsa da** o bölüm için tüketilmiş eşyalar **ASLA iade edilmez**; oyuncunun envanterinden kalıcı olarak eksilmiş olur.

---

## 9. Android 15 (targetSdk 36) Güvenli Ekran Alanı (WindowInsets) ve Global Banner Rezervasyonu

- **Native Android Safe Insets (`MainActivity.kt`):** Android 15+ zorunlu edge-to-edge modunda üst durum çubuğu, kamera deliği (`displayCutout`) ve alt gezinme çubuğunun oyun arayüzü veya AdMob banner ile çakışmasını önlemek için `android.R.id.content` kök görünümüne `WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()` boşlukları uygulanır ve `WindowInsetsCompat.CONSUMED` döndürülür (WebView'da çift boşluk oluşmaz). Sistem çubuğu arka planları `#080B12` ve açık renkli ikonlarla yapılandırılır.
- **Doğru CSS Birimi (`adManager.ts` & `AdMobNativePlugin.kt`):** Native eklenti banner yüklendikten sonra `container.post` ile gerçek yüksekliği ölçer ve yukarı yuvarlanmış `heightDp` değerini bildirir. `adManager.ts` içindeki `resolveBannerCssHeightPx()` fonksiyonu yüksek DPI cihazlarda (örn. 3x density Poco X7 Pro) fiziksel `heightPx` (180px) yerine CSS/dp yüksekliğini (`60dp`) kullanır; böylece arayüz gereksiz yere 3 kat sıkışmaz.
- **Global Banner Rezervasyon Alanı (`App.tsx`):** Banner yalnızca `TITLE` ve `SHOP` ekranlarında gösterilir. Açık olduğunda `App.tsx` kök flex sütununda `<main>` sahnesinin hemen altına `height: bannerHeightPx + 4` CSS px boşluk ayrılır ve Three.js sahnesi `resize` olayıyla yeni yüksekliğe uyarlanır. Böylece **Ana Menü**, **Bölümler (`ChaptersModal`)**, **Başarımlar (`AchievementsModal`)**, **Nasıl Oynanır**, **Bölüm Hazırlığı (`LevelLoadoutModal`)** ve **Mağaza (`UpgradeShop`)** ekranlarının hiçbiri bannerın arkasında kalmaz.
- **Oyun İçi Bonus/Olay Bildirim Hizalaması (`GameHud.tsx`, `index.css`, `engine.ts`):** Tailwind v4'ün bağımsız `translate` özelliği ile `@keyframes bonusBannerPop` içindeki `transform: translate(-50%, ...)` çift sola kayma (-100% sol kenara taşma) çakışması giderildi; `activeBonusBanner` ve `activeEventBanner` tam genişlikli `inset-x-0 flex justify-center` sarmalayıcılarıyla ortalanıp animasyon yalnızca `translate3d(0, y, 0) scale(...)` ile çalışır. Ayrıca `engine.ts` içindeki `spawnPopup()` metin uzunluğuna göre dinamik yatay kenar sınırlaması uygular.

---

## 10. Grafik Kalitesi, Donanım Otomatik Algılama, VRAM Yönetimi ve Ayarlar Ekranı

Düşük RAM ve giriş seviyesi GPU'ya sahip Android telefonlarda (örn. **Redmi 9T / Snapdragon 662 / Adreno 610 / 4 GB RAM / MIUI 14 WebView**) akıcı FPS sağlarken üst segment telefonlarda (örn. **Poco X7 Pro / Mali-G720**) tam görsel kaliteyi korumak için 3 kademeli dinamik grafik motoru eklendi (`src/game/graphicsSettings.ts`, `src/game/engine.ts`, `src/game/DarkFantasyWorld.ts`, `src/components/SettingsModal.tsx`):

| Grafik Profili (`ResolvedGraphicsTier`) | Pixel Ratio Üst Sınırı | Antialias | Gölge Haritası | PBR Ortam (`RoomEnvironment`) | Doku Ölçeği | Atmosfer (Sis/Hüzme) & Toz | Sikke / Parçacık / Ekran FX | HUD Yenileme |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Düşük (`low`)** | `0.9x` | Kapalı | Kapalı (temas gölgesi korunur) | Kapalı (+%26 dolgu ışığı telafisi) | `0.5x` (~4x az VRAM, mipmaps kapalı) | Kapalı | Maks 6 sikke (toplam altın aynı!) · %40 parçacık/enkaz · %38 DOM FX | `~10.5 Hz` (`0.095s`) |
| **Orta (`medium`)** | `1.35x` | Kapalı | `512×512` `PCFShadowMap` | Açık | `0.75x` | Açık · %50 yaprak/ateşböceği | Maks 10 sikke · %70 parçacık/enkaz · %68 DOM FX | `~16.6 Hz` (`0.060s`) |
| **Yüksek (`high`)** | `2.0x` | Açık | `1024×1024` `PCFSoftShadowMap` | Açık | `1.0x` | Tam | Maks 15 sikke · %100 efekt | `~22 Hz` (`0.045s`) |

- **Otomatik Cihaz Algılama (`auto` — Varsayılan):** WebGL `UNMASKED_RENDERER_WEBGL`, `navigator.deviceMemory` ve `navigator.hardwareConcurrency` verileriyle cihaz otomatik sınıflandırılır (`Adreno 610` / giriş seviyesi Mali-PowerVR / mobil `<= 4 GB RAM` → `low`; orta segment GPU / `6 GB RAM` → `medium`; `Mali-G720` / `Adreno 730+` / masaüstü → `high`).
- **Canlı FPS Koruması (`sampleRuntimeFpsGuard`):** `Otomatik` modda oyun sırasında ortalama FPS arka arkaya 2 ölçüm penceresinde (5 sn) `27 FPS` altına düşerse motor kaliteyi otomatik bir kademe indirir (`high → medium → low`).
- **VRAM Sızıntısı Giderimi ve Doku Önbelleği:** `engine.ts` içindeki `clearGroup(this.worldGroup)` artık bölüm değişiminde paylaşımsız geometri, materyal ve dokuları güvenle `dispose()` eder; `DarkFantasyWorld.ts` ağaç/bina/kaya/fener dokularını sınırlı bir önbellekte (`max 28`) tutarak her bölüm yüklemesinde yeniden üretim ve VRAM şişmesini önler.
- **Ek Performans İyileştirmeleri:** Tamamen opak `SHOP` ekranında WebGL render döngüsü uyutulur (`120ms` idle), WebGL üzerindeki tüm kalan `backdrop-blur` sınıfları (`GameModals.tsx`, `TutorialOverlay.tsx`) kaldırıldı, ve `burstCoins` sikke sayısını profile göre sınırlandırırken **toplam altın miktarını matematiksel olarak %100 aynı** korur.
- **Ayarlar Penceresi (`SettingsModal.tsx`):** Hem **Ana Menü** üst çubuğundaki dişli simgesinden hem de **Duraklatma (`PAUSED`)** menüsünden erişilebilir. Oyuncu `Otomatik`, `Düşük`, `Orta` veya `Yüksek` seçeneğini manuel olarak belirleyebilir; seçim `localStorage` (`SaveData.graphicsQuality`) içinde kalıcı saklanır ve sahneye anında uygulanır.


