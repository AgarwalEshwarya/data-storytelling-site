// Netflix Domestic DVD only. Values transcribed from the Item 7 tables below.
// Each row is [year, revenue, contribution profit, year-end paid memberships].
// Memberships exclude free trials. They measure subscriptions, not unique people.
// Contribution profit deducts segment cost of revenues and marketing from revenue.
// It excludes other corporate operating expenses and cannot measure closure savings.
globalThis.DVD = {
  rows: [
    [2012, 1136872, 538150, 8049],
    [2013,  910797, 438982, 6765],
    [2014,  765161, 368279, 5668],
    [2015,  645737, 321829, 4787],
    [2016,  542267, 279525, 4029],
    [2017,  450497, 247972, 3330],
    [2018,  365589, 212492, 2706]
  ],
  units: 'US DVD by mail. Annual revenue and segment contribution profit in USD thousands. Paid memberships in thousands at 31 December, excluding free trials.',
  sources: [
    {
      title: 'Netflix 2014 Form 10-K',
      url: 'https://www.sec.gov/Archives/edgar/data/1065280/000106528015000006/nflx201410k.htm',
      note: 'Item 7, Domestic DVD Segment. The two annual comparison tables cover 2012–2014. Use the paid members row.'
    },
    {
      title: 'Netflix 2015 Form 10-K',
      url: 'https://www.sec.gov/Archives/edgar/data/1065280/000106528016000047/nflx201510k.htm',
      note: 'Item 7, Domestic DVD Segment. Supplies 2015 and confirms the 2013 and 2014 comparisons across all three measures.'
    },
    {
      title: 'Netflix 2018 Form 10-K',
      url: 'https://www.sec.gov/Archives/edgar/data/1065280/000106528019000043/form10k_q418.htm',
      note: 'Item 7, Domestic DVD Segment. Covers 2016–2018. Segment contribution profit excludes other corporate expenses.'
    }
  ]
};
