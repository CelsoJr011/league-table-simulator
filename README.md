<h1 align="center">⚽ League Table Simulator</h1>

<p align="center">
  Pick the results of the last rounds and watch the table move: who goes up, who goes down, and what is <strong>already mathematically decided</strong>.<br>
  Plain HTML, CSS and JavaScript. No frameworks, no back-end.
</p>

<p align="center">
  <a href="https://celsojr011.github.io/league-table-simulator/"><img src="https://img.shields.io/badge/Live%20demo-GitHub%20Pages-1f5135?style=for-the-badge&logo=github" alt="Live demo"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Tests-node%3Atest-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node test runner">
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat" alt="MIT License">
</p>

---

## Why I built this

I support Ponte Preta and Barcelona. Every season, in the last three or four rounds, I do the same thing: open the table, open the fixture list and do the math on paper. *"If we win on Saturday and they drop points against the leader, we go into the last round in the top 4…"*

Every fan does this. And every fan has heard someone on TV say a team is "mathematically promoted" when it wasn't.

So I turned the paper into an app. You type the scores you expect (or the ones you're hoping for), the table updates on the spot, and it tells you what is already decided for each team.

> ⚠️ Both leagues are **fictional**. Ponte Preta and Barcelona are the only real names. Every other club, record and fixture was made up. No crests, logos or official images are used.

---

## Features

- **Two leagues:** a second division where Ponte Preta starts 5th, level on points with 3rd and 4th (yes, I made it dramatic on purpose), and a title race where Barcelona is one point behind two rivals, with a direct clash in the last round
- Type a score for any remaining match. Empty matches count as not played yet
- The table, the max possible points and the zones update while you type
- **Decided** column with badges only when something is certain: *Champion*, *Promoted*, *Top 4*, *Relegated*
- Focus card for the team you follow: position, points, games left and the status of every zone (*Clinched*, *Still open*, *Out of reach*, or *Relegated*, *At risk*, *Safe*)
- When your team is level on points with a neighbour, it says which tie-breaker decided the order
- Tap any team in the table to follow it instead
- "Fill the rest randomly" completes only the matches you left empty
- Invalid scores (letters, negative numbers, more than 20) are marked in red and ignored
- **Three languages: 🇺🇸 EN · 🇧🇷 PT · 🇫🇷 FR**, remembered between visits, and switching keeps what you typed
- Picks saved in the browser (`localStorage`), so a reload doesn't lose your simulation
- Works on the phone: the table comes first and the P / W / D / L columns are hidden

---

## How it works

### 1. Building the table

Each team starts with its record **before the run-in** (played, won, drawn, lost, goals for and against). Every match the user filled in is added on top: win = 3 points, draw = 1, loss = 0.

A score only counts when **both** sides have a valid number. While you are typing `2 × _`, the match is still "not played", so the table doesn't jump around halfway through.

### 2. Tie-breakers

Each league has its own order in the sample data:

| League | Order |
|---|---|
| Second division | points, wins, goal difference, goals scored |
| Title race | points, goal difference, goals scored, wins |

If two teams are level on everything, the last resort is alphabetical order, just so the result doesn't depend on the order of the array. Real competitions use head-to-head or a draw there (it's on the next steps list).

### 3. "Is it mathematically decided?"

My favourite part. For each team I calculate the **max possible points**: current points + 3 × games left.

For a zone at the **top** (title, promotion, continental cup) with N places:

- **Clinched:** fewer than N other teams can still reach my current points
- **Out of reach:** N or more teams already have more points than my maximum
- **Still open:** anything else

For the **relegation** zone (bottom N places, in a league of T teams):

- **Safe:** at least N teams can't reach my current points anymore
- **Relegated:** at least T − N teams already have more points than my maximum
- **At risk:** anything else

This check **only uses points**, on purpose. If two teams can still finish level, I call it "still open", because tie-breakers depend on goals nobody has scored yet. So when the app says *Clinched*, it really is. Once every match has a score, the final position decides (tie-breakers included).

**Example.** Ponte Preta starts 5th with 31 points. Type a 0 × 2 win at Portal FC in round 20:

```
1. Vale Verde EC   36
2. Lagoa Azul FC   34
3. Ponte Preta     34   ← up two places
4. Serrano FC      31
5. Portal FC       31

Promotion: Still open
```

Third place, but not clinched: Vale Verde, Lagoa Azul, Serrano, Portal, Atlético Tabocas and even Maré Alta can still reach 34 points. Six teams for four spots, so the app won't celebrate yet. Like any fan who has been burned before.

### 4. Random scores

`Math.random()` on each side would give 7 × 6 results. Instead, goals follow rough weights: 0 goals 30%, 1 goal 34%, 2 goals 21%, 3 goals 10%, 4 goals 5%. Nothing scientific, just close to a normal football weekend. The random function is a parameter, so the tests can pass a fixed sequence.

### 5. Translations

Every text on the screen comes from `js/i18n.js`, with `{placeholders}` for numbers and team names:

```js
translate('pt', 'fixtures.round', { n: 21 });  // "21ª rodada"
translate('fr', 'zone.promotion', { n: 4 });   // "Montée · 4 premiers"
```

- I used the words a fan would use: *rodada*, *saldo de gols*, *acesso*, *rebaixamento*; *journée*, *différence de buts*, *montée*, *maintien*. Column headers too (J V E D SG / J G N P Diff.)
- French typography: non-breaking space before ":" and inside « »
- Missing key? Falls back to English, then to the key itself
- One test fails if PT or FR don't have the same keys as EN. Another checks that every zone and tie-breaker in the sample leagues has a text, since the screen builds those keys from the data
- Club names are not translated

---

## Technical decisions

- **Rules separated from the screen.** `js/league.js` has no DOM code, so it runs in Node and the tests don't need a browser.
- **Recalculate everything on each change.** It's 12 teams and 18 matches. Rebuilding the table on every keystroke is simpler than keeping things in sync.
- **Don't redraw the inputs while typing.** Only the table and the focus card are redrawn, otherwise the cursor would jump out of the box after every key.
- **Save what was typed, not the number.** Picks are stored as text (`{ home: '2', away: '' }`), so a half-typed score survives a reload.
- **Sample data that adds up.** A test checks that total wins equal total losses, goals scored equal goals conceded, and every team plays once per round. A fan would spot a table that doesn't add up in two seconds.

---

## Project structure

```
league-table-simulator/
├── index.html            # Single page: league tabs, focus card, matches, table
├── css/style.css         # Layout, zone colors, responsive rules
├── js/
│   ├── league.js         # Rules: table, tie-breakers, max points, decided zones, random scores
│   ├── sample-data.js    # Two fictional leagues: records before the run-in + remaining fixtures
│   ├── i18n.js           # EN / PT / FR texts and translate()
│   └── app.js            # Screen: rendering, events, language switch, localStorage
├── tests/
│   ├── league.test.js    # Rules + "does the sample data add up?"
│   └── i18n.test.js      # No language missing a text
├── package.json
└── LICENSE
```

---

## Running locally

It uses ES modules, so it needs a server (opening `index.html` directly won't load the scripts).

```bash
git clone https://github.com/CelsoJr011/league-table-simulator.git
cd league-table-simulator
python3 -m http.server 8000   # or: npx serve .
```

Open **http://localhost:8000**.

Tests (Node.js 18+, nothing to install):

```bash
npm test
```

---

## What I learned

- "Mathematically decided" is harder than it sounds. Comparing a team only with whoever is last in the zone isn't enough, you have to count **how many** teams can still pass you.
- Being conservative is a valid choice. Better to say "still open" one round too long than to say "clinched" and be wrong.
- Testing with a tiny 4-team league, where I can check every number by hand, made the edge cases much easier.

---

## Next steps

- [ ] Head-to-head as a tie-breaker
- [ ] "What does my team need?": the minimum results to clinch a zone
- [ ] Chances of each outcome by simulating the remaining rounds many times
- [ ] Load a league from a CSV file
- [ ] Rewrite the screen in React + TypeScript

---

## 🇧🇷 Resumo em português

Simulador de tabela para a reta final de um campeonato. Você digita os placares das últimas rodadas e a classificação se atualiza na hora, com zonas de título, acesso, copa continental e rebaixamento. O app calcula o máximo de pontos que cada time ainda pode fazer e diz o que já está **matematicamente definido** (garantido, em aberto ou fora de alcance). O cálculo usa só pontos, de propósito, porque o desempate depende de gols que ainda não aconteceram. São duas ligas fictícias: uma segunda divisão com a Ponte Preta brigando pelo acesso e uma briga pelo título com o Barcelona. A tela funciona em português, inglês e francês (botões EN / PT / FR no topo). Feito com HTML, CSS e JavaScript puro, com testes das regras, dos dados e das traduções.

---

## License

MIT, see [LICENSE](LICENSE).

## Author

**Celso de Azevedo Rodrigues Junior**
Logistics Operations · Data · IT Support | Building with JavaScript and TypeScript

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/celso-j-a25688153)
[![GitHub](https://img.shields.io/badge/GitHub-CelsoJr011-181717?style=flat&logo=github&logoColor=white)](https://github.com/CelsoJr011)
