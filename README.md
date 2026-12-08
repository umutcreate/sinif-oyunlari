# Sınıf Oyunları

### Drop & Score — camı kır, sek, puanı topla

Takım ayarlarında topa tıklayarak sekiz özgün stilden biri seçilir. Stil yalnızca
görünümdür; çarpışma boyutu ve fizik bütün takımlarda aynıdır. Doğru cevap +10
bilgi puanı ve atış hakkı verir. Tahtanın üstündeki 1–10 düğmelerinden atış
noktası seçilir, ardından “Topu bırak” kullanılır. Her sağlam cam ilk temasta
kırılıp topu yukarı sektirir; camı kırmak puan yazmaz. Topun son düştüğü bölme
bir kez +10/+20/+30 bonus verir. Bonusların yeri her atışta karışır ve atıştan
önce görünür. Camlar her atışta yenilenir. Duraklatma hem süreyi hem fiziği
dondurur. Oyun tahtası, canlı takım puanları ve seçilen top aynı ekranda görünür.

Yayına yüklerken `drop-physics.js`, `drop-art.js`, `drop-v2.css`, güncel `drop.js`
ve `index.html` dahil yayın klasörünün tamamını birlikte güncelleyin.

### Yayın güncellemesi ve boş ekran

`index.html` ile birlikte **bu klasörün tamamını** aynı güncellemede yükleyin.
Yalnızca HTML veya dashboard dosyalarını güncellemek oyun motorlarıyla sürüm
uyuşmazlığına yol açar. Yerel CSS/JS bağlantıları önbelleği yenilemek için sürüm
parametresi taşır. Güncellemeden sonra Ctrl + F5 ile yenileyin.
Oyun motoru eksik/eskiyse veya hazırlama sırasında hata oluşursa oyun seçim
ekranı açık kalır ve hata gösterilir. Kitap ve hazır içeriklerle oynanan altı
takım oyunu için Supabase/SQL kurulumu gerekmez; veritabanı sınıf atamaları ve
puanlı sınav oturumlarında kullanılır.

Akıllı Tahta ekranı üç adımla hazırlanır: **İçerik seç → Oyun seç → Takımları hazırla**.
İlk adımda kitap sayfası, hazır test/JSON veya sınıfa atanmış test seçilir.
Kitap ve hazır testler altı takım oyununda kullanılabilir; Drop & Score yalnızca
çoktan seçmeli testlerde açılır. Sınıfa atanmış testler mevcut sınav ekranında
başlatılır. Ünite listesi, öğretmen analizi ve liderlik tablosu ihtiyaç olduğunda
açılır. JSON indirme düğmesi kitap sayfalarının öğretmen analizi içindedir.

## Ders kitabından sayfa seçerek oyun

### Oyun geliştirmeleri

Altı oyunda ortak odak görünümü bulunur: oyun başladığında diğer alanlar
gizlenir. Duraklat/Devam, Ses, Kurallar, Tam ekran ve Çıkış kontrolleri
aynı araç çubuğundadır. Sekme gizlenince oyun otomatik duraklar.
Süreye Karşı'nın sayacı ve Drop & Score'un top hareketi duraklamada donar.
Oyun sonunda tur ve doğru cevap özeti incelenebilir.

Kitap seçicisinde Kolay (tanıma), Orta (kullanma), Zor (uygulama) filtresi
vardır. Bu derecelendirme öğretmen içerik tasarımıdır; ayrı bir CEFR ölçümü
değildir. Risk oyunu en zor, garanti en kolay kalan soruyu seçer; kalan
sorular aynı zorluktaysa risk kapanır. Hazine Avı'nda güvenli yol bir adım,
kestirme iki adım kazandırır; kestirmede yanlış cevap bir adım geri götürür.
Kutularda bonus, ekstra tur ve sonraki yanlışta sırayı koruyan kalkan vardır.
Dedektif kitap kelimelerinin özel ipuçlarını kullanır; olmayan içerikte seçenek
eler. Drop & Score doğru cevaba 10 bilgi puanı ve top hakkı, inişe ek bonus
verir. Puanlar üst panoda anında güncellenir.

Ana çalışma klasöründen `node yardimci-dosyalar/gelistirme/games.test.cjs` altı oyun bitişini, süreyi, duraklatmayı, ses ayarını,
zor soru seçimini, kestirmeyi, kalkanı, fizik simülasyonunu ve puanları sınar.
Bu kontroller DOM test düzeneğiyle yapılır; tarayıcı görsel testi yerine geçmez.

Akıllı Tahta sayfasındaki “Bugün hangi sayfadasınız?” alanından üniteyi,
başlangıç/bitiş sayfasını ve Karışık/Kelime/Gramer/Okuma türünü seçin.
“Beş oyun modunda kullan” içeriği takım oyunlarına, “Drop & Score’da kullan”
top oyununa aktarır. Ardından takım ve oyun ayarlarını yapıp başlatın.
Gömülü içerik file:// ile de açılır; kitap soruları için JSON yüklemek gerekmez.

Kaynak: kullanıcının eklediği `ingilizce-dersi-9-sinif-ders-kitabi.pdf`.
Ana üniteler basılı s.23–134 (PDF s.24–135); ön bölüm, Revision 1–2,
rubrikler ve sözlük ana ünite atlasına dahil değildir. Sekiz ünite/112 sayfanın
analizi `curriculum/index.html` üzerinden incelenir. Her sayfada seçili hedef
kelimeler, Türkçe karşılıkları, yapı, amaç, beceri, yaklaşık düzey ve kaynak
sınırı vardır. `curriculum/pages` içinde sayfalar ayrı JSON dosyalarıdır;
sekiz ünite için ayrıca rapor, analiz JSON ve oyun JSON dosyaları bulunur.

377 farklı özgün soru vardır; aynı soru tekrar için birden fazla ilgili sayfaya
bağlanabilir. Bir aralık seçildiğinde tekrarlanan sorular birleştirilir.
Gramer/Okuma filtresi her sayfada soru üretmez: o sayfada ilgili öğretim yoksa
boş durum gösterilir. Konuşma/yazma için üretim görevleri öğretmen analizi
içinde bulunur; bunlar otomatik çoktan seçmeli puanlamayla ölçülmez.
QR ses/video kayıtları açılmadığından dinleme cevapları tahmin edilmemiştir.
Kazanım açıklamaları öğretmen yorumudur; resmî kod iddiası yoktur.

Bakım ve test araçları yayın paketinden ayrılmıştır. Ana çalışma klasöründeki README dosyası, yardımcı dosyaların yerini ve çalıştırma komutlarını açıklar. Otomatik kontroller DOM test düzeneği kullanır. Arayüz Chrome'da yerel dosya olarak ayrıca görüntülenmiştir.

## Drop & Score

Akıllı Tahta sayfasındaki Drop & Score kartından açılır. 2–4 takım, takım
başına soru sayısı ve isteğe bağlı cevap süresi seçilir. Doğru cevap veren
takım bırakma noktasını ayarlayıp topu düşürür. Top çivilere çarparak
10/30/50 puanlık bölmelerden birine iner. Yanlış cevapta sıra geçer.
Oyun puanları bu oturumda tutulur; Supabase liderlik tablosuna yazılmaz.

Üç gömülü paket (School Life, Classroom Life, Personal Life) toplam 36 özgün
A2 destek sorusu içerir. Dosya yüklemek veya internete bağlanmak gerekmez.
Sorular güncel MEB 9. sınıf tema bağlamlarında hazırlanmıştır; kitabın birebir
soruları veya resmî kazanım değerlendirmesi değildir. Güncel program 9. sınıf
için B1.1 belirtir; bu paketler A2 düzeyinde tekrar desteğidir.

Kaynaklar:
- https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-9-12/11
- https://tymm.meb.gov.tr/ingilizce-dersi/unite/533?kod=LS9
- https://tymm.meb.gov.tr/ingilizce-dersi/unite/534

Paketler ayrıca `9-sinif-a2-hazir-oyun-1.json`, `9-sinif-a2-hazir-oyun-2.json`
ve `9-sinif-a2-hazir-oyun-3.json` dosyalarında bulunur.

Etkileşimli sınıf testleri için Supabase kullanan web uygulaması.

Test sorularını ve sınıf atamalarını güvenli biçimde güncellemek için
Yardımcı dosyalardaki `veritabani/supabase-fixes.sql` dosyasını projenin Supabase SQL Editor bölümünde bir kez
çalıştırın. Fonksiyonlar mevcut tablo izinlerini ve RLS politikalarını kullanır;
öğretmen hesabının ilgili tablolarda gerekli izinleri bulunmalıdır. SQL
uygulanmadan test soruları ve atamaları kaydedilemez.

Testte belirtilen süre şu anda öneri niteliğindedir; otomatik sayaç veya
sunucu tarafında süre sınırı uygulanmaz.

## JSON ile sınav ekleme

Öğretmen Paneli > JSON Araçları bölümünde JSON dosyası seçilebilir veya JSON
metni yapıştırılabilir. “JSON'u İçe Aktar ve Testi Kaydet” metin alanındaki
testi doğrulayıp yeni test olarak kaydeder; daha sonra Testlerim bölümünden
sınıf ataması yapılır. Örnek sınav: `10-sinif-theme-2-sinav.json`.

Yapay zekâya sınav hazırlatırken şu talimat kullanılabilir: “Yalnızca geçerli
JSON üret. schema_version 1.0 ve test nesnesi kullan; title, description,
level (A1–C2), topic, language (en/tr/mixed), duration_minutes ve questions
alanlarını ekle. Her soruda id, type, question, correct_answer, explanation
ve points bulunsun. Çoktan seçmelide type multiple_choice, options ise id ve
text alanlı nesneler dizisi olsun; correct_answer seçenek id'si olsun. Doğru/
yanlış için type true_false ve correct_answer true veya false olsun. Kısa
cevap için type short_answer ve correct_answer kabul edilen cevaplar dizisi
olsun. Okuma metnini ilgili her sorunun context alanına ekle.”

Kısa cevaplar sunucunun cevap kontrolüne göre değerlendirilir. Anlamca doğru
olup cevap listesinde bulunmayan ifadeler kabul edilmeyebilir; açık uçlu
sorular öğretmen tarafından ayrıca değerlendirilmelidir.


## Yayın paketi

Bu klasörün içeriğini GitHub deposunun köküne yükleyin. PDF ve geliştirme araçları yayın paketine dahil değildir. Kitap kaynak bağlantıları, yerel PDF seçerek açabileceğiniz kaynak görüntüleyiciye gider; PDF sunucuya gönderilmez.
