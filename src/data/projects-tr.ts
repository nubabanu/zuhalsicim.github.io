// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Claim, ProjectSlug } from "./types.ts";

export interface ProjectBodyTr {
  readonly question: Claim;
  readonly answer: Claim;
  readonly analysis: readonly { readonly label: string; readonly detail: Claim }[];
  readonly results: readonly Claim[];
  readonly limits: readonly Claim[];
  readonly reproduceNote: Claim;
}

export const PROJECT_BODY_TR: Readonly<Record<ProjectSlug, ProjectBodyTr>> = {
  "tunnel-taught": {
    question:
      "Bir LLM hakemi yerine gerçek bir akışkanlar dinamiği solver'ı koyduğumuzda, dil modelleri sekiz tünel denemesinde düşük dirençli aerodinamik kaplamalar tasarlamada ne kadar başarılı oluyor, uzun bir optimizasyon araması kaba deneme ızgarasını kandırabilir mi ve tek denemelik liderlik tablosu ne kadar güvenilir?",
    answer:
      "Güçlü dil modelleri sekiz deneme çalıştırması içinde hava direncini ciddi ölçüde düşürüyor; ancak çoğu model tekrar denemelerinde geniş aralıklarda savrulduğu ve yalnızca Claude Fable tutarlı biçimde sıkı bir kümede kaldığı için tek denemelik sıralamalar oldukça gürültülü. Modele web araması ve kod çalıştırma araçları vermek düz metnin önüne geçmedi. Solver tarafında ise kaba ızgaradaki hücre içi (sub-cell) konum kayması çıplak yükün direncini sıralamaları bozacak kadar değiştirdi; bu yüzden daha ince ve eğri duvarlı bir hakem ızgarasında dört hücre içi kaydırmanın ortalamasını almak, uzun bir CMA-ES aramasının deneme ızgarasında reward hacking yapmak yerine gerçek dirençle uyumlu kalmasını sağladı.",
    analysis: [
      {
        label: "Görev ve katılımcılar",
        detail:
          "Sabit bir yük kutusunun etrafına, deneme başına {8|board} kaba alıştırma çalıştırması içinde düşük dirençli aerodinamik bir kaplama tasarlamak. Liderlik tablosu beş farklı yol üzerinden (API uç noktaları, Kaggle, masaüstü ajanları, sohbet uygulamaları ile rastgele arama ve CMA-ES referansları) {23|board} tasarımcıyı, {66|board} denemeyi ve kaydedilmiş {623|board} yanıtı puanlıyor.",
      },
      {
        label: "Izgara ve resmi hakem",
        detail:
          "Çıplak yükü tek bir kaba hücrenin küçük bir kesri kadar kaydırmak bile direnci {1,446 ile 1,593|study} arasında ({%10|study} yayılım) oynattığı için alıştırma çalıştırmaları hızlı kaba ızgarada yapılırken resmi puanlar daha ince, eğri duvarlı ızgarada {4|curse} hücre içi kaydırmanın ortalamasını alıyor.",
      },
      {
        label: "Solver doğrulaması",
        detail:
          "Hem kararlı düşük Reynolds hem de girdap kopması (vortex shedding) rejimlerinde Schaefer ve Turek kanal içi silindir benchmark'ıyla karşılaştırıldı, Python/NVIDIA Warp ile tarayıcıdaki WebGPU sürümleri çapraz kontrol edildi ve Hypothesis ile kural başına üretilen {10.000|commit} girdiyle fuzzing testinden geçirildi.",
      },
      {
        label: "Tekrar ve optimizasyon kontrolleri",
        detail:
          "Çoklu deneme tekrarları tekrarlanabilir tasarım becerisini şans eseri çıkan tekil şekillerden ayırıyor; {2.048|curse} çalıştırmalık bir CMA-ES taraması da uzun aramanın kaba ızgara kusurlarını sömürüp sömüremediğini test ediyor.",
      },
    ],
    results: [
      "En iyi LLM tutarlılığı: çıplak yükün {1,519|trial} olan resmi direncine karşılık Claude Fable {3|board} denemenin tamamında sıkı biçimde kümelendi ({1,1035|board}, {1,1038|board} ve {1,1057|board}, direncin {%27|board} kadarını ortadan kaldırarak).",
      "Tek deneme gürültüsü ve araç kullanımı: Grok 4.7 ilk denemesinde {1,115|board} puan aldı (genel ikincilik) ama tekrarlarda {1,320|board} ve {1,169|board} elde etti (genel dokuzunculuk). Web araması ve kod çalıştırmalı Grok 4.7 Heavy, düz metindeki {1,169|board} değerine karşı {1,173|board} medyanında kaldı.",
      "Referanslar ve hile kontrolü: kör rastgele arama {23|board} tasarımcı arasında on altıncı oldu ({10|board} deneme, medyan {1,236|board}). CMA-ES, {2.048|curse} alıştırma çalıştırması sonunda resmi hakemle {0,988|curse} sıra korelasyonuyla {1,093|curse} resmi dirence ulaştı ve en iyi sekiz çalıştırmalık LLM denemelerini {512 ile 1.024|curse} çalıştırma arasında geçti.",
      "Fizik benchmark'ı ve GPU'lar arası tutarlılık: düşük Reynolds sayısında silindir direnci {5,594|channel} ve kaldırma kuvveti {0,0104|channel}; girdap kopmasında tepe direnci {3,251|channel}, tepe kaldırma kuvveti {0,992|channel} ve Strouhal sayısı {0,302|channel} çıktı. {36|refereeT4} resmi deneme değerinin tamamı farklı GPU'larda virgülden sonra dört basamağa kadar birebir tekrarlandı ve tarayıcıdaki WebGPU çıplak yükte Python Warp ile örtüştü ({1,5583 ve 1,558|trial}).",
      "İşlem hızı: dizüstü RTX 3050 üzerinde saniyede {746 milyon|referee} hücre güncellemesi (CPU'nun {27 katı|referee}) ve Tesla T4 üzerinde {16|refereeT4}'lık batch'lerle saniyede {2.455 milyon|refereeT4} hücre güncellemesi.",
    ],
    limits: [
      "Kararlı silindir sürüklenmesi ve tepe sürüklenme, repoda atıf yapılan Schaefer ve Turek aralıklarının hemen üzerinde kalıyor. Kaldırma kuvveti, tepe kaldırma kuvveti ve Strouhal sayısı bu aralıkların içinde yer alıyor.",
      "Tek bir aerodinamik görev ve model yolu başına en fazla beş deneme var; tasarım kutusunun neredeyse tamamını kaplayan yüksek profiller, {623 yanıtın 94'ünde|board} kaba alıştırma çalıştırmasını kararsızlaştırdı.",
      "Sınava girişteki beş farklı yol (sağlayıcı API uç noktaları, Kaggle, masaüstü ajan dosyaları ve sohbet uygulaması) tasarımcılara farklı düşünme bütçeleri veriyor; bu yüzden her satır modeli tam olarak o yoldan sunulduğu haliyle sıralıyor.",
    ],
    reproduceNote:
      "Tarayıcıdaki canlı rüzgar tünelini doğrudan zuhalsicimkaradavut.com/tunnel-taught/ adresinde deneyebilirsiniz (CPU yedekli WebGPU). {623|board} ham yanıtın ve betiklerin tamamı MIT lisansı altında repoda yer alıyor.",
  },

  "mixed-precision-stencils": {
    question:
      "İklim modeli tarzı bir stencil hesaplamasında float32 nerede güvenlidir, nerede bozulur ve float64 sonucunu geri kazandıran mixed-precision düzeltmesi hangisidir? Varsaymak yerine doğrudan ölçümle yanıt arıyoruz.",
    answer:
      "Tek duyarlıklı float32, küçük bir eğilim (tendency) güncellemesi büyük bir arka plan durumuna eklendiğinde her seferinde bozuluyor; çünkü küçük artışların çoğu doğrudan sıfıra yuvarlanıyor. Adımı float64 ile hesaplayıp durumu float32 olarak saklamak sorunu çözmüyor; referans arka plan etrafındaki yalnızca sapmayı (perturbation) float32 olarak saklamak ise float64 doğruluğunu şemanın kendi ayrıklaştırma hatasının çok altına kadar geri getiriyor.",
    analysis: [
      {
        label: "Test senaryoları",
        detail:
          "Kesin analitik Fourier çözümlerine sahip, iki yönde periyodik bir ızgarada üç doğrusal PDE stencil'i: izleyici taşınımı (tracer advection), {288 K|diffusion} arka plan üzerinde küçük bir {0,01 K|diffusion} sapmasının difüzyonu ve doğrusal sığ su yerçekimi dalgaları.",
      },
      {
        label: "Duyarlılık varyantları",
        detail:
          "Yuvarlama darboğazını tek bir toplama işleminde toplamak için altı varyant aynı artımlı zaman döngüsünü (q + dq) paylaşıyor: saf float32, float32 durum ile float64 adım, float32 Kahan toplaması, float32 eğilim ile float64 durum, float32 sapma saklama ve float64 referans.",
      },
      {
        label: "Kesin referans ve örnekleme",
        detail:
          "Hatalar başka bir sayısal çalıştırmaya değil, her Fourier modu için kesin ayrık çözüme göre hesaplanıyor. Difüzyon deneyi eşleştirilmiş bootstrap testleriyle {200|diffusion} rastgele başlangıç koşulu üzerinde çalıştırılıyor.",
      },
      {
        label: "Taşınabilirlik kontrolü",
        detail:
          "Stencil kernel'larından biri gt4py ile de yazıldı ve CI üzerinde adım adım NumPy ile karşılaştırılarak doğrulandı.",
      },
    ],
    results: [
      "Sessiz güncelleme kaybı: {288 K|diffusion} üzerinde {0,01 K|diffusion} difüzyonu çalıştırıldığında saf float32 güncellemelerin {%84,5|diffusion} kadarını sıfıra yuvarladı ve {1.000 adım|diffusion} sonunda {%386|diffusion} sapma hatasına ulaştı (şemanın ayrıklaştırma hatasının {6.248 katı|diffusion}).",
      "Başarısız kısmi çözüm: adımı float64 hesaplayıp durumu float32 saklamak yine de güncellemelerin {%84,7|diffusion} kadarını kaybetti ve ayrıklaştırma hatasının {6.248 katı|diffusion} düzeyinde kaldı.",
      "Çalışan çözüm: {288 K|diffusion} değerinden sapmayı float32 olarak saklamak yuvarlama hatasını ayrıklaştırma hatasının {%0,325|diffusion} düzeyine indirdi (Kahan toplaması için {35,6 kat|diffusion}, float32 eğilimli float64 durum için {18,6 kat|diffusion}).",
      "Şema doğrulaması: gözlenen yakınsama mertebeleri taşınım, difüzyon ve sığ su için teoriyle uyumlu olarak {2,99, 2,01 ve 2,00|verification} çıktı.",
    ],
    limits: [
      "Bunlar tam bir dinamik çekirdek değil, iki yönde periyodik bir ızgarada sabit katsayılı doğrusal durumlardır. Doğrusal olmayan bir akıda (flux) referans durumun akı içinde ayrıca ele alınması gerekir; bu senaryo test edilmedi.",
      "NumPy her ifadeyi yazıldığı gibi değerlendirir. Fused multiply-add kullanan derlenmiş bir model farklı yuvarlama yapabilir. Linux üzerinde CI, derlenmiş gt4py arka ucunu NumPy ile karşılaştırıyor.",
    ],
    reproduceNote:
      "Yalnızca CPU gerekir. Çalıştırma sonuç dosyalarını ve README tablolarını yeniden üretir. CI, README'deki her sayıyı sonuç dosyalarına göre yeniden hesaplayarak doğrular.",
  },

  "cooling-surrogate": {
    question:
      "Doğrulanmış bir fizik solver'ının yerine nöral bir surrogate geçebilir mi ve bir release gate yayına alınmaması gereken bir kopyayı durdurabilir mi?",
    answer:
      "Eğitim sınırları (training box) içinde evet: float32 surrogate, tek bir CPU iş parçacığında kat kat hızlı çalışırken doğrulanmış ısı solver'ıyla çok yakın sonuçlar veriyor. Aynı derecede önemlisi, fizik tabanlı release gate doğruluk eşiklerinin kaçırdığını yakaladı: int8 quantized bir kopya her iki hata eşiğini de geçti ama test senaryolarının çoğunda bir fizik kontrolünden kaldı; bu yüzden kapı onu engelledi ve üretimi float32 sürümünde tuttu. Bu hataların çoğu enerji dengesinden değil, en serin noktanın duvar yüzeyinden uzaklaşmasından kaynaklanıyor.",
    analysis: [
      {
        label: "Fizik ve solver",
        detail:
          "Kalıp duvarının yarısı boyunca Crank-Nicolson zaman adımlaması ve entalpi tabanlı gizli kristalleşme ısısıyla çalışan 1D sonlu hacimler ısı solver'ı; gizli ısı olmayan durumda kesin analitik seri çözümüne karşı doğrulandı.",
      },
      {
        label: "Veri seti ve izlenebilirlik",
        detail:
          "Her dizisi SHA-256 ile özetlenmiş {6.500|dataset} solver çalıştırması; böylece eğitilen her model sürümü tam olarak hangi veri setinden geldiğine bağlanıyor.",
      },
      {
        label: "Fizik tabanlı release gate",
        detail:
          "Nokta tahminleri yerine üst {%95|gate} güven aralığı sınırlarını değerlendiriyor: soğuma süresi hatası, profil hatası ve beş fizik yasası (sıcaklık sınırları, monoton soğuma, en serin noktanın duvar yüzeyi olması, enerji dengesi ve öngörülen sürede kalıptan çıkış).",
      },
      {
        label: "Güvenli servis yedeklemesi",
        detail:
          "Bir FastAPI servisi, eğitim kutusunun dışındaki girdileri veya herhangi bir fizik kontrolünden kalan tahminleri doğrudan kesin solver'a yönlendiriyor; arka plan izleyicisi de kaydedilen örnekleri yeniden çalıştırıyor.",
      },
    ],
    results: [
      "Doğruluk ve hız (float32, yayına alındı): {%0,055|evaluation} ortalama soğuma süresi hatası ({%95 aralığı %0,052 ile %0,058 arası|evaluation}), solver'a kıyasla {0,271 ms ve 0,342 s|speed} ile tek iş parçacığında {1.266 kat|speed} hızlanma ve {1.000 testten yalnızca 1|evaluation} fizik kontrolü ihlali.",
      "Kapının yakaladığı quantization hatası: int8 kopya iki doğruluk eşiğini de geçtiği halde {1.000 testten 749|evaluation} tanesinde fizik kontrolünden kaldı ve engellendi; yetersiz eğitilmiş hızlı varyant ise {1.000 testten 1.000|evaluation} tanesinde kaldı. int8 hatalarının {677|evaluation} tanesi en serin noktanın duvar yüzeyinden uzaklaşması, {272|evaluation} tanesi sıcaklık sınırları ve enerji dengesi {6|evaluation} kez bozuluyor.",
      "Solver doğrulaması: kesin analitik seri çözüme {2,02|solver} mertebesinde yakınsıyor.",
    ],
    limits: [
      "int8 kopyasının geçtiği doğruluk eşikleri float32 modeline kıyasla oldukça gevşek: kapının kontrol ettiği soğuma süresi yüzdeliğinin {%2|gate} altında, ortalama alan RMSE'sinin ise {1,5 K|gate} altında kalması gerekiyor.",
      "Sabit malzeme özellikleriyle tek boyutlu fizik. Asıl mesele modelin etrafındaki doğrulama mekanizması; kesin bir çözümün varlığı her sayının kontrol edilebilmesini sağlıyor.",
      "Hızlanma bir üretim solver'ına değil, bu repodaki tek CPU iş parçacıklı Python solver'ına göre ölçüldü.",
    ],
    reproduceNote:
      "Yalnızca CPU gerekir. CI testleri çalıştırır, README tablolarını sonuç dosyalarına karşı denetler, boru hattını küçük bir yapılandırmayla koşturur, Docker imajını oluşturur ve biri eğitim kutusunun içinde diğeri dışında iki istek gönderir.",
  },

  "differentiable-optics": {
    question:
      "JAX içinde yuvarlama hatası sınırına kadar doğru çalışan bir dalga optiği simülatörü yazabilir miyim ve bunun gradient'ı gerçekten işe yarıyor mu?",
    answer:
      "Örnekleme koşulları sağlandığı sürece ikisine de evet: JAX propagator'ı kesin analitik Gauss ışınını float64 yuvarlama hatası sınırına kadar yakalıyor ve jax.grad ile faz maskesi optimize etmek, her rastgele başlangıçta hedef RMS hatasını Gerchberg-Saxton yöntemine göre belirgin biçimde düşürüyor. Gerchberg-Saxton yine de hedef bölgeye toplamda biraz daha fazla enerji topluyor; bu da aradaki dengeyi net biçimde ortaya koyuyor.",
    analysis: [
      {
        label: "Propagator'lar",
        detail:
          "JAX içinde skaler tek renkli dalga yayılımı: serbest uzay için açısal spektrum (angular spectrum) yöntemi ve değişken kırılma indisli ortam için split-step yayılımı; her ikisi de kesin analitik çözüme karşı doğrulandı.",
      },
      {
        label: "Paraksiyal olmayan referans",
        detail:
          "Standart Gauss ışını formülü paraksiyal bir yaklaşıklık olduğu için kesin propagator, iki koordinat değişkeninde sayısal integrasyonla (quadrature) çapraz kontrol edilen türetilmiş birinci mertebe bir düzeltmeyle doğrulandı.",
      },
      {
        label: "Aliasing tanısı",
        detail:
          "Örnekleme penceresi fazla daraltıldığında ölçülen hata periyodik FFT taşma (wrap-around) öngörüleriyle örtüşüyor; böylece bozulma sınırları analitik olarak biliniyor.",
      },
      {
        label: "Ters tasarım kurulumu",
        detail:
          "Top-hat faz maskesi tasarımı, aynı hedefler üzerinde ortak {10|design} rastgele başlangıçtan başlayarak jax.grad (Adam) yöntemini klasik Gerchberg-Saxton ile eşleştirilmiş biçimde karşılaştırıyor.",
      },
    ],
    results: [
      "İleri model doğruluğu: kesin Gauss ışınına karşı göreli L2 hatası float64 içinde en fazla {8,43e-16|verification}.",
      "Faz maskesi düzgünlüğü: jax.grad {10 başlangıç|design} boyunca Gerchberg-Saxton'a karşı {0,0735 (diğerinde 0,196)|design} medyan hedef RMS hatasına ulaştı ve eşleştirilmiş {10 çalıştırmanın 10'unu|design} kazandı.",
      "Enerji verimliliği dengesi: Gerchberg-Saxton hedef pencere içine toplamda biraz daha fazla ışık şiddeti düşürüyor ({%95,2 ve %93,1|design}).",
    ],
    limits: [
      "Yalnızca ideal faz maskeli, skaler ve tek renkli dalgalar ele alınıyor; polarizasyon yok.",
      "Gradient descent doğrudan raporlanan metrikleri optimize ederken Gerchberg-Saxton bunu yapmadığı için RMS karşılaştırması doğası gereği gradient descent lehinedir. Kayıp ağırlıkları çalıştırmadan önce sabitlendi.",
      "Yalnızca CPU üzerinde çalışıldı; GPU işlem hızı ölçülmedi.",
    ],
    reproduceNote:
      "CI her push işleminde tüm senaryoları yeniden hesaplar; README ile sonuç dosyaları uyuşmazsa derleme başarısız olur.",
  },

  "cancel-before-synthesis": {
    question:
      "Çoklu kontrollü (multi-controlled) kapılar Qiskit tarafından parçalanmadan önce çalışan kesin bir sadeleştirme geçişi, iki kübitlik kapı sayısında tasarruf sağlar mı?",
    answer:
      "Standart benchmark devrelerinde neredeyse hiç sağlamıyor, çünkü bu devrelerde art arda gelen çoklu kontrollü ters kapılar çok nadir bulunuyor. Buna karşılık aynı koşulu tekrarlanan ifadeler boyunca hesaplayan, kullanan ve geri alan (compute-use-uncompute) alt düzeye indirilmiş (lowered) koşullu programlarda bu geçiş, sentez aşaması onları onlarca iki kübitlik kapıya parçalamadan önce büyük gereksiz oracle çiftlerini temizliyor. Bu programlar yapıları gereği tekrar içerdiği için sonuç, evrensel bir derleyici kazancından çok standart Qiskit boru hatlarının geride ne bıraktığını ölçüyor.",
    analysis: [
      {
        label: "Standart Qiskit bunu neden kaçırıyor",
        detail:
          "Qiskit'in level 2 ve level 3 aşamaları, ters kapıları sadeleştirmeden önce üç veya daha fazla kübitlik her kapıyı parçalıyor. Level 1 ise yalnızca en fazla üç kontrollü bitişik kapıları daha erken sadeleştiriyor. Otomatik testler bu standart davranışların her birini CI'da sabitliyor.",
      },
      {
        label: "Geçiş kuralları",
        detail:
          "Qiskit'in pre_init aşamasının sonunda çalışıyor ve çoklu kontrollü X ile faz kapıları için kesin bit düzeyinde yer değiştirme (commutation) kuralları kullanıyor; üstel matris boyutu yerine kontrol sayısıyla ölçekleniyor. Bilinmeyen kapılar hareket ettirilmeden taramayı güvenli biçimde durduruyor.",
      },
      {
        label: "Benchmark dağılımı",
        detail:
          "Beş boru hattı boyunca IBM Heron temel kapı kümesine (cz, rz, sx, x) derlenen iki zıt test seti: {209|mqt} standart MQT Bench devresi ({3 ile 10 kübit|mqt}), ayrıca Rhyme (arXiv:2401.15073) temel alınarak modellenen {12|lowered} tekrarlı koşullu compute-use-uncompute programı ve {3|lowered} dönüşümlü koşullu kontrol programı.",
      },
      {
        label: "Denklik doğrulaması",
        detail:
          "Sentez öncesinde rastgele girdilerde durum vektörü eşitliği (küresel faz dahil), derleme sonrasında sıfır durumundan başlayarak eşdeğerlik ve küçük rastgele devrelerde tam operatör eşitliği kontrol ediliyor.",
      },
    ],
    results: [
      "Standart MQT Bench ({209|mqt} devre): geçiş {28|mqt} devrede sentez öncesi kapı sildi, ancak level 3 sonunda yalnızca {3|mqt} devre daha az iki kübitlik kapıyla çıktı ({29.523 içinden 20 daha az, yani %0,07|mqt}); hiç gerileme olmadı.",
      "Alt düzeye indirilmiş tekrarlı koşullar: {12 programın 10'unda|lowered} dört standart Qiskit boru hattının en iyisine göre iki kübitlik kapılarda {%59,8 ile %62,7|lowered} arası tasarruf sağladı (kalan {2|lowered} program en fazla {4 kübit|lowered} kullanan kapılar içeriyordu ve CommutativeInverseCancellation bunları zaten yakalıyor).",
      "Dönüşümlü koşullu kontrol ({3|lowered} program): hiçbir şey silmedi; yanlış sadeleştirme yapılmadığını doğruladı.",
      "Kesinlik kontrolleri: {224 devrenin 224'ü|results} geçiş boyunca kesin durumu ve küresel fazı korudu, derlenen {1.120 devrenin 1.120'si|results} de sıfır durumundan başlayarak girdisiyle birebir eşleşti.",
    ],
    limits: [
      "Programlar kamuya açık olmayan Rhyme derleyicisinin çıktısı değil, makaledeki tanımın bir modelidir. Aynı koşuldaki ifadeleri alt düzeye indirmeden önce birleştiren bir derleyici bu geçişe o amaçla ihtiyaç duymaz.",
      "Tam bağlantılı (all-to-all) topoloji, tek temel kapı kümesi, tek seed ve tek Qiskit sürümü kullanıldı. Gerçek bir bağlantı haritasında SWAP kapılarının eklendiği yönlendirilmiş (routed) sayılar ölçülmedi.",
      "Yalnızca kapı sayıları ve derinlik ölçüldü; gürültü modeli veya gerçek donanım çalıştırması yok.",
      "Geçiş yalnızca sadeleştirir ve birleştirir; yeniden sentez yapmaz. Hedef kübit üzerindeki bir h kapısı gibi ötesine geçemediği bir kapıya gelince aramayı sonlandırır.",
    ],
    reproduceNote:
      "Yalnızca CPU gerekir, bir dizüstü bilgisayarda birkaç dakika sürer. Son komut README'deki yanıtı ve tabloları sonuç dosyalarından üretir. CI testleri, mypy ve vulture'ı çalıştırır, README'nin sonuç dosyalarıyla eşleştiğini denetler ve her boru hattını küçük devrelerde koşturur.",
  },

  "tenant-guard": {
    question:
      "Çok kiracılı (multi-tenant) bir API'de bir kiracı, kiracı filtresini unutan bir uç noktadan bile olsa başka bir kiracının verisini okuyabilir veya değiştirebilir mi?",
    answer:
      "Uygulamanın altında izolasyonu PostgreSQL row-level security (RLS) zorunlu kıldığında hayır. Uygulama katmanındaki ORM filtreleri, bir uç nokta ham SQL çalıştırdığı ya da kiracı kapsamını unuttuğu anda veri sızdırıyor; oysa veritabanı düzeyinde zorlanan RLS hem temiz hem de kasten hatalı yazılmış uç noktalarda kiracılar arası tüm girişimleri engelledi ve istek başına milisaniyenin altında medyan ek yük getirdi.",
    analysis: [
      {
        label: "Saldırı matrisi",
        detail:
          "Her biri {3 role|isolation} sahip {3 kiracı|isolation}, ORM filtresini devre dışı bırakan veya ham SQL çalıştıran kasten hatalı uç noktalar da dahil olmak üzere listeleme, okuma, güncelleme, silme ve sahte başlıklı sohbet rotalarında diğer tüm kiracıların kayıtlarına saldırıyor.",
      },
      {
        label: "Savunma yapılandırmaları",
        detail:
          "Aynı {252|isolation} denemelik matrise karşı dört kurulum test edildi: ORM filtresi ve RLS birlikte (yayına alınan), yalnızca RLS, yalnızca ORM filtresi ve ikisinin de olmadığı kontrol kurulumu (korumasız {72 okumanın 72'sinin|isolation} geçtiğini doğrulamak için).",
      },
      {
        label: "Veritabanı katmanında zorlama",
        detail:
          "Uygulama, RLS'yi aşamayan süper kullanıcı dışı bir PostgreSQL rolüyle bağlanıyor ve aktif kiracıyı her işlemde (transaction) SET LOCAL ile bağlıyor.",
      },
      {
        label: "Kimlik doğrulama ve gecikme ölçümü",
        detail:
          "Geçersiz token'lar CI içinde canlı bir Keycloak konteynerine karşı test ediliyor (süresi dolmuş, yanlış issuer, yanlış audience, alg=none, eksik kiracı, kurcalanmış payload, döndürülmüş imzalama anahtarı). Ek yük ise aynı uç noktanın koruma açık ve kapalı halleri arasında her biri {3.000|overhead} istek üzerinden karşılaştırılıyor.",
      },
    ],
    results: [
      "Kiracılar arası izolasyon ({252|isolation} deneme): filtre ve RLS birlikteyken ya da yalnızca RLS varken {0|isolation} deneme başarılı oldu; yalnızca ORM filtresiyle {108|isolation} sızıntı yaşandı (tamamı hatalı uç noktalardan) ve ikisi de yokken {198|isolation} sızıntı oldu.",
      "Token reddi (canlı Keycloak): geçersiz veya kurcalanmış {13 token'ın 13'ü|tokens} reddedildi.",
      "İstek gecikmesi ek yükü: istek başına eklenen medyan (p50) gecikme {0,61 ms|overhead}.",
    ],
    limits: [
      "Token başına tek kiracı destekleniyor. Birden fazla Keycloak organizasyonuna üye kullanıcılar için ayrıca açık bir kiracı seçme adımı gerekir.",
      "Token iptali (revocation) kontrol edilmiyor; bu yüzden erişim token'larının kısa ömürlü tutulması gerekir.",
      "Argo CD uygulaması yalnızca şema düzeyinde doğrulandı, gerçek bir kümeye senkronize edilmedi.",
    ],
    reproduceNote:
      "Entegrasyon testleri ve deneyler için PostgreSQL, Redis ve Keycloak gerekir. CI her push işleminde üçünü de konteyner olarak başlatıp aynı komutları çalıştırır.",
  },

  "sql-under-compression": {
    question:
      "Küçük bir açık kod modeli llama.cpp için quantized edildiğinde kaç doğru SQL yanıtı kaybeder; buna karşılık dosya boyutu, bellek ve hız açısından ne kazandırır?",
    answer:
      "4-bit quantization gerçek SQL çalıştırma doğruluğundan kayba yol açıyor; 8-bit ve 5-bit ise tüm Spider geliştirme setinde saptanabilir bir kayıp göstermiyor. Buna karşılık 4-bit, model dosyasını f16'nın üçte birine indiriyor ve iki katından fazla hızda token üretiyor; ancak llama.cpp'nin çalışma anında ağırlıkları yeniden paketlemesi (repacking) yüzünden q4_k_m, q5_k_m'den daha fazla RAM tüketiyor.",
    analysis: [
      {
        label: "Veri seti ve prompt",
        detail:
          "Gerçek SQLite şemaları üzerinde Spider geliştirme setinin {1.034|full} sorusunun tamamı. Her prompt yalnızca CREATE TABLE ifadelerini ve soruyu içeriyor; greedy kod çözmeyle (sıcaklık {0|f16Full}, en fazla {256|f16Full} yeni token) çalıştırılıyor.",
      },
      {
        label: "Karşılaştırılan duyarlılıklar",
        detail:
          "Qwen2.5-Coder-1.5B-Instruct modelinin dört llama.cpp formatı: f16 referans, q8_0, q5_k_m ve q4_k_m.",
      },
      {
        label: "Puanlama ve eşleştirme",
        detail:
          "Çalıştırma doğruluğu, üretilen ilk SQL ifadesinin SQLite üzerinde tam olarak referans satırları döndürüp döndürmediğini kontrol ediyor. Her duyarlılık düzeyi yalnızca fikir ayrılıkları üzerinden kesin iki yönlü işaret testiyle (sign test) soru soru f16 ile eşleştiriliyor.",
      },
      {
        label: "Donanım izolasyonu",
        detail:
          "Dosya boyutu, tepe bellek (VmHWM) ve saniye başına token hızı, makine farklarının sıkıştırma etkisiyle karışmaması için dört duyarlılık düzeyinin tek bir {2|speedFiles} vCPU'lu GitHub runner'ında art arda çalıştırılmasıyla ölçülüyor.",
      },
    ],
    results: [
      "4-bit doğruluk kaybı: q4_k_m, {1.034|full} sorudan {614|q4Full} tanesini doğru yanıtladı; f16'daki {647|f16Full} doğruya göre {3,2 puanlık|accuracyRun} bir düşüş ({59 soru kaybedildi, 26 soru kazanıldı|q4Full}, kesin işaret testi {p < 0,001|q4Full}).",
      "Daha yüksek duyarlılıklar: q8_0 ({6|q8Full} kayıp, {5|q8Full} kazanç) ve q5_k_m ({14|q5Full} kayıp, {20|q5Full} kazanç) f16 karşısında istatistiksel olarak anlamlı bir kayıp göstermedi.",
      "Boyut, hız ve bellek: q4_k_m, {f16 boyutunun üçte biri|speedFiles} kadar yer kaplıyor ve {saniyede 2,6 kat fazla token|speedRun} üretiyor; buna rağmen llama.cpp yeniden paketlenmiş bir ağırlık kopyası ({596,53 MiB|q4Load}) tuttuğu için q5_k_m'den daha fazla tepe RAM kullanıyor ({2,03'e karşı 1,56 GB|speedFiles}).",
    ],
    limits: [
      "Eğitiminde büyük olasılıkla görmüş olduğu herkese açık bir veri setinde tek bir küçük model. Önemli olan mutlak doğruluk değil, duyarlılık düzeyleri arasındaki karşılaştırma.",
      "{200|speedFiles} soruluk ilk çalıştırmam 4-bit kaybını göremedi ({p = 0,42|q4First}). Bunu yalnızca tam veri seti yakalayabildi.",
      "Hız, paylaşımlı tek bir makinedeki tek bir çalıştırmaya dayanıyor; başka makineler farklı hızlar verir.",
    ],
    reproduceNote:
      "Ya da GitHub Actions sekmesinden tüm sorular ve dört duyarlılık düzeyiyle benchmark iş akışını çalıştırabilirsiniz. Yayımlanan doğruluk çalıştırması aynı anda dört GitHub makinesinde {1 saat 41 dakika|accuracyRun} sürdü.",
  },

  "release-gate": {
    question:
      "Bu aday model mevcut sürümün yerini alabilir mi, alamazsa neden? Peki benchmark karar vermeye yetmiyorsa yanıt ne olmalı?",
    answer:
      "Bir release gate, sonucu belirsiz bir benchmark'ı asla onay olarak görmemeli. Gerçek sql-under-compression verisi üzerinde kapı, güçlü hızlanmasına rağmen doğruluk kaybı politika sınırını aştığı için q4_k_m'yi bekletiyor (hold), q8_0'ı yayına alıyor (ship) ve çok fazla soruda fikir ayrılığı olduğundan politikayı ihlal eden bir gerilemeyi dışlayamadığı için q5_k_m'ye karar verilemez (cannot tell) yanıtını veriyor.",
    analysis: [
      {
        label: "Üç yönlü karar",
        detail:
          "Beklet (hold), istatistiksel olarak anlamlı bir kaybın politika sınırını aştığı anlamına gelir; karar verilemez (cannot tell), bir kayıp kanıtlanmadığı ama çalıştırmanın izin verilen boyuttaki bir kaybı yakalayacak istatistiksel güce sahip olmadığı durumdur; yayına al (ship) kalan her şeyi kapsar.",
      },
      {
        label: "Eşleştirilmiş istatistikler",
        detail:
          "Adayı ve referansı yalnızca fikir ayrılıkları (kayıp ve kazanç) üzerinden kesin iki yönlü işaret testiyle soru soru eşleştirir; ardından yayına al ile karar verilemez kararlarını ayırmak için o ayrılık sayısında yakalanabilecek en küçük net kaybı hesaplar.",
      },
      {
        label: "Varsayılan politika",
        detail:
          "{0,05|policy} anlamlılık düzeyinde en fazla {1 puan|policy} doğruluk kaybına izin verir, en az {1,2 kat|policy} hız şartı arar ve tepe belleği {4 GB|policy} ile sınırlar (hız ve bellek yalnızca yayına al ya da beklet sonucu üretir).",
      },
      {
        label: "Doğrulama",
        detail:
          "Repoya eklenmiş sql-under-compression çıktılarıyla ve çalışan servise q4_k_m bekletme kararını soran canlı bir Docker Compose CI kontrolüyle test edildi.",
      },
    ],
    results: [
      "q4_k_m kararı (beklet): f16'ya karşı {59 soru kaybedildi, 26 soru kazanıldı|q4Data} ({p = 0,00045|statsTests}); hız {2,6 kat|speedData} olmasına rağmen {1 puanlık|policy} sınırı aşıyor.",
      "q8_0 ve q5_k_m kararları: q8_0 yayına alınıyor; q5_k_m ise farklı yanıt verilen {34|statsTests} soru içinde {1 puan|policy} düzeyinde bir gerileme gizlenebileceği için karar verilemez dönüyor.",
      "Yakalanabilir kayıp eşikleri: işaret testinin yakalayabildiği en küçük net kayıp q8_0, q5_k_m ve q4_k_m için sırasıyla {9, 14 ve 21 soru|statsTests}.",
      "Test paketi: CI'da {134 test|ci} geçiyor ({118 backend testi ve 16 frontend testi|ci}).",
    ],
    limits: [
      "Kapı, gözlenen kaybı izin verilen sınırla karşılaştırır; biçimsel bir non-inferiority testi değildir.",
      "Sürüm kaydı tek süreç için tek bir JSON dosyasında tutulur; kimlik doğrulama yoktur.",
    ],
    reproduceNote:
      "Bunun ardından uygulama localhost üzerinde çalışır. data/ klasöründeki dosyalar satır sonları dışında benchmark'ın sonuç dosyalarının birebir kopyasıdır.",
  },

  "how-many-questions": {
    question:
      "Bir değerlendirme (eval) setinin, örneğin 4-bit bir kopya gibi yeni bir model sürümünün eskisinden daha kötü yanıt verdiğini görebilmesi için kaç soruya ihtiyacı vardır?",
    answer:
      "Gerekli örneklem büyüklüğü iki büyüklüğe bağlıdır: yakalamak istediğiniz gerileme miktarı ve iki model sürümünün farklı yanıt verdiği soruların oranı. Kesin eşleştirilmiş işaret testi, sql-under-compression projesindeki küçük pilot çalıştırmanın 4-bit SQL gerilemesini neden kaçırdığını gösteriyor: şanssız değil, istatistiksel gücü ciddi biçimde yetersizdi; ayrıca normal yaklaşıklıklar küçük değerlendirmelerde gereken soru sayısını olduğundan düşük tahmin ediyor.",
    analysis: [
      {
        label: "İstatistiksel model",
        detail:
          "İki model de aynı soruları yanıtladığı için yalnızca fikir ayrılıkları (kayıp ve kazanç) bilgi taşır. Fikir ayrılığı sayısı binom dağılımına uyar; ayrılık koşulu altında bir sorunun kaybedilme olasılığı (ayrılık oranı + kayıp) bölü ayrılık oranının iki katıdır.",
      },
      {
        label: "Kesin hesaplama",
        detail:
          "Kesin binom ayrılık olasılıklarını tam sayı tabanlı iki yönlü işaret testi eşiklerine (varsayılan düzey {0,05|readme}) karşı toplar; yalnızca toplamı {1e-18|readme} altında kalan kuyruk terimlerini atar.",
      },
      {
        label: "Yuvarlama hassasiyeti",
        detail:
          "Oranları tek ondalığa yuvarlamanın örneklem planlarını kaydırmaması için tamamlanmış bir çalıştırmadan ham tam sayı değerlerini (kayıp, kazanç, toplam) doğrudan okuyan --from seçeneğini sunar.",
      },
      {
        label: "Doğrulama",
        detail:
          "{47 soruya|readme} kadar tüm olası sonuçların tam sayımıyla ({1e-12|readme} hata payı içinde), doğrudan işaret testi taramalarıyla ve sql-under-compression içindeki yayımlanmış her eşikle karşılaştırılarak doğrulandı.",
      },
    ],
    results: [
      "sql-under-compression üzerindeki test gücü ({1.034 soruda 85|readme} ayrılık, {59 soru kayıp, 26 kazanç|readme}, {3,2 puan|readme} kayıp): kaybı {%80|readme} güçle yakalamak için {668 soru|readme} gerekiyor; {200 soruluk|readme} bir çalıştırmanın şansı yalnızca {%26,9|readme}.",
      "Çalıştırma boyutuna göre güç eğrisi: {100 soruda|powerTests} {%11|powerTests} düzeyinden tüm {1.034|powerTests} soruda {%94|powerTests} düzeyine çıkıyor.",
      "Kesin hesap ve normal yaklaşıklık: normal yaklaşıklık planı {668|decisions} yerine {626 soru|decisions} olarak olduğundan küçük tahmin ediyor ({%7|decisions} eksik). Yuvarlanmış girdiler ({%8,2|readme}, {3,2 puan|readme}) planı {663 soruya|readme} ve {200|readme} sorudaki gücü {%27,1|readme} düzeyine kaydırıyor.",
      "Yakalanabilir en küçük kayıp ({%8,2|readme} ayrılık oranı ve {%80|readme} güçte): {200 soruda|readme} {5,8 puan|readme} ve {1.034|readme} soruda {2,6 puan|readme}. CI'da {132 test|ci} geçiyor.",
    ],
    limits: [
      "İki girdi de birer varsayımdır. Bir çalıştırmanın az önce ölçtüğü kaybı o çalıştırmanın kendi p-değerini açıklamak için kullanmak döngüsel olur. Bir plan, önem taşıyacak en küçük kaybı (örneğin bir sürümün izin verilen en büyük kaybını) temel almalıdır.",
      "Pilot çalıştırmadaki ayrılık oranı da kendi içinde belirsizdir. Aynı kayıp için daha yüksek ayrılık oranı daha fazla soru gerektirir; bu yüzden güvenli seçim pilot aralığının üst ucunu almaktır.",
      "Sorular bağımsız kabul edilir. Spider soruları {20 veritabanını|readme} paylaşır ve aynı veritabanındaki sorular birlikte başarısız olma eğilimindedir. Böyle durumlarda gerçek gürültü işaret testinin varsaydığından büyüktür ve bu aracın ürettiği plan gereğinden küçük kalır.",
      "Yalnızca kayıp sayılır. Test release-gate'teki gibi iki yönlüdür, ancak güç hesabı yalnızca kazanılandan fazla soru kaybeden çalıştırmaları sayar.",
      "Soruların {%80|readme} ve fazlası ayrıştığında bir soru eklemek gücü hafifçe düşürebilir ve daha küçük bir çalıştırma da hedefe ulaşabilir: {%95|readme} ayrılık ve {73 puan|readme} kayıpta araç {15 soru|readme} bildirirken {13|readme} soru zaten {%80|readme} güce ulaşır. {%80|readme} altında böyle bir duruma rastlanmadı.",
      "Çalıştırmalar {100.000 soruya|readme} kadar desteklenir; daha fazlasını gerektiren bir plan bunu açıkça bildirir. Ölçülen en yavaş plan {14 s|readme} sürdü.",
    ],
    reproduceNote:
      "Klonlayıp hiçbir şey kurmadan çalıştırabilirsiniz: araç yalnızca Python standart kütüphanesini kullanır. İlk komut yukarıdaki planı, üçüncüsü tam bir çalıştırmanın görebileceği en küçük kaybı yazdırır. Test araçları yalnızca kontroller için gerekir. CI ruff, strict modda mypy, vulture ve testleri çalıştırır.",
  },

  "table-aware-chunking": {
    question:
      "Aynı boyut bütçesi ve aynı embedding modeliyle, tabloları bütün bırakan bir chunker uzunluğa göre kesen bir chunker'a kıyasla bir sorunun kanıtını daha sık bulur mu?",
    answer:
      "Test edilen her iki chunk bütçesinde de sabit token pencerelerine karşı evet; çünkü düz uzunluk kesmeleri tablo satırlarını başlıklarından ve çevreleyen bağlamdan koparıyor. Özyinelemeli paragraf ve satır bölücüye karşı ise tablo duyarlı chunking yalnızca tabloların bölünmeye zorlandığı daha dar chunk bütçesinde belirgin biçimde öne geçiyor.",
    analysis: [
      {
        label: "Veri seti ve bölümler",
        detail:
          "{2.789|manifest} sayfa ve toplam {8.281|manifest} soru içeren FinQA finansal rapor derlemi ({6.251|manifest} eğitim, {883|manifest} geliştirme ve {380|manifest} test sayfası üzerinde {1.147|manifest} test sorusu).",
      },
      {
        label: "Kanıt dağılımı",
        detail:
          "Değerlendirilen {1.147|manifest} test sorusunun {706|manifest} tanesi yalnızca tablo kanıtı, {283|manifest} tanesi yalnızca metin kanıtı, {158|manifest} tanesi ise hem tablo hem metin kanıtı gerektiriyor.",
      },
      {
        label: "Chunker'lar ve bütçeler",
        detail:
          "Sabit token pencereleri, özyinelemeli paragraf/satır bölücü ve tabloları bütün tutan ya da başlıkları tam satır gruplarında tekrarlayan yapı duyarlı chunker, {128|cmp} ve {256|cmp} token bütçelerinde eşleştirilerek karşılaştırılıyor.",
      },
      {
        label: "Retrieval ve istatistikler",
        detail:
          "Tüm varyantlar {2.789|manifest} sayfanın tamamında multilingual-e5-small kullanıyor; eşleştirilmiş karşılaştırmalar ve sayfa kümeli bootstrap aralıklarıyla kanıt recall@5 üzerinden puanlanıyor. Önceden belirlenen karşılaştırmalar sonradan eklenen bağlam ön eki varyantından ayrı tutuluyor.",
      },
    ],
    results: [
      "Sabit token pencerelerine karşı ({1.147|cmp} FinQA test sorusunun tamamı): {256 token|cmp} bütçesinde {+9,3|cmp} recall@5 puanı ({%95 aralığı +5,7 ile +13,0 arası|cmp}) ve {128 token|cmp} bütçesinde {+11,7|cmp} puan ({+8,1 ile +15,3 arası|cmp}).",
      "Özyinelemeli bölücüye karşı: {256 token|cmp} bütçesinde ölçülebilir bir fark yok ({+1,2, aralık -0,6 ile +3,1 arası|cmp}), {128 token|cmp} bütçesinde ise belirgin bir {+3,3|cmp} puanlık kazanç ortaya çıkıyor.",
    ],
    limits: [
      "Tek alan (finansal raporlar), tek küçük embedding modeli ve yalnızca İngilizce.",
      "Yalnızca retrieval ölçüldü; dil modeli yanıtları puanlanmadı.",
    ],
    reproduceNote:
      "CPU üzerinde çalışır. Komut FinQA verisini indirip doğrular, chunk'lara ayırır, embedding üretir, arar, karşılaştırır ve tüm tabloları yazdırır. CI her push işleminde testleri ve küçük bir smoke çalıştırmasını koşturur.",
  },

  "gpu-fleet-scheduling": {
    question:
      "Eski ve yeni GPU'ları bir arada barındıran bir filoda, scheduler hangi işin hangi GPU tipinde en iyi çalıştığını bildiğinde işler ne kadar daha erken biter?",
    answer:
      "Benchmark GPU hızlanmaları varsayıldığında tip duyarlı yerleştirme ortalama iş bitirme süresini kabaca yarıya indiriyor; bu kazanç daha kısa kuyruklardan değil, işlerin daha hızlı boş GPU'lara yerleştirilmesinden geliyor. Trace'in kendi tekrarlanan işleri daha yeni bir GPU'da neredeyse hiç hızlanmadı. {%6,7|sensitivity} değeri, trace'in kendisinin ölçtüğü bir kazanç değil, her benchmark farkının uydurulan üssün hâlâ biraz üzerindeki {0,1|sensitivity} üssüne yükseltildiği karşılaştırmadır.",
    analysis: [
      {
        label: "Küme trace'i ve filo",
        detail:
          "Beş GPU tipine yayılan {6.742 GPU|fleet} içeren Alibaba PAI üretim trace'i; eşleştirilmiş seed'ler ve bootstrap aralıklarıyla iki günlük on ayrı pencere boyunca yeniden oynatıldı.",
      },
      {
        label: "Simülatör ve kuyruk kontrolleri",
        detail:
          "Kesirli GPU paylaşımını ve best-fit paketlemeyi modelleyen ayrık olay (discrete-event) simülatörü. Politika çalıştırmalarından önce kesin kuyruk teorisine karşı doğrulandı: M/M/1, M/M/c (Erlang C), M/D/1 (Pollaczek-Khinchine) ve Little yasası.",
      },
      {
        label: "Mekanizma kontrolü",
        detail:
          "Trace'in kendi yükünde ortalama kuyruk beklemesi her iki scheduler için de bir saniyenin altında kalıyor; bu da bitirme süresindeki herhangi bir tasarrufun kuyruklardan değil GPU hız farklarından geldiğini doğruluyor.",
      },
      {
        label: "Ampirik kalibrasyon",
        detail:
          "Benchmark hız tablosu, trace içinde birden fazla GPU tipinde çalışmış tekrarlı işlerle (aynı PAI grup etiketi ve GPU isteğiyle eşleştirilerek) çapraz kontrol edildi; ardından hız farkı ölçekleme üssü sıfırdan benchmark farklarının karesine kadar tarandı.",
      },
    ],
    results: [
      "Benchmark hız varsayımları: ortalama iş bitirme süresi {%53|main} azalıyor ({%95 GA %52 ile %54 arası|main}), {83,3 dakikadan 39,3 dakikaya|main} inerek eşleştirilmiş {10 seed'in 10'unda|main} kazanıyor; tüm hız farklarını yarıya indirmek bile {%30,5|sensitivity} kazanç sağlıyor.",
      "Ampirik trace kalibrasyonu: hem K80 sınıfı hem P100 GPU'larda çalışan {9.241 iş|calibration} boyunca medyan çalıştırma eski GPU'da benchmark'ların öngördüğü {3,10|calibration} kat yerine yalnızca {1,01 kat|calibration} uzun sürdü.",
      "Gerçekçi ölçeklenmiş kazanç: hız farklarını {0,1|sensitivity} üssüne indirmek (ki tekrarlı işlerin gösterdiğinden hâlâ biraz yüksek) scheduling kazancını {%6,7|sensitivity} düzeyine çekiyor.",
      "Kuyruk teorisi doğrulaması: kesin M/M/1, M/M/c ve M/D/1 teorisine karşı {5 senaryonun|validation} tamamı bir standart hata içinde kaldı.",
    ],
    limits: [
      "Trace bir işin başka bir GPU'da ne kadar hızlı çalışacağını söylemediği için hız tablosu benchmark'lardan geliyor. Bunu trace ile kontrol ettim: iki veya daha fazla GPU tipinde çalışan {11.519 tekrarlı işin|calibration} çalışma sürelerine uydurulduğunda hız farkı üssü {-0,12|calibration}, tek görevli ve tek örnekli uzun çalıştırmalarda ise {+0,05|calibration} ({%95 GA +0,02 ile +0,09 arası|calibration}) çıkıyor. Bu işlerin daha hızlı GPU'larda neden neredeyse hiç hızlanmadığı açık bir soru; ayrıca aynı işin farklı tiplerdeki çalıştırmaları birebir aynı girdilere sahip olmayabilir.",
      "Ağ topolojisi ve aynı GPU'yu paylaşan işler arasındaki girişim (interference) modellenmedi.",
    ],
    reproduceNote:
      "İndirilen trace dosyası yayımlanan sağlama toplamlarıyla (checksum) doğrulanır. CI testleri çalıştırır, README tablolarının sonuç dosyalarıyla uyuştuğunu denetler, her deneyi repoya ekli altı saatlik trace örneğinde koşturur ve kalibrasyonu yine ekli tekrarlı iş örneğinde çalıştırır.",
  },

  "spec-decode-under-load": {
    question:
      "Speculative decoding, taslak token'ları kontrol etmenin neredeyse bedava olduğu boş bir GPU'da tek bir isteği hızlandırır. Eşzamanlı vLLM yükü altında ise reddedilen tahminler diğer isteklerin hesaplama gücünü harcar: her drafter hangi eşzamanlılık düzeyinde kazanç sağlamayı bırakır ve spekülasyon greedy yanıtları değiştirir mi?",
    answer:
      "Hafif, tek katmanlı EAGLE-3 taslakları tek akışlı işlem hızını ikiye katlıyor ve yüksek eşzamanlı yüklerin içine kadar referanstan hızlı kalıyor; taslak uzunluğunu kısaltmak ise başa baş noktasını daha da ileri taşıyor. Prompt n-gram araması düşük eşzamanlılıkta avantajını kaybediyor; bağımsız bir Qwen3-0.6B draft modeli ise yüksek kabul oranına rağmen ek taslak geçişleri gecikmeyi şişirdiği için her yük düzeyinde yavaşlatıyor. Batch-invariant zamanlama açıldığında EAGLE-3, greedy referans yanıtlarını token token birebir üretiyor.",
    analysis: [
      {
        label: "Modeller ve drafter'lar",
        detail:
          "vLLM 0.33.0 ile tek bir NVIDIA A100-SXM4-40GB üzerinde BF16 ve resmi W8A16 FP8 formatlarında Qwen3-8B ({82 çalıştırma|summary}, {0|tables} başarısız istek); prompt n-gram araması, bağımsız Qwen3-0.6B ve RedHatAI'ın tek katmanlı EAGLE-3 başlığı {1, 3 ve 5|tables} taslak uzunluklarında karşılaştırıldı.",
      },
      {
        label: "İş yükleri ve yük taraması",
        detail:
          "İki zıt iş yükü (Spider geliştirme setinin {1.034|tables} SQL prompt'unun tamamı ve {80|tables} MT-Bench ilk turu), prefix caching kapalı ve greedy kod çözmeyle dört kapalı döngü eşzamanlılık düzeyinde (aynı anda {1, 8, 32 ve 128|tables} istek) test edildi.",
      },
      {
        label: "Telemetri ve kayıpsızlık",
        detail:
          "Konum bazlı taslak kabul oranları vLLM /metrics çıktısından kaydedildi ve istemciye akan chunk'larla çapraz kontrol edildi. Greedy token bazlı kayıpsızlık ve SQL çalıştırma doğruluğu hem VLLM_BATCH_INVARIANT=1 açık hem kapalı olarak denetlendi; ayrıca A100 saati başına {0,816 USD|tables} üzerinden servis maliyeti hesaplandı.",
      },
    ],
    results: [
      "MT-Bench üzerinde BF16 EAGLE-3: aynı anda {1|tables} istekte {154 token/s|tables} ({2,03 kat|tables}) ve {32|tables} istekte {3.007 token/s|tables} ({1,59 kat|tables}); yaklaşık {112|tables} istek civarında referansın altına düşüyor ({128|tables} istekte {0,94 kat|tables}). Taslak uzunluğunu {1|tables} token'a indirmek {128|tables} istekte hâlâ kazandırıyor ({5.011'e karşı 4.722 token/s|tables}, {1,06 kat|tables}, milyon çıktı token'ı başına {0,045 USD|tables}).",
      "FP8 + EAGLE-3: aynı anda {1|tables} istekte {221 token/s|tables} hızına ulaşıyor ({4 ms|tables} medyan TPOT, tek başına FP8'e göre {1,88 kat|tables} ve BF16'ya göre {221'e karşı 76 token/s|tables}); avantaj yaklaşık {50|tables} istekte bitiyor (Spider'da {28|tables}).",
      "Diğer drafter'lar: prompt n-gram araması aynı anda {6 ile 18|tables} istek arasında referansın altına düşüyor ({128|tables} istekte {0,46 kat|tables}); bağımsız Qwen3-0.6B en yüksek kabul oranına ulaşmasına rağmen (Spider'da {3,22 token/adım|tables}) üç taslak geçişi medyan TTFT'yi {30 ms'den 130 ms'ye|tables} çıkardığı için her yükte {0,39 ile 0,94 kat|tables} aralığında kalıyor.",
      "Kayıpsızlık ve telemetri kontrolü: VLLM_BATCH_INVARIANT=1 açıkken EAGLE-3, aynı anda hem {8 hem 128|tables} istekte {1.034 Spider sorusunun 1.034'ünde|tables} referansla birebir örtüşüyor ({8|tables} istekte {1,56 kat|tables} hızlanma). Puanlanan {45|tables} Spider çalıştırması boyunca SQL doğruluğu {%67,8 ile %68,9|tables} arasında kaldı (tüm eşleştirilmiş işaret testlerinde {p >= 0,180|tables}); batch-invariant olmayan {1.192|tables} ayrışmanın her birinde iki rakip token da ilk {20|tables} içinde kaldı ({499|tables} tanesinde logprob farkı {0,01|tables} altında, medyan {0,1250|tables}) ve istemci chunk çıktıları motor metrikleriyle eşleşti (yük {1|tables} düzeyinde EAGLE-3 için {2,30 ve 2,29|tables}, n-gram için {1,16 ve 1,16|tables}).",
    ],
    limits: [
      "Tek GPU (NVIDIA A100-SXM4-40GB, sm_80), tek model ailesi (Qwen3-8B) ve vLLM 0.33.0. Yerel FP8 Tensor Core'lara sahip Hopper veya Blackwell GPU'larda yüksek eşzamanlı FP8 prefill, Ampere'in yalnızca ağırlık tabanlı W8A16 Marlin yolundan daha ileri ölçeklenir.",
      "Yalnızca greedy kod çözme ve MT-Bench'te yalnızca ilk turlar test edildi; sıfır olmayan sıcaklıkla örnekleme kabul oranlarını değiştirir, prefix caching açık çok turlu sohbetler de prefill maliyetini etkiler.",
    ],
    reproduceNote:
      "Test paketi ve sahte motorla (mock-engine) kuru çalıştırma GPU gerektirmez ve her push işleminde CI'da çalışır. Repoya ekli {82|summary} A100 çalıştırma dosyasından tabloları ve SVG grafikleri yeniden üretmek CPU'da birkaç saniye sürer; tam GPU kampanya betikleri run/ klasöründedir.",
  },

  "int4-gemv-cuda": {
    question:
      "Tek token'lık LLM decode işlemi her katman ağırlığını tek bir çarpma-toplama için yalnızca bir kez okur; bu yüzden tamamen bellek bant genişliğine bağımlıdır. Özel yazılmış bir CUDA 4-bit ağırlık GEMV kernel'ı Turing, Ampere ve Blackwell GPU'larda DRAM tavanına ne kadar yaklaşabilir?",
    answer:
      "4-bit register açma (unpacking) işlemini doğrudan nokta çarpımının içine kaynaştırmak (fusing) ham DRAM okuma tavanına yaklaşıyor ve tekli batch'te Blackwell ile Turing GPU'larda fp16 cuBLAS'ı kabaca üç kat geçiyor; buna karşılık cuBLAS öncesi fp16'ya dequantize etmek ek bellek trafiği yüzünden ağır biçimde geride kalıyor. float32 içinde biriktirme yapmak, PyTorch'un bfloat16 tinygemm performansını yakalarken en kötü durum sayısal hatasını bir mertebe düşürüyor ve Tensor Core'lar FP32 çekirdeklerini geçene kadar küçük batch'lerde fp16 cuBLAS'ın önünde kalıyor.",
    analysis: [
      {
        label: "Format ve kernel",
        detail:
          "Simetrik grup bazlı 4-bit ağırlıklar (float16 ölçeklerle grup boyutu {128|blackwell}, ağırlık başına {4,125 bit|blackwell}): 128-bit birleşik (coalesced) yüklemeler sekiz nibble'ı float32 mantissa bit işlemleriyle doğrudan register içinde açıyor ve dequantize edilmiş ağırlıkları DRAM'e yazmadan warp'lar boyunca indirgiyor.",
      },
      {
        label: "Donanım ve matris boyutları",
        detail:
          "7B ve 70B katman boyutlarında {1 ile 32|blackwell} arası batch büyüklükleriyle 1 Hz sıcaklık ve güç telemetrisi altında üç GPU mimarisinde test edildi: Blackwell sm_120 (RTX PRO 6000 Server, {96 GB|blackwell} GDDR7), Turing sm_75 (Tesla T4) ve Ampere sm_86 (RTX 3050 Laptop).",
      },
      {
        label: "Soğuk L2 zamanlaması",
        detail:
          "Her çağrının gerçekten DRAM'den okuma yapması için Blackwell'in {128 MB|blackwell} L2 cache'ini aşacak şekilde {12 ile 47|blackwell} farklı ağırlık kopyası arasında dönen CUDA-graph tekrarları (boyut ve batch başına {50|blackwell} tekrar).",
      },
      {
        label: "Doğruluk ve derleyici",
        detail:
          "Hizalı, şablon dışı batch {3|blackwell} ve çok dilimli batch {40|blackwell} boyutlarında kesin float64 referans çarpımlarına karşı doğrulandı; CI, sm_75, sm_80 ve sm_90 için nvcc 12.8 ve nvcc 13.5 ile register spill kontrolleriyle derleme yapıyor.",
      },
    ],
    results: [
      "Blackwell (RTX PRO 6000, {1.598 GB/s|blackwell} tepe, {1.530 GB/s|blackwell} düz okuma tavanı): batch {1|blackwell} düzeyinde {1.030 ile 1.289 GB/s|blackwell} ({1.301 ile 1.435 GB/s|blackwell} düzeyindeki fp16 cuBLAS'tan {2,91 ile 3,57 kat|blackwell} daha hızlı), batch {8|blackwell} düzeyine kadar {1,28 ile 1,53 kat|blackwell} önde kalıyor; zamanlanan {96|blackwell} yapılandırmada ({28 ile 48 C|blackwell}) p10 ile p90 yayılımı {%5,9|blackwell} altında.",
      "PyTorch tinygemm karşısında sayısal doğruluk: bfloat16 tinygemm işlem hızını yakalarken ({1.018 ile 1.347 GB/s|blackwell}) float64'e göre en kötü durum göreli hatasını {10 kat|blackwell} düşürüyor ({2,16e-04 ve 2,14e-03|blackwell}).",
      "Turing (Tesla T4, {320 GB/s|t4} tepe, {269 GB/s|t4} düz okuma, {48 ile 62 C|t4}): {182 ile 199 GB/s|t4} medyan (fp16 cuBLAS'a göre {2,78 ile 2,99 kat|t4}, {70 W|t4} kart güç sınırına takılmadan önce {259 GB/s|t4} tepe), oysa önce dequantize edip sonra cuBLAS çağıran basit yol {19 ile 20 GB/s|t4} düzeyine düşüyor ({0,29 ile 0,30 kat|t4}).",
      "Ampere dizüstü (RTX 3050): en iyi tekrarlar {167 GB/s|laptop} okuma tavanına karşı {155 ile 169 GB/s|laptop} gördü, ancak {65 ile 88 C|laptop} termal kısıtlama yayılımı {%113|laptop} düzeyine kadar genişletti.",
      "Doğrulama: Blackwell ve Ampere üzerinde {144|blackwell} doğruluk kontrolü (T4 üzerinde {112|t4}) geçti; CI'da {0|ci} register spill görüldü.",
    ],
    limits: [
      "Kernel, Tensor Core'lar yerine FP32 CUDA çekirdeklerini kullanıyor: batch boyutu Blackwell'de {8|blackwell} (T4'te {4|t4}) üzerine çıkınca Tensor Core destekli fp16 cuBLAS öne geçiyor (batch {16|blackwell} düzeyinde {0,50 ile 0,69 kat|blackwell}); o noktada Marlin gibi bir Tensor Core W4A16 kernel'ı gerekiyor.",
      "Katmanlar sentetik normal dağılımlı ağırlıklarla izole biçimde zamanlandı: kernel hızı yalnızca tensör boyutuna ve bellek trafiğine bağlıdır, oysa gerçek LLM aykırı (outlier) kanalları model kalitesini korumak için aktivasyon duyarlı ölçekleme gerektirir.",
    ],
    reproduceNote:
      "Birim testleri, CPU kuru çalıştırma boru hattı ile nvcc 12.8 ve nvcc 13.5 register ve spill kontrolleri GPU olmadan GitHub Actions'ta çalışır; bağımsız Colab defterleri T4 ve Blackwell çalıştırmalarını uçtan uca tekrarlar.",
  },
};
