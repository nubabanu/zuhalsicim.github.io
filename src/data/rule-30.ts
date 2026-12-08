// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Localized } from "./types.ts";

/**
 * The section that explains the band at the top of the home page. It is static HTML, so this text
 * stays out of the JavaScript the islands load; src/i18n.ts holds only what the band itself shows.
 */
export interface RuleSectionText {
  readonly title: string;
  readonly what: string;
  readonly how: string;
  readonly tableCaption: string;
  readonly now: string;
  readonly next: string;
  /** The sentence around the link to the open question, split at the link. */
  readonly whyBefore: string;
  readonly openQuestion: string;
  readonly whyAfter: string;
  readonly flip: string;
  readonly built: string;
  readonly code: string;
}

export const RULE_SECTION: Localized<RuleSectionText> = {
  en: {
    title: "Rule 30: the band at the top",
    what: "The band at the top of this page is an elementary cellular automaton, computed in your browser. It starts from one lit cell. Each column is one generation, and time runs from left to right.",
    how: "In each generation, every cell looks at itself and its two neighbours and takes its next value from the table below. On the band, a cell's left neighbour is the one above it and its right neighbour the one below. Three cells, each lit or dark, make eight patterns, so the whole rule is eight bits. Read as a binary number, 00011110 is 30, hence the name. In one line: next = left XOR (centre OR right).",
    tableCaption:
      "The whole rule: each pattern of three cells and the next value of the middle one.",
    now: "Now",
    next: "Next",
    whyBefore:
      "The rule is only eight bits, but the pattern it grows is not simple. Along the top edge it is regular; below that it looks random, with empty triangles of many sizes. Whether its centre column ever starts to repeat is still",
    openQuestion: "an open question",
    whyAfter:
      ". I love physics, mathematics and simulation, and this is the clearest example I know of a simple law producing complex behaviour. That is why it is on my page.",
    flip: "Click or tap the band to flip one cell. The cells that change as a result turn orange. The change moves down by exactly one row per generation, because a cell always flips when its left neighbour flips. Upward it spreads more slowly. Nothing spreads faster than one cell per generation, since a cell only sees its neighbours.",
    built:
      "Your browser computes the band and draws it once. The growth is an animation that the browser's compositor runs, so nothing is drawn again while it grows, and it pauses when it is off screen. With reduced motion or without JavaScript you see a still of the same rule, rendered when the site is built.",
    code: "Code and tests",
  },
  de: {
    title: "Regel 30: das Band oben",
    what: "Das Band oben auf dieser Seite ist ein elementarer zellulärer Automat, berechnet im Browser. Er beginnt mit einer einzigen hellen Zelle. Jede Spalte ist eine Generation, die Zeit läuft von links nach rechts.",
    how: "In jeder Generation sieht sich jede Zelle selbst und ihre beiden Nachbarn an und nimmt ihren nächsten Wert aus der Tabelle unten. Im Band liegt der linke Nachbar einer Zelle über ihr, der rechte unter ihr. Drei Zellen, jede hell oder dunkel, ergeben acht Muster, also besteht die ganze Regel aus acht Bits. Als Binärzahl gelesen ist 00011110 die 30, daher der Name. In einer Zeile: neu = links XOR (Mitte OR rechts).",
    tableCaption:
      "Die ganze Regel: jedes Muster aus drei Zellen und der nächste Wert der mittleren.",
    now: "Jetzt",
    next: "Danach",
    whyBefore:
      "Die Regel hat nur acht Bits, aber das Muster, das sie wachsen lässt, ist nicht einfach. Am oberen Rand ist es regelmäßig, darunter sieht es zufällig aus, mit leeren Dreiecken in vielen Größen. Ob sich seine mittlere Spalte jemals wiederholt, ist bis heute",
    openQuestion: "eine offene Frage",
    whyAfter:
      ". Ich liebe Physik, Mathematik und Simulation, und das ist das klarste Beispiel, das ich kenne, für ein einfaches Gesetz mit komplexem Verhalten. Deshalb steht es auf meiner Seite.",
    flip: "Ein Klick oder Tippen auf das Band kippt eine Zelle. Die Zellen, die sich dadurch ändern, werden orange. Nach unten wandert die Änderung um genau eine Zeile pro Generation, denn eine Zelle kippt immer, wenn ihr linker Nachbar kippt. Nach oben breitet sie sich langsamer aus. Schneller als eine Zelle pro Generation breitet sich nichts aus, weil jede Zelle nur ihre Nachbarn sieht.",
    built:
      "Der Browser berechnet das Band und zeichnet es einmal. Das Wachsen ist eine Animation, die der Compositor des Browsers abspielt; dabei wird nichts neu gezeichnet, und außerhalb des Bildschirms hält sie an. Bei reduzierter Bewegung oder ohne JavaScript erscheint ein Standbild derselben Regel, berechnet beim Bauen der Seite.",
    code: "Code und Tests (englisch)",
  },
  tr: {
    title: "Kural 30: sayfanın üstündeki şerit",
    what: "Bu sayfanın en üstündeki şerit, tarayıcınızda hesaplanan basit bir hücresel otomattır. Tek bir aydınlık hücreyle başlar. Her sütun bir nesli gösterir ve zaman soldan sağa doğru akar.",
    how: "Her nesilde her hücre kendisine ve iki komşusuna bakar, bir sonraki değerini aşağıdaki tablodan alır. Şeritte bir hücrenin sol komşusu üstündeki, sağ komşusu ise altındaki hücredir. Her biri açık ya da koyu olan üç hücre sekiz farklı desen oluşturur; yani kuralın tamamı sekiz bittir. İkili sayı olarak okunduğunda 00011110, 30'a eşittir; adı buradan gelir. Tek satırda: sonraki = sol XOR (orta OR sağ).",
    tableCaption:
      "Kuralın tamamı: üç hücreden oluşan her desen ve ortadaki hücrenin sonraki değeri.",
    now: "Şimdi",
    next: "Sonraki",
    whyBefore:
      "Kural sadece sekiz bit olsa da ürettiği desen hiç basit değildir. Üst kenar boyunca düzenlidir; altında ise farklı boyutlarda boş üçgenlerle rastgele görünür. Orta sütununun bir gün tekrar etmeye başlayıp başlamayacağı hâlâ",
    openQuestion: "açık bir sorudur",
    whyAfter:
      ". Fiziği, matematiği ve simülasyonu seviyorum; basit bir yasanın karmaşık davranış üretmesine bildiğim en net örnek bu. Sayfamda yer almasının nedeni bu.",
    flip: "Bir hücreyi ters çevirmek için şeride tıklayın ya da dokunun. Bu yüzden değişen hücreler turuncuya döner. Değişim aşağı doğru her nesilde tam bir satır ilerler, çünkü sol komşusu değişen her hücre mutlaka ters döner. Yukarı doğru ise daha yavaş yayılır. Her hücre yalnızca komşularını gördüğü için hiçbir şey nesil başına bir hücreden hızlı yayılamaz.",
    built:
      "Tarayıcınız şeridi bir kez hesaplar ve çizer. Büyüme, tarayıcının compositor katmanında çalışan bir animasyondur; büyürken hiçbir şey yeniden çizilmez ve ekran dışındayken duraklar. Azaltılmış hareket tercihinde veya JavaScript kapalıyken, site derlenirken aynı kuralla oluşturulmuş sabit bir görüntü gösterilir.",
    code: "Kod ve testler",
  },
};
