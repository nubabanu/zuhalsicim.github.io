// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import { useState } from "react";
import type { Lang, Localized } from "../data/types.ts";

interface CodeLine {
  readonly text: string;
  readonly bug?: boolean;
  readonly hint: Localized<string>;
}

interface Puzzle {
  readonly id: string;
  readonly title: Localized<string>;
  readonly prompt: Localized<string>;
  readonly lines: readonly CodeLine[];
  readonly explanation: Localized<string>;
}

const LINE_LABEL: Localized<string> = {
  en: "Line",
  de: "Zeile",
  tr: "Satır",
};

const PUZZLES: readonly Puzzle[] = [
  {
    id: "rk4",
    title: {
      en: "Puzzle 1: fluid.incompressible_rk4 (PhiFlow #219)",
      de: "Rätsel 1: fluid.incompressible_rk4 (PhiFlow #219)",
      tr: "Bulmaca 1: fluid.incompressible_rk4 (PhiFlow #219)",
    },
    prompt: {
      en: "All smoke tests pass. Click the line that quietly drops fourth-order accuracy to third order.",
      de: "Alle Smoke-Tests bestehen. Klicken Sie auf die Zeile, die stillschweigend von vierter auf dritte Konvergenzordnung abfällt.",
      tr: "Tüm duman testleri geçiyor. Dördüncü mertebe doğruluğu sessizce üçüncü mertebeye düşüren satıra tıklayın.",
    },
    lines: [
      {
        text: "rhs1 = rhs(v)",
        hint: {
          en: "Stage 1 evaluates the initial slope at v. That is standard RK4.",
          de: "Stufe 1 wertet die Anfangssteigung bei v aus. Das ist reguläres RK4.",
          tr: "1. aşama v noktasındaki başlangıç eğimini hesaplar. Bu standart RK4.",
        },
      },
      {
        text: "v2 = make_incompressible(v + 0.5 * dt * rhs1)",
        hint: {
          en: "Midpoint update using rhs1 is correct.",
          de: "Der Mittelpunktschritt mit rhs1 ist korrekt.",
          tr: "rhs1 ile yapılan orta nokta güncellemesi doğru.",
        },
      },
      {
        text: "rhs2 = rhs(v2)",
        hint: {
          en: "Stage 2 evaluates the slope at the first midpoint.",
          de: "Stufe 2 wertet die Steigung am ersten Mittelpunkt aus.",
          tr: "2. aşama ilk orta noktadaki eğimi hesaplar.",
        },
      },
      {
        text: "v3 = make_incompressible(v + 0.5 * dt * rhs2)",
        hint: {
          en: "Second midpoint update using rhs2 is correct.",
          de: "Der zweite Mittelpunktschritt mit rhs2 ist korrekt.",
          tr: "rhs2 ile yapılan ikinci orta nokta güncellemesi doğru.",
        },
      },
      {
        text: "rhs3 = rhs(v3)",
        hint: {
          en: "Stage 3 evaluates the slope at the second midpoint.",
          de: "Stufe 3 wertet die Steigung am zweiten Mittelpunkt aus.",
          tr: "3. aşama ikinci orta noktadaki eğimi hesaplar.",
        },
      },
      {
        text: "v4 = make_incompressible(v + dt * rhs2)",
        bug: true,
        hint: {
          en: "Found it.",
          de: "Gefunden.",
          tr: "Buldunuz.",
        },
      },
      {
        text: "rhs4 = rhs(v4)",
        hint: {
          en: "Stage 4 calls rhs on v4; look one line above at how v4 was built.",
          de: "Stufe 4 ruft rhs auf v4 auf; prüfen Sie eine Zeile darüber, wie v4 berechnet wurde.",
          tr: "4. aşama v4 üzerinde rhs çağırıyor; v4'ün bir satır yukarıda nasıl kurulduğuna bakın.",
        },
      },
      {
        text: "v_next = v + (dt / 6.0) * (rhs1 + 2 * rhs2 + 2 * rhs3 + rhs4)",
        hint: {
          en: "The 1-2-2-1 Simpson weights are standard RK4; the error enters earlier.",
          de: "Die 1-2-2-1-Simpson-Gewichte sind reguläres RK4; der Fehler tritt früher auf.",
          tr: "1-2-2-1 Simpson ağırlıkları standart RK4'tür; hata daha önce giriyor.",
        },
      },
    ],
    explanation: {
      en: "Line 6 updates v4 with rhs2 instead of rhs3. Every simulation finishes cleanly, yet halving dt shows temporal convergence order 3.05 instead of 4. Switching to rhs3 restored 4.06 (merged in tum-pbs/PhiFlow#219).",
      de: "Zeile 6 aktualisiert v4 mit rhs2 statt rhs3. Jede Simulation läuft sauber durch, doch beim Halbieren von dt sinkt die zeitliche Konvergenzordnung auf 3,05 statt 4. Der Wechsel auf rhs3 stellte 4,06 wieder her (gemerged in tum-pbs/PhiFlow#219).",
      tr: "6. satır v4'ü rhs3 yerine rhs2 ile güncelliyor. Her simülasyon hatasız tamamlanıyor, ancak dt yarıya indirildiğinde zaman yakınsama mertebesi 4 yerine 3,05 çıkıyor. rhs3'e geçmek mertebeyi 4,06'ya geri getirdi (tum-pbs/PhiFlow#219 içinde merge edildi).",
    },
  },
  {
    id: "pcm24",
    title: {
      en: "Puzzle 2: OpenAI WAV converter (mistral-common #529)",
      de: "Rätsel 2: OpenAI-WAV-Konverter (mistral-common #529)",
      tr: "Bulmaca 2: OpenAI WAV dönüştürücüsü (mistral-common #529)",
    },
    prompt: {
      en: "The exported WAV stays playable and passes format checks. Click the line that zeros out 2^-20 samples.",
      de: "Die exportierte WAV-Datei bleibt abspielbar und besteht Formatprüfungen. Klicken Sie auf die Zeile, die Samples um 2^-20 auf Null setzt.",
      tr: "Dışa aktarılan WAV çalınabilir kalıyor ve biçim kontrollerinden geçiyor. 2^-20 düzeyindeki örnekleri sıfırlayan satıra tıklayın.",
    },
    lines: [
      {
        text: "with sf.SoundFile(io.BytesIO(raw_bytes)) as f:",
        hint: {
          en: "Opening the WAV in memory preserves header metadata.",
          de: "Das Öffnen der WAV-Datei im Speicher behält die Header-Metadaten bei.",
          tr: "WAV dosyasını bellekte açmak başlık üstverisini korur.",
        },
      },
      {
        text: "    samples = f.read(dtype='float32')",
        hint: {
          en: "IEEE float32 has 24 bits of significand precision, so 24-bit PCM fits exactly.",
          de: "IEEE float32 hat 24 Bit Mantissenpräzision, sodass 24-Bit-PCM exakt hineinpasst.",
          tr: "IEEE float32, 24 bitlik anlamlı basamak hassasiyetine sahip olduğu için 24-bit PCM tam sığar.",
        },
      },
      {
        text: "    rate, fmt = f.samplerate, f.format",
        hint: {
          en: "Reading samplerate and format is fine, though notice what metadata was not kept.",
          de: "samplerate und format zu lesen ist in Ordnung; achten Sie darauf, welche Metadaten fehlen.",
          tr: "samplerate ve format değerlerini okumak doğru, ancak hangi üstverinin saklanmadığına dikkat edin.",
        },
      },
      {
        text: "buffer = io.BytesIO()",
        hint: {
          en: "Allocating an output buffer does not alter sample values.",
          de: "Das Anlegen eines Ausgabepuffers verändert keine Sample-Werte.",
          tr: "Çıktı tamponu ayırmak örnek değerlerini değiştirmez.",
        },
      },
      {
        text: "sf.write(buffer, samples, rate, format=fmt)",
        bug: true,
        hint: {
          en: "Found it.",
          de: "Gefunden.",
          tr: "Buldunuz.",
        },
      },
      {
        text: "buffer.seek(0)",
        hint: {
          en: "Rewinding the buffer cursor happens after encoding.",
          de: "Das Zurücksetzen des Pufferzeigers erfolgt erst nach dem Kodieren.",
          tr: "Tampon imlecini başa almak kodlamadan sonra gerçekleşir.",
        },
      },
    ],
    explanation: {
      en: "Line 5 calls sf.write without forwarding subtype=f.subtype, so soundfile defaults WAV output to PCM_16. Samples around 2^-20 round to 0.0 or jump to 32x their true amplitude (fixed in mistralai/mistral-common#529).",
      de: "Zeile 5 ruft sf.write ohne subtype=f.subtype auf, sodass soundfile für WAV standardmäßig PCM_16 wählt. Samples um 2^-20 werden auf 0,0 gerundet oder auf das 32-Fache ihrer echten Amplitude angehoben (behoben in mistralai/mistral-common#529).",
      tr: "5. satır sf.write çağrısında subtype=f.subtype bilgisini iletmiyor; bu yüzden soundfile WAV çıktısını varsayılan olarak PCM_16'ya düşürüyor. 2^-20 civarındaki örnekler 0,0'a yuvarlanıyor veya gerçek genliklerinin 32 katına sıçrıyor (mistralai/mistral-common#529 içinde düzeltildi).",
    },
  },
];

export function BugPuzzle({ lang = "en" }: { lang?: Lang }) {
  const [selected, setSelected] = useState<Record<string, number>>({});

  return (
    <div className="bug-puzzle">
      {PUZZLES.map((puzzle) => {
        const picked = selected[puzzle.id];
        const chosenLine = picked === undefined ? undefined : puzzle.lines[picked];
        const solved = chosenLine?.bug === true;
        return (
          <div key={puzzle.id} className="bug-puzzle-card">
            <h3 className="bug-puzzle-title">{puzzle.title[lang]}</h3>
            <p className="bug-puzzle-prompt">{puzzle.prompt[lang]}</p>
            <ol className="bug-puzzle-code">
              {puzzle.lines.map((line, index) => {
                const isPicked = picked === index;
                const stateClass = isPicked ? (line.bug ? " is-correct" : " is-wrong") : "";
                return (
                  <li key={line.text}>
                    <button
                      type="button"
                      className={`bug-puzzle-line${stateClass}`}
                      aria-pressed={isPicked}
                      onClick={() => {
                        setSelected((prev) => ({ ...prev, [puzzle.id]: index }));
                      }}
                    >
                      <span className="bug-puzzle-num" aria-hidden="true">
                        {index + 1}
                      </span>
                      <code>{line.text}</code>
                    </button>
                  </li>
                );
              })}
            </ol>
            {chosenLine && (
              <p
                className={`bug-puzzle-feedback ${solved ? "is-correct" : "is-wrong"}`}
                role="status"
              >
                {solved
                  ? puzzle.explanation[lang]
                  : `${LINE_LABEL[lang]} ${String((picked ?? 0) + 1)}: ${chosenLine.hint[lang]}`}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
