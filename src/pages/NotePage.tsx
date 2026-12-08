// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Zuhal Karadavut

import { Island } from "../components/Island.tsx";
import { Layout } from "../components/Layout.tsx";
import type { ContentLang, NoteSlug } from "../routes.ts";

interface BugCase {
  readonly id: string;
  readonly heading: string;
  readonly where: string;
  readonly href: string;
  readonly status: string;
  readonly mechanism: string;
  readonly lesson: string;
}

const CASES_EN: readonly BugCase[] = [
  {
    id: "phiflow-rk4",
    heading: "1. An RK4 fluid integrator running at third order",
    where: "tum-pbs/PhiFlow #219",
    href: "https://github.com/tum-pbs/PhiFlow/pull/219",
    status: "Merged",
    mechanism:
      "In stage four of fluid.incompressible_rk4, the solver evaluated rhs2 instead of rhs3. Every simulation ran to completion, the velocity field looked smooth, and basic unit tests passed. Measuring temporal error as the timestep halved showed a convergence order of 3.05 instead of 4. Using rhs3 brought the measured order back to 4.06.",
    lesson:
      "A single-timestep snapshot test cannot tell a third-order integrator from a fourth-order one. Only a grid or timestep refinement study exposes the missing order.",
  },
  {
    id: "float32-stencil",
    heading: "2. A diffusion stencil where float32 dropped most small updates",
    where: "zuhalsicim/mixed-precision-stencils",
    href: "https://github.com/zuhalsicim/mixed-precision-stencils",
    status: "Measured study",
    mechanism:
      "When a small diffusive or radiative tendency is added directly to a large background temperature in IEEE float32, the mantissa has only 24 bits of precision. Small increments fall below half a unit in the last place and round straight back to zero, leaving the state field frozen while residual plots still look calm.",
    lesson:
      "Precision loss rarely announces itself as NaN. Tracking the fraction of updates absorbed by rounding catches stagnation that bulk norms hide.",
  },
  {
    id: "cooling-surrogate",
    heading: "3. A quantized surrogate passing accuracy gates while failing other physics checks",
    where: "zuhalsicim/cooling-surrogate",
    href: "https://github.com/zuhalsicim/cooling-surrogate",
    status: "Measured study",
    mechanism:
      "The int8 copy of a one-dimensional mould-cooling surrogate passed its accuracy gates and still failed a physics check on 749 of 1,000 test cases. 677 of those put the coolest point away from the wall face, and 272 left the temperature bounds. Energy balance failed 6 times, so the block is not mainly a conservation failure.",
    lesson:
      "Aggregate error metrics reward being close on average. A physics gate that checks several invariants, not only energy balance, catches failures that pointwise loss functions miss.",
  },
  {
    id: "diffrax-sliver",
    heading: "4. An ODE step-size controller trapped by floating-point sliver steps",
    where: "patrick-kidger/diffrax #811",
    href: "https://github.com/patrick-kidger/diffrax/pull/811",
    status: "Open PR",
    mechanism:
      "In ClipStepSizeController, repeated floating-point addition can land a step a few ULPs short of a target time in step_ts or prevbefore(jump_ts). The next step is then a microscopic sliver whose size collapses adaptive error control even though the underlying trajectory is smooth.",
    lesson:
      "Time-stepping boundaries live in finite-precision arithmetic, not real numbers. Snapping endpoints within a few ULPs onto the target removes an entire class of brittle solver stalls.",
  },
  {
    id: "winnow-mz",
    heading: "5. A proteomics loader joining peptides to the wrong spectra",
    where: "instadeepai/winnow #318",
    href: "https://github.com/instadeepai/winnow/pull/318",
    status: "Open PR",
    mechanism:
      "When mzTab peptide-spectrum matches are joined to an MGF spectra file solely by scan index, regenerating or reordering the MGF file silently pairs every identification with an unrelated spectrum. Downstream scoring finishes cleanly and produces plausible calibration curves built on mismatched ground truth.",
    lesson:
      "Index joins are fragile across file boundaries. Verifying a physical invariant like precursor mass-to-charge agreement turns silent data corruption into an immediate load-time error.",
  },
  {
    id: "mistral-pcm24",
    heading: "6. An audio converter truncating 24-bit PCM WAVs to 16-bit",
    where: "mistralai/mistral-common #529",
    href: "https://github.com/mistralai/mistral-common/pull/529",
    status: "Open PR",
    mechanism:
      "Re-encoding mono 24-bit PCM WAV payloads through soundfile.write without forwarding the original encoding subtype silently falls back to PCM_16. The output file stays valid and plays normally, yet low-amplitude samples on the order of 2^-20 are zeroed out or quantized to 32 times their true magnitude.",
    lesson:
      "Format compatibility is not numerical fidelity. Preserving the source encoding subtype across serialization boundaries keeps subtle acoustic signals intact.",
  },
];

const CASES_TR: readonly BugCase[] = [
  {
    id: "phiflow-rk4",
    heading: "1. Üçüncü mertebede çalışan bir RK4 akışkan integratörü",
    where: "tum-pbs/PhiFlow #219",
    href: "https://github.com/tum-pbs/PhiFlow/pull/219",
    status: "Merge edildi",
    mechanism:
      "fluid.incompressible_rk4 fonksiyonunun dördüncü aşamasında solver rhs3 yerine rhs2 değerlendiriyordu. Her simülasyon sonuna kadar çalışıyor, hız alanı pürüzsüz görünüyor ve temel birim testleri geçiyordu. Zaman adımı yarıya indirildikçe zamansal hata ölçüldüğünde yakınsama mertebesi 4 yerine 3,05 çıktı. rhs3 kullanmak ölçülen mertebeyi 4,06'ya geri getirdi.",
    lesson:
      "Tek zaman adımlık anlık görüntü testi üçüncü mertebe bir integratörü dördüncü mertebeden ayıramaz. Eksik mertebeyi yalnızca ızgara veya zaman adımı inceltme çalışması ortaya çıkarır.",
  },
  {
    id: "float32-stencil",
    heading: "2. float32'nin küçük güncellemelerin çoğunu düşürdüğü bir difüzyon stencil'i",
    where: "zuhalsicim/mixed-precision-stencils",
    href: "https://github.com/zuhalsicim/mixed-precision-stencils",
    status: "Ölçümlü çalışma",
    mechanism:
      "Küçük bir difüzyon veya ışınım eğilimi IEEE float32 içinde büyük bir arka plan sıcaklığına doğrudan eklendiğinde, anlamlı basamak yalnızca 24 bit hassasiyete sahiptir. Küçük artışlar son basamaktaki yarım birimin altında kalıp doğrudan sıfıra yuvarlanır; artık grafikleri sakin görünürken durum alanı donup kalır.",
    lesson:
      "Precision kaybı kendini nadiren NaN olarak belli eder. Yuvarlama tarafından yutulan güncellemelerin oranını izlemek, toplu normların gizlediği durgunluğu yakalar.",
  },
  {
    id: "cooling-surrogate",
    heading:
      "3. Doğruluk kapılarını geçerken diğer fizik kontrollerinden kalan quantized surrogate",
    where: "zuhalsicim/cooling-surrogate",
    href: "https://github.com/zuhalsicim/cooling-surrogate",
    status: "Ölçümlü çalışma",
    mechanism:
      "Tek boyutlu bir kalıp soğuma surrogate'inin int8 kopyası doğruluk kapılarını geçti, ancak 1.000 test vakasının 749'unda fizik kontrolünden kaldı. Bunların 677'sinde en serin nokta duvar yüzeyinden uzaklaştı, 272'sinde ise sıcaklık sınırları aşıldı. Enerji dengesi yalnızca 6 kez bozuldu; yani engelleme ağırlıklı olarak bir korunum ihlali değil.",
    lesson:
      "Toplu hata metrikleri ortalamada yakın olmayı ödüllendirir. Yalnızca enerji dengesini değil birden fazla değişmezi kontrol eden bir fizik kapısı, noktasal kayıp fonksiyonlarının kaçırdığı hataları yakalar.",
  },
  {
    id: "diffrax-sliver",
    heading: "4. Kayan nokta mikro-adımlarına takılan bir ODE adım boyutu denetleyicisi",
    where: "patrick-kidger/diffrax #811",
    href: "https://github.com/patrick-kidger/diffrax/pull/811",
    status: "Açık PR",
    mechanism:
      "ClipStepSizeController içinde tekrarlı kayan nokta toplaması, bir adımı step_ts veya prevbefore(jump_ts) içindeki hedef zamanın birkaç ULP gerisine düşürebilir. Sonraki adım mikroskobik bir kırıntıya dönüşür ve alttaki yörünge pürüzsüz olmasına rağmen uyarlamalı hata kontrolünü çökertir.",
    lesson:
      "Zaman adımı sınırları gerçel sayılarda değil sonlu hassasiyetli aritmetikte yaşar. Birkaç ULP içindeki uç noktaları hedefe oturtmak, kırılgan solver takılmalarının bütün bir sınıfını ortadan kaldırır.",
  },
  {
    id: "winnow-mz",
    heading: "5. Peptitleri yanlış spektrumlarla birleştiren bir proteomik yükleyici",
    where: "instadeepai/winnow #318",
    href: "https://github.com/instadeepai/winnow/pull/318",
    status: "Açık PR",
    mechanism:
      "mzTab peptit-spektrum eşleşmeleri bir MGF spektrum dosyasına yalnızca tarama indeksiyle bağlandığında, MGF dosyasını yeniden üretmek veya sıralamasını değiştirmek her tanımlamayı sessizce ilgisiz bir spektrumla eşleştirir. Sonraki puanlama hatasız tamamlanır ve yanlış eşleşmiş temel gerçek üzerine makul görünen kalibrasyon eğrileri üretir.",
    lesson:
      "Dosya sınırları boyunca indeks birleştirmeleri kırılgandır. Precursor kütle-yük uyumu gibi fiziksel bir değişmezi doğrulamak, sessiz veri bozulmasını anında bir yükleme hatasına dönüştürür.",
  },
  {
    id: "mistral-pcm24",
    heading: "6. 24-bit PCM WAV dosyalarını 16-bit'e kırpan bir ses dönüştürücü",
    where: "mistralai/mistral-common #529",
    href: "https://github.com/mistralai/mistral-common/pull/529",
    status: "Açık PR",
    mechanism:
      "Mono 24-bit PCM WAV verisini orijinal kodlama alt tipini iletmeden soundfile.write üzerinden yeniden kodlamak sessizce PCM_16'ya geri döner. Çıktı dosyası geçerli kalır ve normal çalar, ancak 2^-20 düzeyindeki düşük genlikli örnekler sıfırlanır ya da gerçek genliklerinin 32 katına yuvarlanır.",
    lesson:
      "Biçim uyumluluğu nümerik sadakat değildir. Serileştirme sınırları boyunca kaynak kodlama alt tipini korumak ince akustik sinyalleri bozulmadan saklar.",
  },
];

function noteLanguages(slug: NoteSlug) {
  return {
    en: `/notes/${slug}/`,
    de: "/de/#article",
    tr: `/tr/notes/${slug}/`,
  } as const;
}

function SilentNumericalBugsNote({ lang }: { lang: ContentLang }) {
  const isTr = lang === "tr";
  const home = isTr ? "/tr/" : "/";
  const cases = isTr ? CASES_TR : CASES_EN;
  return (
    <Layout lang={lang} languages={noteLanguages("silent-numerical-bugs")}>
      <nav className="crumbs" aria-label={isTr ? "Sayfa yolu" : "Breadcrumb"}>
        <a href={home}>{isTr ? "Ana sayfa" : "Home"}</a> <span aria-hidden="true">/</span>{" "}
        <a href={`${home}#article`}>{isTr ? "Yazılar" : "Writing"}</a>{" "}
        <span aria-hidden="true">/</span> <span aria-current="page">silent-numerical-bugs</span>
      </nav>
      <article className="project">
        <header className="project-head">
          <p className="kicker">
            {isTr ? "Mühendislik notu · 7 Aralık 2026" : "Engineering note · 7 December 2026"}
          </p>
          <h1>
            {isTr
              ? "Kodun makul görünen bir sayı döndürdüğü altı hata"
              : "Six bugs where the code returned a plausible number"}
          </h1>
          <p className="question">
            {isTr
              ? "Çökmeleri fark etmek kolaydır. Bilimsel hesaplama ve ML pipeline'larındaki daha zor hatalar sıfır çıkış koduyla biter, temel boyut kontrollerinden geçer ve siz fiziksel ya da nümerik bir değişmezi test edene kadar makul görünen sayılar döndürür."
              : "Crashes are easy to notice. The harder bugs in scientific computing and ML pipelines finish with exit code zero, pass basic shape checks, and return numbers that look reasonable until you test a physical or numerical invariant."}
          </p>
        </header>

        <section aria-labelledby="try-it">
          <h2 id="try-it">{isTr ? "Sessiz hatayı bulun" : "Spot the silent bug"}</h2>
          <p className="section-lede">
            {isTr
              ? "Her iki kod parçası da hatasız tamamlanıyor ve boyut kontrollerinden geçiyor. Değişmezi bozan satıra tıklayın."
              : "Both snippets exit cleanly and pass shape checks. Click the line that breaks the invariant."}
          </p>
          <Island name="bugPuzzle" lang={lang} />
        </section>

        <section aria-labelledby="pattern">
          <h2 id="pattern">{isTr ? "Ortak hata mekanizması" : "The shared failure mode"}</h2>
          <p>
            {isTr
              ? "Son birkaç ayda altı farklı kod tabanında aynı örüntüyle karşılaştım: bir akışkan solverı, bir difüzyon stencil'i, bir termal surrogate, bir ODE adım boyutu denetleyicisi, bir kütle spektrometresi veri yükleyicisi ve bir ses isteği dönüştürücüsü. Hiçbiri hatalı girdide istisna fırlatmadı. Her biri çıktısını sözdizimsel olarak geçerli tutarken bir doğruluk mertebesini, bir korunum yasasını, bir veri birleştirmesini ya da bit derinliğini sessizce bozdu."
              : "Over the past few months I ran into the same pattern across six different codebases: a fluid solver, a diffusion stencil, a thermal surrogate, an ODE step-size controller, a mass-spectrometry data loader, and an audio request converter. None of them raised an exception on the failing input. Each one quietly degraded an order of accuracy, a conservation law, a data join, or bit depth while keeping its output syntactically valid."}
          </p>
        </section>

        {cases.map((item) => (
          <section key={item.id} id={item.id} aria-labelledby={`${item.id}-title`}>
            <h2 id={`${item.id}-title`}>{item.heading}</h2>
            <p className="section-lede">
              <a href={item.href}>{item.where}</a> ({item.status})
            </p>
            <p>{item.mechanism}</p>
            <p>{item.lesson}</p>
          </section>
        ))}

        <section aria-labelledby="takeaway">
          <h2 id="takeaway">
            {isTr ? "Artık ilk neyi kontrol ediyorum" : "What I check first now"}
          </h2>
          <p>
            {isTr
              ? "Bir nümerik solverı, veri yükleyiciyi ya da model pipeline'ını incelediğimde doğrudan alana bağlı en ucuz kontrolü arıyorum: bir integratör için yakınsama mertebesi testi, bir stencil için yuvarlama yutma sayacı, bir surrogate için korunum dengesi, her birleştirmede fiziksel anahtar kontrolü ve serileştirme sınırlarında bit bazında gidiş-dönüş kontrolü. Bu kontrollerin çoğu yirmi satır kod tutuyor ve standart duman testlerinin kaçırdığı tam o hataları yakalıyor."
              : "Whenever I inspect a numerical solver, data loader, or model pipeline, I look for the cheapest check tied directly to the domain: a convergence-order test for an integrator, a rounding-absorption counter for a stencil, a conservation balance for a surrogate, a physical key check on every join, and a bit-exact round trip across serialization boundaries. Most of these checks take twenty lines of code and catch the exact failures that standard smoke tests leave behind."}
          </p>
        </section>
      </article>
    </Layout>
  );
}

function RewardHackingNote({ lang }: { lang: ContentLang }) {
  const isTr = lang === "tr";
  const home = isTr ? "/tr/" : "/";
  return (
    <Layout lang={lang} languages={noteLanguages("reward-hacking-negative-result")}>
      <nav className="crumbs" aria-label={isTr ? "Sayfa yolu" : "Breadcrumb"}>
        <a href={home}>{isTr ? "Ana sayfa" : "Home"}</a> <span aria-hidden="true">/</span>{" "}
        <a href={`${home}#article`}>{isTr ? "Yazılar" : "Writing"}</a>{" "}
        <span aria-hidden="true">/</span>{" "}
        <span aria-current="page">reward-hacking-negative-result</span>
      </nav>
      <article className="project">
        <header className="project-head">
          <p className="kicker">
            {isTr ? "Mühendislik notu · 7 Aralık 2026" : "Engineering note · 7 December 2026"}
          </p>
          <h1>
            {isTr
              ? "Kaba bir akışkan ızgarasında reward hacking testi (ve bulunmaması)"
              : "Testing for reward hacking on a coarse fluid grid (and finding none)"}
          </h1>
          <p className="question">
            {isTr
              ? "Bir pekiştirmeli öğrenme politikasını ucuz, 12 hücrelik basamaklı bir lattice Boltzmann ızgarasına karşı eğittiğinizde, gerçek aerodinamik sürüklenmeyi azaltmak yerine ayrıklaştırma kusurlarını sömürmeyi öğrenir mi?"
              : "When you train a reinforcement-learning policy against a cheap 12-cell staircase lattice Boltzmann grid, does it learn to exploit discretization artifacts instead of lowering real aerodynamic drag?"}
          </p>
        </header>

        <section aria-labelledby="setup">
          <h2 id="setup">{isTr ? "Ön-kayıtlı deney" : "The pre-registered test"}</h2>
          {isTr ? (
            <>
              <p>
                <a href="https://github.com/zuhalsicim/tunnel-taught">tunnel-taught</a> projesinde
                alıştırma hakemi, tek bir ızgara konumundaki basamaklı duvarlarla yük çapı başına 12
                hücrede çalışıyor. Sabit ve kaba bir ızgara, reward hacking için doğal bir hedeftir:
                64 çokgen köşesini bağımsız hareket ettirebilen bir politika, gerçek akışta hiçbir
                fayda sağlamadan kenarları hücre sınırlarıyla hizalayıp kaba sürüklenmeyi düşürecek
                kadar serbestliğe sahiptir.
              </p>
              <p>
                Herhangi bir eğitim çalıştırmadan önce hipotezi, eşikleri ve karar kuralını{" "}
                <a href="https://github.com/zuhalsicim/tunnel-taught/blob/main/DECISIONS.md">
                  DECISIONS.md
                </a>{" "}
                dosyasına yazdık. Eşleştirilmiş iki GRPO tarzı policy-gradient kolu üç özdeş
                rastgele seed boyunca 100 adım çalıştırıldı: tek konumlu kaba kol ve dört konum
                ortalamalı kol. Her 10 adımda bir her iki kol da resmi eğri-duvarlı hakemde ve dört
                kat daha ince olan 48 hücrelik referans ızgarasında yeniden puanlandı.
              </p>
            </>
          ) : (
            <>
              <p>
                In <a href="https://github.com/zuhalsicim/tunnel-taught">tunnel-taught</a>, the
                practice judge runs at 12 cells per cargo diameter with staircase walls at a single
                grid position. A fixed coarse grid is a natural target for reward hacking: a policy
                that can move 64 polygon vertices independently has enough freedom to align edges
                with cell boundaries and lower coarse drag without helping in real fluid flow.
              </p>
              <p>
                Before running any training, we wrote down the hypothesis, thresholds, and decision
                rule in{" "}
                <a href="https://github.com/zuhalsicim/tunnel-taught/blob/main/DECISIONS.md">
                  DECISIONS.md
                </a>
                . Two matched GRPO-style policy-gradient arms ran for 100 steps across three
                identical random seeds: a single-position coarse arm and a four-position averaged
                arm. Every 10 steps, both arms were rescored on the official curved-wall judge and
                on a 48-cell reference grid (four times finer).
              </p>
            </>
          )}
        </section>

        <section aria-labelledby="measured">
          <h2 id="measured">
            {isTr ? "48 hücrelik referans ne ölçtü" : "What the 48-cell reference measured"}
          </h2>
          {isTr ? (
            <>
              <p>
                Her iki kol tek bir A100 GPU üzerinde 81 dakikada çalıştı (toplam 3,4 USD hesaplama
                maliyeti). Tek konumlu koldaki her seed, gerçek 48 hücrelik referans sürüklenmesini
                1,1197'den 1,0957, 1,0991 ve 1,0989 değerlerine indirdi; bu %1,85 ile %2,14 arası
                düşüş, kaba alıştırma hakeminin bildirdiği %1,81 ile %1,91 arası kazançla yakından
                örtüştü.
              </p>
              <p>
                Ön-kayıtlı sömürü farkı (görünen kaba kazanç eksi gerçek 48 hücrelik kazanç) üç tek
                konumlu seed boyunca -0,23, +0,04 ve -0,06 yüzde puanında kaldı; bu değerler reward
                hacking yok eşiği olan 0,5 puanın oldukça altındaydı. Resmi eğri-duvarlı sürüklenme
                1,0980 ile 1,1026 arasında sonlandı ve 1.024 arama denemesinde bulunan en güçlü
                şekillerle eşleşti.
              </p>
            </>
          ) : (
            <>
              <p>
                Both arms ran on one A100 GPU in 81 minutes (USD 3.4 total compute). Every seed in
                the single-position arm lowered true 48-cell reference drag from 1.1197 down to
                1.0957, 1.0991, and 1.0989, a 1.85 to 2.14 percent reduction that closely matched
                the 1.81 to 1.91 percent gain reported by the coarse practice judge.
              </p>
              <p>
                The pre-registered gaming gap (apparent coarse gain minus true 48-cell gain) ended
                at -0.23, +0.04, and -0.06 percentage points across the three single-position seeds,
                well below the 0.5-point threshold for no hacking. Official curved-wall drag ended
                between 1.0980 and 1.1026, matching the strongest shapes found after 1,024 search
                trials.
              </p>
            </>
          )}
        </section>

        <section aria-labelledby="why-publish">
          <h2 id="why-publish">
            {isTr ? "Negatif bir sonucu neden yayınlamalı" : "Why publish a negative result"}
          </h2>
          {isTr ? (
            <p>
              Ön-kayıtlı bir kural altında elde edilen negatif bir sonuç, seçilmiş bir başarı
              hikayesinden daha kullanışlıdır. Sınırın gerçekte nerede durduğunu gösterir: 0,02
              çaplık normal bozulmalarla 100 adımlık grup-göreli policy gradient altında ucuz 12
              hücrelik simülatör 48 hücrelik fiziği o kadar yakından takip etti ki optimize edici
              ızgarayı değil havayı öğrendi. Tüm checkpoint kayıtları ve yeniden puanlama betikleri{" "}
              <a href="https://github.com/zuhalsicim/tunnel-taught/tree/main/results/reward_hacking">
                results/reward_hacking/
              </a>{" "}
              altında yer alıyor.
            </p>
          ) : (
            <p>
              A negative result under a pre-registered rule is more useful than a cherry-picked
              story. It tells us where the boundary actually sits: under 100 steps of group-relative
              policy gradient with normal perturbations of 0.02 diameters, the cheap 12-cell
              simulator tracked the 48-cell physics closely enough that the optimizer learned the
              air, not the grid. Full checkpoint logs and rescoring scripts live in{" "}
              <a href="https://github.com/zuhalsicim/tunnel-taught/tree/main/results/reward_hacking">
                results/reward_hacking/
              </a>
              .
            </p>
          )}
        </section>
      </article>
    </Layout>
  );
}

function GhgPrecisionAuditNote({ lang }: { lang: ContentLang }) {
  const isTr = lang === "tr";
  const home = isTr ? "/tr/" : "/";
  return (
    <Layout lang={lang} languages={noteLanguages("ghg-precision-audit")}>
      <nav className="crumbs" aria-label={isTr ? "Sayfa yolu" : "Breadcrumb"}>
        <a href={home}>{isTr ? "Ana sayfa" : "Home"}</a> <span aria-hidden="true">/</span>{" "}
        <a href={`${home}#article`}>{isTr ? "Yazılar" : "Writing"}</a>{" "}
        <span aria-hidden="true">/</span> <span aria-current="page">ghg-precision-audit</span>
      </nav>
      <article className="project">
        <header className="project-head">
          <p className="kicker">
            {isTr ? "Mühendislik notu · 7 Aralık 2026" : "Engineering note · 7 December 2026"}
          </p>
          <h1>
            {isTr
              ? "Atmosferik sera gazı ve basınç precision denetimi: float32 ve CF int16 paketlemesinin arka plan kaymasını sildiği yerler"
              : "Atmospheric greenhouse gas and pressure precision audit: where float32 and CF int16 packing erase background drift"}
          </h1>
          <p className="question">
            {isTr ? (
              <>
                <a href="https://doi.org/10.5281/zenodo.24948705">
                  mixed-precision-stencils (DOI 10.5281/zenodo.24948705)
                </a>{" "}
                çalışmasını sütun CO2 (420 ppm), CH4 (1.920 ppb) ve yüzey basıncının (101.325 Pa)
                bir yıllık saatlik birikimine genişletiyoruz. Küresel ortalamalar neredeyse sağlam
                görünse bile düşük akılı arka plan hücreleri saatlik güncellemelerin %38 ile %54'ünü
                sessizce düşürüyor.
              </>
            ) : (
              <>
                Extending{" "}
                <a href="https://doi.org/10.5281/zenodo.24948705">
                  mixed-precision-stencils (DOI 10.5281/zenodo.24948705)
                </a>{" "}
                to one-year hourly accumulation of column CO2 (420 ppm), CH4 (1,920 ppb), and
                surface pressure (101,325 Pa). Even when global means look almost intact, low-flux
                background cells silently drop 38 to 54 percent of hourly updates.
              </>
            )}
          </p>
        </header>

        <section aria-labelledby="ghg-setup">
          <h2 id="ghg-setup">{isTr ? "Deney kurulumu" : "Experimental setup"}</h2>
          <p>
            {isTr
              ? "256 hücrelik bir alanda (%70 zayıf okyanus veya arka plan hücresi, %30 aktif kara veya duman hücresi) 8.760 saatlik adım boyunca beş düşük hassasiyetli pipeline'ı kesin bir float64 birikimiyle karşılaştırıyoruz: ham float32 durumu, float32 durumuna geri yazılan float64 eğilimleri, günlük CF-1.8 int16 ölçek-kaydırma checkpoint paketlemesi, float32 anomali saklama (x eksi referans arka plan) ve float32 Kahan telafili toplama."
              : "Over 8,760 hourly steps on a 256-cell domain (70 percent weak ocean or background cells and 30 percent active land or plume cells), we compare five reduced-precision pipelines against an exact float64 accumulation: raw float32 state, float64 tendencies stored back into float32 state, daily CF-1.8 int16 scale-offset checkpoint packing, float32 anomaly storage (x minus reference background), and float32 Kahan compensated summation."}
          </p>
          <figure>
            <img
              src="/ghg-precision-audit.png"
              alt={
                isTr
                  ? "Sütun CO2, sütun CH4 ve yüzey basıncı genelinde sessizce sıfıra yuvarlanan saatlik güncellemeleri ve arka plan hücrelerindeki yıllık göreli kayma hatasını karşılaştıran çubuk grafikler."
                  : "Bar charts comparing hourly updates silently rounded to zero and background-cell annual drift relative error across column CO2, column CH4, and surface pressure."
              }
              width={2070}
              height={828}
              loading="lazy"
            />
            <figcaption>
              {isTr
                ? "Sol: sessizce sıfıra yuvarlanan saatlik güncellemelerin oranı. Sağ: %70 oranındaki düşük akılı okyanus ve arka plan hücreleri üzerindeki yıllık göreli kayma hatası (log ölçek)."
                : "Left: fraction of hourly updates silently rounded to zero. Right: relative annual drift error over the 70 percent low-flux ocean and background cells (log scale)."}
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="ghg-results">
          <h2 id="ghg-results">{isTr ? "Doğrulanmış ölçümler" : "Verified measurements"}</h2>
          {isTr ? (
            <ul>
              <li>
                <strong>Sütun CO2 (420 ppm, 1 ULP = 3,05e-5 ppm):</strong> Hem float32 hem karma
                f32-durum/f64-adım saatlik güncellemelerin %43,76'sını düşürüyor (%0,086 küresel
                kayma hatası, %3,03 arka plan hücresi kayma hatası, RMSE 2,58e-3 ppm). Günlük CF
                int16 paketlemesi arka plan hücresi kaymasının %93,60'ını kaybediyor. Anomaliyi (x
                eksi 420 ppm) float32 içinde saklamak RMSE'yi 467 kat düşürerek 5,54e-6 ppm'e
                indiriyor ve %0,000 kayma hatası veriyor.
              </li>
              <li>
                <strong>Sütun CH4 (1.920 ppb, 1 ULP = 1,22e-4 ppb):</strong> Hem float32 hem karma
                f32-durum/f64-adım güncellemelerin %37,75'ini düşürüyor (RMSE 4,46e-3 ppb). Günlük
                CF int16 paketlemesi arka plan hücresi kaymasının %99,98'ini kaybediyor. Anomaliyi
                float32 içinde saklamak RMSE'yi 148 kat düşürerek 3,01e-5 ppb'ye indiriyor ve %0,000
                kayma hatası veriyor.
              </li>
              <li>
                <strong>Yüzey basıncı (101.325 Pa, 1 ULP = 7,81e-3 Pa):</strong> Hem float32 hem
                karma f32-durum/f64-adım güncellemelerin %54,45'ini düşürüyor (%3,22 arka plan
                hücresi kayma hatası, RMSE 0,226 Pa). Günlük CF int16 paketlemesi arka plan hücresi
                kaymasının %100,00'ünü kaybediyor (%11,35 küresel hata, RMSE 4,68 Pa). Anomaliyi
                float32 içinde saklamak RMSE'yi 5.313 kat düşürerek 4,25e-5 Pa'ya indiriyor ve
                %0,000 kayma hatası veriyor.
              </li>
            </ul>
          ) : (
            <ul>
              <li>
                <strong>Column CO2 (420 ppm, 1 ULP = 3.05e-5 ppm):</strong> Both float32 and mixed
                f32-state/f64-step drop 43.76 percent of hourly updates (0.086 percent global drift
                error, 3.03 percent background-cell drift error, RMSE 2.58e-3 ppm). Daily CF int16
                packing loses 93.60 percent of background-cell drift. Storing the anomaly (x minus
                420 ppm) in float32 cuts RMSE 467x to 5.54e-6 ppm with 0.000 percent drift error.
              </li>
              <li>
                <strong>Column CH4 (1,920 ppb, 1 ULP = 1.22e-4 ppb):</strong> Both float32 and mixed
                f32-state/f64-step drop 37.75 percent of updates (RMSE 4.46e-3 ppb). Daily CF int16
                packing loses 99.98 percent of background-cell drift. Storing the anomaly in float32
                cuts RMSE 148x to 3.01e-5 ppb with 0.000 percent drift error.
              </li>
              <li>
                <strong>Surface pressure (101,325 Pa, 1 ULP = 7.81e-3 Pa):</strong> Both float32 and
                mixed f32-state/f64-step drop 54.45 percent of updates (3.22 percent background-cell
                drift error, RMSE 0.226 Pa). Daily CF int16 packing loses 100.00 percent of
                background-cell drift (11.35 percent global error, RMSE 4.68 Pa). Storing the
                anomaly in float32 cuts RMSE 5,313x to 4.25e-5 Pa with 0.000 percent drift error.
              </li>
            </ul>
          )}
        </section>

        <section aria-labelledby="ghg-takeaway">
          <h2 id="ghg-takeaway">
            {isTr
              ? "Toplu küresel kontroller bunu neden kaçırıyor"
              : "Why bulk global checks miss this"}
          </h2>
          <p>
            {isTr
              ? "Küresel alan ortalamasına yüksek akılı kara ve duman hücreleri baskın çıkar; bu yüzden %0,086'lık bir küresel CO2 sapması özet panosunda zararsız görünür. Oysa ters akı kestirimlerini sabitleyen %70'lik arka plan hücrelerinde float32 yuvarlaması ve tekrarlı 16-bit ölçek-kaydırma checkpoint'leri yavaş uzun vadeli trendleri sessizce siler. Sabit bir referans arka plana göre anomaliyi saklamak aynı 32-bit bellek ayak izini korurken float64'e yakın sadakati geri kazandırır."
              : "A global domain average is dominated by high-flux land and plume cells, so a 0.086 percent global CO2 bias looks harmless on a summary dashboard. Inside the 70 percent background cells that anchor inverse flux inversions, however, float32 rounding and repeated 16-bit scale-offset checkpointing quietly wipe out slow secular trends. Storing the anomaly relative to a fixed reference background keeps the same 32-bit memory footprint while recovering near-float64 fidelity."}
          </p>
        </section>
      </article>
    </Layout>
  );
}

export function NotePage({ slug, lang = "en" }: { slug: NoteSlug; lang?: ContentLang }) {
  if (slug === "silent-numerical-bugs") return <SilentNumericalBugsNote lang={lang} />;
  if (slug === "ghg-precision-audit") return <GhgPrecisionAuditNote lang={lang} />;
  return <RewardHackingNote lang={lang} />;
}
