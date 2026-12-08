// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { ciRun, pinned } from "./github.ts";
import { PROJECTS } from "./projects.ts";
import type { Claim, Localized, ProjectSlug, Sources } from "./types.ts";

export interface Result {
  readonly id: string;
  readonly claim: Localized<Claim>;
  readonly sources: Sources;
  /** The source ids listed as proof next to the claim, in this order. */
  readonly proof: readonly string[];
  readonly project?: ProjectSlug;
  /** Draw the project's chart under the claim. */
  readonly chart?: true;
}

const sql = PROJECTS["sql-under-compression"].sources;

const masking = "d6034a16041816bc9f11971b881350347b3135d9";
const retrieval = "47e567b9a3ca9e9f3e1ccd6431cbeaf65163628a";
const sfProofs = "1cdf3dbaa57ba370d33cd52a844f04fe2518a205";
const sfAutomata = "ecc195970221577187eb212f7a18aeb403622c75";
const sfPhysics = "c4e7413ffe5ee446c061c8e0ae4070c37e78d7ef";
const sfWeb = "925605f63f2c7ee400a863986ece39faa823323e";

export const RESULTS: readonly Result[] = [
  {
    id: "scientia-finita",
    claim: {
      en: "Independent finite-state and low-level systems experiments (Scientia Finita): constructive Lean 4 proofs ({55 theorems|proofs}, {0|proofs} sorry, {0|proofs} Classical.choice), a safe Rust SWAR reversible cellular automaton ({182.11 Gcells/s|automata}, {0.0 bits|automata} loss in 2D HppGas), and NVIDIA L4 ({24 GB|l4}) GPU kernels streaming the {28,672 by 8,192|l4} Llama-{70|l4}B gate in int4 at {251.14 GB/s|l4} ({3.69 times|l4} faster than f16) with mixed-precision CG at {2.37e-11|l4} error.",
      de: "Eigenständige System- und Verifikationsexperimente zu endlichen Zuständen (Scientia Finita): konstruktive Lean-4-Beweise ({55 Sätze|proofs}, {0|proofs} sorry, {0|proofs} Classical.choice), ein sicherer reversibler Rust-SWAR-Zellularautomat ({182,11 Gcells/s|automata}, {0,0 Bits|automata} Verlust in 2D-HppGas) sowie NVIDIA-L4-GPU-Kernels ({24 GB|l4}), die das {28.672 mal 8.192|l4} Llama-{70|l4}B-Gatter in int4 mit {251,14 GB/s|l4} ({3,69-mal|l4} schneller als f16) streamen und mit gemischtgenauem CG {2,37e-11|l4} Fehler erreichen.",
      tr: "Sonlu durumlu sistemler ve düşük seviye doğrulama deneyleri (Scientia Finita): yapıcı Lean 4 ispatları ({55 teorem|proofs}, {0|proofs} sorry, {0|proofs} Classical.choice), güvenli bir tersinir Rust SWAR hücresel otomatı ({182,11 Gcells/s|automata}, 2D HppGas'ta {0,0 bit|automata} kayıp) ve {28.672 x 8.192|l4} Llama-{70|l4}B kapısını int4 ile {251,14 GB/s|l4} hızında (f16'dan {3,69 kat|l4} hızlı) işleyip mixed-precision CG'de {2,37e-11|l4} hataya ulaşan NVIDIA L4 ({24 GB|l4}) GPU kernelleri.",
    },
    sources: {
      proofs: {
        label: "Scientia-finita/proofs",
        url: `https://github.com/Scientia-finita/proofs/blob/${sfProofs}/results/lean_certificates.json`,
      },
      automata: {
        label: "automata_thermodynamics.json",
        url: `https://github.com/Scientia-finita/automata/blob/${sfAutomata}/results/automata_thermodynamics.json`,
      },
      l4: {
        label: "l4_24gb_gpu_profile.json",
        url: `https://github.com/Scientia-finita/physics/blob/${sfPhysics}/results/l4_24gb_gpu_profile.json`,
      },
      writeup: {
        label: "technical write-up (PDF)",
        url: `https://github.com/Scientia-finita/Scientia-finita.github.io/blob/${sfWeb}/paper/main.pdf`,
      },
      dataset: {
        label: "dataset, Hugging Face",
        url: "https://huggingface.co/datasets/ZuhalSicim/scientia-finita",
      },
      zenodo: {
        label: "archived snapshot (Zenodo)",
        url: "https://doi.org/10.5281/zenodo.24733980",
      },
    },
    proof: ["proofs", "automata", "l4", "writeup", "dataset", "zenodo"],
  },
  {
    id: "cooling",
    claim: {
      en: "A neural surrogate for a cooling solver I verified against the exact solution: {0.055 %|evaluation} mean cooling-time error, {1,266 times|speed} faster per request. My promotion gate blocked its int8 copy, which failed a physics check in {749 of 1,000|evaluation} test cases.",
      de: "Ein neuronales Surrogat für einen Abkühl-Solver, den ich gegen die exakte Lösung geprüft habe: {0,055 %|evaluation} mittlerer Fehler der Kühlzeit, {1.266-mal|speed} schneller pro Anfrage. Mein Promotion-Gate hat die int8-Kopie blockiert, die in {749 von 1.000|evaluation} Testfällen einen Physik-Check verletzte.",
      tr: "Tam çözüme karşı doğruladığım bir soğuma solverı için nöral surrogate: {%0,055|evaluation} ortalama soğuma süresi hatası, istek başına {1.266 kat|speed} daha hızlı. Promotion gate, {1.000 test vakasının 749'unda|evaluation} fizik kontrolünü ihlal eden int8 kopyasını engelledi.",
    },
    sources: PROJECTS["cooling-surrogate"].sources,
    proof: ["evaluation", "speed", "gate"],
    project: "cooling-surrogate",
  },
  {
    id: "scipy",
    claim: {
      en: "My fix to SciPy's odeint was reviewed and merged on {30 November 2026|pr}. With full_output=True and an empty list of times it stopped with an error instead of returning empty arrays; now it returns them.",
      de: "Mein Fix für odeint in SciPy wurde geprüft und am {30. November 2026|pr} gemerged. Mit full_output=True und einer leeren Liste von Zeitpunkten brach die Funktion mit einem Fehler ab, statt leere Arrays zurückzugeben; jetzt gibt sie diese zurück.",
      tr: "SciPy'deki odeint düzeltmem incelendi ve {30 Kasım 2026|pr} tarihinde merge edildi. full_output=True ve boş bir zaman listesiyle boş diziler döndürmek yerine hata verip duruyordu; artık boş dizileri döndürüyor.",
    },
    sources: {
      pr: { label: "SciPy #26906", url: "https://github.com/scipy/scipy/pull/26906" },
    },
    proof: ["pr"],
  },
  {
    id: "tenant-guard",
    claim: {
      en: "Tenant isolation: with PostgreSQL row-level security on, {0 of 252|isolation} cross-tenant reads and writes got through; with the app's query filter alone, {108|isolation} did (all through the buggy endpoints). Real Keycloak tokens: {13 of 13|tokens} bad ones rejected, key rotation included.",
      de: "Mandantentrennung: Mit Row-Level Security in PostgreSQL kamen {0 von 252|isolation} mandantenübergreifenden Lese- und Schreibversuchen durch, mit dem Query-Filter der App allein {108|isolation} (alle über die fehlerhaften Endpunkte). Echte Keycloak-Tokens: {13 von 13|tokens} ungültigen abgelehnt, Schlüsselrotation eingeschlossen.",
      tr: "Kiracı izolasyonu: PostgreSQL row-level security açıkken {252 kiracılar arası okuma ve yazma denemesinden 0'ı|isolation} geçti; yalnızca uygulamanın sorgu filtresi varken {108|isolation} tanesi geçti (tamamı hatalı uç noktalardan). Gerçek Keycloak token'ları: anahtar rotasyonu dahil {13 geçersiz token'dan 13'ü|tokens} reddedildi.",
    },
    sources: PROJECTS["tenant-guard"].sources,
    proof: ["isolation", "tokens", "ci"],
    project: "tenant-guard",
  },
  {
    id: "sql-accuracy",
    claim: {
      en: "4-bit (q4_k_m) costs Qwen2.5-Coder-1.5B-Instruct {3.2 points|accuracyRun} of execution accuracy on all {1,034|full} Spider dev questions: {614 against 647|q4Full} right, {59 lost and 26 gained|q4Full}, {p < 0.001|q4Full} in an exact sign test. My first run on {200|speedFiles} questions could not see this loss ({p = 0.42|q4First}).",
      de: "4-Bit (q4_k_m) kostet Qwen2.5-Coder-1.5B-Instruct {3,2 Punkte|accuracyRun} Execution Accuracy auf allen {1.034|full} Spider-Dev-Fragen: {614 gegenüber 647|q4Full} richtig, {59 verloren und 26 gewonnen|q4Full}, {p < 0,001|q4Full} im exakten Vorzeichentest. Mein erster Lauf mit {200|speedFiles} Fragen konnte diesen Verlust nicht sehen ({p = 0,42|q4First}).",
      tr: "4-bit (q4_k_m), Qwen2.5-Coder-1.5B-Instruct modeline {1.034|full} Spider dev sorusunun tamamında {3,2 puan|accuracyRun} execution accuracy kaybettiriyor: {647'ye karşı 614|q4Full} doğru, {59 kayıp ve 26 kazanç|q4Full}, kesin işaret testinde {p < 0,001|q4Full}. İlk {200|speedFiles} soruluk koşum bu kaybı göremedi ({p = 0,42|q4First}).",
    },
    sources: {
      ...sql,
      answers: {
        label: "every answer, Hugging Face",
        url: "https://huggingface.co/datasets/ZuhalSicim/sql-under-compression",
      },
    },
    proof: ["accuracyRun", "full", "answers"],
    project: "sql-under-compression",
    chart: true,
  },
  {
    id: "sql-size",
    claim: {
      en: "The same 4-bit file is {a third of the f16 size|speedFiles} ({0.99 against 3.09 GB|speedFiles}) and generates {2.6 times the tokens per second|speedRun} on a machine with {2|speedFiles} vCPUs. It still needs more RAM than the 5-bit file ({2.03 against 1.56 GB|speedFiles}), because llama.cpp keeps a repacked copy of its weights.",
      de: "Dieselbe 4-Bit-Datei ist {ein Drittel so groß wie f16|speedFiles} ({0,99 gegenüber 3,09 GB|speedFiles}) und erzeugt {2,6-mal so viele Tokens pro Sekunde|speedRun} auf einer Maschine mit {2|speedFiles} vCPUs. Trotzdem braucht sie mehr RAM als die 5-Bit-Datei ({2,03 gegenüber 1,56 GB|speedFiles}), weil llama.cpp eine umgepackte Kopie der Gewichte im Speicher hält.",
      tr: "Aynı 4-bit dosya {f16 boyutunun üçte biri|speedFiles} kadar ({3,09 GB'a karşı 0,99 GB|speedFiles}) ve {2|speedFiles} vCPU'lu bir makinede {saniyede 2,6 kat fazla token|speedRun} üretiyor. Yine de 5-bit dosyadan daha fazla RAM kullanıyor ({1,56 GB'a karşı 2,03 GB|speedFiles}), çünkü llama.cpp ağırlıkların yeniden paketlenmiş bir kopyasını bellekte tutuyor.",
    },
    sources: sql,
    proof: ["speedRun", "speedFiles", "q4Load"],
    project: "sql-under-compression",
  },
  {
    id: "release-gate",
    claim: {
      en: "release-gate turns those results into a release decision with its reasons: q8_0 ship, q5_k_m cannot tell, q4_k_m hold. {134 tests|ci} ({118 backend, 16 frontend|ci}) pass in CI.",
      de: "release-gate macht aus diesen Ergebnissen eine Release-Entscheidung mit Begründung: q8_0 freigeben, q5_k_m nicht entscheidbar, q4_k_m zurückhalten. {134 Tests|ci} ({118 Backend, 16 Frontend|ci}) laufen grün in der CI.",
      tr: "release-gate bu sonuçları gerekçeleriyle birlikte bir release kararına dönüştürür: q8_0 yayınla, q5_k_m karar verilemez, q4_k_m beklet. CI'da {134 test|ci} ({118 backend, 16 frontend|ci}) geçiyor.",
    },
    sources: PROJECTS["release-gate"].sources,
    proof: ["ci"],
    project: "release-gate",
  },
  {
    id: "spec-decode",
    claim: {
      en: "Across {82|summary} vLLM 0.33.0 runs of Qwen3-8B on an NVIDIA A100 ({40 GB|env}), BF16 EAGLE-3 ({3|tables} draft tokens) reaches {2.03 times|tables} single-stream output speed on MT-Bench ({154 against 76 tokens/s|tables}) and pays up to {112|tables} requests in flight; {1|tables} draft token still wins at {128|tables} ({5,011 against 4,722 tokens/s|tables}). A Qwen3-0.6B draft model slows every load ({0.39 to 0.94 times|tables}) despite the longest accepted drafts ({3.22 tokens/step|tables}), and VLLM_BATCH_INVARIANT=1 keeps EAGLE-3 token-identical on {1,034 of 1,034|tables} Spider SQL prompts ({1.56 times|tables} faster at load {8|tables}).",
      de: "Über {82|summary} Läufe mit vLLM 0.33.0 und Qwen3-8B auf einer NVIDIA A100 ({40 GB|env}) erreicht BF16-EAGLE-3 ({3|tables} Entwurfs-Tokens) auf MT-Bench im Einzelstrom das {2,03-Fache|tables} ({154 gegenüber 76 Tokens/s|tables}) und lohnt sich bis {112|tables} parallele Anfragen; {1|tables} Entwurfs-Token gewinnt noch bei Last {128|tables} ({5.011 gegenüber 4.722 Tokens/s|tables}). Ein Qwen3-0.6B-Entwurfsmodell bremst jede Last ({0,39- bis 0,94-mal|tables}) trotz längster akzeptierter Entwürfe ({3,22 Tokens/Schritt|tables}), und mit VLLM_BATCH_INVARIANT=1 bleibt EAGLE-3 auf {1.034 von 1.034|tables} Spider-SQL-Fragen tokenidentisch ({1,56-mal|tables} schneller bei Last {8|tables}).",
      tr: "Bir NVIDIA A100 ({40 GB|env}) üzerinde vLLM 0.33.0 ile yapılan {82|summary} Qwen3-8B koşusunda BF16 EAGLE-3 ({3|tables} taslak token) MT-Bench tek akışta {2,03 kat|tables} hıza ({76'ya karşı 154 token/s|tables}) ulaşıyor ve {112|tables} eşzamanlı isteğe kadar avantajını koruyor; {1|tables} taslak token {128|tables} yükte bile kazanıyor ({4.722'ye karşı 5.011 token/s|tables}). Ayrı bir Qwen3-0.6B taslak modeli, en uzun kabul edilen taslaklara ({adım başına 3,22 token|tables}) rağmen her yükte yavaşlatıyor ({0,39 ile 0,94 kat|tables}); VLLM_BATCH_INVARIANT=1 ise EAGLE-3'ü {1.034 Spider SQL sorusunun 1.034'ünde|tables} token bazında birebir tutuyor ({8|tables} yükte {1,56 kat|tables} daha hızlı).",
    },
    sources: {
      ...PROJECTS["spec-decode-under-load"].sources,
      dataset: {
        label: "dataset, Hugging Face",
        url: "https://huggingface.co/datasets/ZuhalSicim/spec-decode-under-load",
      },
    },
    proof: ["tables", "summary", "env", "ci", "dataset"],
    project: "spec-decode-under-load",
    chart: true,
  },
  {
    id: "int4-gemv",
    claim: {
      en: "My fused CUDA 4-bit GEMV kernel streams cold-L2 weights at {1,030 to 1,289 GB/s|blackwell} across 7B and 70B layer shapes at batch {1|blackwell} on an NVIDIA RTX PRO 6000 Blackwell ({1,598 GB/s|blackwell} peak, {1,530 GB/s|blackwell} plain-read ceiling): {2.91 to 3.57 times|blackwell} faster than fp16 cuBLAS, matching PyTorch's bfloat16 tinygemm with {10 times|blackwell} lower relative error ({2.16e-04 vs 2.14e-03|blackwell}) and staying ahead through batch {8|blackwell}. On a Tesla T4 it reaches {182 to 199 GB/s|t4} ({2.78 to 2.99 times|t4} over fp16 cuBLAS).",
      de: "Mein fusionierter CUDA-4-Bit-GEMV-Kernel liest Cold-L2-Gewichte bei Batch {1|blackwell} auf einer NVIDIA RTX PRO 6000 Blackwell ({1.598 GB/s|blackwell} Spitze, {1.530 GB/s|blackwell} Lese-Obergrenze) über 7B- und 70B-Schichtgrößen mit {1.030 bis 1.289 GB/s|blackwell}: {2,91- bis 3,57-mal|blackwell} schneller als fp16-cuBLAS, auf Augenhöhe mit PyTorchs bfloat16-tinygemm bei {10-mal|blackwell} kleinerem relativem Fehler ({2,16e-04 gegenüber 2,14e-03|blackwell}) und vorn bis Batch {8|blackwell}. Auf einer Tesla T4 erreicht er {182 bis 199 GB/s|t4} ({2,78- bis 2,99-mal|t4} über fp16-cuBLAS).",
      tr: "Birleştirilmiş CUDA 4-bit GEMV kernelim, bir NVIDIA RTX PRO 6000 Blackwell ({1.598 GB/s|blackwell} tepe, {1.530 GB/s|blackwell} saf okuma tavanı) üzerinde batch {1|blackwell} için 7B ve 70B katman boyutlarında cold-L2 ağırlıklarını {1.030 ile 1.289 GB/s|blackwell} hızında akıtıyor: fp16 cuBLAS'tan {2,91 ile 3,57 kat|blackwell} daha hızlı, PyTorch'un bfloat16 tinygemm'iyle aynı hızda ve {10 kat|blackwell} daha düşük göreli hatayla ({2,14e-03'e karşı 2,16e-04|blackwell}), ayrıca batch {8|blackwell} değerine kadar önde kalıyor. Tesla T4 üzerinde {182 ile 199 GB/s|t4} hızına ulaşıyor (fp16 cuBLAS'a göre {2,78 ile 2,99 kat|t4}).",
    },
    sources: PROJECTS["int4-gemv-cuda"].sources,
    proof: ["blackwell", "t4", "ci"],
    project: "int4-gemv-cuda",
    chart: true,
  },
  {
    id: "llama-cpp",
    claim: {
      en: "My change to the GGUF converter of llama.cpp was reviewed and merged on {29 November 2026|pr}. The converter could dequantize per-channel FP8 weights without a word, which makes the output file larger; now it warns.",
      de: "Meine Änderung am GGUF-Konverter von llama.cpp wurde geprüft und am {29. November 2026|pr} gemerged. Der Konverter konnte FP8-Gewichte mit Skalierung pro Kanal stillschweigend dequantisieren, wodurch die Ausgabedatei größer wird; jetzt warnt er.",
      tr: "llama.cpp'nin GGUF dönüştürücüsüne yaptığım değişiklik incelendi ve {29 Kasım 2026|pr} tarihinde merge edildi. Dönüştürücü, kanal bazlı FP8 ağırlıklarını hiç uyarı vermeden dequantize ederek çıktı dosyasını büyütebiliyordu; artık uyarı veriyor.",
    },
    sources: {
      pr: { label: "llama.cpp #33312", url: "https://github.com/ggml-org/llama.cpp/pull/33312" },
    },
    proof: ["pr"],
  },
  {
    id: "gpu-fleet",
    claim: {
      en: "Replaying the Alibaba PAI GPU trace ({6,742 GPUs|fleet}): a scheduler that knows the GPU type cuts mean job completion time by {53 %|main} ({95 % CI 52 to 54 %|main}) against a type-blind one. The per-type speeds are assumed from published benchmarks; with every gap halved, the gain is {30.5 %|sensitivity}, and with every benchmark gap raised to the power {0.1|sensitivity}, still slightly above what repeated jobs show, {6.7 %|sensitivity}.",
      de: "Replay des GPU-Traces von Alibaba PAI ({6.742 GPUs|fleet}): Ein Scheduler, der den GPU-Typ kennt, senkt die mittlere Job-Durchlaufzeit um {53 %|main} ({95-%-KI 52 bis 54 %|main}) gegenüber einem typblinden. Die Geschwindigkeiten je Typ sind aus veröffentlichten Benchmarks angenommen; halbiert man jeden Abstand, bleiben {30,5 %|sensitivity}, und hebt man jeden Benchmark-Abstand in die Potenz {0,1|sensitivity}, noch leicht über dem, was wiederholte Jobs zeigen, bleiben {6,7 %|sensitivity}.",
      tr: "Alibaba PAI GPU trace'inin ({6.742 GPU|fleet}) tekrarı: GPU tipini bilen bir scheduler, tip körü bir scheduler'a göre ortalama iş bitiş süresini {%53|main} ({%95 GA %52 ile %54|main}) kısaltıyor. Tip bazlı hızlar yayınlanmış benchmark'lardan varsayılıyor; tüm farklar yarıya indirildiğinde kazanç {%30,5|sensitivity}, her benchmark farkı {0,1|sensitivity} üssüne yükseltildiğinde (ki tekrarlanan işlerin gösterdiğinin hâlâ biraz üzerinde) ise {%6,7|sensitivity}.",
    },
    sources: PROJECTS["gpu-fleet-scheduling"].sources,
    proof: ["main", "sensitivity", "calibration"],
    project: "gpu-fleet-scheduling",
    chart: true,
  },
  {
    id: "resumable-eval",
    claim: {
      en: "In CI, the worker of a benchmark run over {1,034|ci} questions (a Temporal workflow) is killed after {400 results|ci}. The run still counts every question once and ends with the same results and spend as a run without the crash.",
      de: "In der CI wird der Worker eines Benchmark-Laufs über {1.034|ci} Fragen (ein Temporal-Workflow) nach {400 Ergebnissen|ci} beendet. Der Lauf zählt trotzdem jede Frage genau einmal und endet mit denselben Ergebnissen und Kosten wie ein Lauf ohne Absturz.",
      tr: "CI'da {1.034|ci} soruluk bir benchmark koşusunun (bir Temporal workflow'u) worker'ı {400 sonuçtan|ci} sonra sonlandırılıyor. Koşu yine de her soruyu tam bir kez sayıyor ve çökme olmayan koşuyla aynı sonuç ve maliyetle tamamlanıyor.",
    },
    sources: { ci: ciRun("resumable-eval", "45837678497") },
    proof: ["ci"],
  },
  {
    id: "chunking",
    claim: {
      en: "Keeping tables whole when chunking finds the evidence more often: {+9.3|cmp} recall@5 points at {256 tokens|cmp} and {+11.7|cmp} at {128 tokens|cmp} against fixed windows, on {1,147|cmp} FinQA test questions. Against a recursive splitter it only pays at {128 tokens|cmp} ({+3.3|cmp}).",
      de: "Tabellen beim Chunking ganz zu lassen findet die Belege öfter: {+9,3|cmp} Punkte recall@5 bei {256 Tokens|cmp} und {+11,7|cmp} bei {128 Tokens|cmp} gegenüber festen Fenstern, auf {1.147|cmp} FinQA-Testfragen. Gegenüber einem rekursiven Splitter lohnt es sich nur bei {128 Tokens|cmp} ({+3,3|cmp}).",
      tr: "Chunking sırasında tabloları bütün tutmak kanıtı daha sık buluyor: {1.147|cmp} FinQA test sorusunda sabit pencerelere kıyasla {256 token'da|cmp} {+9,3|cmp} recall@5 puanı ve {128 token'da|cmp} {+11,7|cmp} puan. Özyinelemeli bölücüye karşı ise yalnızca {128 token'da|cmp} ({+3,3|cmp}) fark yaratıyor.",
    },
    sources: PROJECTS["table-aware-chunking"].sources,
    proof: ["cmp"],
    project: "table-aware-chunking",
    chart: true,
  },
  {
    id: "masking",
    claim: {
      en: "Masking personal data before an LLM, on {48|detection} German and English texts with {176|detection} labelled values: rules plus spaCy still let {14 values (8.0 %)|detection} through, all of them names. The model returned {95.1 %|roundtrip} of the placeholders unchanged, {98.7 %|roundtrip} when the prompt asked it to.",
      de: "Personenbezogene Daten vor dem LLM maskieren, auf {48|detection} deutschen und englischen Texten mit {176|detection} markierten Werten: Regeln plus spaCy lassen noch {14 Werte (8,0 %)|detection} durch, alles Namen. Das Modell gab {95,1 %|roundtrip} der Platzhalter unverändert zurück, {98,7 %|roundtrip}, wenn der Prompt darum bat.",
      tr: "Bir LLM öncesinde kişisel verileri maskeleme, {176|detection} etiketli değer içeren {48|detection} Almanca ve İngilizce metin üzerinde: kurallar ve spaCy hâlâ tamamı isim olan {14 değeri (%8,0)|detection} kaçırıyor. Model yer tutucuların {%95,1'ini|roundtrip}, prompt bunu özellikle istediğinde ise {%98,7'sini|roundtrip} değiştirmeden geri verdi.",
    },
    sources: {
      detection: pinned("masking-roundtrip", masking, "results/detection.json"),
      roundtrip: pinned("masking-roundtrip", masking, "results/roundtrip.json"),
    },
    proof: ["detection", "roundtrip"],
  },
  {
    id: "retrieval",
    claim: {
      en: "German retrieval on {1,025|cmp} GermanDPR questions: e5-small encodes the corpus {3.8 times as fast|encode} as e5-base, and the {1.4-point|cmp} nDCG@10 gap between them is not significant ({p = 0.059|cmp}). int8 passage vectors are {4 times smaller|quant} with no measurable loss.",
      de: "Deutsches Retrieval auf {1.025|cmp} GermanDPR-Fragen: e5-small kodiert den Korpus {3,8-mal so schnell|encode} wie e5-base, und der Abstand von {1,4 Punkten|cmp} nDCG@10 ist nicht signifikant ({p = 0,059|cmp}). int8-Passagenvektoren sind {4-mal kleiner|quant}, ohne messbaren Verlust.",
      tr: "{1.025|cmp} GermanDPR sorusunda Almanca retrieval: e5-small, derlemi e5-base'den {3,8 kat hızlı|encode} kodluyor ve aralarındaki {1,4 puanlık|cmp} nDCG@10 farkı istatistiksel olarak anlamlı değil ({p = 0,059|cmp}). int8 pasaj vektörleri ölçülebilir bir kayıp olmadan {4 kat daha küçük|quant}.",
    },
    sources: {
      cmp: pinned("retrieval-model-choice", retrieval, "results/comparisons.json"),
      encode: pinned("retrieval-model-choice", retrieval, "results/retrieval/"),
      quant: pinned("retrieval-model-choice", retrieval, "results/quantization/e5-small.json"),
    },
    proof: ["cmp", "encode", "quant"],
  },
];
