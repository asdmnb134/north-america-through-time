// Colonial, national and non-US polities, built at build time from real boundary data
// (Newberry AHCB polygons, Natural Earth countries/provinces) combined with hand-digitized lines (lines.js).
//
// status:     'claim'    - asserted sovereignty / charter / treaty claim (often over Indigenous land)
//             'control'  - effective administration or settlement
//             'dispute'  - contested between powers
//             'national' - an internationally recognized state's territory
// certainty:  'documented' (boundary from a surveyed / treaty-defined dataset)
//             'approximate' (generalized from historical atlases; see notes)
//             'uncertain' (nominal claim with no fixed boundary)
// Dates are decimal years (1803.33 = end of April 1803).

const L = require('./lines');

module.exports = (h) => {
  const { nb, land, country, prov, poly, union, diff, inter } = h;
  const MEX = country('Mexico');
  const CAN = country('Canada');
  const RUP = poly(L.RUPERTS);
  const BC = prov('British Columbia');
  const ONQC = union(prov('Ontario'), prov('Québec'));
  const MARITIMES = union(prov('Nova Scotia'), prov('New Brunswick'), prov('Prince Edward Island'));
  const NL = prov('Newfoundland and Labrador');
  const NEWFOUNDLAND_IS = inter(NL, poly([[-60, 46], [-52, 46], [-52, 51.8], [-60, 51.8]]));
  const LABRADOR = diff(NL, NEWFOUNDLAND_IS);
  const CAN_ARCTIC = h.arcticIslands(CAN);
  const LP = nb('la_purchase_1');
  const MXC = nb('mx_cession_1');
  const GADS = nb('gd_purchase_1');
  const TXR = nb('tx_republic_1');
  const ORC = nb('or_country_1');
  const ORUS = nb('or_uft_1');
  const AK = nb('ak_dept_1');
  const HI = nb('hi_annexation_1');
  const NWT = nb('nw_terr_1');
  const US1783 = union(...['ct_state_1','de_state_1','er_triangleuft_1','ga_state_1','ma_state_1','md_state_1','nc_state_1','nh_state_1','nj_state_1','ny_state_1','pa_state_1','ri_state_1','sc_state_1','va_state_1','vt_republic_1'].map(nb));
  const EAST_1763 = poly(L.EAST_1763), LINE_1770 = poly(L.LINE_1770), LINE_1775 = poly(L.LINE_1775);
  const WF_A = poly(L.WF_A), WF_B = poly(L.WF_B), WF_C = poly(L.WF_C), EF = poly(L.EAST_FLORIDA);
  const WF_ALL = diff(union(WF_A, WF_B, WF_C), LP);
  const BWF_1764 = diff(union(WF_ALL, poly(L.WF_1764_EXT)), LP);
  const TX_CORE = inter(poly(L.TEXAS_CORE), TXR);
  const SPAIN_NORTH = union(MXC, GADS, TXR);
  const FLORIDAS = union(BWF_1764, EF);
  const RESERVE_1763 = diff(diff(US1783, EAST_1763), FLORIDAS);
  const QUEBEC_ACT_OHIO = NWT;
  const NEW_CALEDONIA = diff(BC, ORUS);
  const NW_TERRITORIES = diff(diff(diff(diff(CAN, RUP), BC), union(ONQC, MARITIMES, NL)), CAN_ARCTIC);

  const S = {
    paullin: 'Paullin & Wright, Atlas of the Historical Geography of the United States (1932)',
    cappon: 'Cappon (ed.), Atlas of Early American History (1976)',
    hcna1: 'Harris (ed.), Historical Atlas of Canada, vol. 1 (1987)',
    nb: 'Newberry Library, Atlas of Historical County Boundaries (US_HistStateTerr)',
    ne: 'Natural Earth 1:50m admin boundaries (modern reference geometry)',
    weber: 'D. J. Weber, The Spanish Frontier in North America (1992)',
    usgs: 'USGS, Boundaries of the United States and the Several States (Prof. Paper 909, 1976)',
  };

  const F = [];
  const add = (o) => F.push(o);

  // ───────────────────────────── NORSE / PORTUGUESE ─────────────────────────────
  add({ id: 'norse-east', name: 'Norse Greenland — Eastern Settlement', power: 'Norse', status: 'control', start: 1200, end: 1450, certainty: 'approximate',
    geom: poly(L.NORSE_EAST), sources: ['Arneborg, "The Norse Settlements in Greenland" (2008)'],
    desc: 'Norse farms founded c. 985 under Erik the Red. Greenland accepted the Norwegian crown in 1261. Contact with Europe dwindled. The Eastern Settlement was abandoned around the mid-1400s; the exact date is unknown.' });
  add({ id: 'norse-west', name: 'Norse Greenland — Western Settlement', power: 'Norse', status: 'control', start: 1200, end: 1360, certainty: 'approximate',
    geom: poly(L.NORSE_WEST), sources: ['Arneborg (2008)'], desc: 'Found deserted by Ívar Bárðarson around the 1350s–1360s.' });
  add({ id: 'pt-terranova', name: 'Portuguese "Terra Nova" (nominal claim)', power: 'Portugal', status: 'claim', start: 1500.5, end: 1535, certainty: 'uncertain',
    geom: poly(L.PORTUGUESE_TERRA_NOVA), sources: ['Morison, The European Discovery of America: The Northern Voyages (1971)'],
    desc: 'The Corte-Real brothers sailed to Newfoundland and Labrador in 1500–1502 and João Álvares Fagundes reached the region around 1520. Portugal claimed "Terra Nova" (and briefly attempted a settlement c. 1520s, probably on Cape Breton), but never established lasting control. Extent is purely nominal.' });

  // ───────────────────────────── SPAIN ─────────────────────────────
  add({ id: 'es-florida-claim-1', name: 'La Florida (Spanish claim)', power: 'Spain', status: 'claim', start: 1513.27, end: 1670.5, certainty: 'uncertain',
    geom: poly(L.SPANISH_FLORIDA_CLAIM), sources: [S.weber],
    desc: 'Juan Ponce de León named and claimed La Florida in April 1513. Spain asserted a vague claim over the entire Southeast (and in theory far beyond). Actual control never extended past a few coastal posts and mission provinces.' });
  add({ id: 'es-florida-claim-2', name: 'La Florida (Spanish claim)', power: 'Spain', status: 'claim', start: 1670.5, end: 1763.11, certainty: 'uncertain',
    geom: poly(L.SPANISH_FLORIDA_CLAIM_1670), sources: [S.weber],
    desc: 'The Treaty of Madrid (1670) implicitly accepted English settlements to the north. After Georgia was founded (1732), the land between the Altamaha and St. Johns rivers was disputed. In 1699 France settled the Gulf coast west of the Perdido.' });
  add({ id: 'es-santa-elena', name: 'Santa Elena (Spanish)', power: 'Spain', status: 'control', start: 1566.3, end: 1587.6, certainty: 'approximate', geom: poly(L.SANTA_ELENA), sources: [S.weber],
    desc: 'Spanish capital of La Florida on present Parris Island, South Carolina, 1566–1587; abandoned to consolidate at St. Augustine.' });
  add({ id: 'es-florida-ctrl-1', name: 'Spanish Florida — St. Augustine and Guale coast', power: 'Spain', status: 'control', start: 1565.69, end: 1606, certainty: 'approximate', geom: poly(L.FLORIDA_MISSIONS_1606), sources: [S.weber],
    desc: 'St. Augustine was founded on 8 Sept 1565 and is the oldest continuously occupied European-founded city in the continental US. Missions spread along the Guale (Georgia) coast from 1587.' });
  add({ id: 'es-florida-ctrl-2', name: 'Spanish Florida — mission provinces (Timucua, Apalachee, Guale)', power: 'Spain', status: 'control', start: 1606, end: 1704.6, certainty: 'approximate', geom: poly(L.FLORIDA_MISSIONS), sources: [S.weber, 'Hann, A History of the Timucua Indians and Missions (1996)'],
    desc: 'Some 30+ Franciscan missions among the Timucua, Apalachee and Guale. Raids by Carolina and allied Creek and Yamasee forces (1702–1704) destroyed the mission system and enslaved thousands of mission Indians.' });
  add({ id: 'es-florida-ctrl-3', name: 'Spanish Florida — St. Augustine', power: 'Spain', status: 'control', start: 1704.6, end: 1763.6, certainty: 'approximate', geom: poly(L.ST_AUGUSTINE), sources: [S.weber], desc: 'After 1704 Spanish control shrank to the immediate vicinity of St. Augustine (and Pensacola).' });
  add({ id: 'es-pensacola', name: 'Spanish Pensacola', power: 'Spain', status: 'control', start: 1698.9, end: 1763.6, certainty: 'approximate', geom: poly(L.PENSACOLA), sources: [S.weber], desc: 'Presidio Santa María de Galve, founded 1698 to block French expansion on the Gulf.' });
  add({ id: 'es-newspain', name: 'New Spain (Viceroyalty) — modern Mexico shown for reference', power: 'Spain', status: 'claim', start: 1521.62, end: 1821.65, certainty: 'uncertain', geom: MEX, sources: [S.weber, S.ne],
    desc: 'Spanish rule spread outward from central Mexico after the fall of Tenochtitlan (Aug 1521). Northern Mexico was conquered and missionized only gradually through the 1500s–1700s, and many Indigenous nations (e.g. Apache, Comanche, Seri, Yaqui) remained independent. The polygon shows modern Mexico for orientation only.' });
  add({ id: 'es-north', name: 'New Spain — northern frontier (claim)', power: 'Spain', status: 'claim', start: 1540.2, end: 1821.65, certainty: 'uncertain', geom: SPAIN_NORTH, sources: [S.weber, S.nb],
    desc: 'Claimed after the Coronado (1540–42) and later expeditions. Shown with the boundary fixed by the Adams–Onís Treaty (signed 1819, in force 1821). Before then the line with Louisiana was undefined, and most of this land was controlled by Indigenous nations: Apache, Comanche, Ute, Navajo, Pueblo, O\'odham, Yuman and California peoples.' });
  add({ id: 'es-newmexico-1', name: 'Santa Fe de Nuevo México', power: 'Spain', status: 'control', start: 1598.5, end: 1680.61, certainty: 'approximate', geom: poly(L.NEW_MEXICO_CTRL), sources: [S.weber, 'Kessell, Pueblos, Spaniards, and the Kingdom of New Mexico (2008)'],
    desc: 'Juan de Oñate\'s colony along the Rio Grande (1598); Santa Fe founded c. 1610. Spanish control was confined to the Rio Grande valley among the Pueblos.' });
  add({ id: 'pueblo-revolt', name: 'Pueblo independence after the Pueblo Revolt', power: 'Indigenous', status: 'control', start: 1680.61, end: 1692.7, certainty: 'approximate', geom: poly(L.NEW_MEXICO_CTRL), sources: ['Knaut, The Pueblo Revolt of 1680 (1995)'],
    desc: 'On 10 Aug 1680 the Pueblos, coordinated by Popé (Po\'pay) of Ohkay Owingeh, drove the Spanish from New Mexico. The Spanish retreated to El Paso del Norte. The Pueblos governed themselves for twelve years, until Diego de Vargas\'s reconquest of 1692–1696.' });
  add({ id: 'es-newmexico-2', name: 'Santa Fe de Nuevo México', power: 'Spain', status: 'control', start: 1692.7, end: 1821.65, certainty: 'approximate', geom: poly(L.NEW_MEXICO_CTRL), sources: [S.weber], desc: 'Reconquered 1692. Spanish rule after the revolt tolerated more Pueblo autonomy.' });
  add({ id: 'es-texas-1', name: 'Province of Texas (Tejas) — first missions', power: 'Spain', status: 'claim', start: 1690.4, end: 1693.8, certainty: 'approximate', geom: poly(L.TEXAS_PROVINCE), sources: [S.weber], desc: 'Missions among the Hasinai Caddo (1690), abandoned in 1693.' });
  add({ id: 'es-texas-2', name: 'Province of Texas (Tejas)', power: 'Spain', status: 'claim', start: 1716.5, end: 1821.65, certainty: 'approximate', geom: poly(L.TEXAS_PROVINCE), sources: [S.weber, 'Chipman, Spanish Texas 1519–1821 (1992)'],
    desc: 'Re-occupied in 1716; San Antonio was founded in 1718 and Los Adaes (in present Louisiana) was the capital from 1729 to 1772. The administrative extent is approximate. Spanish settlement was limited to a few nodes; most land was Caddo, Comanche, Apache, Tonkawa, Karankawa and Wichita.' });
  add({ id: 'es-alta-california', name: 'Alta California — missions and presidios', power: 'Spain', status: 'control', start: 1769.5, end: 1821.65, certainty: 'approximate', geom: poly(L.ALTA_CALIFORNIA_CTRL), sources: [S.weber, 'Hackel, Children of Coyote, Missionaries of St. Francis (2005)'],
    desc: 'San Diego (1769) to Sonoma (1823): 21 missions, 4 presidios and 3 pueblos in a coastal strip. Mission life brought forced labor, disease and catastrophic population loss for California Indian peoples.' });
  add({ id: 'es-pimeria', name: 'Pimería Alta (Tubac–Tucson)', power: 'Spain', status: 'control', start: 1752, end: 1821.65, certainty: 'approximate', geom: poly(L.PIMERIA_ALTA), sources: [S.weber], desc: 'Presidio of Tubac (1752) and Tucson (1775) in the Santa Cruz valley; O\'odham missions from the 1690s (Kino).' });
  add({ id: 'es-louisiana', name: 'Spanish Louisiana', power: 'Spain', status: 'claim', start: 1762.87, end: 1800.75, certainty: 'documented', geom: LP, sources: [S.nb, S.weber],
    desc: 'France secretly ceded Louisiana west of the Mississippi (and New Orleans) to Spain by the Treaty of Fontainebleau (Nov 1762). Spanish governors arrived in 1766, and O\'Reilly crushed the 1768 creole revolt. Shown with the extent the US later claimed under the 1803 purchase (Newberry), which was itself undefined in the west.' });
  add({ id: 'fr-louisiana-1800', name: 'Louisiana — retroceded to France (still Spanish-administered)', power: 'France', status: 'claim', start: 1800.75, end: 1803.92, certainty: 'documented', geom: LP, sources: [S.nb],
    desc: 'By the Third Treaty of San Ildefonso (1 Oct 1800), Spain returned Louisiana to France. Spanish officials continued to govern until France formally took possession on 30 Nov 1803, only to hand New Orleans to the US on 20 Dec 1803 (Upper Louisiana followed on 9–10 Mar 1804). Claim and control did not coincide.' });
  add({ id: 'es-yazoo', name: 'Yazoo Strip (disputed: Spain vs. United States)', power: 'Spain', status: 'dispute', start: 1783.67, end: 1795.82, certainty: 'documented', geom: diff(poly(L.YAZOO_STRIP), LP), sources: [S.usgs],
    desc: 'Spain claimed West Florida north to 32°28′N (its British extent after 1764); the US claimed the 31st parallel. Settled in favor of the US by Pinckney\'s Treaty (27 Oct 1795); Spain evacuated Natchez in 1798.' });
  add({ id: 'es-wf-a', name: 'Spanish West Florida (Baton Rouge district)', power: 'Spain', status: 'control', start: 1779.72, end: 1810.73, certainty: 'approximate', geom: diff(WF_A, LP), sources: [S.usgs, S.weber],
    desc: 'Captured from Britain by Bernardo de Gálvez (Baton Rouge, Sept 1779); confirmed to Spain in 1783. The US claimed it as part of the Louisiana Purchase.' });
  add({ id: 'wf-republic', name: 'Republic of West Florida', power: 'Independent', status: 'control', start: 1810.73, end: 1810.94, certainty: 'approximate', geom: diff(WF_A, LP), sources: [S.usgs],
    desc: 'Anglo-American settlers seized the Spanish fort at Baton Rouge (23 Sept 1810) and declared a republic. The US annexed the area by proclamation (27 Oct 1810) and occupied it in Dec 1810.' });
  add({ id: 'es-wf-b', name: 'Spanish West Florida (Mobile district)', power: 'Spain', status: 'control', start: 1780.2, end: 1813.3, certainty: 'approximate', geom: WF_B, sources: [S.usgs, S.weber], desc: 'Captured by Gálvez in March 1780. US forces occupied Mobile in April 1813; Congress had already annexed the area to Mississippi Territory in 1812.' });
  add({ id: 'es-wf-c', name: 'Spanish West Florida (Pensacola)', power: 'Spain', status: 'control', start: 1781.36, end: 1821.54, certainty: 'approximate', geom: WF_C, sources: [S.usgs, S.weber], desc: 'Captured by Gálvez in May 1781. Transferred to the US at Pensacola on 17 July 1821 under the Adams–Onís Treaty.' });
  add({ id: 'es-ef', name: 'Spanish East Florida', power: 'Spain', status: 'control', start: 1784.5, end: 1821.53, certainty: 'approximate', geom: EF, sources: [S.usgs, S.weber],
    desc: 'Returned by Britain in 1783 (handover July 1784). Spanish control was weak beyond St. Augustine: the US "Patriot War" incursions (1812), Jackson\'s invasion (1818), and Seminole and Black Seminole communities held most of the interior. Transferred to the US on 10 July 1821.' });
  add({ id: 'neutral-ground', name: 'Neutral Ground (Sabine Free State)', power: 'Disputed', status: 'dispute', start: 1806.85, end: 1821.15, certainty: 'approximate', geom: poly(L.NEUTRAL_GROUND), sources: [S.usgs],
    desc: 'Disputed between Spanish Texas and US Louisiana. In Nov 1806 the two commanders agreed to keep troops out of the strip between the Sabine and the Arroyo Hondo. It became a lawless no-man\'s land until the Adams–Onís line took effect in 1821.' });
  add({ id: 'es-cuba', name: 'Spanish Cuba', power: 'Spain', status: 'control', start: 1511, end: 1898.95, certainty: 'documented', geom: country('Cuba'), sources: [S.ne] , desc: 'Spanish colony from 1511 until the Treaty of Paris (10 Dec 1898).' });
  add({ id: 'us-cuba', name: 'US military government of Cuba', power: 'US', status: 'control', start: 1899.0, end: 1902.38, certainty: 'documented', geom: country('Cuba'), sources: [S.ne], desc: 'US occupation 1899–1902. The Platt Amendment limited Cuban sovereignty until 1934. Guantánamo Bay has been leased since 1903.' });
  add({ id: 'cu-cuba', name: 'Republic of Cuba', power: 'Other', status: 'national', start: 1902.38, end: 2026.99, certainty: 'documented', geom: country('Cuba'), sources: [S.ne], desc: 'Independent from 20 May 1902 (US re-occupied it 1906–1909).' });
  add({ id: 'es-pr', name: 'Spanish Puerto Rico', power: 'Spain', status: 'control', start: 1508, end: 1898.95, certainty: 'documented', geom: country('Puerto Rico'), sources: [S.ne], desc: 'Spanish colony from 1508. US troops landed on 25 July 1898, and Spain ceded the island by the Treaty of Paris (10 Dec 1898).' });

  // ───────────────────────────── FRANCE ─────────────────────────────
  add({ id: 'fr-newfrance-1534', name: 'New France (claim: Gulf of St. Lawrence)', power: 'France', status: 'claim', start: 1534.55, end: 1608.5, certainty: 'uncertain', geom: poly(L.NEW_FRANCE_1534), sources: [S.hcna1],
    desc: 'Jacques Cartier claimed the Gaspé for France in July 1534 and ascended the St. Lawrence in 1535 to Stadacona and Hochelaga. The settlement at Charlesbourg-Royal (1541–43) failed.' });
  add({ id: 'fr-newfrance-claim', name: 'New France — Canada & pays d\'en haut (claim)', power: 'France', status: 'claim', start: 1608.5, end: 1763.11, certainty: 'uncertain', geom: poly(L.NEW_FRANCE_CLAIM), sources: [S.hcna1, 'White, The Middle Ground (1991)'],
    desc: 'A sweeping claim resting on exploration, missions, alliances and trading posts. The Great Lakes country (pays d\'en haut) was Indigenous land where France was an ally and trading partner, not a sovereign ruler. The Ohio Valley was contested with Britain (1749–1754), which led to the Seven Years\' War.' });
  add({ id: 'fr-canada-1', name: 'Canada (New France) — Québec', power: 'France', status: 'control', start: 1608.5, end: 1629.55, certainty: 'approximate', geom: poly(L.QUEBEC_1608), sources: [S.hcna1], desc: 'Founded by Samuel de Champlain on 3 July 1608. Captured by the Kirke brothers in 1629 and returned to France in 1632.' });
  add({ id: 'fr-canada-2', name: 'Canada (New France) — St. Lawrence settlements', power: 'France', status: 'control', start: 1632.3, end: 1760.68, certainty: 'approximate', geom: poly(L.CANADA_SETTLED), sources: [S.hcna1],
    desc: 'The seigneurial lands along the St. Lawrence (Trois-Rivières 1634, Montréal 1642), a royal colony from 1663. Montréal capitulated to the British on 8 Sept 1760.' });
  add({ id: 'gb-quebec-ctrl', name: 'Canada — St. Lawrence settlements (British)', power: 'Britain', status: 'control', start: 1760.68, end: 1867.5, certainty: 'approximate', geom: poly(L.CANADA_SETTLED), sources: [S.hcna1], desc: 'Under British military rule 1760–1763; then the Province of Quebec (1763), Lower Canada (1791), Canada East (1841).' });
  add({ id: 'fr-acadia-claim', name: 'Acadie (French claim)', power: 'France', status: 'claim', start: 1604.5, end: 1713.3, certainty: 'uncertain', geom: poly(L.ACADIA_CLAIM), sources: [S.hcna1], desc: 'Claimed from 1604 (Île Sainte-Croix; Port-Royal 1605). The boundary with New England (Kennebec vs. St. Croix) was never agreed.' });
  add({ id: 'fr-acadia-1', name: 'Acadie — Port-Royal', power: 'France', status: 'control', start: 1605.5, end: 1613.8, certainty: 'approximate', geom: poly(L.ACADIA_SETTLED), sources: [S.hcna1], desc: 'Destroyed by Samuel Argall of Virginia in 1613.' });
  add({ id: 'fr-acadia-2', name: 'Acadie', power: 'France', status: 'control', start: 1632.3, end: 1654.6, certainty: 'approximate', geom: poly(L.ACADIA_SETTLED), sources: [S.hcna1], desc: 'Restored by the Treaty of Saint-Germain-en-Laye (1632). Captured by New England forces in 1654.' });
  add({ id: 'fr-acadia-3', name: 'Acadie', power: 'France', status: 'control', start: 1670.6, end: 1710.78, certainty: 'approximate', geom: poly(L.ACADIA_SETTLED), sources: [S.hcna1], desc: 'Returned 1667–70. Port-Royal fell to the British in Oct 1710, and Acadia was ceded by the Treaty of Utrecht (1713).' });
  add({ id: 'fr-ile-royale', name: 'Île Royale & Île Saint-Jean', power: 'France', status: 'control', start: 1713.3, end: 1758.57, certainty: 'approximate', geom: inter(poly(L.CAPE_BRETON_PEI), MARITIMES), sources: [S.hcna1], desc: 'French after Utrecht, with the fortress of Louisbourg. Louisbourg fell in July 1758, and the British deported the Acadians.' });
  add({ id: 'gb-nova-scotia', name: 'Nova Scotia (British)', power: 'Britain', status: 'control', start: 1710.78, end: 1867.5, certainty: 'approximate', geom: poly(L.ACADIA_SETTLED), sources: [S.hcna1], desc: 'British from 1710/1713. The British deported the Acadians in 1755–1764 (Le Grand Dérangement).' });
  add({ id: 'gb-maritimes', name: 'British Maritime colonies (Nova Scotia, New Brunswick, PEI, Cape Breton)', power: 'Britain', status: 'claim', start: 1763.11, end: 1867.5, certainty: 'approximate', geom: MARITIMES, sources: [S.hcna1, S.ne],
    desc: 'All French Acadia was British after 1763. Prince Edward Island became a separate colony in 1769 and New Brunswick in 1784 (after the Loyalist influx). Provincial lines shown are modern. Much of the interior remained Mi\'kmaq and Wolastoqiyik land under the Peace and Friendship Treaties (1725–1779).' });
  add({ id: 'fr-louisiana-claim', name: 'Louisiane (French claim)', power: 'France', status: 'claim', start: 1682.27, end: 1762.87, certainty: 'uncertain', geom: union(LP, poly(L.EAST_LOUISIANA)), sources: [S.nb, 'Usner, Indians, Settlers, and Slaves in a Frontier Exchange Economy (1992)'],
    desc: 'La Salle claimed the whole Mississippi basin for Louis XIV at the river\'s mouth on 9 April 1682. The west-of-Mississippi part is shown with the Louisiana Purchase extent (Newberry). The east part is an approximation. Almost all of this land was Indigenous: Natchez, Choctaw, Chickasaw, Osage, Caddo, Quapaw, Illinois and others.' });
  add({ id: 'fr-louisiana-east', name: 'Louisiane east of the Mississippi (French claim)', power: 'France', status: 'claim', start: 1762.87, end: 1763.11, certainty: 'uncertain', geom: diff(poly(L.EAST_LOUISIANA), LP), sources: [], desc: 'Briefly the remaining French claim before the Treaty of Paris (10 Feb 1763) gave it to Britain.' });
  add({ id: 'fr-lower-louisiana', name: 'Louisiane — Gulf coast and lower Mississippi settlements', power: 'France', status: 'control', start: 1699.3, end: 1766.2, certainty: 'approximate', geom: poly(L.LOWER_LOUISIANA), sources: ['Usner (1992)'],
    desc: 'Biloxi (1699), Mobile (1702), Natchitoches (1714), Fort Rosalie at Natchez (1716) and New Orleans (1718). Spanish governor Ulloa arrived in March 1766.' });
  add({ id: 'fr-illinois', name: 'Illinois Country (Pays des Illinois)', power: 'France', status: 'control', start: 1699.4, end: 1765.8, certainty: 'approximate', geom: poly(L.ILLINOIS_COUNTRY), sources: ['Ekberg, French Roots in the Illinois Country (1998)'],
    desc: 'French villages of Cahokia (1699), Kaskaskia (1703), Fort de Chartres and Ste. Genevieve (c. 1750). The British occupied Fort de Chartres in Oct 1765.' });

  // ───────────────────────────── BRITAIN / CANADA ─────────────────────────────
  add({ id: 'gb-newfoundland', name: 'Newfoundland (English/British)', power: 'Britain', status: 'claim', start: 1583.6, end: 1949.25, certainty: 'documented', geom: NEWFOUNDLAND_IS, sources: [S.hcna1, S.ne],
    desc: 'Claimed for England by Humphrey Gilbert in 1583 after a century of multinational fisheries (John Cabot had landed in 1497). France held Plaisance until 1713. A dominion from 1907; joined Canada on 31 March 1949. The Beothuk people of the island were extinct by 1829.' });
  add({ id: 'gb-labrador', name: 'Labrador (British, attached to Newfoundland)', power: 'Britain', status: 'claim', start: 1763.11, end: 1949.25, certainty: 'approximate', geom: LABRADOR, sources: [S.hcna1, S.ne],
    desc: 'British from 1763. The boundary with Quebec/Canada was set by the Privy Council in 1927 (shown in its modern form). Inuit, Innu and NunatuKavut lands.' });
  add({ id: 'gb-ruperts-1', name: 'Rupert\'s Land (Hudson\'s Bay Company charter)', power: 'Britain', status: 'claim', start: 1670.34, end: 1818.8, certainty: 'approximate', geom: union(inter(RUP, land), poly(L.RED_RIVER_S49)), sources: [S.hcna1],
    desc: 'Charles II granted the HBC all lands draining into Hudson Bay (2 May 1670), though no European knew their extent. Shown here as the approximate drainage basin. In practice it was Cree, Anishinaabe, Dene, Inuit, Assiniboine and Métis country, with a few posts on the Bay. Until the 1818 Convention it included the Red River basin south of 49°N.' });
  add({ id: 'gb-ruperts-2', name: 'Rupert\'s Land (Hudson\'s Bay Company)', power: 'Britain', status: 'claim', start: 1818.8, end: 1870.54, certainty: 'approximate', geom: diff(inter(RUP, land), poly(L.RED_RIVER_S49)), sources: [S.hcna1],
    desc: 'After the 1818 Convention set the 49th parallel, the HBC surrendered Rupert\'s Land to Canada on 15 July 1870. The Métis Red River Resistance (1869–70) won the creation of Manitoba.' });
  add({ id: 'gb-proclamation-reserve-1', name: 'Indian Reserve of the Royal Proclamation (British claim)', power: 'Britain', status: 'claim', start: 1763.77, end: 1768.84, certainty: 'approximate', geom: RESERVE_1763, sources: [S.cappon, 'Royal Proclamation, 7 Oct 1763'],
    desc: 'Britain claimed the land between the Appalachians and the Mississippi after 1763 but "reserved" it to "the several Nations or Tribes of Indians". Colonists were barred from buying or settling it without Crown treaties. This was a sovereignty claim over land Indigenous nations controlled.' });
  add({ id: 'gb-proclamation-reserve-2', name: 'Indian Reserve (after Fort Stanwix and Lochaber)', power: 'Britain', status: 'claim', start: 1768.84, end: 1774.5, certainty: 'approximate', geom: diff(RESERVE_1763, LINE_1770), sources: [S.cappon], desc: 'The Treaty of Fort Stanwix (1768) moved the line west to the Ohio River, over Shawnee, Delaware and Cherokee objections.' });
  add({ id: 'gb-proclamation-reserve-3', name: 'Indian Reserve (south of the Ohio)', power: 'Britain', status: 'claim', start: 1774.5, end: 1783.67, certainty: 'approximate', geom: diff(diff(RESERVE_1763, LINE_1775), QUEBEC_ACT_OHIO), sources: [S.cappon], desc: 'South of the Ohio, Kentucky settlement began in 1774–75 despite Shawnee resistance (Dunmore\'s War 1774).' });
  add({ id: 'gb-quebec-1763', name: 'Province of Quebec (1763 boundary)', power: 'Britain', status: 'claim', start: 1763.77, end: 1774.5, certainty: 'approximate', geom: poly(L.QUEBEC_1763), sources: [S.hcna1, S.cappon], desc: 'Created by the Royal Proclamation as a quadrilateral around the St. Lawrence valley.' });
  add({ id: 'gb-quebec-1774', name: 'Province of Quebec (Quebec Act extension)', power: 'Britain', status: 'claim', start: 1774.5, end: 1783.67, certainty: 'approximate', geom: union(poly(L.QUEBEC_1763), QUEBEC_ACT_OHIO), sources: [S.hcna1, S.nb],
    desc: 'The Quebec Act (1774) annexed the Ohio–Great Lakes country to Quebec, one of the "Intolerable Acts" in colonial eyes. The Ohio country is shown with the geometry of the later Northwest Territory. It was Shawnee, Delaware, Wyandot, Miami, Potawatomi, Odawa and Ojibwe land.' });
  add({ id: 'gb-bwf', name: 'British West Florida', power: 'Britain', status: 'claim', start: 1763.11, end: 1781.36, certainty: 'approximate', geom: BWF_1764, sources: [S.usgs, S.paullin], desc: 'Created in 1763 and extended north to 32°28′N in 1764. Spain conquered it in 1779–1781 (Baton Rouge, Mobile, Pensacola).' });
  add({ id: 'gb-ef', name: 'British East Florida', power: 'Britain', status: 'claim', start: 1763.11, end: 1784.5, certainty: 'approximate', geom: EF, sources: [S.usgs, S.paullin], desc: 'British 1763–1783/84; a Loyalist refuge during the Revolution. Returned to Spain by the Peace of Paris.' });
  add({ id: 'gb-canadas', name: 'Upper & Lower Canada / Province of Canada', power: 'Britain', status: 'claim', start: 1783.67, end: 1867.5, certainty: 'approximate', geom: diff(ONQC, RUP), sources: [S.hcna1, S.ne],
    desc: 'The Province of Quebec, shrunk by the 1783 treaty, was split into Upper and Lower Canada in 1791 and reunited as the Province of Canada in 1841. Modern provincial outlines minus the approximate Hudson Bay drainage. Land west of the Loyalist settlements was acquired through the Upper Canada Treaties (1781–1862), not modeled here.' });
  add({ id: 'gb-nw-territory', name: 'North-Western Territory (British claim)', power: 'Britain', status: 'claim', start: 1793.5, end: 1870.54, certainty: 'uncertain', geom: NW_TERRITORIES, sources: [S.hcna1],
    desc: 'The Mackenzie and Athabasca country, reached by Alexander Mackenzie (1789, 1793). It came under HBC licence after the 1821 merger with the North West Company and passed to Canada in 1870. Dene, Cree and Inuit lands.' });
  add({ id: 'gb-new-caledonia', name: 'New Caledonia / Columbia (British, HBC)', power: 'Britain', status: 'claim', start: 1805.5, end: 1871.55, certainty: 'approximate', geom: NEW_CALEDONIA, sources: [S.hcna1, S.nb],
    desc: 'North West Company and then HBC fur-trade country west of the Rockies. The colonies of Vancouver Island (1849) and British Columbia (1858) merged in 1866 and joined Canada on 20 July 1871. South of 54°40′ this land was also part of the jointly occupied Oregon Country until 1846.' });
  add({ id: 'gb-oregon-joint', name: 'Oregon Country — British claim (joint occupation)', power: 'Britain', status: 'dispute', start: 1818.8, end: 1846.45, certainty: 'documented', geom: ORC, sources: [S.nb],
    desc: 'The Anglo-American Convention of 1818 left the Oregon Country "free and open" to both nations; the HBC dominated it from Fort Vancouver (1825). Britain sought the Columbia River as the boundary, and the US claimed up to 54°40′. Settled at 49°N by the Oregon Treaty (15 June 1846).' });
  add({ id: 'dispute-maine', name: 'Disputed Maine–New Brunswick boundary', power: 'Disputed', status: 'dispute', start: 1783.67, end: 1842.6, certainty: 'approximate', geom: poly(L.MAINE_DISPUTE), sources: [S.usgs],
    desc: 'The 1783 treaty\'s "highlands" could not be located on the ground. After the bloodless "Aroostook War" (1838–39), the Webster–Ashburton Treaty (9 Aug 1842) split the disputed area, giving the US about 7,000 of 12,000 sq mi.' });
  add({ id: 'dispute-sanjuan', name: 'San Juan Islands (disputed; joint military occupation)', power: 'Disputed', status: 'dispute', start: 1859.5, end: 1872.81, certainty: 'approximate', geom: poly(L.SAN_JUAN), sources: [S.usgs], desc: 'The "Pig War" standoff (1859) led to joint occupation. Arbitration by Kaiser Wilhelm I (21 Oct 1872) awarded the islands to the US.' });
  add({ id: 'ca-1867', name: 'Dominion of Canada', power: 'Canada', status: 'national', start: 1867.5, end: 1870.54, certainty: 'approximate', geom: union(diff(ONQC, RUP), diff(MARITIMES, prov("Prince Edward Island"))), sources: [S.hcna1, S.ne], desc: 'Confederation (1 July 1867): Ontario, Quebec, Nova Scotia and New Brunswick.' });
  add({ id: 'ca-1870', name: 'Dominion of Canada', power: 'Canada', status: 'national', start: 1870.54, end: 1871.55, certainty: 'approximate', geom: diff(diff(diff(CAN, BC), union(prov('Prince Edward Island'), NL)), CAN_ARCTIC), sources: [S.hcna1, S.ne], desc: 'With the acquisition of Rupert\'s Land and the North-Western Territory (15 July 1870); Manitoba became a province.' });
  add({ id: 'ca-1871', name: 'Dominion of Canada', power: 'Canada', status: 'national', start: 1871.55, end: 1873.5, certainty: 'approximate', geom: diff(diff(CAN, union(prov('Prince Edward Island'), NL)), CAN_ARCTIC), sources: [S.hcna1, S.ne], desc: 'British Columbia joined (20 July 1871).' });
  add({ id: 'ca-1873', name: 'Dominion of Canada', power: 'Canada', status: 'national', start: 1873.5, end: 1880.6, certainty: 'approximate', geom: diff(diff(CAN, NL), CAN_ARCTIC), sources: [S.hcna1, S.ne], desc: 'Prince Edward Island joined (1 July 1873).' });
  add({ id: 'ca-1880', name: 'Canada', power: 'Canada', status: 'national', start: 1880.6, end: 1949.25, certainty: 'approximate', geom: diff(CAN, NL), sources: [S.hcna1, S.ne], desc: 'Britain transferred the Arctic islands to Canada (1880). Yukon Territory 1898; Alberta & Saskatchewan 1905; provincial boundary extensions 1912 (internal boundaries not shown).' });
  add({ id: 'ca-1949', name: 'Canada', power: 'Canada', status: 'national', start: 1949.25, end: 2026.99, certainty: 'documented', geom: CAN, sources: [S.ne], desc: 'Newfoundland and Labrador joined on 31 March 1949. Nunavut, an Inuit-majority territory, was created in 1999. Internal boundaries are not shown.' });

  // ───────────────────────────── NETHERLANDS / SWEDEN ─────────────────────────────
  add({ id: 'nl-claim', name: 'New Netherland (Dutch claim)', power: 'Netherlands', status: 'claim', start: 1614.8, end: 1664.67, certainty: 'uncertain', geom: poly(L.NEW_NETHERLAND_CLAIM), sources: ['Jacobs, New Netherland: A Dutch Colony in Seventeenth-Century America (2005)'],
    desc: 'Claimed between the Delaware and the Connecticut rivers after Henry Hudson\'s 1609 voyage. The Dutch also had a post at present Hartford (1633–1654). This was Lenape, Munsee, Mohican and Haudenosaunee land.' });
  add({ id: 'nl-ctrl-1', name: 'New Netherland — Hudson Valley settlements', power: 'Netherlands', status: 'control', start: 1624.4, end: 1655.7, certainty: 'approximate', geom: poly(L.NEW_NETHERLAND_CTRL), sources: ['Jacobs (2005)'], desc: 'Fort Orange (1624) and New Amsterdam (1625/26) under the Dutch West India Company.' });
  add({ id: 'nl-ctrl-2', name: 'New Netherland — Hudson & Delaware', power: 'Netherlands', status: 'control', start: 1655.7, end: 1664.67, certainty: 'approximate', geom: union(poly(L.NEW_NETHERLAND_CTRL), poly(L.NEW_SWEDEN)), sources: ['Jacobs (2005)'], desc: 'After absorbing New Sweden (1655). Peter Stuyvesant surrendered New Amsterdam to the English on 8 Sept 1664.' });
  add({ id: 'nl-ctrl-3', name: 'New Netherland (Dutch reconquest)', power: 'Netherlands', status: 'control', start: 1673.6, end: 1674.87, certainty: 'approximate', geom: union(poly(L.NEW_NETHERLAND_CTRL), poly(L.NEW_SWEDEN)), sources: ['Jacobs (2005)'], desc: 'The Dutch retook New York (as "New Orange") in Aug 1673. Returned to England by the Treaty of Westminster (1674).' });
  add({ id: 'se-newsweden', name: 'New Sweden (Nya Sverige)', power: 'Sweden', status: 'control', start: 1638.24, end: 1655.7, certainty: 'approximate', geom: poly(L.NEW_SWEDEN), sources: ['Johnson, The Swedish Settlements on the Delaware (1911)'],
    desc: 'Fort Christina (Wilmington) was founded in March 1638, on land purchased from Lenape leaders. Swedish and Finnish settlers introduced the log cabin. The colony was taken by the Dutch in Sept 1655.' });

  // ───────────────────────────── RUSSIA ─────────────────────────────
  add({ id: 'ru-aleutians', name: 'Russian fur-trade frontier (Aleutians)', power: 'Russia', status: 'claim', start: 1745, end: 1784.6, certainty: 'uncertain', geom: inter(poly(L.ALEUTIANS), AK), sources: ['Black, Russians in Alaska 1732–1867 (2004)'],
    desc: 'Promyshlenniki (fur hunters) followed Bering\'s 1741 voyage into the Aleutians, coercing Unangax̂ (Aleut) hunters and devastating their communities.' });
  add({ id: 'ru-alaska', name: 'Russian America', power: 'Russia', status: 'claim', start: 1784.6, end: 1867.79, certainty: 'documented', geom: AK, sources: ['Black (2004)', S.nb],
    desc: 'The first permanent settlement was at Three Saints Bay, Kodiak (1784). The Russian-American Company was chartered in 1799, with its capital at Novo-Arkhangelsk (Sitka) from 1808. Shown with the boundaries fixed by the 1824–25 treaties with the US and Britain (Newberry geometry). Russian control was limited to coastal posts; the Tlingit retook Sitka in 1802. Sold to the US by treaty on 30 Mar 1867 and transferred on 18 Oct 1867.' });

  // ───────────────────────────── MEXICO / TEXAS ─────────────────────────────
  add({ id: 'mx-1821', name: 'Mexico (Mexican Empire, then Republic)', power: 'Mexico', status: 'national', start: 1821.65, end: 1836.17, certainty: 'documented', geom: union(MEX, SPAIN_NORTH), sources: [S.nb, S.ne],
    desc: 'Independence was achieved in Sept 1821. The northern boundary followed the Adams–Onís line. Alta California, Nuevo México and Coahuila y Tejas were sparsely settled, and Comanche, Apache and other nations controlled much of the north.' });
  add({ id: 'mx-1836', name: 'Mexico', power: 'Mexico', status: 'national', start: 1836.17, end: 1848.5, certainty: 'documented', geom: union(MEX, MXC, GADS, diff(TXR, TX_CORE)), sources: [S.nb, S.ne],
    desc: 'Mexico never recognized Texas independence. Texas claimed to the Rio Grande, but Mexico controlled Santa Fe and the Nueces–Rio Grande country. US forces occupied California and New Mexico from 1846.' });
  add({ id: 'mx-1848', name: 'Mexico', power: 'Mexico', status: 'national', start: 1848.5, end: 1854.47, certainty: 'documented', geom: union(MEX, GADS), sources: [S.nb, S.ne], desc: 'After the Treaty of Guadalupe Hidalgo (proclaimed 4 July 1848). The Mesilla Valley remained Mexican until the Gadsden Purchase.' });
  add({ id: 'mx-modern', name: 'Mexico', power: 'Mexico', status: 'national', start: 1854.47, end: 2026.99, certainty: 'documented', geom: MEX, sources: [S.ne], desc: 'Modern boundary since the Gadsden Purchase took effect (30 June 1854).' });
  add({ id: 'dispute-texas', name: 'Disputed: Texas claim vs. Mexican control', power: 'Disputed', status: 'dispute', start: 1836.17, end: 1848.5, certainty: 'approximate', geom: diff(TXR, TX_CORE), sources: [S.nb],
    desc: 'The Republic of Texas (and, after 1845, the US) claimed to the Rio Grande, including half of New Mexico. Mexico held that Texas ended at the Nueces. US troops in this strip triggered the Mexican–American War (April 1846).' });
  add({ id: 'tx-core', name: 'Republic of Texas — area of effective control', power: 'Texas', status: 'control', start: 1836.3, end: 1845.99, certainty: 'approximate', geom: TX_CORE, sources: ['Campbell, Gone to Texas (2003)'],
    desc: 'After San Jacinto (21 April 1836), Texas governed the settled east and center. The Texan Santa Fe Expedition (1841) to assert its claim over New Mexico failed. Much of the west was Comanche and Apache country.' });
  add({ id: 'us-occupation-1846', name: 'US military occupation (Mexican–American War)', power: 'US', status: 'control', start: 1846.55, end: 1848.5, certainty: 'approximate', geom: MXC, sources: [S.nb],
    desc: 'Kearny took Santa Fe (Aug 1846), and California was secured by Jan 1847 (Treaty of Cahuenga). Most of this land remained under Indigenous control: Apache, Navajo, Ute, Paiute, Shoshone and California peoples.' });

  // ───────────────────────────── HAWAI'I ─────────────────────────────
  add({ id: 'hi-kingdom-1', name: 'Kingdom of Hawaiʻi (Kamehameha I, without Kauaʻi)', power: 'Hawaii', status: 'national', start: 1795.35, end: 1810.3, certainty: 'documented', geom: diff(HI, poly(L.KAUAI)), sources: [S.nb], desc: 'Kamehameha I unified Hawaiʻi, Maui, Molokaʻi and Oʻahu after the Battle of Nuʻuanu (1795).' });
  add({ id: 'hi-kingdom-2', name: 'Kingdom of Hawaiʻi', power: 'Hawaii', status: 'national', start: 1810.3, end: 1893.04, certainty: 'documented', geom: HI, sources: [S.nb], desc: 'Kauaʻi and Niʻihau joined peacefully in 1810. Internationally recognized, with treaties with the US, Britain, France and others. Overthrown on 17 Jan 1893 by a committee of American businessmen backed by US Marines.' });
  add({ id: 'hi-provisional', name: 'Provisional Government of Hawaiʻi', power: 'Other', status: 'control', start: 1893.04, end: 1894.51, certainty: 'documented', geom: HI, sources: [S.nb], desc: 'President Cleveland\'s Blount Report condemned the overthrow; Queen Liliʻuokalani was not restored. (In 1993 the US formally apologized, Public Law 103-150.)' });
  add({ id: 'hi-republic', name: 'Republic of Hawaiʻi', power: 'Other', status: 'national', start: 1894.51, end: 1898.61, certainty: 'documented', geom: HI, sources: [S.nb], desc: 'Proclaimed 4 July 1894. The US annexed it by joint resolution (Newlands Resolution, July 1898), not by treaty: an annexation treaty failed in the Senate after the Kūʻē petitions.' });

  // ───────────────────────────── DENMARK / OTHERS ─────────────────────────────
  add({ id: 'dk-greenland', name: 'Greenland (Denmark–Norway, then Denmark)', power: 'Denmark', status: 'claim', start: 1721.4, end: 2026.99, certainty: 'documented', geom: country('Greenland'), sources: [S.ne], desc: 'Recolonized by Hans Egede in 1721. Home rule 1979; self-government 2009. Kalaallit (Greenlandic Inuit) homeland.' });
  add({ id: 'dk-vi', name: 'Danish West Indies', power: 'Denmark', status: 'control', start: 1672, end: 1917.25, certainty: 'documented', geom: country('United States Virgin Islands'), sources: [S.ne], desc: 'Sold to the US for $25 million (transfer 31 March 1917).' });
  add({ id: 'us-vi', name: 'US Virgin Islands (unincorporated territory)', power: 'US', status: 'us-territory', start: 1917.25, end: 2026.99, certainty: 'documented', geom: country('United States Virgin Islands'), sources: [S.ne], desc: 'Purchased from Denmark in 1917; US citizenship 1927.' });
  add({ id: 'us-pr', name: 'Puerto Rico (unincorporated US territory)', power: 'US', status: 'us-territory', start: 1898.95, end: 2026.99, certainty: 'documented', geom: country('Puerto Rico'), sources: [S.ne], desc: 'Ceded by Spain in 1898 (US troops had landed in July). US citizenship under the Jones Act (1917); Commonwealth (Estado Libre Asociado) since 1952. Not a state.' });
  add({ id: 'gb-bahamas', name: 'Bahamas (British)', power: 'Britain', status: 'control', start: 1648, end: 1973.52, certainty: 'documented', geom: country('The Bahamas'), sources: [S.ne], desc: 'Settled by the English (Eleutheran Adventurers) from 1648; a Crown colony from 1718. Independent on 10 July 1973. The Lucayan population had been destroyed by Spanish slaving by c. 1520.' });
  add({ id: 'bs-bahamas', name: 'The Bahamas', power: 'Other', status: 'national', start: 1973.52, end: 2026.99, certainty: 'documented', geom: country('The Bahamas'), sources: [S.ne], desc: 'Independent Commonwealth realm.' });
  add({ id: 'ru-modern', name: 'Russia (Chukotka)', power: 'Russia', status: 'national', start: 1700, end: 2026.99, certainty: 'documented', geom: country('Russia'), sources: [S.ne], desc: 'Russian territory across the Bering Strait, shown for context.' });

  return { features: F, extra: { RESERVE_1763, US1783, EAST_1763, LINE_1770, LINE_1775, TX_CORE } };
};
