# Mwongozo wa Utambulisho wa Chapa (Brand Guidelines)

**Mradi:** Mfumo wa Mpango Mkakati na Bajeti — Kanisa la Waadventista wa Sabato Ushindi (Ushindi SDA Church)  
**Mfumo wa Utambulisho:** Seventh-day Adventist Identity Guideline System ([adventist.design](https://www.adventist.design/)) na ALPS (Adventist Living Pattern System).

Mwongozo huu **lazima ufuatwe kwa ukamilifu** katika awamu zote za ujenzi wa programu hii.

---

## 1. Mfumo wa Rangi (Color Palette)

Rangi zifuatazo pekee ndizo zinazoruhusiwa. **Ni marufuku** kutumia rangi za mchanganyiko wa ghafla (random gradients), rangi zinazong'aa sana (neon colors), au vivuli vizito vinavyoharibu utulivu na heshima ya chapa ya Kanisa.

| Jina la Rangi | Hex Code | Tailwind Token | Matumizi Halisi |
| :--- | :--- | :--- | :--- |
| **Primary (ALPS Ming)** | `#007F98` | `alps-ming` | Nguzo ya Sabato (Sabbath Column), vitufe vikuu (primary CTAs), hatua inayotumika (active progress steps), mwamba wa juu kwenye simu. |
| **Deep Accent (ALPS Denim)** | `#003B5C` | `alps-denim` | Vichwa vya habari (headings), hali ya hover (`hover:bg-alps-denim`), vichwa vya majedwali (table headers). |
| **Light Tint** | `#E6F2F5` | `alps-tint` | Kadi za mifano na maelekezo (callout cards), mandharinyuma ya kadi iliyochaguliwa. |
| **Surface (White)** | `#FFFFFF` | `surface` | Kadi za fomu, majedwali, visanduku vikuu vya maudhui. |
| **Surface Muted** | `#F7F9FA` | `surface-muted` | Mandharinyuma ya eneo kuu la kazi (main workspace background). |
| **Border** | `#D9E2E6` | `alps-border` | Mipaka ya kadi, fomu, mistari ya kutenganisha, na majedwali. |
| **Text Primary** | `#1A2429` | `ink-primary` | Maandishi makuu ya mwili, thamani za fomu, na namba. |
| **Text Secondary** | `#52606D` | `ink-secondary` | Maelezo ya ziada, lebo ndogo, vidokezo, na tarehe. |
| **Alert / Warning** | `#D86018` | `alert-amber` | Tahadhari na maonyo pekee — tumia kwa kiasi kidogo na kwa uangalifu. |

---

## 2. Fonti na Maandishi (Typography)

Fonti zimepakiwa kutoka Google Fonts ndani ya `index.html`:

- **`Noto Sans`** (`font-sans`): Maandishi yote ya UI, fomu, vitufe, lebo, majedwali, na maelezo ya kawaida.
- **`Noto Serif`** (`font-serif`): Vichwa rasmi vya Kanisa, nukuu, vichwa vikuu vya kurasa, na maelezo rasmi ya mwongozo (callouts).

---

## 3. Mpangilio — The Creation Grid (Mfumo wa Nguzo 7)

Mpangilio wa programu unafuata kanuni ya **Creation Grid** ya ALPS inayoakisi siku saba za uumbaji:

### Kompyuta (`lg` na zaidi — `>= 1024px`)
- Gridi ya nguzo 7 (`grid-cols-7`).
- **Nguzo 1–6** (`6/7` ya upana, ~85.72%): Eneo kuu la kazi linaloweza kusogezwa (scrollable main workspace) kwenye mandharinyuma ya `#F7F9FA`.
- **Nguzo 7** (`1/7` ya upana, ~14.28%): **Nguzo ya Sabato (Sabbath Column)** — ukanda thabiti wa upande wa kulia (`fixed right-0 top-0 h-screen w-[calc(100%/7)]`) wenye rangi ya **ALPS Ming (`#007F98`)**.
- **Alama ya Kanisa (SDA Symbol):** Weka alama rasmi ya Kanisa la Waadventista wa Sabato (mwali wa moto, msalaba, na Biblia iliyofunguliwa) katika rangi **nyeupe safi (`#FFFFFF`)** pekee karibu na sehemu ya juu ya Nguzo ya Sabato ikiwa na nafasi ya kutosha ya wazi (generous clear space) pande zote.

### Simu na Kompyuta Kibao (`< lg` — chini ya `1024px`)
- Nguzo ya Sabato ya upande wa kulia inabadilishwa kuwa **mwamba thabiti wa juu (top header bar)** wenye rangi ya **ALPS Ming (`#007F98`)**.
- Mwamba huu unaonyesha alama nyeupe safi ya Kanisa (`SdaSymbol`) pamoja na utambulisho rasmi wa Kanisa:
  > **KANISA LA WAADVENTISTA WA SABATO USHINDI**

---

## 4. Kanuni Kali za Alama ya Kanisa (`SdaSymbol.jsx`)

Alama ya Kanisa inapatikana katika `src/components/layout/SdaSymbol.jsx` na inalindwa na kanuni zifuatazo:

1. **Rangi Moja Pekee:** Rangi nyeupe safi (`#FFFFFF`) juu ya ALPS Ming (`#007F98`), au `currentColor` katika mazingira rasmi ya rangi moja.
2. **Hakuna Mapambo ya Ziada:** Usiweke kivuli (`drop-shadow`), mstari wa nje (`stroke`/`outline`), au mchanganyiko wa rangi (`gradient`).
3. **Uwiano Halisi:** Usivute au kubana alama (`preserveAspectRatio="xMidYMid meet"` lazima ihifadhiwe).
4. **Nafasi ya Wazi (Clear Space):** Acha nafasi ya kutosha kuzunguka alama ili isibanwe na maandishi au vipengele vingine.

---

## 5. Lugha na Sauti (Language & Tone)

- **100% Kiswahili Rasmi na cha Asili:** Lebo zote za UI, vitufe, vichwa vya habari, maelekezo, ujumbe wa makosa, na vidokezo vinavyoonekana kwa mtumiaji lazima viwe katika Kiswahili fasaha, rasmi, na chenye heshima kinacholingana na mazingira ya uongozi wa Kanisa.
- Epuka tafsiri za moja kwa moja zisizo za kawaida (awkward literal translations) au kuchanganya Kiingereza kwenye kiolesura cha mtumiaji (isipokuwa majina rasmi ya faili au vifupisho vinavyotambulika kama `TZS` au `.xlsx` pale inapohitajika).
