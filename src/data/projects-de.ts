// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Zuhal Karadavut

import type { Claim, ProjectSlug } from "./types.ts";

export interface ProjectBodyDe {
  readonly question: Claim;
  readonly answer: Claim;
  readonly analysis: readonly { readonly label: string; readonly detail: Claim }[];
  readonly results: readonly Claim[];
  readonly limits: readonly Claim[];
  readonly reproduceNote: Claim;
}

export const PROJECT_BODY_DE: Readonly<Record<ProjectSlug, ProjectBodyDe>> = {
  "tunnel-taught": {
    question:
      "Wenn ein echter Strömungs-Solver einen LLM-Bewerter ersetzt: Wie gut entwerfen Sprachmodelle strömungsgünstige Verkleidungen in acht Kanaldurchläufen, kann ein langer Optimierer das grobe Übungsgitter austricksen und wie stabil ist eine Rangliste aus nur einem Versuch?",
    answer:
      "Starke Sprachmodelle senken den Luftwiderstand innerhalb von acht Übungsläufen deutlich. Ranglisten auf Basis eines einzigen Versuchs sind trotzdem stark verrauscht, weil die meisten Modelle zwischen Wiederholungen weit streuen und nur Claude Fable eng beieinanderblieb. Websuche und Code-Ausführung brachten keinen Vorteil gegenüber reinem Text. Auf der Solver-Seite verschob schon ein Subzell-Versatz auf dem groben Gitter den Widerstand der nackten Fracht so stark, dass sich Platzierungen drehten. Erst das Mitteln über vier Subzell-Versätze auf einem feineren Schiedsrichter-Gitter mit gekrümmten Wänden hielt eine lange CMA-ES-Suche am tatsächlichen Widerstand ausgerichtet, statt Fehler des Übungsgitters auszunutzen.",
    analysis: [
      {
        label: "Aufgabe & Teilnehmer",
        detail:
          "Rund um eine feste Frachtbox soll innerhalb von {8|board} groben Übungsläufen pro Versuch eine aerodynamische Verkleidung mit möglichst kleinem Widerstand entstehen. Die Rangliste bewertet {23|board} Designer über {66|board} Versuche und {623|board} aufgezeichnete Antworten aus fünf Zugängen (API-Endpunkte, Kaggle, Desktop-Agenten, Chat-Apps sowie Zufallssuche und CMA-ES als Vergleichswerte).",
      },
      {
        label: "Gitter & offizieller Schiedsrichter",
        detail:
          "Da schon das Verschieben der nackten Fracht um den Bruchteil einer groben Zelle den Widerstand von {1,446 bis 1,593|study} bewegte ({10 %|study} Spanne), laufen Übungsversuche auf einem schnellen groben Gitter, während offizielle Werte {4|curse} Subzell-Versätze auf einem feineren Gitter mit gekrümmten Wänden mitteln.",
      },
      {
        label: "Solver-Validierung",
        detail:
          "Geprüft gegen den Kanal-Zylinder-Benchmark nach Schaefer und Turek sowohl im stationären Bereich bei niedriger Reynolds-Zahl als auch bei Wirbelablösung, abgeglichen zwischen Python/NVIDIA Warp und WebGPU im Browser und mit Hypothesis getestet ({10.000|commit} generierte Eingaben pro Regel).",
      },
      {
        label: "Wiederholungen & Optimierer-Prüfung",
        detail:
          "Mehrfache Durchläufe trennen verlässliches Entwerfen von einzelnen Glückstreffern, und ein CMA-ES-Lauf mit {2.048|curse} Versuchen prüft, ob lange Suche Artefakte des groben Gitters ausnutzen kann.",
      },
    ],
    results: [
      "Konstanz der besten LLMs: Gegenüber {1,519|trial} offiziellem Widerstand der nackten Fracht lag Claude Fable in allen {3|board} Versuchen eng beisammen ({1,1035|board}, {1,1038|board} und {1,1057|board}, also {27 %|board} weniger Widerstand).",
      "Streuung bei Einzelversuchen und Tools: Grok 4.7 erreichte im ersten Versuch {1,115|board} (Platz zwei insgesamt), fiel in Wiederholungen aber auf {1,320|board} und {1,169|board} zurück (Platz neun insgesamt). Grok 4.7 Heavy mit Websuche und Code-Ausführung kam auf einen Median von {1,173|board} gegenüber {1,169|board} mit reinem Text.",
      "Vergleichswerte und Schutz vor Ausnutzung: Blinde Zufallssuche landete auf Platz sechzehn von {23|board} ({10|board} Versuche, Median {1,236|board}). CMA-ES erreichte nach {2.048|curse} Übungsläufen {1,093|curse} offiziellen Widerstand bei einer Rangkorrelation von {0,988|curse} zum offiziellen Schiedsrichter und überholte die besten Acht-Lauf-LLMs zwischen {512 und 1.024|curse} Läufen.",
      "Physik-Benchmark und Gleichlauf über GPUs: Zylinderwiderstand {5,594|channel} und Auftrieb {0,0104|channel} bei niedriger Reynolds-Zahl sowie maximaler Widerstand {3,251|channel}, maximaler Auftrieb {0,992|channel} und Strouhal-Zahl {0,302|channel} bei Wirbelablösung. Alle {36|refereeT4} offiziellen Werte stimmten über verschiedene GPUs bis auf vier Nachkommastellen überein, und WebGPU im Browser traf Python Warp bei der nackten Fracht ({1,5583 gegenüber 1,558|trial}).",
      "Durchsatz: {746 Millionen|referee} Zell-Updates pro Sekunde auf einer Laptop-RTX 3050 ({27-mal|referee} schneller als CPU) und {2.455 Millionen|refereeT4} Zell-Updates pro Sekunde auf einer Tesla T4 in Batches von {16|refereeT4}.",
    ],
    limits: [
      "Stationärer Zylinderwiderstand und maximaler Widerstand liegen knapp über den im Repository zitierten Bereichen nach Schaefer und Turek. Auftrieb, maximaler Auftrieb und Strouhal-Zahl liegen innerhalb dieser Bereiche.",
      "Eine einzelne aerodynamische Aufgabe und höchstens fünf Versuche je Modellzugang. Hohe Konturen, die fast die gesamte Baubox ausfüllten, machten den groben Übungslauf in {94 von 623|board} Antworten instabil.",
      "Die fünf Zugänge zur Prüfung (Anbieter-Endpunkte, Kaggle, Desktop-Agenten und Chat-App) geben den Modellen unterschiedliche Denkbudgets, sodass jede Zeile das Modell genau so einordnet, wie es über diesen Zugang ausgeliefert wird.",
    ],
    reproduceNote:
      "Der Live-Windkanal im Browser lässt sich direkt unter zuhalsicimkaradavut.com/tunnel-taught/ ausprobieren (WebGPU mit CPU-Fallback). Alle {623|board} Rohantworten und Skripte stehen unter MIT-Lizenz im Repository.",
  },

  "mixed-precision-stencils": {
    question:
      "Wo ist float32 in einem Stencil im Stil eines Klimamodells sicher, wo bricht es weg, und welche Mixed-Precision-Korrektur stellt das float64-Ergebnis wieder her, gemessen statt angenommen?",
    answer:
      "Einfache Genauigkeit (float32) scheitert immer dann, wenn eine kleine Tendenz-Aktualisierung auf einen großen gespeicherten Hintergrundzustand addiert wird, weil die meisten kleinen Zuwächse direkt auf null gerundet werden. Den Schritt in float64 zu berechnen und den Zustand weiter in float32 zu speichern löst das Problem nicht. Erst wenn nur die Störung um den Referenzhintergrund in float32 gespeichert wird, kehrt die float64-Genauigkeit weit unterhalb des eigenen Diskretisierungsfehlers des Verfahrens zurück.",
    analysis: [
      {
        label: "Testfälle",
        detail:
          "Drei lineare PDE-Stencils auf einem doppelt periodischen Gitter mit exakten analytischen Fourier-Lösungen: Tracer-Advektion, Diffusion einer kleinen Störung von {0,01 K|diffusion} auf einem Hintergrund von {288 K|diffusion} sowie lineare Flachwasser-Schwerewellen.",
      },
      {
        label: "Präzisionsvarianten",
        detail:
          "Sechs Varianten teilen sich dieselbe inkrementelle Zeitschleife (q + dq), damit der Rundungsengpass an einer einzigen Addition liegt: reines float32, float64-Schritt mit float32-Zustand, float32-Kahan-Summation, float64-Zustand mit float32-Tendenz, float32-Störungsspeicherung und float64-Referenz.",
      },
      {
        label: "Exakte Referenz & Stichprobe",
        detail:
          "Fehler werden je Fourier-Mode gegen die exakte diskrete Lösung berechnet, nicht gegen einen weiteren numerischen Lauf. Die Diffusion läuft über {200|diffusion} zufällige Anfangsbedingungen mit gepaarten Bootstrap-Tests.",
      },
      {
        label: "Portabilitätsprüfung",
        detail:
          "Ein Stencil-Kernel ist zusätzlich in gt4py umgesetzt und wird in der CI Schritt für Schritt gegen NumPy geprüft.",
      },
    ],
    results: [
      "Stiller Verlust von Updates: Bei der Diffusion von {0,01 K|diffusion} auf {288 K|diffusion} rundete reines float32 {84,5 %|diffusion} der Updates weg und erreichte nach {1.000 Schritten|diffusion} einen Störungsfehler von {386 %|diffusion} ({6.248-mal|diffusion} so groß wie der Diskretisierungsfehler des Verfahrens).",
      "Gescheiterte Teilkorrektur: Den Schritt in float64 zu rechnen und den Zustand in float32 zu speichern verlor weiterhin {84,7 %|diffusion} der Updates und blieb beim {6.248-fachen|diffusion} des Diskretisierungsfehlers.",
      "Wirksame Korrektur: Die Abweichung von {288 K|diffusion} in float32 zu speichern senkte den Rundungsfehler auf {0,325 %|diffusion} des Diskretisierungsfehlers (verglichen mit dem {35,6-fachen|diffusion} bei Kahan-Summation und dem {18,6-fachen|diffusion} bei float64-Zustand mit float32-Tendenzen).",
      "Verfahrensprüfung: Die beobachteten Konvergenzordnungen trafen die Theorie bei {2,99, 2,01 und 2,00|verification} für Advektion, Diffusion und Flachwasser.",
    ],
    limits: [
      "Lineare Fälle mit konstanten Koeffizienten auf einem doppelt periodischen Gitter, kein vollständiger dynamischer Kern. Bei einem nichtlinearen Fluss muss der Referenzzustand im Fluss selbst behandelt werden; das wurde nicht getestet.",
      "NumPy wertet jeden Ausdruck genau wie geschrieben aus. Ein kompiliertes Modell mit Fused Multiply-Add kann anders runden. Unter Linux prüft die CI das kompilierte gt4py-Backend gegen NumPy.",
    ],
    reproduceNote:
      "Läuft rein auf der CPU. Der Lauf erzeugt die Ergebnisdateien und die README-Tabellen neu. Die CI rechnet jede Zahl im README gegen die Ergebnisdateien nach.",
  },

  "cooling-surrogate": {
    question:
      "Kann ein neuronales Surrogat einen verifizierten Physik-Solver ersetzen, und hält ein Release-Gate eine Kopie auf, die nicht ausgeliefert werden darf?",
    answer:
      "Innerhalb seines Trainingsbereichs ja: Das float32-Surrogat liegt sehr nah am verifizierten Wärmesolver und läuft auf einem einzelnen CPU-Thread um Größenordnungen schneller. Ebenso wichtig ist, was das physikalische Release-Gate abfing, als die Fehlerschwellen noch grün zeigten: Eine int8-quantisierte Kopie bestand beide Genauigkeitsgrenzen, scheiterte aber in den meisten Testfällen an einem Physik-Check. Das Gate blockierte sie und ließ die float32-Version in Produktion. Die meisten dieser Verstöße betreffen den kältesten Punkt, der von der Wandfläche wegwandert, nicht die Energiebilanz.",
    analysis: [
      {
        label: "Physik & Solver",
        detail:
          "Ein 1D-Finite-Volumen-Wärmesolver über die halbe Formwand mit Crank-Nicolson-Zeitschritt und enthalpiebasierter latenter Kristallisationswärme, im Fall ohne latente Wärme gegen die exakte analytische Reihenlösung geprüft.",
      },
      {
        label: "Datensatz & Herkunft",
        detail:
          "{6.500|dataset} Solver-Läufe, bei denen jedes Array per SHA-256 gehasht wird, sodass jede trainierte Modellversion eindeutig an ihren Datensatz gebunden bleibt.",
      },
      {
        label: "Physik-Release-Gate",
        detail:
          "Bewertet obere {95-%|gate}-Konfidenzgrenzen statt Punktschätzern über Abkühlzeitfehler, Profilfehler und fünf physikalische Bedingungen: Temperaturgrenzen, monotones Abkühlen, kältester Punkt an der Wandfläche, Energiebilanz und Entformung zum vorhergesagten Zeitpunkt.",
      },
      {
        label: "Sicherer Fallback im Betrieb",
        detail:
          "Ein FastAPI-Dienst leitet Eingaben außerhalb des Trainingsbereichs oder jede Vorhersage mit fehlgeschlagenem Physik-Check zurück an den exakten Solver, während ein Hintergrund-Monitor protokollierte Stichproben nachrechnet.",
      },
    ],
    results: [
      "Genauigkeit und Tempo (float32, freigegeben): {0,055 %|evaluation} mittlerer Fehler bei der Abkühlzeit ({95-%-Intervall 0,052 bis 0,058 %|evaluation}) bei {0,271 ms gegenüber 0,342 s|speed} des Solvers, also eine {1.266-fache|speed} Beschleunigung auf einem Thread mit nur {1 von 1.000|evaluation} fehlgeschlagenen Physik-Checks.",
      "Vom Gate abgefangener Quantisierungsfehler: Die int8-Kopie bestand beide Genauigkeitsgrenzen, verletzte aber in {749 von 1.000|evaluation} Testfällen einen Physik-Check und wurde blockiert; eine zu kurz trainierte Variante fiel in {1.000 von 1.000|evaluation} Fällen durch. Von den int8-Fehlern betreffen {677|evaluation} einen kältesten Punkt abseits der Wandfläche, {272|evaluation} die Temperaturgrenzen, und die Energiebilanz schlägt {6|evaluation}-mal fehl.",
      "Solver-Prüfung: Konvergiert mit Ordnung {2,02|solver} gegen die exakte analytische Reihenlösung.",
    ],
    limits: [
      "Die Genauigkeitsgrenzen, die die int8-Kopie bestand, sind im Vergleich zum float32-Modell weit gefasst: Das vom Gate geprüfte Perzentil der Abkühlzeit muss unter {2 %|gate} bleiben und der mittlere Feld-RMSE unter {1,5 K|gate}.",
      "Eindimensionale Physik mit konstanten Materialwerten. Im Mittelpunkt steht die Absicherung rund um das Modell; eine exakte Lösung erlaubt es, jede einzelne Zahl zu prüfen.",
      "Die Beschleunigung gilt gegenüber dem Python-Solver dieses Repositorys auf einem CPU-Thread, nicht gegenüber einem Produktiv-Solver.",
    ],
    reproduceNote:
      "Läuft rein auf der CPU. Die CI führt die Tests aus, gleicht die README-Tabellen mit den Ergebnisdateien ab, lässt die Pipeline auf einer kleinen Konfiguration laufen, baut das Image und schickt je eine Anfrage innerhalb und außerhalb des Trainingsbereichs.",
  },

  "differentiable-optics": {
    question:
      "Lässt sich ein Wellenoptik-Simulator in JAX bis auf Rundungsgenauigkeit schreiben, und lohnt sich sein Gradient für den Entwurf?",
    answer:
      "Beides ja, solange die Abtastbedingungen erfüllt sind: Der JAX-Propagator trifft den exakten analytischen Gauß-Strahl bis auf float64-Rundungsgenauigkeit, und die Optimierung von Phasenmasken über jax.grad senkt den RMS-Fehler im Zielbereich gegenüber Gerchberg-Saxton aus jedem Zufallsstart deutlich. Gerchberg-Saxton bündelt dafür etwas mehr Gesamtenergie im Zielbereich, sodass der Zielkonflikt klar sichtbar bleibt.",
    analysis: [
      {
        label: "Propagatoren",
        detail:
          "Skalare monochromatische Wellenausbreitung in JAX: Winkelspektrum-Methode im freien Raum und Split-Step-Ausbreitung für ein Medium mit Brechungsindex-Gradient, jeweils gegen eine exakte analytische Lösung geprüft.",
      },
      {
        label: "Nicht-paraxiale Referenz",
        detail:
          "Da die übliche Gauß-Strahl-Formel selbst paraxial ist, wird der exakte Propagator über eine hergeleitete Korrektur erster Ordnung geprüft und mit numerischer Quadratur in zwei Koordinaten gegengerechnet.",
      },
      {
        label: "Aliasing-Diagnose",
        detail:
          "Wird das Abtastfenster zu eng gewählt, deckt sich der gemessene Fehler mit der Vorhersage für periodischen FFT-Überlauf, sodass die Gültigkeitsgrenzen analytisch bekannt sind.",
      },
      {
        label: "Aufbau des inversen Entwurfs",
        detail:
          "Der Entwurf von Top-Hat-Phasenmasken vergleicht jax.grad (Adam) mit klassischem Gerchberg-Saxton gepaart aus denselben {10|design} zufälligen Startwerten auf identischen Zielprofilen.",
      },
    ],
    results: [
      "Genauigkeit des Vorwärtsmodells: Der relative L2-Fehler gegenüber dem exakten Gauß-Strahl beträgt in float64 höchstens {8,43e-16|verification}.",
      "Gleichmäßigkeit der Phasenmaske: jax.grad erreicht im Median einen Ziel-RMS-Fehler von {0,0735 gegenüber 0,196|design} bei Gerchberg-Saxton über {10 Starts|design} und liegt in {10 von 10|design} gepaarten Läufen vorn.",
      "Energie-Zielkonflikt: Gerchberg-Saxton legt etwas mehr Gesamtintensität ins Zielfenster ({95,2 % gegenüber 93,1 %|design}).",
    ],
    limits: [
      "Nur skalare, monochromatische Wellen mit idealer reiner Phasenmaske, ohne Polarisation.",
      "Gradientenabstieg optimiert direkt die berichteten Kennzahlen und Gerchberg-Saxton nicht, daher begünstigt der RMS-Vergleich den Gradientenabstieg von der Anlage her. Die Gewichtungen der Zielfunktion wurden vor dem Lauf festgelegt.",
      "Nur CPU; der GPU-Durchsatz wurde nicht gemessen.",
    ],
    reproduceNote:
      "Die CI rechnet jeden Fall bei jedem Push neu und bricht ab, falls README und Ergebnisdateien voneinander abweichen.",
  },

  "cancel-before-synthesis": {
    question:
      "Spart ein exakter Kürzungs-Pass Zwei-Qubit-Gatter ein, wenn er läuft, bevor Qiskit mehrfach gesteuerte Gatter zerlegt?",
    answer:
      "Auf Standard-Benchmark-Schaltungen fast nie, weil dort kaum direkt aufeinanderfolgende mehrfach gesteuerte Inverse vorkommen. Auf einzeln gelowerten bedingten Programmen, die dasselbe Prädikat über wiederholte Anweisungen berechnen, nutzen und zurücksetzen, entfernt der Pass große redundante Orakel-Paare, bevor die Synthese sie in Dutzende Zwei-Qubit-Gatter zerlegt. Weil diese Programme konstruktionsbedingt redundant sind, misst das Ergebnis, was unveränderte Qiskit-Pipelines liegen lassen, keinen allgemeinen Compiler-Gewinn.",
    analysis: [
      {
        label: "Warum Standard-Qiskit das verpasst",
        detail:
          "Level 2 und Level 3 in Qiskit zerlegen jedes Gatter auf drei oder mehr Qubits, bevor Inverse gekürzt werden. Level 1 kürzt nur früher bei direkt benachbarten Gattern mit bis zu drei Steuer-Qubits. Automatisierte Tests halten jedes Standardverhalten in der CI fest.",
      },
      {
        label: "Pass-Regeln",
        detail:
          "Läuft am Ende der pre_init-Phase von Qiskit mit exakten Vertauschungsregeln auf Bit-Ebene für mehrfach gesteuerte X- und Phasengatter, skaliert also mit der Zahl der Steuerleitungen statt mit der exponentiellen Matrixgröße. Unbekannte Gatter stoppen die Suche sicher, ohne verschoben zu werden.",
      },
      {
        label: "Aufbau der Benchmarks",
        detail:
          "Zwei gegensätzliche Suiten, kompiliert auf die Basis von IBM Heron (cz, rz, sx, x) über fünf Pipelines: {209|mqt} Standard-Schaltungen aus MQT Bench ({3 bis 10 Qubits|mqt}) sowie {12|lowered} Compute-Use-Uncompute-Programme mit wiederholter Bedingung nach dem Vorbild von Rhyme (arXiv:2401.15073) und {3|lowered} Kontrollen mit wechselnder Bedingung.",
      },
      {
        label: "Äquivalenzprüfung",
        detail:
          "Prüft Gleichheit des Zustandsvektors (einschließlich globaler Phase) vor der Synthese auf zufälligen Eingaben, Äquivalenz nach der Kompilierung ausgehend vom Nullzustand und volle Operatorgleichheit auf kleinen Zufallsschaltungen.",
      },
    ],
    results: [
      "Standard-MQT Bench ({209|mqt} Schaltungen): Der Pass entfernte vor der Synthese Gatter in {28|mqt} Schaltungen, doch nur {3|mqt} verließen Level 3 mit weniger Zwei-Qubit-Gattern ({20 weniger von 29.523, also 0,07 %|mqt}), ohne eine einzige Verschlechterung.",
      "Einzeln gelowerte wiederholte Bedingungen: Sparte {59,8 bis 62,7 %|lowered} Zwei-Qubit-Gatter gegenüber der besten von vier unveränderten Qiskit-Pipelines in {10 von 12|lowered} Programmen (die übrigen {2|lowered} nutzten Gatter auf höchstens {4 Qubits|lowered}, die CommutativeInverseCancellation bereits abfängt).",
      "Kontrolle mit wechselnder Bedingung ({3|lowered} Programme): Entfernte nichts und bestätigte damit, dass es keine falschen Kürzungen gibt.",
      "Exaktheitsprüfungen: {224 von 224|results} Schaltungen behielten im Pass den exakten Zustand samt globaler Phase bei, und {1.120 von 1.120|results} kompilierte Schaltungen stimmten vom Nullzustand aus mit ihrer Eingabe überein.",
    ],
    limits: [
      "Die Programme sind nach der Beschreibung im Paper modelliert, keine Ausgabe des Rhyme-Compilers, der nicht öffentlich ist. Ein Compiler, der Anweisungen derselben Bedingung vor dem Lowering zusammenzieht, bräuchte diesen Pass dafür nicht.",
      "Vollständige Konnektivität, eine Basis, ein Seed und eine Qiskit-Version. Geroutete Zahlen auf einer realen Kopplungskarte, bei der SWAP-Gatter hinzukommen, wurden nicht gemessen.",
      "Nur Gatterzahlen und Tiefe: kein Rauschmodell, kein Lauf auf Hardware.",
      "Der Pass kürzt und fasst nur zusammen, er synthetisiert nicht neu. Ein Gatter, an dem er nicht vorbeikommt, etwa ein h auf dem Ziel-Qubit, beendet die Suche.",
    ],
    reproduceNote:
      "Nur CPU, wenige Minuten auf einem Laptop. Der letzte Befehl schreibt Antwort und Tabellen des README direkt aus den Ergebnisdateien. Die CI führt Tests, mypy und vulture aus, prüft die Übereinstimmung zwischen README und Ergebnissen und lässt jede Pipeline auf kleinen Schaltungen laufen.",
  },

  "tenant-guard": {
    question:
      "Kann ein Mandant in einer mandantenfähigen API Daten eines anderen Mandanten lesen oder ändern, selbst über einen Endpunkt, der den Mandantenfilter vergisst?",
    answer:
      "Nicht, wenn PostgreSQL Row-Level Security die Trennung unterhalb der Anwendung erzwingt. ORM-Filter auf Anwendungsebene lassen Daten sofort durch, sobald eine Route rohes SQL ausführt oder den Mandantenfilter vergisst. Datenbankseitig erzwungene Row-Level Security blockierte dagegen jeden mandantenübergreifenden Versuch über saubere wie absichtlich fehlerhafte Endpunkte und kostete im Median weniger als eine Millisekunde pro Anfrage.",
    analysis: [
      {
        label: "Angriffsmatrix",
        detail:
          "{3 Mandanten|isolation} mit je {3 Rollen|isolation} greifen alle Datensätze der jeweils anderen Mandanten über List-, Get-, Update-, Delete- und Chat-Routen mit gefälschten Headern an, darunter absichtlich fehlerhafte Endpunkte ohne ORM-Filter oder mit rohem SQL.",
      },
      {
        label: "Schutz-Konfigurationen",
        detail:
          "Vier Setups gegen dieselbe Matrix mit {252|isolation} Versuchen: ORM-Filter plus Row-Level Security (ausgeliefert), nur Row-Level Security, nur ORM-Filter sowie keines von beidem (Kontrolllauf, der sicherstellt, dass {72 von 72|isolation} ungeschützte Lesezugriffe durchgehen).",
      },
      {
        label: "Durchsetzung in der Datenbank",
        detail:
          "Die Anwendung verbindet sich über eine PostgreSQL-Rolle ohne Superuser-Rechte, die Row-Level Security nicht umgehen kann, und bindet den aktiven Mandanten je Transaktion über SET LOCAL.",
      },
      {
        label: "Authentifizierung & Latenz",
        detail:
          "Ungültige Tokens werden in der CI gegen einen laufenden Keycloak-Container getestet (abgelaufen, falscher Aussteller, falsche Zielgruppe, alg=none, fehlender Mandant, veränderter Payload, rotierter Signaturschlüssel). Der Mehraufwand vergleicht denselben Endpunkt mit und ohne Schutz über je {3.000|overhead} Anfragen.",
      },
    ],
    results: [
      "Mandantentrennung ({252|isolation} Versuche): {0|isolation} kamen mit Filter plus Row-Level Security oder mit Row-Level Security allein durch, {108|isolation} sickerten bei reinem ORM-Filter durch (alle über die fehlerhaften Endpunkte) und {198|isolation} ohne Schutz.",
      "Token-Prüfung (Keycloak live): {13 von 13|tokens} ungültige oder manipulierte Tokens wurden abgewiesen.",
      "Latenz-Mehraufwand: {0,61 ms|overhead} im Median (p50) pro Anfrage.",
    ],
    limits: [
      "Ein Mandant pro Token. Nutzer in mehreren Keycloak-Organisationen bräuchten einen expliziten Schritt zur Mandantenwahl.",
      "Token-Widerruf wird nicht geprüft, daher sollten Access-Tokens kurzlebig bleiben.",
      "Die Argo-CD-Anwendung wird gegen das Schema geprüft, aber nie auf einen echten Cluster synchronisiert.",
    ],
    reproduceNote:
      "Die Integrationstests und Experimente benötigen PostgreSQL, Redis und Keycloak. Die CI startet alle drei als Container und führt bei jedem Push dieselben Befehle aus.",
  },

  "sql-under-compression": {
    question:
      "Wenn ein kleines offenes Code-Modell für llama.cpp quantisiert wird: Wie viele korrekte SQL-Antworten verliert es, und was spart es bei Dateigröße, Arbeitsspeicher und Geschwindigkeit?",
    answer:
      "4-Bit-Quantisierung kostet messbare SQL-Ausführungsgenauigkeit, während 8-Bit und 5-Bit auf dem vollständigen Spider-Entwicklungsset keinen nachweisbaren Verlust zeigen. Im Gegenzug schrumpft 4-Bit die Modelldatei auf ein Drittel von f16 und erzeugt Tokens mehr als doppelt so schnell. Allerdings braucht q4_k_m durch das Laufzeit-Repacking der Gewichte in llama.cpp mehr RAM als q5_k_m.",
    analysis: [
      {
        label: "Datensatz & Prompt",
        detail:
          "Alle {1.034|full} Fragen des Spider-Entwicklungssets auf echten SQLite-Schemata. Jeder Prompt enthält nur die CREATE-TABLE-Anweisungen und die Frage, mit Greedy-Decoding (Temperatur {0|f16Full}, höchstens {256|f16Full} neue Tokens).",
      },
      {
        label: "Verglichene Präzisionen",
        detail:
          "Vier llama.cpp-Formate von Qwen2.5-Coder-1.5B-Instruct: f16 als Referenz sowie q8_0, q5_k_m und q4_k_m.",
      },
      {
        label: "Bewertung & Paarung",
        detail:
          "Ausführungsgenauigkeit prüft, ob die erste erzeugte SQL-Anweisung auf SQLite exakt die Referenzzeilen liefert. Jede Präzision wird Frage für Frage mit f16 gepaart und über einen exakten zweiseitigen Vorzeichentest allein auf den Abweichungen verglichen.",
      },
      {
        label: "Hardware-Isolation",
        detail:
          "Dateigröße, Spitzen-Arbeitsspeicher (VmHWM) und Tokens pro Sekunde stammen aus vier direkt aufeinanderfolgenden Läufen auf demselben GitHub-Runner mit {2|speedFiles} vCPUs, damit Maschinenunterschiede sich nicht mit der Kompression vermischen.",
      },
    ],
    results: [
      "Genauigkeitsverlust bei 4-Bit: q4_k_m beantwortete {614|q4Full} von {1.034|full} Fragen richtig gegenüber {647|f16Full} bei f16, ein Rückgang um {3,2 Punkte|accuracyRun} ({59 verlorene und 26 gewonnene Fragen|q4Full}, exakter Vorzeichentest {p < 0,001|q4Full}).",
      "Höhere Präzisionen: q8_0 ({6|q8Full} verloren, {5|q8Full} gewonnen) und q5_k_m ({14|q5Full} verloren, {20|q5Full} gewonnen) zeigten keinen statistisch signifikanten Verlust gegenüber f16.",
      "Größe, Tempo und Speicher: q4_k_m belegt {ein Drittel der f16-Größe|speedFiles} und erreicht {2,6-mal so viele Tokens pro Sekunde|speedRun}, braucht aber mehr Spitzen-RAM als q5_k_m ({2,03 gegenüber 1,56 GB|speedFiles}), weil llama.cpp eine neu gepackte Gewichtskopie im Speicher hält ({596,53 MiB|q4Load}).",
    ],
    limits: [
      "Ein kleines Modell auf einem öffentlichen Datensatz, den es sehr wahrscheinlich im Training gesehen hat. Entscheidend ist der Vergleich zwischen den Präzisionen, nicht die absolute Trefferquote.",
      "Mein erster Lauf mit {200|speedFiles} Fragen konnte den 4-Bit-Verlust noch nicht sehen ({p = 0,42|q4First}). Erst das vollständige Set reichte dafür aus.",
      "Die Geschwindigkeit stammt aus einem Lauf auf einer geteilten Maschine. Andere Maschinen liefern andere Geschwindigkeiten.",
    ],
    reproduceNote:
      "Oder im Actions-Tab: den Benchmark-Workflow mit allen Fragen und allen vier Präzisionen starten. Der veröffentlichte Genauigkeitslauf dauerte {1 Stunde 41 Minuten|accuracyRun} auf vier GitHub-Maschinen parallel.",
  },

  "release-gate": {
    question:
      "Darf dieses Kandidatenmodell das aktuelle Release ersetzen, und falls nicht, warum? Und was soll das Urteil lauten, wenn der Benchmark keine Aussage zulässt?",
    answer:
      "Ein Release-Gate sollte einen nicht aussagekräftigen Benchmark nie als Freigabe werten. Auf den echten Daten aus sql-under-compression hält das Gate q4_k_m zurück, weil der Genauigkeitsverlust trotz hohem Tempo über der Vorgabe liegt, gibt q8_0 frei und meldet für q5_k_m „nicht entscheidbar“, weil zu viele Fragen voneinander abwichen, um eine regelwidrige Verschlechterung auszuschließen.",
    analysis: [
      {
        label: "Dreistufiges Urteil",
        detail:
          "Zurückhalten bedeutet, dass ein statistisch signifikanter Verlust über der zulässigen Grenze liegt; nicht entscheidbar bedeutet, dass zwar kein Verlust bewiesen wurde, dem Lauf aber die Teststärke fehlte, einen Verlust in zulässiger Höhe zu erkennen; freigeben deckt alles Übrige ab.",
      },
      {
        label: "Gepaarte Statistik",
        detail:
          "Paart Kandidat und Referenz Frage für Frage ausschließlich über die Abweichungen (verloren gegen gewonnen) in einem exakten zweiseitigen Vorzeichentest und berechnet dann den kleinsten erkennbaren Nettoverlust bei dieser Abweichungszahl, um Freigabe von nicht entscheidbar zu trennen.",
      },
      {
        label: "Standard-Regelwerk",
        detail:
          "Erlaubt höchstens {1 Punkt|policy} Genauigkeitsverlust zum Signifikanzniveau {0,05|policy}, verlangt mindestens die {1,2-fache|policy} Geschwindigkeit und begrenzt den Spitzen-Arbeitsspeicher auf {4 GB|policy} (Tempo und Speicher liefern nur freigeben oder zurückhalten).",
      },
      {
        label: "Prüfung",
        detail:
          "Getestet gegen die eingecheckten Ergebnisse von sql-under-compression sowie mit einem Live-CI-Check über Docker Compose, der den laufenden Dienst für das Halte-Urteil bei q4_k_m abfragt.",
      },
    ],
    results: [
      "Urteil für q4_k_m (zurückhalten): {59 verlorene und 26 gewonnene Fragen|q4Data} gegenüber f16 ({p = 0,00045|statsTests}), womit die Grenze von {1 Punkt|policy} selbst bei {2,6-facher|speedData} Geschwindigkeit gerissen wird.",
      "Urteile für q8_0 und q5_k_m: q8_0 wird freigegeben; q5_k_m liefert nicht entscheidbar, weil {34|statsTests} abweichende Fragen noch immer einen Verlust von {1 Punkt|policy} verbergen könnten.",
      "Erkennbare Verlustschwellen: Der kleinste Nettoverlust, den der Vorzeichentest melden kann, liegt bei {9, 14 und 21 Fragen|statsTests} für q8_0, q5_k_m und q4_k_m.",
      "Testsuite: {134 Tests|ci} laufen in der CI grün ({118 Backend-Tests und 16 Frontend-Tests|ci}).",
    ],
    limits: [
      "Das Gate vergleicht den beobachteten Verlust mit der erlaubten Grenze. Es ist kein formaler Nicht-Unterlegenheitstest.",
      "Eine einzelne JSON-Datei dient als Release-Speicher für einen Prozess, ohne Authentifizierung.",
    ],
    reproduceNote:
      "Die Anwendung läuft danach auf localhost. Die Dateien unter data/ sind Kopien der Benchmark-Ergebnisse, abgesehen von den Zeilenenden inhaltsgleich.",
  },

  "how-many-questions": {
    question:
      "Wie viele Fragen braucht eine Evaluation, um zu erkennen, dass eine neue Modellversion, etwa eine 4-Bit-Kopie, schlechter antwortet als die alte?",
    answer:
      "Die nötige Stichprobengröße hängt von zwei Größen ab: dem Verlust, den man finden will, und dem Anteil der Fragen, bei denen sich beide Modellversionen unterscheiden. Der exakte gepaarte Vorzeichentest zeigt, warum ein kleiner Pilotlauf den 4-Bit-Verlust in sql-under-compression übersehen hat: Er hatte schlicht viel zu wenig Teststärke, kein Pech, und Normalapproximationen unterschätzen die nötige Fragenzahl bei kleinen Evaluationen.",
    analysis: [
      {
        label: "Statistisches Modell",
        detail:
          "Beide Modelle beantworten dieselben Fragen, sodass nur Abweichungen (verloren gegen gewonnen) Signal tragen. Die Zahl der Abweichungen ist binomialverteilt, und unter der Bedingung einer Abweichung geht eine Frage mit der Wahrscheinlichkeit (Abweichungsrate + Verlust) geteilt durch die doppelte Abweichungsrate verloren.",
      },
      {
        label: "Exakte Berechnung",
        detail:
          "Summiert exakte binomiale Abweichungswahrscheinlichkeiten gegen ganzzahlige Schwellen des exakten zweiseitigen Vorzeichentests (Standardniveau {0,05|readme}) und verwirft nur Randterme mit einer Gesamtsumme unter {1e-18|readme}.",
      },
      {
        label: "Rundungsempfindlichkeit",
        detail:
          "Bietet --from, um die ganzzahligen Rohwerte (verloren, gewonnen, gesamt) direkt aus einem abgeschlossenen Lauf einzulesen, damit das Runden von Raten auf eine Nachkommastelle den Stichprobenplan nicht verschiebt.",
      },
      {
        label: "Prüfung",
        detail:
          "Abgeglichen mit vollständiger Auszählung aller Ausgänge bis {47 Fragen|readme} (auf {1e-12|readme} genau), direkten Scans über den Vorzeichentest und jeder veröffentlichten Schwelle in sql-under-compression.",
      },
    ],
    results: [
      "Teststärke auf sql-under-compression ({85 von 1.034|readme} abweichend, {59 Fragen verloren, 26 gewonnen|readme}, {3,2 Punkte|readme} Verlust): Um den Verlust mit {80 %|readme} Teststärke zu finden, sind {668 Fragen|readme} nötig; ein Lauf mit {200 Fragen|readme} hat nur eine Chance von {26,9 %|readme}.",
      "Verlauf der Teststärke über die Laufgröße: Steigt von {11 %|powerTests} bei {100 Fragen|powerTests} auf {94 %|powerTests} bei allen {1.034|powerTests} Fragen.",
      "Exakt gegen Normalapproximation: Die Normalapproximation unterschätzt den Plan mit {626 Fragen|decisions} statt {668|decisions} ({7 %|decisions} zu klein). Gerundete Eingaben ({8,2 %|readme}, {3,2 Punkte|readme}) verschieben den Plan auf {663 Fragen|readme} und {27,1 %|readme} bei {200|readme}.",
      "Kleinster erkennbarer Verlust (bei {8,2 %|readme} Abweichungsrate und {80 %|readme} Teststärke): {5,8 Punkte|readme} bei {200 Fragen|readme} und {2,6 Punkte|readme} bei {1.034|readme}. {132 Tests|ci} bestehen in der CI.",
    ],
    limits: [
      "Die beiden Eingaben sind Annahmen. Den Verlust, den ein Lauf gerade erst gemessen hat, zur Erklärung genau seines eigenen p-Werts zu benutzen, ist zirkulär. Ein Plan sollte den kleinsten Verlust verwenden, der fachlich ins Gewicht fällt, etwa das Maximum, das ein Release verlieren darf.",
      "Die Abweichungsrate eines Pilotlaufs ist selbst unsicher. Eine höhere Abweichungsrate verlangt mehr Fragen für denselben Verlust, daher ist das obere Ende des Pilot-Intervalls die sichere Wahl.",
      "Fragen werden als unabhängig angenommen. Die Fragen in Spider teilen sich {20 Datenbanken|readme}, und Fragen zur selben Datenbank scheitern oft gemeinsam. Dann ist das echte Rauschen größer als vom Vorzeichentest unterstellt, und ein Plan aus diesem Werkzeug fällt zu klein aus.",
      "Nur ein Verlust zählt. Der Test ist wie in release-gate zweiseitig, aber die Teststärke zählt nur die Läufe mit mehr verlorenen als gewonnenen Fragen.",
      "Ab {80 %|readme} abweichender Fragen kann die Teststärke mit einer zusätzlichen Frage leicht sinken, sodass auch ein kleinerer Lauf das Ziel erreicht: Bei {95 %|readme} Abweichung und einem Verlust von {73 Punkten|readme} meldet das Werkzeug {15 Fragen|readme}, obwohl {13|readme} bereits {80 %|readme} erreichen. Unter {80 %|readme} trat kein solcher Fall auf.",
      "Läufe reichen bis {100.000 Fragen|readme}, und ein Plan mit höherem Bedarf weist darauf hin. Der langsamste gemessene Plan dauerte {14 s|readme}.",
    ],
    reproduceNote:
      "Läuft direkt aus dem Klon ohne Installation, weil das Werkzeug nur die Python-Standardbibliothek nutzt. Der erste Befehl gibt den obigen Plan aus, der dritte den kleinsten Verlust, den ein voller Lauf erkennt. Die Testwerkzeuge werden nur für die Prüfungen gebraucht. Die CI führt ruff, mypy im Strict-Modus, vulture und die Tests aus.",
  },

  "table-aware-chunking": {
    question:
      "Findet ein Chunker, der Tabellen zusammenhält, die Belege für eine Frage häufiger als einer, der nach Länge schneidet, bei gleichem Größenbudget und demselben Embedding-Modell?",
    answer:
      "Gegenüber festen Token-Fenstern ja, und zwar bei beiden getesteten Chunk-Budgets, weil reine Längenschnitte Tabellenzeilen von ihren Köpfen und dem umliegenden Kontext trennen. Gegenüber einem rekursiven Absatz-und-Zeilen-Splitter setzt sich tabellenbewusstes Chunking erst beim engeren Budget klar ab, wenn Tabellen tatsächlich geteilt werden müssen.",
    analysis: [
      {
        label: "Datensatz & Aufteilung",
        detail:
          "Der FinQA-Korpus aus Finanzberichten mit {2.789|manifest} Seiten und {8.281|manifest} Fragen insgesamt ({6.251|manifest} Training, {883|manifest} Dev, {1.147|manifest} Test über {380|manifest} Testseiten).",
      },
      {
        label: "Art der Belege",
        detail:
          "Bei den {1.147|manifest} ausgewerteten Testfragen brauchen {706|manifest} ausschließlich Tabellenbelege, {283|manifest} ausschließlich Textbelege und {158|manifest} gemischte Belege aus Tabelle und Text.",
      },
      {
        label: "Chunker & Budgets",
        detail:
          "Vergleicht feste Token-Fenster, einen rekursiven Absatz- und Zeilensplitter sowie einen strukturbewussten Chunker, der Tabellen ganz lässt oder Tabellenköpfe über ganze Zeilengruppen wiederholt, bei identischen Budgets von {128|cmp} und {256|cmp} Tokens.",
      },
      {
        label: "Retrieval & Statistik",
        detail:
          "Alle Varianten nutzen multilingual-e5-small über alle {2.789|manifest} Seiten, bewertet nach evidence recall@5 mit gepaarten Vergleichen und seitenweise geclusterten Bootstrap-Intervallen. Vorab festgelegte Vergleiche bleiben sauber von einer nachträglichen Kontextpräfix-Variante getrennt.",
      },
    ],
    results: [
      "Gegen feste Token-Fenster (alle {1.147|cmp} FinQA-Testfragen): {+9,3|cmp} Punkte recall@5 bei {256 Tokens|cmp} ({95-%-Intervall +5,7 bis +13,0|cmp}) und {+11,7|cmp} Punkte bei {128 Tokens|cmp} ({+8,1 bis +15,3|cmp}).",
      "Gegen den rekursiven Splitter: kein messbarer Unterschied bei {256 Tokens|cmp} ({+1,2, Intervall -0,6 bis +3,1|cmp}), aber ein klarer Gewinn von {+3,3|cmp} Punkten bei {128 Tokens|cmp}.",
    ],
    limits: [
      "Eine Domäne (Finanzberichte), ein kleines Embedding-Modell, nur Englisch.",
      "Nur Retrieval: Es wurden keine Antworten eines Sprachmodells bewertet.",
    ],
    reproduceNote:
      "Läuft auf der CPU. Der Befehl lädt und prüft FinQA, zerlegt die Dokumente, erzeugt Embeddings, sucht, vergleicht und gibt jede Tabelle aus. Die CI führt die Tests und einen kleinen Smoke-Lauf bei jedem Push aus.",
  },

  "gpu-fleet-scheduling": {
    question:
      "Wie viel schneller werden Jobs auf einer Flotte aus alten und neuen GPUs fertig, wenn der Scheduler weiß, welcher Job auf welchem GPU-Typ am besten läuft?",
    answer:
      "Unter Benchmark-Geschwindigkeiten halbiert typbewusste Zuweisung die mittlere Job-Durchlaufzeit ungefähr, weil Jobs auf freien schnelleren GPUs landen statt wegen kürzerer Warteschlangen. Die wiederholten Jobs des Traces selbst wurden auf einer neueren GPU kaum schneller. Der Wert von {6,7 %|sensitivity} ist genau dieser Vergleich, wenn jeder Benchmark-Abstand in die Potenz {0,1|sensitivity} gehoben wird, also noch leicht über dem angepassten Exponenten, kein Gewinn, den der Trace selbst gemessen hat.",
    analysis: [
      {
        label: "Cluster-Trace & Flotte",
        detail:
          "Alibaba-PAI-Produktivtrace mit {6.742 GPUs|fleet} über fünf GPU-Typen, abgespielt über zehn getrennte Zweitagesfenster mit gepaarten Seeds und Bootstrap-Intervallen.",
      },
      {
        label: "Simulator & Warteschlangenprüfung",
        detail:
          "Ereignisdiskreter Simulator mit anteiligem GPU-Sharing und Best-Fit-Packen. Vor den Policy-Läufen gegen exakte Warteschlangentheorie validiert: M/M/1, M/M/c (Erlang C), M/D/1 (Pollaczek-Chintschin) und das Gesetz von Little.",
      },
      {
        label: "Mechanismus-Prüfung",
        detail:
          "Bei der eigenen Last des Traces bleibt die mittlere Wartezeit für beide Scheduler unter einer Sekunde, was bestätigt, dass jede Verkürzung der Durchlaufzeit aus Geschwindigkeitsunterschieden der GPUs stammt und nicht aus kürzeren Schlangen.",
      },
      {
        label: "Empirische Kalibrierung",
        detail:
          "Glich die Benchmark-Geschwindigkeitstabelle mit wiederholten Jobs im Trace ab (zugeordnet über identisches PAI-Gruppen-Tag und identische GPU-Anforderung), die auf mehreren GPU-Typen liefen, und variierte anschließend einen Skalierungsexponenten von null bis zum Quadrat der Benchmark-Abstände.",
      },
    ],
    results: [
      "Unter Benchmark-Annahmen: Die mittlere Job-Durchlaufzeit sinkt um {53 %|main} ({95-%-KI 52 bis 54 %|main}), von {83,3 auf 39,3 Minuten|main}, und liegt in {10 von 10|main} gepaarten Seeds vorn; selbst halbierte Geschwindigkeitsabstände bringen noch {30,5 %|sensitivity}.",
      "Empirische Trace-Kalibrierung: Über {9.241 Jobs|calibration}, die sowohl auf GPUs der K80-Klasse als auch auf P100 liefen, dauerte der Medianlauf auf der älteren GPU {1,01-mal|calibration} so lange statt {3,10|calibration} laut Benchmarks.",
      "Skalierter Sensitivitätsfall: Werden die Geschwindigkeitsabstände auf den Exponenten {0,1|sensitivity} gestaucht (noch leicht über dem, was wiederholte Jobs zeigen), sinkt der Scheduling-Gewinn auf {6,7 %|sensitivity}.",
      "Warteschlangen-Validierung: Alle {5 Fälle|validation} gegen exakte M/M/1-, M/M/c- und M/D/1-Theorie landeten innerhalb eines Standardfehlers.",
    ],
    limits: [
      "Der Trace verrät nicht, wie schnell ein Job auf anderer Hardware gelaufen wäre, weshalb die Geschwindigkeitstabelle aus Benchmarks stammt. Gegen den Trace geprüft ergab die Anpassung an die Laufzeiten von {11.519 wiederholten Jobs|calibration} auf zwei oder mehr GPU-Typen die Potenz {-0,12|calibration} und für lange Läufe mit einer Aufgabe und einer Instanz {+0,05|calibration} ({95-%-KI +0,02 bis +0,09|calibration}). Warum diese Jobs auf schnelleren GPUs kaum zulegten, bleibt offen, und Läufe desselben Jobs auf verschiedenen Typen hatten nicht zwingend dieselben Eingaben.",
      "Keine Netzwerktopologie und keine gegenseitige Störung zwischen Jobs, die sich eine GPU teilen.",
    ],
    reproduceNote:
      "Der Trace-Download wird gegen die veröffentlichten Prüfsummen verifiziert. Die CI führt die Tests aus, prüft die Übereinstimmung zwischen README-Tabellen und Ergebnisdateien, lässt jedes Experiment auf einem eingecheckten Sechs-Stunden-Ausschnitt des Traces laufen und führt die Kalibrierung auf einer eingecheckten Stichprobe wiederholter Jobs aus.",
  },

  "spec-decode-under-load": {
    question:
      "Spekulatives Dekodieren beschleunigt eine einzelne Anfrage auf einer freien GPU, weil das Prüfen von Entwurfs-Tokens fast nichts kostet. Unter gleichzeitiger vLLM-Last nehmen verworfene Vorschläge anderen Anfragen Rechenzeit weg: Ab welcher Parallelität lohnt sich welcher Drafter nicht mehr, und verändert Spekulation Greedy-Antworten?",
    answer:
      "Leichtgewichtige einschichtige EAGLE-3-Entwürfe verdoppeln den Einzelstrom-Durchsatz und bleiben weit in die parallele Last hinein schneller als die Baseline; eine kürzere Entwurfslänge schiebt die Gewinnschwelle noch weiter hinaus. Prompt-n-Gramm-Lookup verliert seinen Vorteil schon bei geringer Parallelität, und ein eigenständiges Qwen3-0.6B-Draft-Modell bremst trotz hoher Akzeptanz auf jeder Laststufe, weil zusätzliche Draft-Durchläufe die Latenz aufblähen. Mit aktiviertem Batch-invariantem Scheduling reproduziert EAGLE-3 die Greedy-Baseline Token für Token.",
    analysis: [
      {
        label: "Modelle & Drafter",
        detail:
          "Qwen3-8B in BF16 und offizielles W8A16-FP8 auf einer NVIDIA A100-SXM4-40GB unter vLLM 0.33.0 ({82 Läufe|summary}, {0|tables} fehlgeschlagene Anfragen), im Vergleich zwischen Prompt-n-Gramm-Lookup, eigenständigem Qwen3-0.6B und dem einschichtigen EAGLE-3-Kopf von RedHatAI bei Entwurfslängen von {1, 3 und 5|tables}.",
      },
      {
        label: "Workloads & Laststufen",
        detail:
          "Zwei gegensätzliche Workloads (alle {1.034|tables} SQL-Prompts aus Spider-Dev und {80|tables} erste Züge aus MT-Bench), gemessen bei vier geschlossenen Parallelitätsstufen ({1, 8, 32 und 128|tables} parallele Anfragen), Greedy und ohne Prefix-Caching.",
      },
      {
        label: "Telemetrie & Verlustfreiheit",
        detail:
          "Positionsweise Entwurfs-Akzeptanz aus vLLM /metrics protokolliert und mit den gestreamten Client-Chunks abgeglichen. Token-für-Token-Verlustfreiheit im Greedy-Modus und SQL-Ausführungsgenauigkeit wurden sowohl mit als auch ohne VLLM_BATCH_INVARIANT=1 geprüft, dazu die Betriebskosten bei {0,816 USD|tables} pro A100-Stunde.",
      },
    ],
    results: [
      "BF16 EAGLE-3 auf MT-Bench: {154 Tokens/s|tables} ({2,03-mal|tables}) bei {1|tables} Anfrage und {3.007 Tokens/s|tables} ({1,59-mal|tables}) bei {32|tables}, fällt bei rund {112|tables} unter die Baseline ({0,94-mal|tables} bei {128|tables}). Mit {1|tables} Entwurfs-Token liegt es bei {128|tables} noch vorn ({5.011 gegenüber 4.722 Tokens/s|tables}, {1,06-mal|tables}, {0,045 USD|tables} pro Million Ausgabe-Tokens).",
      "FP8 + EAGLE-3: Erreicht {221 Tokens/s|tables} ({4 ms|tables} Median-TPOT, {1,88-mal|tables} gegenüber reinem FP8 und {221 gegenüber 76 Tokens/s|tables} gegenüber BF16) bei {1|tables} Anfrage und kippt bei rund {50|tables} parallelen Anfragen ({28|tables} auf Spider).",
      "Andere Drafter: Prompt-n-Gramm-Lookup fällt bei {6 bis 18|tables} parallelen Anfragen unter die Baseline ({0,46-mal|tables} bei {128|tables}); eigenständiges Qwen3-0.6B erreicht die höchste Akzeptanz ({3,22 Tokens/Schritt|tables} auf Spider), läuft aber überall nur bei {0,39- bis 0,94-mal|tables}, weil drei Draft-Durchläufe die Median-TTFT von {30 auf 130 ms|tables} heben.",
      "Verlustfreiheit & Telemetrie-Check: Mit VLLM_BATCH_INVARIANT=1 stimmt EAGLE-3 bei {1.034 von 1.034|tables} Spider-Fragen exakt mit der Baseline überein, sowohl bei {8 als auch bei 128|tables} parallelen Anfragen ({1,56-fache|tables} Beschleunigung bei {8|tables}). Über {45|tables} bewertete Spider-Läufe blieb die SQL-Genauigkeit zwischen {67,8 und 68,9 %|tables} (alle gepaarten Vorzeichentests {p >= 0,180|tables}); jede einzelne der {1.192|tables} Abweichungen ohne Batch-Invarianz hielt beide konkurrierenden Tokens unter den Top {20|tables} ({499|tables} mit einem Logprob-Abstand unter {0,01|tables}, Median {0,1250|tables}), und die Client-Chunk-Raten deckten sich mit den Engine-Metriken ({2,30 gegenüber 2,29|tables} bei EAGLE-3, {1,16 gegenüber 1,16|tables} bei n-Gramm unter Last {1|tables}).",
    ],
    limits: [
      "Eine GPU (NVIDIA A100-SXM4-40GB, sm_80), eine Modellfamilie (Qwen3-8B) und vLLM 0.33.0. Auf Hopper- oder Blackwell-GPUs mit nativen FP8-Tensor-Cores skaliert FP8-Prefill bei hoher Parallelität weiter als der reine Gewichtspfad W8A16 Marlin auf Ampere.",
      "Nur Greedy-Decoding und nur erste Züge auf MT-Bench; Sampling mit Temperatur ungleich null verändert die Akzeptanzraten, und mehrstufiger Chat mit Prefix-Caching verändert die Prefill-Kosten.",
    ],
    reproduceNote:
      "Testsuite und Trockenlauf mit Mock-Engine brauchen keine GPU und laufen bei jedem Push in der CI. Das Neuerzeugen der Tabellen und SVG-Diagramme aus den {82|summary} eingecheckten A100-Laufdateien dauert wenige Sekunden auf der CPU; die vollständigen GPU-Skripte liegen unter run/.",
  },

  "int4-gemv-cuda": {
    question:
      "Einzel-Token-Decode liest jedes Schichtgewicht genau einmal für eine einzige Multiply-Add-Operation und hängt damit direkt an der Speicherbandbreite: Wie nah kommt ein eigener CUDA-4-Bit-GEMV-Kernel für reine Gewichtsquantisierung auf Turing-, Ampere- und Blackwell-GPUs an die DRAM-Obergrenze?",
    answer:
      "Das Entpacken der 4-Bit-Gewichte direkt in den Registern im Skalarprodukt nähert sich der rohen DRAM-Leseobergrenze und schlägt fp16-cuBLAS bei Batch eins auf Blackwell- und Turing-GPUs um etwa das Dreifache, während vorheriges Dequantisieren nach fp16 vor cuBLAS durch den zusätzlichen Speicherverkehr stark abfällt. Akkumulation in float32 hält beim Durchsatz mit PyTorchs bfloat16-tinygemm Schritt, senkt den maximalen numerischen Fehler aber um eine Größenordnung und bleibt bei kleinen Batches vor fp16-cuBLAS, bis Tensor Cores die FP32-Kerne überholen.",
    analysis: [
      {
        label: "Format & Kernel",
        detail:
          "Symmetrische gruppenweise 4-Bit-Gewichte (Gruppengröße {128|blackwell} mit float16-Skalen, {4,125 Bit|blackwell} pro Gewicht): Ausgerichtete 128-bit-Ladevorgänge entpacken acht Nibbles über Bit-Operationen auf der float32-Mantisse direkt in Registern und reduzieren über Warps, ohne dequantisierte Gewichte ins DRAM zurückzuschreiben.",
      },
      {
        label: "Hardware & Schichtformen",
        detail:
          "Getestet auf 7B- und 70B-Schichtformen von Batch {1 bis 32|blackwell} über drei GPU-Architekturen mit 1 Hz Temperatur- und Leistungstelemetrie: Blackwell sm_120 (RTX PRO 6000 Server, {96 GB|blackwell} GDDR7), Turing sm_75 (Tesla T4) und Ampere sm_86 (RTX 3050 Laptop).",
      },
      {
        label: "Kalt-L2-Zeitmessung",
        detail:
          "CUDA-Graph-Replay ({50|blackwell} Durchläufe je Form und Batch) im Wechsel über {12 bis 47|blackwell} getrennte Gewichtskopien auf dem {128 MB|blackwell} großen L2-Cache von Blackwell, damit jeder Start wirklich aus dem DRAM streamt.",
      },
      {
        label: "Korrektheit & Compiler",
        detail:
          "Geprüft gegen exakte float64-Referenzprodukte über ausgerichtete Formen, Batch {3|blackwell} ohne Template-Spezialisierung und mehrteiligen Batch {40|blackwell}; die CI kompiliert mit nvcc 12.8 und nvcc 13.5 für sm_75, sm_80 und sm_90 inklusive Prüfung auf Register-Spills.",
      },
    ],
    results: [
      "Blackwell (RTX PRO 6000, {1.598 GB/s|blackwell} theoretisch, {1.530 GB/s|blackwell} reine Leseobergrenze): {1.030 bis 1.289 GB/s|blackwell} bei Batch {1|blackwell} ({2,91- bis 3,57-mal|blackwell} schneller als fp16-cuBLAS bei {1.301 bis 1.435 GB/s|blackwell}), bleibt bis Batch {8|blackwell} {1,28- bis 1,53-mal|blackwell} vorn, mit einer p10-bis-p90-Streuung unter {5,9 %|blackwell} über {96|blackwell} gemessene Konfigurationen ({28 bis 48 °C|blackwell}).",
      "Numerische Genauigkeit gegen PyTorch tinygemm: Hält den Durchsatz von bfloat16-tinygemm ({1.018 bis 1.347 GB/s|blackwell}) bei {10-mal|blackwell} kleinerem maximalem relativem Fehler gegen float64 ({2,16e-04 gegenüber 2,14e-03|blackwell}).",
      "Turing (Tesla T4, {320 GB/s|t4} theoretisch, {269 GB/s|t4} reines Lesen, {48 bis 62 °C|t4}): {182 bis 199 GB/s|t4} im Median ({2,78- bis 2,99-mal|t4} über fp16-cuBLAS, bis zu {259 GB/s|t4} vor der {70 W|t4}-Leistungsgrenze der Karte), während naives Dequantisieren plus cuBLAS auf {19 bis 20 GB/s|t4} einbricht ({0,29- bis 0,30-mal|t4}).",
      "Ampere-Laptop (RTX 3050): Spitzenwiederholungen erreichen {155 bis 169 GB/s|laptop} bei einer Leseobergrenze von {167 GB/s|laptop}, während thermisches Drosseln bei {65 bis 88 °C|laptop} die Streuung bis auf {113 %|laptop} aufweitete.",
      "Verifikation: {144|blackwell} Korrektheitsprüfungen bestehen auf Blackwell und Ampere ({112|t4} auf T4), bei {0|ci} Register-Spills in der CI.",
    ],
    limits: [
      "Der Kernel nutzt FP32-CUDA-Kerne statt Tensor Cores: Sobald die Batch-Größe auf Blackwell über {8|blackwell} (oder auf T4 über {4|t4}) steigt, überholt Tensor-Core-fp16-cuBLAS ihn ({0,50- bis 0,69-mal|blackwell} bei Batch {16|blackwell}); ab dort ist ein Tensor-Core-W4A16-Kernel wie Marlin nötig.",
      "Die Schichten werden isoliert auf synthetischen normalverteilten Gewichten gemessen: Die Kernel-Geschwindigkeit hängt nur von Tensorform und Speicherverkehr ab, während echte LLM-Ausreißerkanäle aktivierungsabhängige Skalierung brauchen, um die Modellqualität zu halten.",
    ],
    reproduceNote:
      "Unit-Tests, der CPU-Trockenlauf sowie die Register- und Spill-Prüfungen mit nvcc 12.8 und nvcc 13.5 laufen ohne GPU in GitHub Actions; eigenständige Colab-Notebooks wiederholen die T4- und Blackwell-Läufe vollständig.",
  },
};
