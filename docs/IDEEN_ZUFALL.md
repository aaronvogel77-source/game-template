# Ideen: Glück, aber steuerbar (20.12.2026)

> Vom Besitzer am 20.12. verworfen („alles nicht gut“). Nur als Archiv behalten.

Wunsch des Besitzers: 10 Ideen, die auf Zufall/Glück setzen, aber steuerbar sind, mit Wow-Faktor und „nur noch eine Runde“.
Grundprinzip für alle: **Die Wahrscheinlichkeiten sind immer sichtbar (in %), und der Spieler baut sie um.** Glück entscheidet den Moment, Können entscheidet die Chancen.
Vorgemerkt als Favorit: **4 Reaktor** (siehe IDEEN_DETAIL.md).
„Verwandt mit“ stammt aus meinem Wissen und ist nicht online geprüft.

| # | Name | Kern | Steuerung | Zahlenbeispiel | Wow / Gier | Verwandt mit |
|---|---|---|---|---|---|---|
| Z1 | Münz-Serie | Du wirfst Münzen. Jeder Kopf verdoppelt den Topf, Zahl beendet die Serie und der Topf ist weg. Jederzeit kassieren. | Münzen umbauen: gewichtet (60 % Kopf), Rettungsmünze (1× Zahl ignorieren), Gold-Kopf (×3). | Topf 5 → 10 → 20 → 40 → 80. Nächster Wurf 60 % Kopf: 160 oder 0? | Exponent pur: 8 Köpfe = ×256. | Einfache Push-your-luck-Spiele |
| Z2 | Galton-Baumeister | 10 Kugeln fallen durch ein Stift-Brett in Fächer mit Mult (×1 bis ×10). Kein Zielen. | Du setzt und verschiebst Stifte, Bumper und Weichen. Ein Balken über jedem Fach zeigt die echte Trefferchance. | ×10-Fach hat 4 % Chance. Mit Weiche nach links: 12 %. Erwartung 10 Kugeln ≈ 1,2 Treffer. | Kugel für Kugel wird es spannender, das ×10-Fach knallt. | Pachinko-Roguelikes (z. B. Peglin, dort wird gezielt) |
| Z3 | Würfel-Gießerei | Du gießt eigene Würfel: Seiten und Gewicht pro Seite bestimmst du. Gleiche Augen = Pasch-Mult. | Gewicht verschieben, Seiten ersetzen, Würfel einschmelzen. Chance pro Seite steht in %. | W6 mit doppelter 6 → 6 kommt zu 29 %. 3 Sechsen = 18 × 3 (Drilling) = 54. | 5er-Pasch = ×5 auf alles. | Würfel-Roguelikes |
| Z4 | Roulette-Baukasten | Du belegst die Fächer eines Roulettes selbst (Gold, ×2, Bombe, Kopie des Nachbarn). Nach jedem Gewinn: kassieren oder „doppelt oder nichts“. | Fächer kaufen und tauschen, Kessel vergrößern, Fächer „magnetisieren“ (+1 Fach Breite). | 12 Fächer, 3× „×2“ = 25 %. Doppelt oder nichts: 25 % → 40 → 80. | Kopier-Fach neben ×2 neben ×2 ergibt eine Kette. | Glücksrad-/Casino-Roguelikes |
| Z5 | Meteor-Kolonie | Jede Runde schlagen zufällige Meteore auf ein Raster ein. Minen neben einem Krater fördern ×, Häuser werden zerstört. | Magnet-Türme lenken Einschläge ein Feld um, Schilde, Einschlagkarte zeigt Chancen pro Feld. | Feld C3: 20 % Einschlag. Mine daneben: Einschlag = 5 × 4 = 20 Erz. | Großer Meteor auf deinen Minen-Ring = ×10. | – |
| Z6 | Angel-Teich | Der Teich zeigt, welche Fische darin sind (Verteilung in %). Du wirfst aus, die Leine kann reißen. | Köder ändern Chancen, längere Leine = größere Fische, aber höhere Rissgefahr. | Wurmköder: Hecht 10 % → 25 %. Lange Leine: Wert ×2, Risschance 15 %. | Legendärer Fisch (1 %) dreht den Run. | Angel-Minispiele (dort mit Reflexen) |
| Z7 | Schnecken-Wette | Würfel-Rennen von 6 Schnecken. Quoten sind sichtbar. Du wettest und tunest vorher. | Schnecken trainieren (+1 auf Würfel), Gegner-Schnecke sabotieren, Wette erst nach Runde 1 erhöhen. | Außenseiter Quote 1:20, Siegchance 6 %. Training → 14 %, Quote bleibt. | Außenseiter gewinnt = ×20. | Pferderennen-Brettspiele |
| Z8 | Kristall-Garten | Kristalle wachsen jede Nacht zufällig in Nachbarfelder (Chancen sichtbar). Gleichfarbige Flächen werten Fläche². | Keime setzen, Katalysator (+20 % Wachstum), Sperrsteine lenken das Wachstum. | Fläche 4 → 16 Punkte. Fläche 7 → 49. | Zwei Flächen verschmelzen: 4 + 5 → 9² = 81. | – |
| Z9 | Hühnerhof | Hühner legen jede Nacht Eier zufälliger Seltenheit (gewöhnlich bis golden). Eier verkaufen oder ausbrüten. | Futter ändert Seltenheits-Chancen, ausgebrütete Hühner tragen ihre Seltenheit weiter (Zucht). | Hühnerfutter Gold: golden 2 % → 6 %. Goldenes Huhn legt 30 % goldene Eier. | Goldene Zuchtlinie = exponentieller Hof. | Idle-Farmspiele (aber ohne Warten) |
| Z10 | Schicksalsfaden | Eine Zufallsfolge aus 8 Zahlen-Perlen wird verdeckt gezogen. Die Summe × Mult der Perlen schlägt den Gegner. | Pro Runde 3 Eingriffe: Perle aufdecken, tauschen, verdoppeln. Du baust den Perlenbeutel. | Folge 2·?·5·?·×2. Aufdecken: 9 → (2+9+5) × 2 = 32. | Letzte verdeckte Perle ist ×5 oder 0. | Beutel-Bau-Spiele |

## Einschätzung (ehrlich)
| Idee | Glück | Steuerbar | Wow | Neu | Prototyp-Aufwand |
|---|---|---|---|---|---|
| Z1 Münz-Serie | +++ | ++ | +++ | + | sehr niedrig |
| Z2 Galton-Baumeister | +++ | +++ | +++ | ++ | mittel |
| Z3 Würfel-Gießerei | ++ | +++ | ++ | + | niedrig |
| Z4 Roulette-Baukasten | +++ | ++ | +++ | + | niedrig |
| Z5 Meteor-Kolonie | ++ | ++ | +++ | +++ | mittel |
| Z6 Angel-Teich | ++ | ++ | ++ | ++ | niedrig |
| Z7 Schnecken-Wette | +++ | ++ | +++ | ++ | niedrig |
| Z8 Kristall-Garten | ++ | ++ | +++ | +++ | mittel |
| Z9 Hühnerhof | ++ | ++ | ++ | ++ | mittel |
| Z10 Schicksalsfaden | ++ | +++ | ++ | ++ | niedrig |

Empfehlung: **Z2 Galton-Baumeister** (sichtbare Chancen, die man umbaut, starker Wow-Moment). Danach **Z5 Meteor-Kolonie** und **Z8 Kristall-Garten** (am neuesten).
Passt zum Reaktor: Z2 und Reaktor teilen „ich baue den Weg, der Zufall läuft ihn ab“. Eine Mischung wäre möglich, aber erst nach dem Spaß-Test.
