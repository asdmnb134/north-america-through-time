// Approximate extent of colonial settlement / land acquired from Indigenous nations
// on the Atlantic seaboard BEFORE federal treaty-making (Royce data begins 1784).
//
// These are DOCUMENTED APPROXIMATIONS, generalized from the "settled area" plates in:
//   - C. O. Paullin & J. K. Wright, Atlas of the Historical Geography of the United States (1932), pls. 76-80
//   - L. Cappon (ed.), Atlas of Early American History: The Revolutionary Era 1760-1790 (1976)
//   - Royal Proclamation of 1763; Treaties of Fort Stanwix (1768), Hard Labor (1768), Lochaber (1770),
//     Sycamore Shoals (1775), Augusta (1773)
// Each snapshot holds from its year until the next snapshot. Polygons are clipped to land at build time,
// so ocean-side vertices are intentionally generous. Coordinates are [lon, lat].
//
// The 1790 and 1800 snapshots stand in for state-level (not federal) land acquisitions in New York and
// New England (e.g. NY-Haudenosaunee treaties 1785-1789, Phelps-Gorham 1788, Big Tree 1797,
// Massachusetts-Penobscot/Passamaquoddy 1794-1796) that are NOT in Royce's federal schedule.

const VA_1607 = [[-77.05,37.40],[-76.75,37.45],[-76.45,37.25],[-76.25,36.95],[-76.75,37.05],[-77.05,37.2]];

module.exports = [
  { year: 1607.37, note: 'Jamestown and the lower James River only.', polys: [VA_1607] },
  { year: 1620, note: 'James River settlements to the falls; Plymouth.', polys: [
    [[-77.5,37.6],[-77.1,37.62],[-76.6,37.35],[-75.9,37.2],[-75.95,36.8],[-76.5,36.85],[-77.3,37.15]],
    [[-70.85,42.1],[-70.5,42.05],[-70.45,41.85],[-70.75,41.8]] ] },
  { year: 1630, note: 'Virginia tidewater; Plymouth, Massachusetts Bay, Piscataqua; Dutch posts at Manhattan and Fort Orange.', polys: [
    [[-77.5,37.65],[-76.9,37.75],[-76.3,37.55],[-75.6,37.95],[-75.6,37.0],[-76.0,36.8],[-76.6,36.85],[-77.35,37.1]],
    [[-71.2,42.7],[-70.6,43.3],[-70.4,43.0],[-70.7,42.55],[-70.9,42.25],[-70.4,41.75],[-70.9,41.8],[-71.2,42.2]],
    [[-74.05,40.68],[-73.9,40.68],[-73.92,40.88],[-74.02,40.85]],
    [[-73.85,42.75],[-73.65,42.75],[-73.7,42.55],[-73.85,42.55]] ] },
  { year: 1650, note: 'Chesapeake tidewater to the fall line; southern New England coast and Connecticut valley; Hudson corridor; lower Delaware.', polys: [
    [[-77.5,37.55],[-77.45,38.2],[-77.05,38.6],[-76.4,38.1],[-75.5,38.0],[-75.5,37.1],[-76.0,36.6],[-76.9,36.7],[-77.4,37.0]],
    [[-77.0,38.5],[-76.4,39.05],[-76.1,38.9],[-76.3,38.0],[-76.7,38.1]],
    [[-71.6,42.75],[-70.9,43.15],[-70.5,43.1],[-70.7,42.6],[-69.9,42.0],[-69.9,41.5],[-70.6,41.4],[-71.1,41.4],[-71.5,41.3],[-72.3,41.2],[-73.0,41.1],[-73.7,40.9],[-73.6,41.2],[-72.9,41.45],[-72.75,41.95],[-72.65,42.15],[-72.45,42.15],[-72.5,41.75],[-72.0,41.55],[-71.7,41.75],[-71.5,42.3]],
    [[-74.1,40.55],[-73.6,40.55],[-73.5,40.85],[-73.85,41.0],[-73.85,42.0],[-73.65,42.8],[-73.85,42.85],[-74.05,42.0],[-74.05,41.2],[-74.2,40.85]],
    [[-75.8,39.8],[-75.1,40.1],[-75.35,39.35],[-75.55,39.4]] ] },
  { year: 1675, note: 'Chesapeake both shores; Albemarle (NC); Charles Town (SC); New England interior towns to the Connecticut valley; Hudson, Long Island, East Jersey, Delaware valley.', polys: [
    [[-77.6,37.4],[-77.55,38.4],[-77.1,38.85],[-76.6,39.5],[-75.8,39.65],[-75.6,38.9],[-75.1,38.3],[-75.3,37.5],[-75.6,37.0],[-76.0,36.5],[-77.0,36.5],[-77.4,36.9]],
    [[-77.0,36.55],[-75.9,36.55],[-75.9,36.0],[-76.8,35.95]],
    [[-80.25,33.05],[-79.7,33.0],[-79.8,32.65],[-80.3,32.7]],
    [[-72.75,42.8],[-71.6,43.0],[-70.9,43.4],[-70.0,43.9],[-69.7,43.75],[-70.6,43.0],[-70.8,42.6],[-69.9,42.0],[-69.9,41.5],[-70.6,41.3],[-71.9,41.25],[-73.0,41.05],[-73.7,40.85],[-73.55,41.3],[-73.0,41.6],[-72.85,42.2],[-72.65,42.75]],
    [[-74.7,40.3],[-74.0,40.4],[-72.3,40.85],[-72.0,41.1],[-73.4,41.05],[-73.85,41.2],[-73.75,42.0],[-73.6,42.85],[-74.0,42.95],[-74.15,42.0],[-74.3,41.2],[-74.6,40.9]],
    [[-75.9,40.15],[-75.0,40.3],[-74.9,40.0],[-75.4,39.3],[-75.6,39.45]] ] },
  { year: 1700, note: 'Tidewater and lower piedmont Virginia/Maryland; Albemarle and Pamlico; South Carolina lowcountry; Pennsylvania (Philadelphia region); New Jersey; Hudson; New England coast and interior.', polys: [
    [[-77.9,37.2],[-77.7,38.4],[-77.25,38.95],[-76.7,39.6],[-75.9,39.75],[-75.6,38.9],[-75.05,38.4],[-75.25,37.5],[-75.6,36.8],[-76.0,35.4],[-77.1,35.3],[-77.2,36.0],[-77.7,36.6]],
    [[-80.6,33.4],[-79.5,33.4],[-79.4,32.9],[-80.0,32.4],[-80.8,32.6]],
    [[-76.1,40.3],[-75.4,40.55],[-74.9,40.45],[-74.4,40.9],[-74.3,41.25],[-74.1,42.0],[-74.1,43.0],[-73.5,42.95],[-73.75,42.0],[-73.6,41.3],[-72.95,41.7],[-72.9,42.3],[-72.55,42.85],[-71.6,43.05],[-70.9,43.5],[-70.2,43.75],[-69.9,43.6],[-70.6,42.9],[-70.8,42.55],[-69.9,42.0],[-69.9,41.5],[-71.0,41.2],[-72.0,40.95],[-73.9,40.45],[-74.0,39.7],[-74.9,38.9],[-75.6,39.3],[-75.85,39.75]] ] },
  { year: 1725, note: 'Settlement to the piedmont; Cape Fear; Port Royal (SC); Lancaster County (PA); upper Hudson; central New England.', polys: [
    [[-78.3,36.9],[-78.1,38.3],[-77.6,39.0],[-77.0,39.65],[-76.4,40.15],[-75.5,40.7],[-74.8,41.1],[-74.4,41.6],[-74.2,42.2],[-74.2,43.05],[-73.5,43.05],[-73.3,42.3],[-72.9,42.5],[-72.5,42.95],[-71.6,43.2],[-70.8,43.7],[-70.0,44.0],[-69.6,43.8],[-70.6,42.9],[-70.8,42.55],[-69.9,42.0],[-69.9,41.5],[-71.0,41.2],[-72.0,40.95],[-73.9,40.45],[-74.0,39.7],[-74.9,38.9],[-75.05,38.3],[-75.3,37.4],[-75.6,36.6],[-76.0,35.2],[-77.6,34.0],[-78.3,33.85],[-78.4,34.6],[-77.6,35.4],[-77.9,36.2]],
    [[-81.0,33.6],[-79.2,33.9],[-79.2,33.1],[-80.5,32.1],[-81.0,32.3]] ] },
  { year: 1750, note: 'Virginia piedmont and Shenandoah Valley; Pennsylvania to the Susquehanna and Cumberland Valley; Carolina piedmont; Georgia coast (Savannah, 1733); Mohawk Valley; much of southern New England.', polys: [
    [[-79.2,36.5],[-79.0,37.6],[-78.9,38.6],[-78.4,39.3],[-77.8,39.9],[-77.4,40.5],[-76.4,40.9],[-75.4,41.2],[-74.7,41.6],[-74.5,42.3],[-74.7,42.95],[-73.6,43.2],[-73.25,42.95],[-72.5,43.15],[-71.7,43.45],[-70.8,43.9],[-69.8,44.1],[-69.4,43.9],[-70.6,42.9],[-70.8,42.55],[-69.9,42.0],[-69.9,41.5],[-71.0,41.2],[-72.0,40.95],[-73.9,40.45],[-74.0,39.7],[-74.9,38.9],[-75.05,38.3],[-75.3,37.4],[-75.6,36.6],[-76.0,35.2],[-77.6,34.0],[-78.6,33.75],[-79.2,33.1],[-80.5,32.1],[-81.0,31.4],[-81.5,31.0],[-81.8,31.7],[-81.6,32.4],[-81.9,33.0],[-81.4,33.7],[-80.6,34.3],[-80.2,35.3],[-79.6,35.7]] ] },
  { year: 1763.77, note: 'Royal Proclamation of 7 Oct 1763: the Appalachian line closes land west of it to colonial settlement and purchase.', polys: 'EAST_1763' },
  { year: 1768.84, note: 'Treaty of Fort Stanwix (5 Nov 1768) with the Haudenosaunee and Hard Labor (Oct 1768) / Lochaber (Oct 1770) with the Cherokee move the boundary west to the Ohio River.', polys: 'LINE_1770' },
  { year: 1775.2, note: 'Sycamore Shoals (Transylvania purchase, Mar 1775) and the 1773 Treaty of Augusta "New Purchase"; settlement in Kentucky begins.', polys: 'LINE_1775' },
  { year: 1790, note: 'New York state treaties with the Oneida, Onondaga and Cayuga (1785-1789) and the Phelps-Gorham purchase (1788); Vermont and New Hampshire interiors. (State, not federal, acquisitions: not in Royce.)', polys: 'LINE_1790' },
  { year: 1800, note: 'Treaty of Big Tree (1797) west of the Genesee; Massachusetts treaties with the Penobscot and Passamaquoddy (1794-1796). Small reservations remained and are not shown here.', polys: 'LINE_1800' },
];
