/* Storytelling Atlas v1. The lessons are our editorial choices.
   The examples are illustrative and the links are inspiration, not evidence. */
(() => {
  'use strict';
  const sources = {
    nyt: {
      name: 'The New York Times',
      url: 'https://www.nytimes.com/interactive/2015/05/28/upshot/you-draw-it-how-family-income-affects-childrens-college-chances.html',
      lesson: 'Give readers a question to carry through the story. Reveal the answer one piece at a time.'
    },
    pudding: {
      name: 'The Pudding',
      url: 'https://pudding.cool/',
      lesson: 'Find a familiar object or action that lets readers experience an abstract idea for themselves.'
    },
    ft: {
      name: 'Financial Times Visual Vocabulary',
      url: 'https://ft-interactive.github.io/visual-vocabulary/',
      lesson: 'Name the comparison first. Choose a visual form that makes that particular difference easy to see.'
    },
    gapminder: {
      name: 'Gapminder',
      url: 'https://www.gapminder.org/tools/',
      lesson: 'Keep a group recognisable across time so readers can follow its path and question the average.'
    },
    mckinsey: {
      name: 'McKinsey',
      url: 'https://www.mckinsey.com/featured-insights',
      lesson: 'Give the decision a clear place in the argument. Show which evidence would change the recommendation.'
    },
    apple: {
      name: 'Apple Events',
      url: 'https://www.apple.com/apple-events/',
      lesson: 'Give one idea the whole stage. Pause before introducing the detail that changes its meaning.'
    },
    threeblue: {
      name: '3Blue1Brown',
      url: 'https://www.3blue1brown.com/',
      lesson: 'Let readers watch a calculation take shape. Connect each visible change to a term in the equation.'
    },
    owid: {
      name: 'Our World in Data',
      url: 'https://ourworldindata.org/',
      lesson: 'Keep definitions, sources and uncertainty within reach of every claim a reader might repeat.'
    }
  };

  const items = [];
  function add(id, name, family, source, when, how, avoid, example) {
    items.push({id, name, family, source, when, how, avoid, example});
  }

  add('reservoir', 'The leaking reservoir', 'Metaphor', 'threeblue',
    'A big inflow leaves the total almost unchanged.',
    'Mark the opening level. Pour in additions, drain departures and mark the closing level.',
    'Keep flows in the same time window. Account for adjustments such as reactivations.',
    'Start with 100,000 subscribers. Add 12,000 and lose 11,500 to finish just 500 ahead.');
  add('compound', 'Growth on growth', 'Metaphor', 'threeblue',
    'A small repeated gain looks too modest to matter.',
    'Grow two stacks side by side. Add a fixed amount to one and a share of the latest total to the other.',
    'Label the fixed rate as an assumption. Round only after the last step.',
    'An index of 100 growing 1% weekly reaches 167.77 in 52 weeks. Adding one point a week reaches 152.');
  add('bottleneck', 'The narrow gate', 'Metaphor', 'mckinsey',
    'A team wants to speed up one step in a longer process.',
    'Move equivalent units through successive gates and show where the queue grows.',
    'Check that every item passes through the same gates and that capacity uses a common period.',
    'If 70 cases arrive every hour and review clears 50, the queue grows by 20 an hour.');
  add('iceberg', 'Below the surface', 'Metaphor', 'pudding',
    'One visible cost hides several less obvious costs.',
    'Put the obvious item above water. Reveal each additional cost with a measurement or a question mark.',
    'Use a schematic outline when the hidden amount is unknown. A large submerged area can imply false precision.',
    'Show the refund first, then ask what return shipping, support time and restocking cost.');
  add('flywheel', 'The feedback loop', 'Metaphor', 'mckinsey',
    'A team expects an improvement to reinforce itself.',
    'Trace one circuit. Mark the delay, evidence and possible failure at each link.',
    'Use dashed arrows for hypotheses. A circular diagram alone cannot establish a reinforcing effect.',
    'Would more practice lead to higher confidence, then to more practice? Measure both links.');

  add('population', 'A crowd of 100', 'Human scale', 'gapminder',
    'A shift in who arrived changes the average.',
    'Give each figure a fixed share of the total. Regroup the crowd while keeping each segment rate visible.',
    'State the scale and rounding. Separate snapshots cannot tell you which individuals switched groups.',
    'Of 100 equal blocks of traffic, enterprise accounts for 20 in January and 10 in February.');
  add('journey', 'One person’s path', 'Human scale', 'nyt',
    'A process metric hides the experience behind it.',
    'Follow one clearly labelled case through the process. Return to the full group and show how common that path is.',
    'Use a consented, anonymised case or label it as fictional. Never invent a customer quote.',
    'Follow a fictional buyer through two failed payments. Then show the share of buyers who needed a retry.');
  add('unit', 'A familiar unit', 'Human scale', 'pudding',
    'A large quantity is hard to picture.',
    'Translate the total into things the audience can count and keep the original number alongside.',
    'Show the conversion factor. A theoretical equivalent may differ from usable capacity.',
    'A backlog of 2,400 five-minute calls represents 200 hours of talk time before breaks.');
  add('time', 'A day in minutes', 'Human scale', 'owid',
    'A small delay recurs across many people or tasks.',
    'Show one wait on a clock. Multiply it by the measured frequency and label the affected group.',
    'Separate cumulative person-time from elapsed time and from recoverable savings.',
    'A two-minute wait for each of 600 people adds up to 20 person-hours of waiting.');
  add('cohort', 'Same age, fair comparison', 'Human scale', 'gapminder',
    'Newer groups have had less time to reach a milestone.',
    'Line up each group at its start date. Advance by elapsed time and stop at the last complete interval.',
    'Leave future outcomes blank. Preserve each original group size and flag incomplete observation.',
    'Compare two groups at day 30. Wait until both reach day 90 before judging longer-term retention.');

  add('equation', 'A living equation', 'Diagram', 'threeblue',
    'The audience knows the result but struggles with the calculation.',
    'Write the identity, substitute one measured value at a time and show the units cancelling.',
    'An identity explains arithmetic. It gives no evidence about what caused an input to change.',
    '10,000 visits × 5% orders per visit × £40 per order gives £20,000 in sales.');
  add('driver-tree', 'A tree of drivers', 'Diagram', 'mckinsey',
    'Several teams share responsibility for a top-line number.',
    'Branch from the total to its components. Mark each split as a sum, product or ratio.',
    'Reconcile the leaves to the total. Overlapping branches will count the same contribution twice.',
    'Split bookings into new purchases and renewals. Then separate volume and price within each.');
  add('mechanism', 'Follow the process', 'Diagram', 'nyt',
    'Readers need to locate the step where outcomes diverge.',
    'Trace a single unit through the steps. Label exits, repeat visits and handoffs before adding counts.',
    'Separate unique people from repeated attempts. Show any steps where tracking is incomplete.',
    'A payment can fail, retry and succeed. Trace one order through all three events.');
  add('timeline', 'Events in context', 'Diagram', 'ft',
    'Several changes happened close to a turning point.',
    'Align dated events with the outcome on one time scale. Include enough history to see earlier shifts.',
    'Proximity in time alone cannot establish a cause. Mark uncertainty in event dates.',
    'Place a price change and a tracking outage beside the first week that orders dipped.');
  add('hypothesis', 'What would change our minds?', 'Diagram', 'owid',
    'Several explanations fit the same observation.',
    'Pair each possible explanation with a prediction and the evidence that could rule it out.',
    'Keep untested ideas visible as open questions. A missing measurement leaves the question open.',
    'If checkout broke, rates might fall within segments. If audience mix shifted, those rates could hold steady.');

  add('verdict', 'The decision frame', 'Editorial', 'mckinsey',
    'A meeting needs a concrete next step.',
    'Lead with the proposed action. Place its strongest evidence and the condition for reconsidering it beside it.',
    'Name who can act and distinguish a proposed decision from an approved one.',
    'Ask acquisition to check the traffic shift. Revisit checkout if a like-for-like decline appears.');
  add('reveal', 'The second sentence', 'Editorial', 'apple',
    'A second true fact changes how readers interpret the first.',
    'Let readers absorb the first finding. Reveal the second beside it and leave both in view.',
    'Keep essential context visible throughout. A headline should remain accurate if shared on its own.',
    'Overall conversion fell. Both segment rates stayed exactly the same.');
  add('contrast', 'Side by side', 'Editorial', 'ft',
    'Two alternatives look similar until compared directly.',
    'Align both views, lock the scale and highlight the single difference that matters.',
    'Match the population, units and time window or make the mismatch explicit.',
    'Place two branches with equal sales side by side. One serves twice as many customers.');
  add('evidence', 'Show the working', 'Editorial', 'owid',
    'A claim needs to survive a sceptical reader.',
    'Attach the source rows, definition, calculation and date to the claim. Keep the main caveat in the scene.',
    'Remove identifying details from shared files. A hidden panel still travels with the document.',
    'Let a reader verify that 5,300 conversions from 100,000 visits give 5.3%.');
  add('headline', 'One number on stage', 'Editorial', 'apple',
    'A single number should stay with the audience.',
    'Give it space. Add a plain-language unit, comparison period and baseline in the same view.',
    'A change in counts can reflect a change in exposure. Include the denominator where it matters.',
    '300 fewer conversions in February, with 100,000 visitors in each month.');
  add('annotation', 'A note at the turning point', 'Editorial', 'ft',
    'One unusual observation needs context.',
    'Place a short note next to the point and connect it to a dated source.',
    'Avoid covering nearby observations. Label suspected explanations as hypotheses.',
    'Mark the week a reporting rule changed and explain which orders were excluded.');

  add('freeze', 'Hold one thing still', 'Motion', 'threeblue',
    'Two inputs changed together and the audience needs to separate their effects.',
    'Pin one input to its baseline, move the other and show the result. Then release the first input.',
    'State which input moved first. The order can change how a joint effect is assigned.',
    'Hold segment rates at 8% and 5%. Moving enterprise share from 20% to 10% takes conversion from 5.6% to 5.3%.');
  add('trace', 'Leave a trail', 'Motion', 'gapminder',
    'The journey between two points matters as much as the endpoints.',
    'Track a group through successive dates and leave a faint trail of its earlier positions.',
    'Break the trail at missing intervals. Keep the scale fixed and provide a static path for reduced motion.',
    'Two regions finish at 90% occupancy. Trace the sharp midyear dip in one of them.');
  add('zoom', 'Step inside the total', 'Motion', 'pudding',
    'An aggregate hides a pocket of very different experience.',
    'Open one part of the whole. Keep a small overview visible and label the new denominator.',
    'Clearly signal any scale change. A magnified subset can look larger than its share.',
    'Zoom into cancelled orders, then separate cancellations before dispatch from those in transit.');
  add('reorder', 'Change the ranking', 'Motion', 'ft',
    'Two credible measures produce different leaders.',
    'Keep labels attached as the sort order changes. Show both values and mark ties.',
    'Explain the new measure. Moving down a list can happen even when performance improves.',
    'Rank stores first by total sales, then by sales per open day.');
  add('build', 'Assemble the whole', 'Motion', 'apple',
    'Each component adds something essential to a final result.',
    'Introduce each part in place, keep a running total and finish on a frame that stands alone.',
    'Show subtractions and any unexplained remainder. Avoid implying that display order equals chronology.',
    'Begin with gross sales, take out discounts and refunds, then reconcile to net sales.');

  add('predict', 'Make a prediction', 'Interaction', 'nyt',
    'An intuitive answer is worth testing against evidence.',
    'Offer a fair choice or a skip. Reveal the observed result and explain the gap without scoring the reader.',
    'Avoid leading language and spoilers. Give every option the same evidence before the reveal.',
    'Overall conversion fell. Which segment rate declined? Include both and neither among the choices.');
  add('slider', 'Move one assumption', 'Interaction', 'pudding',
    'Readers need to feel how sensitive a result is to one input.',
    'Start at the observed value. Label what stays fixed, update the result as the control moves and offer reset.',
    'Constrain the range to meaningful values. Distinguish the scenario from a forecast.',
    'Move enterprise traffic from 10% to 20% while both conversion rates stay fixed.');
  add('scenario', 'Two possible worlds', 'Interaction', 'threeblue',
    'A decision depends on the difference between two sets of assumptions.',
    'Start both paths at the same baseline. Change one assumption, then compare the results at the same horizon.',
    'Label both models and explain what they omit. A hypothetical difference alone cannot prove impact.',
    'Compare reinvesting each weekly gain with setting every gain aside for 52 weeks.');
  add('allocate', 'Spend the same budget', 'Interaction', 'pudding',
    'An audience must trade one priority for another.',
    'Give readers a fixed pot and show the remaining balance as they distribute it.',
    'Respect minimum commitments and capacity limits. State the assumptions behind any estimated return.',
    'Move ten of 100 staff hours from outreach to support. Show the coverage gained and lost.');
  add('challenge', 'Try to overturn it', 'Interaction', 'owid',
    'The conclusion may depend on a definition or exclusion.',
    'Offer a defensible alternative calculation. Keep the original visible and explain whether the decision changes.',
    'Name the alternatives before reviewing results. Show the full set of comparisons.',
    'Compare retention with and without trial accounts. Check whether the direction reverses.');
  add('replay', 'Replay the turning point', 'Interaction', 'gapminder',
    'An audience needs to inspect when two paths diverged.',
    'Let readers step through dated observations in either direction and pause at the first visible gap.',
    'Keep labels and time intervals consistent. Explain when intermediate frames are illustrative.',
    'Replay weekly stock levels at two depots to find the first week one ran out.');
  globalThis.Techniques = {sources, items};
})();
