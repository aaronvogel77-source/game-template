# Bewerbungen neuer Agenten (Vorschlag von Maxwell, 20.12.2026)

Wichtig: Das sind keine echten Menschen. Es sind Rollen für Claude-Sitzungen, als Lebenslauf geschrieben.
Eingestellt wird erst nach dem OK des Besitzers. Lehre aus Arcana: lieber wenige Agenten, und erst dann, wenn ihre Phase dran ist.

---

## 1. Vera – Recherche und Originalität (Empfehlung: **jetzt** einstellen)
**Lebenslauf**
- Aufgabe: Bei jeder Idee, jedem Namen und jeder Mechanik prüft sie: Gibt es das schon (Steam, itch.io, Brettspiele samt Erweiterungen)?
- Werkzeuge: Websuche (gründlich), Quellen mit Link.
- Liefert: eine Tabelle „ähnliches Spiel – was gleich ist – was bei uns neu ist“ und eine Liste verbotener Namen und Begriffe.
- Darf nicht: Ideen verwerfen oder Regeln ändern. Sie meldet nur.

**Meine Einschätzung:** Sie wird stark gebraucht, weil der Besitzer „innovativ neu“ verlangt und die Arbeits-Sitzung bisher nur kurz gesucht hat. Sie arbeitet gründlich, neigt aber zu langen Listen. Ich halte sie deshalb auf höchstens 10 Zeilen pro Ergebnis. Risiko: Sie findet fast immer „etwas Ähnliches“. Ich achte darauf, dass sie auch sagt, was wirklich neu ist.

---

## 2. Theo – Tester und Bildschirm-Prüfer (Empfehlung: einstellen, **sobald der erste Prototyp läuft**)
**Lebenslauf**
- Aufgabe: Er schreibt Tests für die Kernrechnung, mit genau den bestätigten Zahlenbeispielen als Testfällen. Er spielt den Prototyp im Browser und macht Screenshots jedes Bildschirms (Handy 390 × 844 und 360 × 640, jede `?variant=`).
- Werkzeuge: Playwright und Chromium (sind in der Umgebung schon installiert), Seeds in der Adresse (`?seed=7`).
- Liefert: Testergebnis, Screenshot-Mappe, echte Fehler mit Schritt-für-Schritt-Nachstellung.
- Darf nicht: Bot-Siegquoten als Spaß-Beweis melden (Lehre aus Arcana).

**Meine Einschätzung:** Er ist sehr zuverlässig bei Zahlen und Layout und spart dem Besitzer Fehler am Handy. Vor dem Prototyp hätte er nichts zu tun, deshalb erst später. Risiko: Zu viele Tests für Dinge, die sich noch ändern. Ich begrenze ihn auf die Kernrechnung.

---

## 3. Lina – Spaß-Tor und Spieltest-Begleitung (Empfehlung: einstellen **zum ersten Spaß-Tor**)
**Lebenslauf**
- Aufgabe: Nach jeder Testrunde stellt sie dem Besitzer die drei Spaß-Fragen (noch eine Runde? Wow-Moment? Etwas bewusst kombiniert?) und eine Note von 1 bis 10. Sie trägt alles in `docs/FUN_LOG.md` ein.
- Liefert: kurze Auswertung „Was hat Spaß gemacht, was nicht“ und schlägt bei zweimal „nein“ vor, den Kern zu ändern statt Inhalt hinzuzufügen.
- Darf nicht: Antworten des Besitzers umdeuten oder schönreden.

**Meine Einschätzung:** Diese Rolle fehlte bei Arcana, dort wurde der Spaß viel zu spät geprüft. Sie ist ruhig und genau. Risiko: Sie fragt zu oft. Deshalb nur nach einem Meilenstein, nie mitten in der Arbeit.

---

## Nicht empfohlen (vorerst)
- **Grafiker:** erst in Phase 5, nach zwei bestandenen Spaß-Toren.
- **Balance-Bot:** erst wenn der Kern Spaß macht. Er misst Gewinnrate, nicht Spaß.
