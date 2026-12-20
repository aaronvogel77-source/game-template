# Ideen: Roguelike + Glück durch Ziehen (20.12.2026)

Wunsch des Besitzers: Roguelike-Grundbau (Run, Kämpfe/Ziele, Shop, Deck/Beutel bauen, Boss) bleibt.
Glück kommt durch **Ziehen** (Karten, Steine, Kugeln) wie beim Reaktor. Steuerbar durch Deckbau und sichtbare Zusammensetzung.
Die Z-Ideen (IDEEN_ZUFALL.md) hat der Besitzer verworfen.
Gleicher Rahmen für alle: Run = 8 Kämpfe + Boss. Kampf = Punktziel oder Gegnerleben. Danach Shop: Teile kaufen, entfernen, verbessern.
„Verwandt mit“ stammt aus meinem Wissen und ist nicht online geprüft.

| # | Name | Ziehen & Glück | Steuerung | Zahlenbeispiel | Wow / Gier | Verwandt mit |
|---|---|---|---|---|---|---|
| R1 | Hoch-Tief | Du ziehst eine Karte und tippst: Die nächste ist höher oder tiefer. Jeder Treffer +1 Mult, ein Fehler beendet die Serie. Jederzeit kassieren. | Restdeck ist sichtbar gezählt („noch 3× 1–3, 7× 8–10“). Deckbau: mittlere Karten entfernen = leichter raten. Sonderkarten: „Joker passt immer“, „Treffer ×2“. | Karte 9, Restdeck hat 8 tiefere, 2 höhere → „tiefer“ zu 80 %. Serie 5: Summe 34 × 5 = 170. | Serie 10: ×10 statt ×5. Noch ein Tipp bei 60 %? | Kartenspiel „Höher/Tiefer“ (als Roguelike kenne ich es nicht) |
| R2 | Geteiltes Deck | Du und der Gegner zieht abwechselnd aus **demselben** Deck. | Du baust das Deck so, dass deine Karten für dich gut und für den Gegner schlecht sind (z. B. „Feuer: +6 für Feuer-Spieler, sonst −2“). | Du hast 4 Feuer im Deck. Gegner zieht Feuer: −2 für ihn. Du ziehst Feuer: +6. | Gegner zieht deine Falle und zerstört sich selbst. | – |
| R3 | Bingo-Baumeister | Pro Zug ziehst du Zahlenkugeln aus einer Trommel. Deine Bingokarte hat Felder mit Effekten. Reihen = Kombos. | Du baust Karte und Trommel: Zahlen entfernen, doppeln, Felder mit ×2 / Gold / Joker. Restkugeln sind sichtbar. | 4×4-Karte. Reihe = Summe der Felder × 2. Doppel-Reihe = ×4. | Ein Kugelzug schließt 3 Reihen auf einmal. | Bingo (als Roguelike kaum bekannt) |
| R4 | Domino-Kette | Du ziehst Dominosteine aus einem Beutel und legst sie an deine Kette (Augen müssen passen). Kein passender Stein = Zug vorbei. | Beutel bauen, Steine verbessern („Wildes Ende“, „Doppel zählt ×2“). Augen im Beutel sind gezählt. | 6\|3 an 3\|3 (Doppel ×2) → (6+3+3+3) × 2 = 30. | Kette schließt sich zum Ring: alle Steine zählen doppelt. | Domino |
| R5 | Kettenmagie | Du ziehst Element-Karten in eine Reihe. Zwei passende Nachbarn reagieren (Feuer + Wasser = Dampf ×2). | Deckbau aus 5 Elementen, Reaktionen im Shop freischalten, „Katalysator“ zieht gezielt ein Element. | Feuer 3, Wasser 4 → Dampf (3+4) × 2 = 14. Dazu Wind → Sturm ×3 = 42. | 5er-Reaktionskette. Eine falsche Karte = Fehlzündung, Kette gelöscht. | Element-Kombos aus RPGs |
| R6 | Zündschnur-Deck | Gezogene Karten sind Bomben mit Zähler (z. B. 3). Jeder Zug zählt runter. Explodiert eine Bombe, trifft sie den Gegner und zündet die Nachbarn. | Ablage-Reihenfolge wählen, Zünder kürzen/verlängern, Bomben mit „×2 wenn gezündet durch Nachbar“. | Bombe 5 explodiert und zündet Nachbar 4 (×2 = 8) und Nachbar 6 (×2 = 12) → 25 Schaden. | 6er-Kettenexplosion. Gier: Bomben liegen lassen für eine größere Kette, bevor der Gegner zuschlägt. | – |
| R7 | Kaperfahrt | Dein Deck ist die Seeroute. Jede gezogene Karte ist Beute, Sturm oder Insel. 3 Stürme = Schiff sinkt, Beute weg. | Hafen jederzeit = Beute sichern. Deckbau: Stürme entfernen, Kompass (oberste Karte ansehen), Kanone (Sturm in Beute wandeln). | Beute 10 + 15 + 20 = 45, schon 2 Stürme. Im Deck noch 3 Stürme von 12 Karten = 25 %. | Schatzkarte zieht sofort 3 Beute ×2. | Push-your-luck-Kartenspiele (z. B. „Port Royal“) |
| R8 | Sternbilder | Du ziehst Sternkarten (Farbe + Zahl), wählst 1 von 3 und legst sie auf einen 5×5-Himmel. | Sternbild-Karten aus dem Shop geben Muster vor („3 Blaue in Linie = ×3“). Überlappende Sternbilder zählen beide. | Linie Blau 2+4+5 = 11 × 3 = 33. Derselbe Stern ist Teil von „Kreuz ×2“ → 33 × 2 = 66. | Ein Stern vollendet 3 Sternbilder gleichzeitig. | Muster-Lege-Spiele |
| R9 | Gezeiten | Du ziehst Karten auf den Tisch. Im Deck liegen Flut-Karten (verdoppeln alles auf dem Tisch) und Ebbe-Karten (entfernen die schwächste Karte). | Wie viele Flut/Ebbe noch im Deck liegen ist sichtbar. Halten = auf Flut warten, Abräumen = jetzt werten. | Tisch 3+5+7 = 15. Flut → 30. Noch eine Flut → 60. Ebbe nimmt 3 weg. | Doppel-Flut auf einem vollen Tisch. | – |
| R10 | Tresor-Bruch | Du ziehst aus dem Tresor-Deck: Beute oder Alarm. 3 Alarme = erwischt, alles weg. | Dietrich (oberste Karte ansehen), Ablenkung (einen Alarm entfernen), Team-Karten mit Kombos. Restdeck ist gezählt. | 2 Alarme, noch 1 Alarm unter 8 Karten = 12,5 %. Beute bisher 60. | Juwel-Karte ×3 auf die gesamte Beute. | Wie R7 (Push-your-luck), anderes Thema |

## Ehrliche Einschätzung
- **R7 und R10** haben dieselbe Struktur wie der Reaktor (ziehen bis zur Grenze). Gut, aber kein echtes Gegenstück.
- **Am frischsten:** R2 Geteiltes Deck, R6 Zündschnur, R9 Gezeiten.
- **Am stärksten „clever + gierig“:** R1 Hoch-Tief (Kartenzählen + Serie, sehr einfache Grundregel).
- **Am stärksten Wow:** R6 Kettenexplosion, R8 Sternbilder (Mehrfach-Treffer).

Empfehlung zum Ausarbeiten: **R1 Hoch-Tief, R6 Zündschnur, R2 Geteiltes Deck.**

---

## P1 Plättchen-Lege-Roguelike (Idee des Besitzers, Arbeitstitel „Land-Leger“)
Genre wie Carcassonne (Plättchen ziehen und anlegen), aber eigenes Spiel: eigene Regeln, eigener Look, kein Carcassonne-Name, keine Gefolgsleute-Figuren.
- **Kern-Satz:** Du ziehst Landschafts-Plättchen aus deinem Beutel und legst sie an, um Städte, Straßen und Wälder zu schließen, bevor der Nebel sie frisst. Das Gefühl: Gier auf das große Gebiet.
- **Rechnung (Entwurf):** Ein geschlossenes Gebiet zählt Plättchen × Wert × Boni. Stadt 4 Plättchen × 2 = 8, mit Wappen ×2 = 16.
- **Druck/Gier:** Jede Runde rückt der Nebel 1 Feld vor. Ein offenes Gebiet, das er berührt, zählt nur noch die Hälfte. Schließt du die Stadt jetzt für 16, oder baust du sie offen auf 6 Plättchen aus (6 × 2 = 12, mit 1 Wappen 24, mit 2 Wappen 48)? *(Korrigiert am 20.12.: vorher stand fälschlich „24, mit Wappen 48“.)*
- **Steuerung:** Beutelinhalt sichtbar („noch 3 Stadt-Abschlüsse“), 2 ziehen und 1 legen, 1 Reserve-Platz.
- **Roguelike:** Region = 12 Züge gegen ein Punktziel. Danach Shop: Plättchen kaufen, entfernen, verbessern, Gebäude-Relikte (z. B. „Mühle: Felder daneben ×2“). Run = 8 Regionen + Boss (z. B. „Sturm dreht jedes 3. Plättchen“).
- **Meta:** neue Plättchen- und Gebäudetypen entdecken.
- **Ehrlich:** Am nächsten verwandt mit Dorfromantik (Plättchen, aber eher entspannt). Neu wären hier der Beutelbau, der Nebel-Druck und die Multiplikator-Rechnung.
