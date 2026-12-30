---
layout: page
title: children-contents
permalink: /children-contents/
nav: true
nav_order: 7
---

<div class="misc-intro">Interactive math, sports, and music activities I build for my child.</div>

<style>
.misc-intro { max-width: 42rem; color: var(--global-text-color, #253c43); font-size: 1.12rem; line-height: 1.65; margin: 0.25rem 0 1.75rem; }
.misc-portfolio { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; padding-bottom: 2rem; }
.misc-project { position: relative; min-width: 0; display: flex; flex-direction: column; padding: 1.5rem; border: 1px solid var(--global-divider-color, #dce4e3); border-radius: 18px; background: var(--global-card-bg-color, #fff); color: var(--global-text-color, #253c43); box-shadow: 0 4px 20px rgba(22, 58, 59, 0.035); }
.misc-project::before { content: ""; height: 4px; width: 40px; background: #168278; border-radius: 4px; margin-bottom: 1.1rem; }
.misc-project--workshop::before { background: #4572a4; }
.misc-project--sports::before { background: #d96b27; }
.misc-project--music::before { background: #b7793b; }
.misc-category { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--global-text-color-light, #667779); margin-bottom: 0.5rem; }
.misc-project h2 { font-size: 1.45rem; font-weight: 600; line-height: 1.3; letter-spacing: -0.02em; margin: 0 0 0.65rem; overflow-wrap: anywhere; }
.misc-project p { font-size: 0.95rem; line-height: 1.55; margin: 0 0 1.25rem; color: var(--global-text-color-light, #667779); }
.misc-play { margin-top: auto; display: inline-flex; justify-content: center; align-items: center; align-self: flex-start; min-height: 44px; padding: 0.5rem 1.2rem; border-radius: 10px; background: #176b66; color: #fff !important; font-size: 0.95rem; font-weight: 600; text-decoration: none !important; }
.misc-project--workshop .misc-play { background: #375d86; }
.misc-project--sports .misc-play { background: #c2571a; }
.misc-game-links { display:flex; flex-wrap:wrap; gap:0.6rem; margin-top:auto; }
.misc-game-links .misc-play { margin-top:0; }
.misc-play:hover { filter: brightness(1.12); }
.misc-project--sports, .misc-project--daily, .misc-project--reading { grid-column: 1 / -1; }
.misc-project--reading h2, .misc-project--reading p { color: var(--global-text-color, #253c43); }
.misc-project--reading::before, .misc-project--reading .misc-play { background: #22523e; }
.misc-archive { grid-column: 1 / -1; border: 1px solid var(--global-divider-color, #dce4e3); border-radius: 12px; }
.misc-archive summary { cursor: pointer; min-height: 44px; padding: 0.6rem 1rem; font-weight: 600; }
.misc-archive summary:focus-visible { outline: 2px solid #168278; outline-offset: 4px; border-radius: 10px; }
.misc-archive-item { padding: 0 1rem 1rem; }
.misc-project--music { grid-column: 1 / -1; }
.misc-song-links { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.6rem; }
.misc-song-link { display: flex; align-items: center; justify-content: space-between; gap: 0.65rem; min-width: 0; min-height: 48px; border: 1px solid var(--global-divider-color, #dce4e3); border-radius: 10px; padding: 0.65rem 0.85rem; color: var(--global-text-color, #253c43) !important; font-size: 0.9rem; font-weight: 500; line-height: 1.45; text-decoration: none !important; }
.misc-song-link span:first-child { overflow-wrap: anywhere; }
.misc-song-link span:last-child { color: var(--global-text-color-light, #667779); font-size: 0.9rem; }
.misc-song-link:hover { border-color: #b7793b; }
.misc-play:focus-visible, .misc-song-link:focus-visible { outline: 2px solid #168278; outline-offset: 4px; }
@media (max-width: 767px) { .misc-project { padding: 1.15rem; } .misc-project h2 { font-size: 1.2rem; } .misc-song-links { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 480px) { .misc-intro { font-size: 1rem; margin-bottom: 1.25rem; } .misc-portfolio { gap: 0.75rem; } .misc-project { padding: 1rem; border-radius: 14px; } .misc-project h2 { font-size: 1.08rem; } .misc-project p { font-size: 0.85rem; } .misc-play { width: 100%; padding: 0.5rem; } .misc-project--sports h2, .misc-project--music h2 { font-size: 1.3rem; } .misc-song-links { grid-template-columns: 1fr; } }
@media (max-width: 339px) { .misc-portfolio { grid-template-columns: 1fr; } }
</style>

<section class="misc-portfolio" aria-label="Games, reading, writing, sports, and music">
  <article class="misc-project misc-project--workshop misc-project--daily">
    <h2>Daily</h2>
    <div class="misc-game-links">
      <a class="misc-play" href="{{ '/misc/math-by-hayden-j/' | relative_url }}" aria-label="Play Quick Math by Hayden.J">Quick Math</a>
      <a class="misc-play" href="{{ '/misc/hayden-math/' | relative_url }}" aria-label="Play Math Lab by Hayden.J">Math Lab</a>
      <a class="misc-play" href="{{ '/misc/hangul-365/' | relative_url }}" lang="ko" aria-label="한글쑥쑥 시작하기">한글쑥쑥</a>
    </div>
  </article>
  <article class="misc-project misc-project--reading">
    <h2>English Reading &amp; Writing &middot; My Story Library</h2>
    <p>Explore 50 books and 239 chapters. Read or listen, play word games, and write your own stories.</p>
    <a class="misc-play" href="{{ '/children-reading/' | relative_url }}" aria-label="Open library for English reading and writing">Open library</a>
  </article>
  <article class="misc-project misc-project--sports">
    <div class="misc-category">Sports &middot; Game</div>
    <h2>Basketball Spacing &amp; 5v5</h2>
    <p>First-person and 3D court coach for spacing, cuts, defense, and 5v5 play.</p>
    <a class="misc-play" href="{{ '/children-basketball/' | relative_url }}" aria-label="Play Basketball Spacing and 5v5">Play</a>
  </article>
  <article class="misc-project misc-project--workshop">
    <div class="misc-category">Explore</div>
    <h2>Division Practice</h2>
    <p>Share and group counters, then divide two-digit numbers by trading tens for ones.</p>
    <a class="misc-play" href="{{ '/children-math/groups-lab/' | relative_url }}" aria-label="Explore Division Practice">Explore</a>
  </article>
  <article class="misc-project misc-project--workshop">
    <div class="misc-category">Explore</div>
    <h2>Decimal Place Value</h2>
    <p>Build tenths and hundredths. See what the decimal point separates.</p>
    <a class="misc-play" href="{{ '/children-math/groups-lab/' | relative_url }}?lesson=decimals" aria-label="Explore Decimal Place Value">Explore</a>
  </article>
  <article class="misc-project misc-project--workshop">
    <div class="misc-category">Explore</div>
    <h2>Fractions</h2>
    <p>Cut a cake into equal pieces. Choose some to make a fraction.</p>
    <a class="misc-play" href="{{ '/children-math/groups-lab/' | relative_url }}?lesson=fractions" aria-label="Explore Fractions">Explore</a>
  </article>
  <article class="misc-project misc-project--workshop">
    <div class="misc-category">Explore</div>
    <h2>Two Digit Multiplication</h2>
    <p>Split tens and ones. See each part of a bigger multiplication.</p>
    <a class="misc-play" href="{{ '/children-math/multiplication-lab/' | relative_url }}" aria-label="Explore Two Digit Multiplication">Explore</a>
  </article>
  <article class="misc-project misc-project--music">
    <div class="misc-category">Music</div>
    <h2>Multiplication Groove Series</h2>
    <p>Multiplication songs made with Suno AI.</p>
    <div class="misc-song-links">
      <a class="misc-song-link" href="https://suno.com/s/Wh7q6oUGxYt9ZsJa" aria-label="Listen to Multiplication Groove v1 on Suno"><span>Multiplication Groove v1</span><span aria-hidden="true">↗</span></a>
      <a class="misc-song-link" href="https://suno.com/s/06ZycMvVBY3mcW3b" aria-label="Listen to Multiplication Groove v2 on Suno"><span>Multiplication Groove v2</span><span aria-hidden="true">↗</span></a>
      <a class="misc-song-link" href="https://suno.com/s/WbTnchucN8Hlid6w" aria-label="Listen to Multiplication Groove v3 on Suno"><span>Multiplication Groove v3</span><span aria-hidden="true">↗</span></a>
      <a class="misc-song-link" href="https://suno.com/s/AB6aVVpelAqtRd93" aria-label="Listen to Count It Up on Suno"><span>Count It Up</span><span aria-hidden="true">↗</span></a>
      <a class="misc-song-link" href="https://suno.com/s/aW7MYnyR268BMxcJ" aria-label="Listen to Count It Up 2 on Suno"><span>Count It Up 2</span><span aria-hidden="true">↗</span></a>
    </div>
  </article>
  <details class="misc-archive">
    <summary>Archive</summary>
    <div class="misc-archive-item">
      <a class="misc-play" href="{{ '/misc/multiplication/' | relative_url }}" aria-label="Play Multiplication Table">Multiplication Table</a>
    </div>
  </details>
</section>
