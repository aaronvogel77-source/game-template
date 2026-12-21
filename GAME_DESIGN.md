# Game Design – Quelle der Wahrheit

## Kern
- Kandidaten (Wahl des Besitzers 20.12.): Reaktor und Land-Leger, Details in docs/KANDIDATEN.md. Kern noch nicht bestätigt.
- Bestätigt 20.12. (fürs Erste): Reaktor-Hitze genau 100 ist erlaubt, ab 101 Kernschmelze. Land-Leger: Nebel bleibt, rückt nach jedem Zug 1 Feld vor, ein berührtes offenes Gebiet zählt beim Schließen die Hälfte (48 → 24).
- Entscheidung 20.12. (nach Veras Recherche): Reaktor darf nah an Vorbildern bleiben. Zuerst die Basis testen, später darauf aufbauen und anpassen. Land-Leger bleibt ähnlich wie Carcassonne, wird aber spannender durch mehr Bausteine und besondere Steine mit Extra-Fähigkeiten. Keine fremden Namen oder Begriffe (siehe Verbotsliste in KANDIDATEN.md).
- Bestätigt 20.12.: Reaktor-Rechnung (Start 5, Verstärker +3, Kondensator ×2, Überlader ×3, 3 Zündungen pro Schicht, 8 + 16 + 96 = 120, ab 101 Hitze = 0). Technik: HTML5 + TypeScript + Vite (Empfehlung Maxwell). Reaktor zuerst als Spaß-Prototyp. Land-Leger: 4–5 Sondersteine im ersten Prototyp.
- Bestätigt 20.12.: Prototyp-Run 3 Schichten + Boss (Ziele 30/60/100, Boss Inspektor 100 bei Hitze 70). Ein Strang darf negativ zählen. Startbeutel (17 Teile) und Gold (5 + 1 je 10 über Ziel) so lassen, im Test prüfen.
- Neuer Kern 20.12. nach Spaß-Tor 1 (Note 1): Zwei Varianten zum Vergleich – V1 Leiste (Impuls läuft durch alle Teile, Reihenfolge entscheidet) und V3 Nachbarn (jedes Teil wirkt auf direkte Nachbarn). Alter Weg-Kern mit Spiegel-Umlenkung und Splitter-Ästen entfernt.
- 20.12.: Reaktor nach Spaß-Tor 2 zurückgestellt (kein Spaß). Weiter mit Land-Leger.
- Kern-Satz Reaktor (bestätigt 20.12.): „In jeder Schicht mit 3 Zündungen das Energieziel schaffen, bevor die Hitze über 100 steigt. Wer den Boss schafft, gewinnt den Run.“ Dazu eine Rekord-Anzeige („Rekord-Zündung“). Meta-Ziel (Schwierigkeitsstufen) erst nach dem Spaß-Tor.
- Kern-Rechnung mit Beispielen: _(Phase 1)_
- Schleifen (30 s / 5 min / Run / Meta): _(Phase 1)_

## Vision (später, nach bestandenem Spaß-Tor)
- 3D-Ebene: Bauen in die Höhe, z. B. Brücke über eine Straße. Später: Cyberpunk-Hochhäuser mit hängenden Gärten, Raumstation-Anbauten (Fitnesscenter, Labor).
- Zeitreise durch Stationen der Geschichte: Steinzeit → … → Zukunft (Cyberpunk). Jede Station mit eigenen Steinen, Regeln und Bossen. Verwandte Welten-Idee: Steampunk, Cyberpunk, Weltraum (Veras Check: Cyberpunk am freiesten, Weltraum nah an Galaxy Trucker).

## Log
| Datum | Entscheidung / Version | Grund | Verworfen |
|---|---|---|---|
| 20.12. | Reaktor-Prototyp v0.1 (7bf5dbe), Pages-Workflow angelegt. Deploy fehlgeschlagen: Pages nicht aktiv | Spaß-Prototyp zum Testen am Handy, Maxwell-OK nach 38 Screenshots | 4 Schichten + Boss (Besitzer wählte 3 + Boss) |
| 20.12. | Reaktor-Prototyp v0.2 (a80029f) live: https://aaronvogel77-source.github.io/game-template/ | Ziel-Satz A + Rekord (dieser Run), Schicht 1/3 + Boss, Deploy von Hand nach OK | – |
| 20.12. | Reaktor v0.3 (0da939b) live: V1 Leiste + V3 Nachbarn | Spaß-Tor 1 Note 1 → neuer Kern, Maxwell-OK mit Neuling-Runde | alter Weg-Kern (Spiegel 90°, Splitter-Äste) |
| 20.12. | Land-Leger v0.1 (8c012e5) live, ersetzt den Reaktor unter der Test-URL | Wechsel nach Reaktor-Spaß-Tor 2, Maxwell-OK mit 64 Screenshots und Neuling-Runde | Reaktor (bleibt im Ordner reaktor/) |
| 20.12. | Land-Leger v0.2 (ab7e784) live: ?variant=a|b|c, „+N“ am Feld, Schatz-Banner auf offene Stadt | Spaß-Tor 3 Note 3 (Städte zu groß, Nebel) | – |
| 20.12. | Land-Leger v0.2.1 live: Stadtkanten als Bogen, fertige Städte dunkel mit ✓ | Besitzer hielt 2 fertige Städte für offen (Screenshot) | – |
| 20.12. | Land-Leger v0.2.2 live: Nebel-Regeltext je Variante, Vorschau-Text „ohne Auftrags-Bonus“ | Maxwell-Fund (Text ≠ Code bei c) | – |
| 21.12. | Land-Leger v0.3 live: auch ohne Nachbar legen, Stadtkante nicht zum Rand, Stadt-Gang-Anzeige korrigiert | Wünsche des Besitzers | Pflicht, an ein Plättchen anzulegen |
| 21.12. | Land-Leger v0.3.1 live: Straßenkanten nicht zum Rand, Wald am Rand geschlossen | Maxwell-Fund: Rand machte Straßen und Wälder unsichtbar tot | Straße am Rand offen |
| 21.12. | Land-Leger v0.4 (bea0dd0) live: Hand mit 3, Nebel schräg, ½, „+4 (8)“ | Spaß-Tor 2 bestanden (7), Wünsche des Besitzers | Reserve, Zurücklegen |
