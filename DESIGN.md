---
name: Salvatore Di Genua
description: Un PC si assembla durante la lettura del portfolio.
colors:
  lime: '#8dffd4'
  lime-hover: '#c3ffe8'
  ink: '#10241e'
  emerald: '#064e3b'
  emerald-line: '#70a694'
  emerald-soft: '#d2e9e0'
  on-emerald: '#f2f7f5'
  portfolio-graphite: '#090c10'
  portfolio-ivory: '#f5f4ed'
  portfolio-muted: '#d7dbd5'
  scene-ink: rgb(6 10 14 / 94%)
  scene-veil: rgb(6 10 14 / 82%)
  scene-edge: rgb(141 255 212 / 35%)
typography:
  display:
    fontFamily: Outfit, system-ui, sans-serif
    fontSize: clamp(3rem, 7.3vw, 6rem)
    fontWeight: 700
    lineHeight: 0.94
    letterSpacing: '-0.04em'
  role:
    fontFamily: Outfit, system-ui, sans-serif
    fontSize: clamp(1.05rem, 2vw, 1.375rem)
    fontWeight: 600
    lineHeight: 1.25
  headline:
    fontFamily: Outfit, system-ui, sans-serif
    fontSize: clamp(2.4rem, 5.5vw, 4.65rem)
    fontWeight: 600
    lineHeight: 1
    letterSpacing: '-0.04em'
  title:
    fontFamily: Outfit, system-ui, sans-serif
    fontSize: clamp(1.35rem, 2.1vw, 1.9rem)
    fontWeight: 400
    lineHeight: 1.17
    letterSpacing: '-0.025em'
  body:
    fontFamily: '''Plus Jakarta Sans'', system-ui, sans-serif'
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: '''Plus Jakarta Sans'', system-ui, sans-serif'
    fontSize: 0.9375rem
    fontWeight: 600
    lineHeight: 1.5
  nav:
    fontFamily: '''Plus Jakarta Sans'', system-ui, sans-serif'
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.25rem
rounded:
  circle: 50%
spacing:
  gutter-base: 1.25rem
  gutter-sm: 2rem
  gutter-lg: 3.5rem
  nav-height: 4.5rem
components:
  primary-link:
    backgroundColor: '{colors.lime}'
    textColor: '{colors.ink}'
    padding: 0.625rem 1.25rem
  primary-link-hover:
    backgroundColor: '{colors.lime-hover}'
  primary-link-active:
    backgroundColor: '{colors.emerald}'
    textColor: '{colors.on-emerald}'
  text-link:
    textColor: '{colors.portfolio-ivory}'
  nav-link:
    typography: '{typography.nav}'
    textColor: '{colors.on-emerald}'
    padding: 0.5rem 0
  part-name:
    typography: '{typography.label}'
    textColor: '{colors.lime}'
  fan-toggle:
    backgroundColor: '{colors.scene-ink}'
    textColor: '{colors.lime}'
    rounded: '{rounded.circle}'
    size: 44px
  project:
    padding: 1.2rem 0 0
    textColor: '{colors.portfolio-ivory}'
---

# Design System: Salvatore Di Genua

## Overview

**Creative North Star: "Il PC in costruzione"**

Ogni sezione aggiunge un componente al PC. Lo scorrimento accompagna l’assemblaggio con un ritmo cinematografico. Durante la lettura il testo si ferma e lascia il tempo di esplorare i dettagli.

La profondità viene dall’hardware e dalle velature scure. I comandi restano piatti e la pagina mantiene una scena continua, anche quando si passa dalla presentazione personale alla griglia dei progetti.

**Key Characteristics:**

- Scena a strati e comandi essenziali.
- Verde segnale per orientarsi e agire.
- Numero e nome del pezzo sopra il titolo di ogni capitolo.

## Colors

La scena scura fa risaltare il verde dei comandi e delle indicazioni hardware. I nomi tra parentesi corrispondono ai token nel frontmatter.

### Primary

- **Verde segnale** (lime) per azione principale, capitolo corrente, numerazione, dettagli e avanzamento. Il passaggio del puntatore schiarisce il fondo del link principale (lime-hover).
- **Filetto traslucido** (scene-edge) per il bordo sotto la navigazione e le separazioni leggere.

### Secondary

- **Smeraldo** (emerald) durante la pressione del link principale, con testo chiaro (on-emerald). Lo stesso testo chiaro compare nella navigazione.
- **Verde salvia** (emerald-line) per bordi e divisori. **Verde tenue** (emerald-soft) per informazioni di supporto e tecnologie.

### Neutral

- **Nero carbone** (portfolio-graphite) per scena, barra e piè di pagina. **Bianco caldo** (portfolio-ivory) per i contenuti, **grigio chiaro** (portfolio-muted) per descrizioni e date.
- **Inchiostro verde** (ink) per testo sul verde segnale e fondo del menu mobile. Le due velature (scene-ink e scene-veil) modulano il contrasto dietro le parole.

## Typography

Outfit dà forma a nome, ruolo e titoli. Plus Jakarta Sans accompagna la lettura, dalla navigazione alle didascalie. I due caratteri sono locali, con ripiego su system-ui e sans-serif.

### Hierarchy

- **Nome e ruolo.** Il cognome inizia sulla seconda riga. Il ruolo in verde si stacca di 1.5rem. La descrizione arriva a 34ch, con un limite ulteriore di 37vw in orizzontale.
- **Capitoli.** Titoli centrati e bilanciati. L’interlinea di headline vale 1 da 640px e 0.98 sotto questa soglia. Contatti usa una scala più piccola (clamp(2rem, 4vw, 3.8rem)).
- **Progetti.** Titoli di peso regolare, ridotti a 1.32rem nella lista a colonna singola. Le descrizioni passano da interlinea 1.55 a 1.4.
- **Corpo ed etichette.** Il corpo segue una colonna di lettura. Le etichette hardware usano cifre tabulari. Le dimensioni fluide di nome e titoli variano indipendentemente.

## Layout

La barra resta in alto. La scena occupa lo spazio residuo (100svh meno l’altezza della barra). Il contenitore esterno arriva a 90rem. I margini interni passano da gutter-base a gutter-sm a 640px e a gutter-lg a 1024px.

Il testo di apertura occupa al massimo 36rem. In verticale lascia 40svh sopra il nome. In orizzontale fino a 33rem di altezza la colonna si restringe a 40vw e il nome usa clamp(2rem, 10svh, 3rem).

I capitoli occupano fino a 72rem, con testo entro 42rem o 38rem nella variante compatta centrata. Lo spazio superiore (clamp(13rem, 34svh, 25rem)) lascia visibile il pezzo. Le esperienze dividono periodo e descrizione in rapporto 1 a 2 e passano a una colonna fino a 40rem.

I progetti si estendono a 84rem su tre colonne con intervalli fluidi (clamp(1.25rem, 3vw, 3rem)). Fino a 59.99rem diventano una lista larga al massimo 40rem con intervalli di 0.45rem.

## Elevation & Depth

Il canvas rimane dietro i capitoli. Una velatura radiale protegge il nome, verticale in modalità ritratto. Dietro i capitoli il fondo è più scuro al centro e sfuma ai lati. Nei progetti la sfumatura è verticale e copre tutte le colonne.

**Ombre del testo.** Il blocco iniziale usa `0 2px 12px var(--portfolio-graphite)`, le intestazioni `0 3px 14px var(--portfolio-graphite)`. Le azioni iniziali azzerano l’ombra. I controlli e gli articoli restano sul piano di lettura.

La sequenza GSAP segue lo scorrimento. Entrano etichetta, titolo e contenuti, poi il testo rimane fermo fino all’uscita. Con movimento ridotto o scripting disattivato, le immagini in `public/illustrations/assembly/` accompagnano le sezioni in ordine di lettura. Fino al rapporto larghezza/altezza 3:5 i capitoli usano le immagini verticali.

## Shapes

Spigoli netti per link principale e menu. Filetti da 1px separano esperienze, studi e progetti. Il comando circolare delle ventole riprende la forma del pezzo. Le due linee ai lati dell’etichetta hardware misurano 1.75rem per 1px.

## Components

- **Navigazione.** La sigla SDG apre la barra. La lingua attiva è in grassetto. Da 1024px le voci sono in linea, sotto compare il pulsante da 44px con menu espandibile. Il puntatore sottolinea il link e aria-current="location" mantiene la sottolineatura in verde.
- **Link principale.** Rettangolo pieno, testo in grassetto e altezza minima di 2.75rem. Le varianti hover e active distinguono passaggio e pressione.
- **Link testuale.** Sottolineatura a 4px dal testo, spessore di 2px al passaggio del puntatore. Le azioni iniziali vanno a capo con intervalli di 0.5rem e 1.25rem.
- **Etichetta hardware.** Numero a due cifre e nome del componente tra due filetti distanti 0.8rem. Il titolo della sezione resta comprensibile da solo.
- **Progetto.** Il filetto superiore introduce titolo, sintesi, link o stato e dettagli espandibili. Il puntatore sottolinea il riepilogo. A dettagli aperti si aggiunge 1rem in fondo. Il progetto raggiunto tramite ancora evidenzia titolo e filetto in verde. Nella lista stretta lo spazio sopra il titolo scende a 0.82rem.
- **Ventole.** Il pulsante da 44px compare solo nella scena interattiva. Il fondo passa da scene-ink a ink al passaggio del puntatore. Icona ed etichetta accessibile alternano pausa e avvio.

Il focus visibile usa un contorno da 2px nel colore corrente, distanziato di 4px, salvo varianti locali. Il collegamento per saltare al contenuto diventa visibile al focus.

## Do's and Don'ts

### Do:

- **Do** mantenere il testo leggibile sopra la scena anche durante l’ingresso e con il focus da tastiera.
- **Do** verificare i titoli in italiano e inglese e le immagini verticali con movimento ridotto.

### Don't:

- **Don't** frammentare la scena con riquadri rialzati o ombre sui singoli progetti.
- **Don't** affidare la sezione corrente al solo colore. Conservare la sottolineatura da 2px.
