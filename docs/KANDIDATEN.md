# Zwei Kandidaten im Detail (20.12.2026)

Wahl des Besitzers: **Reaktor** und **Land-Leger**. Beide sind Roguelikes mit Glück durch Ziehen.
Alles ist Entwurf. Jede Regel wird erst fest, wenn der Besitzer das Zahlenbeispiel bestätigt hat.

Gemeinsamer Rahmen (beide): Ein Run besteht aus 8 Schichten bzw. Regionen und einem Boss, Dauer ca. 20–30 Min.
Nach jeder Schicht/Region gibt es Gold und den Shop. Platzhalter-Grafik (Kästen, Farben, Zahlen).

---

## A) Reaktor

**Kern-Satz:** Du ziehst Reaktorteile blind aus deinem Beutel und baust jedes gezogene Teil in ein 5×5-Raster, um den Impuls möglichst hoch zu treiben, ohne die Hitzegrenze 100 zu sprengen. Das Gefühl: Gier am Abgrund.

**Ablauf einer Schicht (3 Zündungen):**
1. Vor jeder Zündung ziehst du mindestens 1 Teil, danach beliebig viele weitere, je eins nach dem anderen.
2. Jedes gezogene Teil **muss** eingebaut werden. Platz und Richtung wählst du frei.
3. „Zünden“: Der Impuls startet bei 5 an der Quelle (links) und läuft nach rechts durch die Teile. Spiegel lenken ihn um.
4. Hitze = Summe der Hitze **aller** verbauten Teile, auch derer, die nicht im Weg liegen. Über 100 kommt die Kernschmelze und die Zündung zählt 0.
5. Das Raster bleibt innerhalb der Schicht stehen. Jede Zündung hat also mehr Teile, mehr Energie und mehr Hitze.
6. Die Schicht-Punkte sind die Summe der 3 Zündungen und müssen das Ziel schlagen.

**Start-Teile (Prototyp, 10 Sorten):**
| Teil | Wirkung auf Impuls | Hitze |
|---|---|---|
| Verstärker | +3 | 10 |
| Kondensator | ×2 | 20 |
| Überlader | ×3 | 35 |
| Spiegel | lenkt 90° | 0 |
| Kühler | −2 | −15 |
| Splitter | teilt in 2 Wege, beide zählen | 15 |
| Sammler | +1 je bereits durchlaufenem Teil | 10 |
| Isolator | – (Nachbarteile je −5 Hitze) | 0 |
| Leerlauf (Niete) | – | 5 |
| Lecktank (Niete) | – | 15 |

**Zahlenbeispiel zum Bestätigen:**
- Zündung 1: 5 → Verstärker = 8. Hitze 10. **8 Energie.**
- Zündung 2: dazu ein Kondensator: 8 × 2 = 16. Hitze 30. **16 Energie.**
- Zündung 3: dazu Kondensator und Überlader: 16 × 2 = 32, × 3 = 96. Hitze 30 + 20 + 35 = 85. **96 Energie.**
- Schicht: 8 + 16 + 96 = **120** gegen ein Ziel von z. B. 100, also geschafft.
- Sammler: Liegt er nach 4 durchlaufenen Teilen im Weg, gibt er +4.
- Grenzfall (vom Besitzer am 20.12. bestätigt „fürs Erste“): Hitze genau 100 ist noch erlaubt, ab 101 kommt die Kernschmelze und die Zündung zählt 0.

**Gier-Moment:** Bei Hitze 85 zeigt der Beutel z. B. „noch 2 Kühler, 3 Kondensatoren, 1 Leerlauf“. Ein Kondensator brächte 192 Energie, aber Hitze 105, also Kernschmelze und 0. Ziehst du noch eins?

**Wow-Moment:** Die Zahl zählt Teil für Teil sichtbar hoch (8 → 16 → 32 → 96). Splitter schicken den vollen Wert in zwei Wege: 16 → Splitter → Weg A Kondensator 32, Weg B Verstärker 19, zusammen 51 Energie.

**Shop:** Teil kaufen (3 Gold), Teil aus dem Beutel entfernen (2 Gold), Raster +1 Reihe (8 Gold).
**Bosse (Beispiele):** Inspektor (Hitzegrenze 70), Stromausfall (erste Zündung zählt 0), Leck (jede Zündung +10 Hitze).
**Meta:** neue Teile entdecken, andere Reaktor-Startformen.
**Varianten zum Vergleichen:** `?variant=a` Raster bleibt pro Schicht / `?variant=b` Raster bleibt den ganzen Run (Hitze wird pro Schicht um 50 gesenkt).
**Ehrlich:** Verwandt mit dem Brettspiel „Die Quacksalber von Quedlinburg“ (aus dem Beutel ziehen, Explosionsgrenze). Neu ist der Weg des Impulses durchs Raster. Risiko: Zu viel Grübeln über den Platz. Gegenmittel: eine Vorschau zeigt Energie und Hitze, bevor du legst.

---

## B) Land-Leger (Arbeitstitel)

Genre: Plättchen ziehen und anlegen. Eigenes Spiel: keine Carcassonne-Namen, keine Gefolgsleute-Figuren, eigener Look.

**Kern-Satz:** Du ziehst Landschafts-Plättchen aus deinem Beutel und legst sie an, um Städte, Straßen und Wälder zu schließen. Je größer ein Gebiet, desto mehr zählt es, aber nur geschlossene Gebiete zählen. Das Gefühl: Gier auf die Riesenstadt.

**Ablauf einer Region (12 Züge):**
1. Ziehe 2 Plättchen, lege 1 davon an. Das andere geht in den Reserve-Platz (1 Platz) oder zurück in den Beutel.
2. Kanten müssen passen: Stadt an Stadt, Straße an Straße, Wald an Wald.
3. Ein Gebiet schließt, wenn es keine offene Kante mehr hat. Es wird sofort gewertet und die Zahl zählt hoch.
4. Wertung: Plättchen im Gebiet × Wert (Stadt 2, Straße 1, Wald 1). Jedes Banner im Gebiet verdoppelt (×2 je Banner).
5. Nebel: Er rückt nach jedem Zug 1 Feld vor (das nächste Feld ist markiert). Ein offenes Gebiet, das er berührt, zählt beim Schließen nur noch die Hälfte.
6. Am Ende der Region zählen offene Gebiete **0**.
7. Die Punkte der Region müssen das Ziel schlagen.

**Zahlenbeispiel zum Bestätigen:**
- Stadt aus 3 Plättchen geschlossen: 3 × 2 = **6**.
- Stadt aus 6 Plättchen mit 1 Banner: 6 × 2 = 12, × 2 = **24**. Mit 2 Bannern: 12 × 2 × 2 = **48**.
- Straße aus 4 Plättchen: 4 × 1 = **4**.
- Stadt aus 10 Plättchen bei Regionsende noch offen: **0**.
- Nebel (vom Besitzer am 20.12. bestätigt): Der Nebel rückt nach jedem Zug 1 Feld vor, also 12 Felder pro Region auf einem 7×7-Raster. Stadt aus 6 Plättchen mit 2 Bannern = 48, vom Nebel berührt und danach geschlossen = **24**.

**Gier-Moment:** Zug 9 von 12. Deine Stadt hat 6 Plättchen und 2 Banner, das wären 48, aber noch 2 offene Kanten. Der Beutel zeigt „noch 3 Stadt-Abschlüsse unter 14 Plättchen“. Der Nebel ist noch 2 Felder von der Stadt entfernt, berührt er sie, zählt sie nur noch 24. Schließt du jetzt eine kleine Stadt für 6 sicher oder setzt du alles auf die große?

**Wow-Moment:** Eine Riesenstadt schließt. Jedes Plättchen leuchtet nacheinander auf und zählt hoch, dann knallen die Banner: 20 → 40 → 80 → 160.

**Steuerung (Glück, aber planbar):**
- Die Beutel-Zusammensetzung ist immer sichtbar.
- 2 ziehen, 1 legen und 1 Reserve-Platz.
- Der Shop baut den Beutel: Plättchen kaufen (3 Gold), entfernen (2 Gold), Banner aufkleben (5 Gold).

**Gebäude-Relikte (Beispiele, Shop 6–8 Gold):**
- Leuchtturm: Eine geschlossene Straße, die am Leuchtturm endet, zählt ×2.
- Brunnen: Eine Stadt mit Brunnen zählt +1 je angrenzendem Wald-Plättchen.
- Hohlweg: Straßen dürfen über Wald gelegt werden.
- Wanderhändler: Jede geschlossene Straße gibt 1 Gold je Plättchen.

**Bosse (Beispiele):** Sturm (jedes 3. Plättchen wird zufällig gedreht, die Richtung ist vorher sichtbar), Erdrutsch (verschluckt nach Zug 8 das größte offene Gebiet), Wegelagerer (Straßen zählen 0; umbenannt 21.12., „Zöllner“ ist ein Carcassonne-Name).
**Meta:** Plättchen- und Gebäude-Sammlung mit Silhouetten.
**Varianten zum Vergleichen:** Der Nebel bleibt Teil des Kerns (Besitzer, 20.12.). `?variant=a` mit Nebel / `?variant=b` ohne Nebel, nur „offen = 0 am Ende“.
**Ehrlich:** Am nächsten verwandt mit Carcassonne (Legeregel) und Dorfromantik (Plättchen, eher entspannt). Neu sind der Beutelbau, die Banner-Multiplikatoren und der Roguelike-Druck. Risiko: Auf dem Handy wird das Raster eng (7×7 bei ca. 48 px pro Feld, sollte gehen) und Drehen muss mit einem Tipp gehen.

---

## Vergleich
| | Reaktor | Land-Leger |
|---|---|---|
| Glück | blindes Ziehen, Pflicht-Einbau | 2 ziehen, 1 wählen |
| Gier | Hitzegrenze | offenes Gebiet = 0, Nebel halbiert |
| Wow | Kette ×2 ×3 in einer Zündung | Riesenstadt mit Bannern |
| Lernzeit | ca. 30 s | ca. 30 s (Legeregel bekannt) |
| Prototyp-Aufwand | ca. 1 Tag | ca. 1–2 Tage (Kantenlogik) |

Technik-Vorschlag für beide: HTML5/TypeScript, Hochformat, Test-URL über GitHub Pages. Noch nicht entschieden.

---

## Online-Prüfung „gibt es das schon?“ (20.12., Websuche)
Ehrliches Ergebnis: **Beide Grundideen gibt es in ähnlicher Form schon.**
- Reaktor: „Infinity Reactor“ (Steam): Roguelite mit Modulen, Hitze bis zur Kernschmelze und riesigen Zahlen. „Chargebug“ (itch.io): Deckbuilder, jede Karte bringt Hitze, bei 50 kommt die Kernschmelze. Nicht gefunden habe ich: blindes Ziehen aus dem Beutel mit Pflicht-Einbau und einen Impulsweg durchs Raster.
- Land-Leger: „Moonsigil Atlas“ (Slay the Spire + Carcassonne-Plättchen), „Robin“ (Plättchen-Roguelike-Deckbuilder), „Drop Duchy“, „ORX“, „Tiler's Adventure“. Das Genre ist also schon belegt. Nicht gefunden habe ich: Banner-Multiplikatoren mit „offen = 0“ als Hauptdruck. Die Suche war aber nur kurz.
- Fazit: Neu wäre bei beiden nur die Kombination, nicht das Genre. Der Reaktor wirkt eigenständiger als der Land-Leger.
- Land-Leger, Abstand zu Carcassonne: Eigene Gebietsarten und ein eigener Look wären besser als Stadt, Straße und Wald (Vorschlag offen, Besitzer entscheidet).

### Nachprüfung durch Vera (Recherche), geprüft von Maxwell (20.12.)
1. **Reaktor, Gefahr HOCH:** „Infinity Reactor“ (Steam 5619120, Demo 5639620) hat dieselbe Kernrechnung: Ein Teilchen läuft durch gewählte Module, es gibt ein Energieziel pro Zyklus und eine Kernschmelze bei voller Hitzeleiste, als Roguelite. Die Demo hat sogar eine Challenge mit Schmelze bei 75. Eigen bleiben bei uns: blind aus dem Beutel ziehen, Pflicht-Einbau, 5×5-Raster mit Spiegel und Splitter, Hitze auch von Teilen außerhalb des Wegs. Mittel ähnlich: LUXSPLIT (itch, Laser/Spiegel/Prismen im Raster) und das Brettspiel Quacksalber.
2. **Land-Leger, Gefahr HOCH:** Die Wertung entspricht Carcassonne mit Erweiterung 1: Stadt 2 pro Plättchen, Straße 1. „Unfertig = 0“ ist die Wirtshaus-/Kathedralen-Regel, und der Leuchtturm (Straße ×2) ist faktisch das Wirtshaus. Neu sind nur Banner-Stapel ×2, Nebel und Beutelbau. Mittel ähnlich: Moonsigil Atlas, Robin, Tiler's Adventure.
3. **Verbotsliste** (ergänzt 20.12. nach Veras Namens-Check: „Kreuzung“, „Kloster“, „Krone“ als Multiplikator, „Universal-Anschluss“, 21.12.: „Baumeister“, „Wachturm/Wachtürme“, „Brücke“, „Basar“, „Zöllner“): „Reaktor“ als alleiniger Titel (Steam 2950640), „Infinity/Endless Reactor“, „Wappen“, „Wirtshaus“, „Kathedrale“, „Gefolgsleute“. Die Wirkung des Leuchtturms muss geändert werden.
4. **Grenzen:** Alles stammt aus Such-Auszügen, Store-Seiten waren nicht abrufbar. App-Stores und BGG sind nicht gezielt durchsucht.
**Folge:** Die Bedingung des Besitzers „innovativ neu“ ist bei beiden Kandidaten verletzt. Er entscheidet, wie es weitergeht.
