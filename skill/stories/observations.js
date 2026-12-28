// Frozen, public-source observations. The Monza entries are derived summaries.
(()=>{
const pit={
 name:'Italian Grand Prix · Monza',title:'Were pit stops really faster?',metric:'Pit visit',unit:'seconds',
 lead:'The average visit to the pits took less time in 2025. Imagine you have one race left and a slow stop could cost you a podium. Would you trust the average?',
 choices:['Trust the average','Check the slower stops','Look at the worst stop'],
 links:[2024,2025].map((y,i)=>['Formula 1 · '+y+' pit stops','https://www.formula1.com/en/results/'+y+'/races/'+[1244,1268][i]+'/italy/pit-stop-summary']),
 note:'All listed pit visits at Monza. The Time column includes pit-lane transit and counts repeat visits separately. It cannot isolate tyre changes. The published lists have 30 and 19 observations. Only derived summaries are included here.',
 // Seconds. For each percentile, sort ascending and take the ceiling of n*p/100.
 groups:[
  {label:'2024',n:30,total:784.534,median:24.699,max:38.875,quantiles:[24.670,25.672,26.297,28.198,30.317,36.576,38.875]},
  {label:'2025',n:19,total:491.794,median:24.916,max:38.418,quantiles:[24.916,25.372,26.143,27.498,30.754,38.418,38.418]}
 ],percentiles:[50,75,80,85,90,95,99]
};
const bags={
 name:'SkyWest · US domestic baggage',title:'More bags went astray. Did service get worse?',metric:'Mishandled bags',unit:'bags loaded',
 lead:'In 2024, SkyWest reported 1,812 more mishandled bags than in 2023. You’re planning next year’s baggage operation. What gets your attention first?',
 choices:['The workload','The risk per bag','I need both'],
 links:[['US Department of Transportation · February 2025, p. 43','https://rosap.ntl.bts.gov/view/dot/82026/dot_82026_DS1.pdf#page=43']],
 note:'Air Travel Consumer Report, operating carriers, January–December. SkyWest Airlines only. Base means bags enplaned. A mishandled bag may be delayed, damaged, lost or pilfered. The rate describes bags, not unique travellers.',
 rows:[{period:'2023',count:139299,base:26128627},{period:'2024',count:141111,base:27967948}]
};
const sun={
 name:'Edinburgh · Gogarbank',title:'When should you book the festival?',metric:'Sunshine (hours)',unit:'Mean daily high (°C)',
 lead:'You’re choosing a month for an outdoor festival in Edinburgh. One organiser wants the most total sunshine. Another wants warm afternoons. Will the same month deliver both?',
 choices:['May','July','It depends on the priority'],
 links:[['Met Office · Edinburgh, Gogarbank station averages','https://www.metoffice.gov.uk/research/climate/maps-and-data/location-specific-long-term-averages/gcvwd8sjq']],
 note:'Met Office, 1991–2020 station averages. X is total bright sunshine hours in each calendar month. Y is the mean daily maximum temperature in °C. Month lengths vary. These are twelve seasonal averages, not independent years, day-level weather or a forecast.',
 rows:[['Jan',47.44,6.90],['Feb',77.52,7.51],['Mar',111.02,9.32],['Apr',147.74,12.01],['May',189.50,14.86],['Jun',159.35,17.46],['Jul',160.93,19.40],['Aug',145.68,19.17],['Sep',125.48,16.87],['Oct',94.12,13.17],['Nov',66.90,9.54],['Dec',37.75,7.02]].map(([period,x,y])=>({period,x,y}))
};
globalThis.Observations={pit,bags,sun};
if(globalThis.Flight)Observations.flight={
 name:'US domestic flights · 2023–24',title:'Who gets the credit for fewer mishandled bags?',
 metric:'Mishandled bags',unit:'bags loaded',
 lead:'More bags flew in 2024. Fewer were mishandled. You have one slide for the morning meeting. What should the team hear first?',
 choices:['Plan staffing','Review service quality','Explain the change'],
 rows:Flight.rows,note:Flight.note,links:[[Flight.source,Flight.url]]
};
})();
