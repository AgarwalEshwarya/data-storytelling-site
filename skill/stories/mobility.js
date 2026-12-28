// The 2024 baggage table order on page 43 keeps carrier labels aligned with Flight.
// The values here use the wheelchair and scooter operating-carrier table on page 48.
(() => {
  'use strict';
  globalThis.Mobility = {
    rows: [
      {period:'2023',segment:'Allegiant',count:82,base:21926},
      {period:'2023',segment:'JetBlue',count:482,base:29965},
      {period:'2023',segment:'Endeavor',count:75,base:12802},
      {period:'2023',segment:'Frontier',count:528,base:28125},
      {period:'2023',segment:'Hawaiian',count:148,base:12270},
      {period:'2023',segment:'Southwest',count:3460,base:212721},
      {period:'2023',segment:'Spirit',count:617,base:11529},
      {period:'2023',segment:'Delta',count:1117,base:156533},
      {period:'2023',segment:'SkyWest',count:346,base:38714},
      {period:'2023',segment:'Republic',count:149,base:12902},
      {period:'2023',segment:'Alaska',count:485,base:27506},
      {period:'2023',segment:'United',count:1447,base:120807},
      {period:'2023',segment:'PSA',count:168,base:7955},
      {period:'2023',segment:'Envoy',count:170,base:11019},
      {period:'2023',segment:'American',count:2015,base:112402},
      {period:'2024',segment:'Allegiant',count:207,base:27575},
      {period:'2024',segment:'JetBlue',count:464,base:29147},
      {period:'2024',segment:'Endeavor',count:70,base:11256},
      {period:'2024',segment:'Frontier',count:535,base:30448},
      {period:'2024',segment:'Hawaiian',count:156,base:14997},
      {period:'2024',segment:'Southwest',count:3744,base:260565},
      {period:'2024',segment:'Spirit',count:576,base:27779},
      {period:'2024',segment:'Delta',count:815,base:126023},
      {period:'2024',segment:'SkyWest',count:337,base:39317},
      {period:'2024',segment:'Republic',count:150,base:13250},
      {period:'2024',segment:'Alaska',count:454,base:30583},
      {period:'2024',segment:'United',count:1251,base:122924},
      {period:'2024',segment:'PSA',count:186,base:10176},
      {period:'2024',segment:'Envoy',count:166,base:15157},
      {period:'2024',segment:'American',count:2030,base:119224}
    ],
    source: 'U.S. DOT · Air Travel Consumer Report, February 2025 · Wheelchairs and scooters by operating carrier, p. 48 · Definitions, pp. 39 and 44',
    url: 'https://rosap.ntl.bts.gov/view/dot/82026/dot_82026_DS1.pdf#page=48',
    note: 'January through December for the same 15 reporting U.S. operating carriers, including voluntary reporter Endeavor. Each rate divides reported mishandled wheelchairs and scooters by those enplaned in aircraft cargo compartments on reportable domestic flights. The unit is a device enplanement. Overall baggage counts already include these devices. Adding the two series would double-count them. Rates use exact counts before rounding.'
  };
})();
