<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/dns-blocker-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# DNS Blocker Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=dns-blocker-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/dns-blocker-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/dns-blocker-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/dns-blocker-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

Your DNS filter at a glance: how much is being blocked, how busy the network was hour by hour, and a **pause button** for the moment a page refuses to load. One card for **AdGuard Home and Pi-hole**.

![Preview](images/preview.png)

- **Share of blocked queries** as a ring, with a shield that shows whether the protection is on, off or unreachable.
- **Queries per hour** of the last 24 hours, blocked ones in orange.
- **Switch off, switch on, pause.** Pi-hole pauses by itself; for AdGuard Home the card starts a short script (see below).
- **Finds its sensors by itself** through the device, in every language and even with renamed entities.
- Texts in **all languages of Home Assistant**, following the user's language.

Works with the built-in integrations [AdGuard Home](https://www.home-assistant.io/integrations/adguard/) and [Pi-hole](https://www.home-assistant.io/integrations/pi_hole/).

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **DNS Blocker Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **DNS Blocker Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=dns-blocker-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/dns-blocker-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`dns-blocker-card.js`](https://github.com/matthiasnattke/dns-blocker-card/raw/main/dns-blocker-card.js) and, for languages other than English and German, [`dns-blocker-card-lang.js`](https://github.com/matthiasnattke/dns-blocker-card/raw/main/dns-blocker-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/dns-blocker-card.js` as *JavaScript module*.
4. Reload the browser.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick the switch of your DNS filter.

| Option | Description |
|---|---|
| `entity` | Switch of the DNS filter (required): *Protection* of AdGuard Home or the switch of Pi-hole |
| `title` | Card title (`''` hides it) |
| `compact` | `true` for a smaller card |
| `filters` | More switches to show as buttons, e.g. *Safe browsing* or *Parental control* |
| `pause` | Length of the pause in minutes (default 10) |
| `pause_script` | Script for the pause, needed for AdGuard Home only |
| `queries`, `blocked`, `ratio`, `speed` | Sensors, only if the card does not find them by itself |

```yaml
type: custom:dns-blocker-card
entity: switch.adguard_home_protection
pause: 15
pause_script: script.dns_pause
filters:
  - switch.adguard_home_safe_browsing
```

### Pause for AdGuard Home

AdGuard Home has no pause in Home Assistant, so a script does the job. The card hands over the length as `minutes`:

```yaml
script:
  dns_pause:
    alias: DNS pause
    mode: restart
    fields:
      minutes:
        selector: { number: { min: 1, max: 1440 } }
    sequence:
      - action: switch.turn_off
        target: { entity_id: switch.adguard_home_protection }
      - delay: { minutes: "{{ minutes | default(10) | int }}" }
      - action: switch.turn_on
        target: { entity_id: switch.adguard_home_protection }
```

A restart of Home Assistant during the pause stops the script. Then switch the protection on again yourself.

## Deutsch

Der DNS-Filter auf einen Blick: Anteil der geblockten Anfragen, Verlauf der letzten 24 Stunden und eine Pausentaste, falls eine Seite einmal nicht lädt. Eine Karte für AdGuard Home und Pi-hole. Die Sensoren findet sie selbst, alle Optionen gibt es im visuellen Editor.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- Numbers and times follow your Home Assistant profile.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
