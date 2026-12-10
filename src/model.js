/* MAP Journey Designer · the shared frame (Part A) and the three journey outcomes (Parts B to D).
   Every step card follows A1. Owners are RACI proposals for the room to confirm. */
'use strict';

/* A2. Teams. Decides = A, Does the work = R, Has a say = C. I is not shown on step cards. */
const ROLE_TEAMS = ['Audience pod', 'Content teams', 'Marketing Ops', 'TMT / MarTech', 'Marketing leadership', 'Marketing Enablement', 'Sales', 'I&A', 'EDO', 'Compliance & Legal', 'AI agents'];
const TEAM_GROUP = {'Audience pod':'Marketing', 'Content teams':'Marketing', 'Marketing Ops':'Marketing', 'TMT / MarTech':'Marketing', 'Marketing leadership':'Marketing'};
const TEAM_NOTE = {
  'Marketing Enablement':'Platform product teams. Accountable for capabilities, platforms and the data in them. Never accountable for a journey.',
  'I&A':'Insights and analytics', 'EDO':'Enterprise data', 'AI agents':'Assistive only. A person approves.'
};
const DECIDES_OPEN = 'Open';

/* A1. Stages */
const STAGE_LIST = [
  {n:0, ph:'setup', t:'Set it up', sub:'Once per journey', c:'#5B6472'},
  {n:1, ph:'run', t:'Identify and segment', sub:'Who matters, and why', c:'#0B2E59'},
  {n:2, ph:'run', t:'Qualify and classify', sub:'Intent and the right journey', c:'#0A63B0'},
  {n:3, ph:'run', t:'Activate and execute', sub:'Launch the journey', c:'#0F7D8C'},
  {n:4, ph:'run', t:'Engage and deepen', sub:'Personalize, hand off to Sales', c:'#0D7F6B'},
  {n:5, ph:'run', t:'Measure and learn', sub:'Feed outcomes back', c:'#6D1F5F'}
];
/* A4. What each run stage covers, and the RACI 2 rows in it */
const RUN_STAGE = {
  1:{covers:'Find people from signals, keep audiences true, watch data health', rows:['r2-1','r2-2'], dec:'Marketing Enablement (1) · Audience pod (2)', does:'Marketing Ops · TMT / MarTech · AI agents'},
  2:{covers:'Score intent, route to the right journey, apply rules on every send', rows:['r2-3','r2-4'], dec:'Audience pod (3, 4)', does:'Marketing Ops · TMT / MarTech · Marketing Enablement · AI agents'},
  3:{covers:'Send the right content in the right channel, refresh and test', rows:['r2-5','r2-6'], dec:'Audience pod (5) · Compliance & Legal (6)', does:'Content teams · TMT / MarTech · Marketing Ops · AI agents'},
  4:{covers:'Adjust to behavior, alert Sales at threshold, get results back', rows:['r2-7'], dec:'Sales (7)', does:'AI agents'},
  5:{covers:'Read the scorecard, reuse, scale, merge or retire, review AI agents', rows:['r2-8','r2-9','r2-10','r2-11'], dec:'Audience pod (8, 9, 10) · Marketing leadership (11)', does:'TMT / MarTech (9, 11) · Marketing Enablement (11) · AI agents'}
};
const ALL_STAGES_ROW = {rows:['r2-12'], covers:'Settle disputes and exceptions, add a rule if needed', dec:'Marketing leadership', does:'Audience pod · Marketing Ops'};
const RUN_LOOP = ['People enter when they act or qualify', 'Results are measured as they happen', 'The team tunes message, timing or audience', 'Back to the start'];

/* A6. Journey types */
const JTYPES = {
  pull:{n:'Pull', sub:'behavioral', d:'The person acted (registered, subscribed, attended)', intent:'Fulfil and welcome. Always runs.', rules:'Consent and preferences', brief:'Light, set once'},
  push:{n:'Push', sub:'nurturing', d:'We found the person through data and placed them in a journey', intent:'Build interest over time', rules:'Frequency, priority, suppression', brief:'Full and joint'},
  indiv:{n:'Individualized', sub:'future', d:'The decision engine picks the next best touch for one person', intent:'One-to-one relevance', rules:'Consent, data use, human review', brief:'Full on rules, light on content'}
};

/* A5. Journey outcomes library */
const OUTCOME_LIB = {
  'Digital engagement':['registration', 'unknown to known (identity)', 'subscription', 'first-time engagement', 're-engagement (retargeting, lapsed)', 'cross-sell and upsell (next best action)', 'new profile orientation', 'new sales onboarding', 'product retention', 'client onboarding', 'plan growth'],
  'Sales / specialist engagement':['connect to sales (call, meeting)', 'post-meeting engagement', 'opportunity management', 'consultation', 'request for information (RFI)', 'engagement up to finals presentation'],
  'Events (includes webinars)':['pre-event promotion and activity', 'event registration', 'event attendance', 'post-event follow-up'],
  'Service':['call center volume', 'plan servicing', 'participant education', 'plan sponsor education', 'advisor education']
};
/* A7. Measures library */
const MEASURE_LIB = {
  'Reach and acquisition':['addressable reach', 'known share of audience', 'entry volume', 'unknown-to-known rate'],
  'Engagement':['stage progression and time to stage', 'drop-off', 'engagement depth'],
  'Conversion':['qualified leads accepted by Sales', 'Sales hand-off rate', 'meetings booked', 'Sales follow-up time', 'flows and sales influenced', 'activation'],
  'Retention and growth':['client retention', 'assets retained'],
  'Operating efficiency':['launch and change lead time', 'compliance cycle time'],
  'Delivery (pull journeys)':['deliverability', 'time to fulfil', 'completion', 'error and failure rates']
};

/* A3. Phase 1: four set-up steps, with the RACI 1 rows inside each */
const SETUP4 = [
  {id:'S1', t:'Agree one brief together', rows:['r1-1','r1-2','r1-3','r1-15','r1-16'],
   dec:'Audience pod', does:['Content teams','Marketing Ops','I&A','Sales','TMT / MarTech','Marketing Enablement','AI agents'], say:['Marketing leadership','Marketing Enablement','Sales','I&A','EDO','Compliance & Legal'],
   rowDec:'Audience pod (all rows)', rowDoes:'Content teams (1, 3) · Marketing Ops (3) · I&A (2, 16) · Sales (15) · TMT / MarTech (16) · Marketing Enablement (16) · AI agents (2, 3)'},
  {id:'S2', t:'Set it up in the tools', rows:['r1-4','r1-7','r1-8','r1-9','r1-10','r1-12','r1-13'],
   dec:'Audience pod', does:['Marketing Ops','Marketing Enablement','TMT / MarTech','Content teams','AI agents'], say:['Content teams','Marketing Ops','TMT / MarTech','Sales','I&A','Compliance & Legal'],
   rowDec:'Audience pod (4, 7, 8, 10, 12, 13) · Content teams (9)', rowDoes:'Marketing Ops (4, 7) · Marketing Enablement (7, 8, 13) · TMT / MarTech (12, 13) · Content teams (9) · AI agents (4, 9, 10, 13)'},
  {id:'S3', t:'Governance check', rows:['r1-5','r1-6','r1-11','r1-14','r1-17'],
   dec:'Audience pod', does:['TMT / MarTech','Marketing Enablement','I&A','Marketing Ops','Audience pod','AI agents'], say:['EDO','Compliance & Legal','Sales','I&A'],
   rowDec:'Audience pod (5, 14) · Marketing leadership (6, 17) · Compliance & Legal (11)', rowDoes:'TMT / MarTech (5, 6, 14, 17) · Marketing Enablement (5, 6) · I&A (5) · Marketing Ops (6, 11) · Audience pod (17) · AI agents (11, 14)',
   note:'Row 6 (global rules) is set once for the platform, not per journey. Here the governance check confirms the journey follows them.'},
  {id:'S4', t:'Go live', rows:['r1-18'],
   dec:'Audience pod', does:['Marketing Ops','TMT / MarTech'], say:['Content teams','Marketing Enablement','Compliance & Legal'],
   rowDec:'Audience pod', rowDoes:'Marketing Ops · TMT / MarTech'}
];
const SETUP_RULE = 'Rule of thumb: pull (behavioral) journeys need less rigor than push (nurture) journeys. Marketing Enablement supports complex journeys that cut across audiences, and net-new journeys outside established platform patterns.';

/* A step, compactly: [id, stage, title, type, person, work, signal in, output, channels, decides, does, has a say, raci, ai, measure category, metric, outcome tag, branch] */
function mkStep(a){ const [id, st, t, ty, person, work, sin, out, ch, dec, does, say, raci, ai, mc, mm, tag, br] = a;
  return {id, ph: st ? 'run' : 'setup', st, t, ty, person: person || '', work: work || '', sin: sin || '', out: out || '', ch: ch || '', dec, does: does || [], say: say || [], raci: raci || [], ai: ai || '', mc: mc || '', mm: mm || '', tag: tag || '', br: br || ''}; }

/* Parts B to D */
const JSPEC = {
  u2k: {
    type:'Pull, then push', typeD:'The person engages and registers (pull), then we nurture (push).',
    audience:'Advisors, known and unknown',
    purpose:'Turn anonymous visitors into known, consented contacts, then nurture them until they are ready for Sales.',
    tags:['Digital engagement: unknown to known, registration, first-time engagement, new profile orientation', 'Sales / specialist engagement: connect to sales'],
    start:'An anonymous visitor engages with topic content from paid media, search or social.',
    exits:['Sales accepts the lead', 'The person unsubscribes or withdraws consent', 'No engagement for an agreed period (e.g., 60 days)', 'The person moves to a higher-priority journey'],
    channels:'Paid media, search, social, website, gated content, email, retargeting, sales alert',
    example:'A product or market theme (e.g., ETFs, to be decided)',
    settle:[
      ['Outcome', 'What "known" means (email and consent, or a matched identity). Success = unknown-to-known rate, engaged known contacts, Sales-accepted leads.'],
      ['Audience and triggers', 'What counts as an engaged unknown visitor (e.g., two topic visits in a week). Entry, exit and the hand-over from the pull part to the push part.'],
      ['Content and channels', 'The value exchange that earns registration (gated guide, tool, subscription). The nurture sequence on the topic.'],
      ['Rules and partners', 'How light the gate is. Consent captured at registration. Contact limits during nurture. The engagement level that triggers a Sales alert. Suppression once Sales is engaged.'],
      ['Approvals and AI', 'Compliance review of gated and nurture content. AI suggests who to target and drafts versions. A person approves.']],
    hardest:['r1-2','r1-5','r1-15'], openQ:'Who owns people who stay unknown?',
    setup:{
      S1:'The audience pod, content teams (topic content), I&A (what counts as engaged) and Sales (what a sales-ready lead looks like) agree the brief.',
      S2:'The anonymous tracking and the identity match at registration. The registration form and consent capture. The nurture flow with a Yes/No branch at registration. The Sales alert.',
      S3:'Consent at registration is confirmed (confirm with Legal/Compliance). Gated content and disclosures are approved. Test that unknown → known merges correctly and that suppression works once Sales is engaged.',
      S4:'The audience pod approves.'},
    steps:[
      ['1.1', 1, 'Attract', 'push', 'Sees an ad, search result or social post on a topic and clicks through', 'Run paid and organic promotion to topic content', 'Campaign live', 'Visits to topic content', 'Paid media, search, social', 'Audience pod', ['Content teams','TMT / MarTech'], ['Marketing Ops','I&A'], ['r1-12','r2-2'], 'Suggests lookalike audiences and placements', 'Reach and acquisition', 'addressable reach, entry volume', 'Digital engagement: first-time engagement'],
      ['1.2', 1, 'Recognize', 'push', 'Returns to read more on the same topic', 'Track repeat visits and topic interest on an anonymous profile', 'Repeat visit', 'Anonymous profile with interest score', 'Website', 'Audience pod', ['TMT / MarTech','Marketing Enablement'], ['I&A','EDO'], ['r2-1','r2-2'], 'Groups visitors by interest', 'Reach and acquisition', 'identified anonymous visitors', 'Digital engagement: unknown to known (identity)'],
      ['2.1', 2, 'Offer value', 'pull', 'Is offered something useful (guide, tool, subscription) in exchange for details', 'Show the offer to visitors past the interest threshold', 'Interest score reaches threshold', 'Offer shown', 'Website, landing page', 'Audience pod', ['Marketing Ops','TMT / MarTech'], ['Content teams'], ['r2-3','r2-4'], 'Picks which offer to show', 'Engagement', 'offer view to form start', 'Digital engagement: registration'],
      ['2.2', 2, 'Become known', 'pull', 'Registers or subscribes and gives consent', 'Capture details and consent, match to an existing profile if one exists', 'Form submitted', 'Known, consented profile', 'Website, email confirmation', 'Audience pod', ['TMT / MarTech','Marketing Enablement'], ['EDO','Compliance & Legal'], ['r2-1','r2-3'], 'None on consent. Flags likely duplicates for review', 'Reach and acquisition', 'unknown-to-known rate', 'Digital engagement: unknown to known (identity), registration', 'Registered? Yes → 3.1 Welcome. No → retargeting for an agreed period, then exit.'],
      ['3.1', 3, 'Welcome', 'pull', 'Gets what was promised and sets preferences', 'Send confirmation and the promised content, invite preference setting', 'Registration', 'Welcome delivered, preferences set', 'Email, website', 'Audience pod', ['Marketing Ops','Content teams'], ['Compliance & Legal'], ['r2-5','r2-6'], 'Drafts the welcome message for review', 'Delivery (pull journeys)', 'time to fulfil; first open (Engagement)', 'Digital engagement: new profile orientation'],
      ['3.2', 3, 'Nurture', 'push', 'Receives a short series on the topic, adjusted to what they read', 'Run the nurture with contact limits, refresh and test content', 'Welcome complete', 'Engagement over time', 'Email, website, retargeting', 'Audience pod', ['Content teams','TMT / MarTech'], ['Marketing Ops','Compliance & Legal'], ['r2-3','r2-5'], 'Drafts versions by segment, suggests send times', 'Engagement', 'stage progression, drop-off', 'Digital engagement: first-time engagement, re-engagement'],
      ['4.1', 4, 'Qualify for Sales', 'push', 'Keeps engaging, perhaps asks for more detail', 'Score engagement against the agreed sales-ready level', 'Engagement score rises', 'Sales-ready flag', 'Scoring in the platform', DECIDES_OPEN, ['I&A','TMT / MarTech'], ['Sales'], ['r1-15','r2-4'], 'Scores readiness and explains why', 'Conversion', 'Sales hand-off rate', 'Sales / specialist engagement: connect to sales', 'Sales-ready? Yes → 4.2. No → stay in nurture.'],
      ['4.2', 4, 'Hand to Sales', 'push', 'Is contacted by a sales rep who knows what they read', 'Alert Sales with context, Sales follows up and logs the outcome', 'Sales-ready flag', 'Sales follow-up, lead accepted or rejected', 'CRM, sales alert, phone, meeting', 'Sales', ['Sales','AI agents'], ['Audience pod','I&A'], ['r2-7'], 'Summarizes engagement for the rep', 'Conversion', 'leads accepted by Sales, follow-up time, meetings booked', 'Sales / specialist engagement: connect to sales'],
      ['5.1', 5, 'Learn and tune', 'push', '', 'Read the scorecard monthly. Tune the gate, the offer, the nurture and the threshold. Decide whether to scale, merge or retire.', 'Results and Sales outcomes', 'Changes to rules, content and audience', '', 'Audience pod', ['I&A','TMT / MarTech'], ['Content teams','Sales','Marketing Ops'], ['r2-8','r2-9','r2-10'], 'Drafts the scorecard summary and flags drop-offs', 'Operating efficiency', 'all of the above, plus cost per known contact', '']
    ],
    openNote:{'4.1':'Open: audience pod with Sales'},
    rules:['Consent before any personal follow-up (confirm with Legal/Compliance)', 'Contact limits in nurture', 'Suppression once Sales is engaged', 'Priority when the same person qualifies for another push journey'],
    whatifs:['A visitor registers, but already sits in another push journey (e.g., a product launch burst). Which journey leads that week?', 'The person never registers but keeps visiting. Who owns them, and when do we stop retargeting?', 'Sales rejects most alerts as not ready. Who changes the threshold?']
  },
  event: {
    type:'Pull, then push', typeD:'The person registers (pull), then we follow up for months (push).',
    audience:'Institutional decision-makers and their advisers (e.g., plan sponsors and consultants), clients and prospects',
    purpose:'Use an event to build relationships that last beyond the day.',
    tags:['Events: pre-event promotion, registration, attendance, post-event follow-up', 'Sales / specialist engagement: connect to sales, opportunity management, engagement up to finals presentation'],
    start:'A person is invited, or registers through open promotion.',
    exits:['The follow-up period ends (e.g., 6 months)', 'Sales takes over', 'The person moves to another journey', 'The person unsubscribes'],
    channels:'Email, event platform, website, SMS reminders, webinars, sales outreach',
    example:'A flagship annual conference with a mix of in-person and virtual sessions',
    settle:[
      ['Outcome', 'Attendance, follow-up engagement and meetings booked. For clients, retention. For prospects, opportunities.'],
      ['Audience and triggers', 'Who is invited (a named list agreed with Sales, plus open promotion). How attendees and no-shows are split. How long follow-up runs.'],
      ['Content and channels', 'Invitation, reminders, agenda, session recordings, takeaways, follow-up content tied to sessions. Versions by audience, because some material may be cleared for one audience but not another.'],
      ['Rules and partners', 'Who leads follow-up for each attendee (Sales or marketing). No duplicate contact. Pause during a live sales conversation. Which Sales team covers attendees who cross regions or audiences.'],
      ['Approvals and AI', 'Compliance clears each recording and takeaway by audience. AI drafts session recaps. A person approves.']],
    hardest:['r1-10','r1-11','r1-15'], openQ:'Who leads follow-up once the event ends?',
    setup:{
      S1:'The audience pod, the events team (sits in Content teams or Marketing Ops, to be decided), content teams, and Sales agree the invitee list and who follows up.',
      S2:'The invitation and registration flow, the event platform integration, attendance and session data flowing back, attended and no-show branches, the follow-up nurture with versions by audience.',
      S3:'Registration consent confirmed. Each recording and takeaway is cleared for each audience. Test that attended and no-show paths route correctly.',
      S4:'The audience pod approves before invitations go out. The follow-up part may go live later, closer to the event.'},
    steps:[
      ['1.1', 1, 'Build the invitee list', 'push', 'No visible step', 'Agree a named list of clients and prospects with Sales, plus an audience for open promotion', 'Event confirmed', 'Invitee segments', 'CRM, platform audiences', 'Audience pod', ['Sales','I&A'], ['Marketing Ops'], ['r1-2','r2-2'], 'Suggests prospects similar to past attendees', 'Reach and acquisition', 'addressable reach', 'Events: pre-event promotion and activity'],
      ['1.2', 1, 'Invite', 'push', 'Receives an invitation, personal from Sales or from marketing', 'Send invitations and run open promotion', 'List ready', 'Invitations opened and clicked', 'Email, sales outreach, website, social', 'Audience pod', ['Marketing Ops','Content teams'], ['Sales'], ['r2-3','r2-5'], 'Drafts invitation versions by audience', 'Engagement', 'invite open and click rate', 'Events: pre-event promotion and activity'],
      ['2.1', 2, 'Register', 'pull', 'Signs up, picks sessions, sets preferences', 'Capture registration, consent and session interests, classify the person (client or prospect, decision-maker or adviser)', 'Registration', 'Registered attendee with interests', 'Event platform, website', 'Audience pod', ['Marketing Ops','TMT / MarTech'], ['Sales','Compliance & Legal'], ['r2-1','r2-3'], 'None on consent. Suggests sessions', 'Engagement', 'invite to registration rate', 'Events (includes webinars): event registration'],
      ['3.1', 3, 'Build up to the event', 'pull', 'Gets a confirmation, reminders, the agenda and something to read before the event', 'Run the pre-event sequence', 'Registration', 'Calendar adds, pre-reads opened', 'Email, SMS', 'Audience pod', ['Marketing Ops','Content teams'], ['Compliance & Legal'], ['r2-5','r2-6'], 'Drafts reminders', 'Delivery (pull journeys)', 'time to fulfil; engagement', 'Events: pre-event promotion and activity'],
      ['3.2', 3, 'Attend', 'pull', 'Attends in person or online and joins sessions', 'Track attendance and sessions joined, feed data back to the profile', 'Event day', 'Attended or no-show, sessions joined', 'Event platform', 'Audience pod', ['TMT / MarTech','Marketing Enablement'], ['I&A'], ['r2-1'], 'None', 'Engagement', 'registration to attendance rate', 'Events (includes webinars): event attendance', 'Attended? Yes → 3.3 with session-based content. No → 3.3 with the replay.'],
      ['3.3', 3, 'Immediate follow-up', 'push', 'Gets a thank-you, recordings and key takeaways. No-shows get the replay.', "Send follow-up, using only content cleared for that person's audience", 'Event ends', 'Content viewed', 'Email, website', 'Audience pod', ['Content teams','Marketing Ops'], ['Compliance & Legal'], ['r2-5','r2-6'], 'Drafts session recaps for review', 'Engagement', 'follow-up open and view rate', 'Events (includes webinars): post-event follow-up'],
      ['4.1', 4, 'Ongoing nurture', 'push', 'Receives content tied to the sessions they joined over the following months', 'Run the follow-up nurture with contact limits, pause if Sales is in a live conversation', 'Immediate follow-up complete', 'Engagement over time', 'Email, website, webinars', 'Audience pod', ['Content teams','TMT / MarTech'], ['Sales'], ['r2-3','r2-4'], 'Suggests next content by session interest', 'Engagement', 'engagement depth, drop-off', 'Events (includes webinars): post-event follow-up'],
      ['4.2', 4, 'Sales connection', 'push', 'Meets their sales contact, who knows which sessions they joined', 'Alert Sales on the most engaged attendees, Sales follows up and logs the outcome', 'Engagement threshold or Sales request', 'Meetings, opportunities', 'CRM, sales outreach, meeting', 'Sales', ['Sales','AI agents'], ['Audience pod'], ['r2-7'], 'Summarizes event engagement for the rep', 'Conversion', 'meetings booked; assets retained, for clients (Retention and growth)', 'Sales / specialist engagement: connect to sales, opportunity management'],
      ['5.1', 5, 'Learn and tune', 'push', '', 'Read results by session and audience. Feed into the next event and its content. Decide whether the follow-up becomes a standing nurture.', 'Follow-up period results', 'Event report, changes for next time', '', 'Audience pod', ['I&A','TMT / MarTech'], ['Sales','Content teams','Marketing Ops'], ['r2-8','r2-9','r2-10'], 'Drafts the event report', 'Engagement', 'registration-to-attendance rate, post-event engagement, meetings booked, pipeline influenced', '']
    ],
    sayNote:{'3.3':'Compliance & Legal decides what is cleared for whom (RACI 2.6).'},
    rules:['Content versions by audience (some material is cleared for one audience only)', 'No duplicate contact from Sales and marketing', 'Pause during a live sales conversation', 'Follow-up has an end date'],
    whatifs:['A recording is cleared for one audience but not another. Who decides the version, and who builds it?', 'One adviser attends on behalf of several clients covered by different Sales teams. Who owns the follow-up?', "An attendee from a different audience (e.g., an intermediary firm) attends. Event follow-up, the other audience's nurture, or both?"]
  },
  sales: {
    type:'Push', typeD:'Sales activity triggers it.',
    audience:'Advisors with a recent sales touch (including firm or home-office contacts)',
    purpose:'Reinforce a sales conversation with relevant marketing, so the client sees one relationship.',
    tags:['Sales / specialist engagement: post-meeting engagement, connect to sales, opportunity management', 'Digital engagement: cross-sell and upsell, next best action'],
    start:'A sales meeting or call logged in CRM, with topics discussed.',
    exits:['The next sales touch is booked', 'The deal closes or is lost', 'No engagement for an agreed period (e.g., 30 days)', 'Sales asks marketing to pause'],
    channels:'CRM, email, website, retargeting, sales alert, phone, meeting',
    example:'A follow-up after a meeting on a product or market topic',
    settle:[
      ['Outcome', 'The advisor takes the next step with Sales. Success = follow-up within the agreed window, engagement after the meeting, next meetings booked, conversion.'],
      ['Audience and triggers', 'Which logged activities start the journey (meeting, call, event). How the topic is captured. When it ends.'],
      ['Content and channels', 'Content matched to the topics discussed. Email and web first.'],
      ['Rules and partners', 'A service level for how fast Sales logs activity (e.g., within 2 days). Marketing pauses during live negotiations. Contact limits. What engagement Sales sees, and what Sales reports back.'],
      ['Approvals and AI', 'Pre-approved content modules by topic, so follow-up is fast. AI drafts follow-up from the meeting topic. A person approves.']],
    hardest:['r1-15','r1-8','r1-12'], openQ:'Who sets the Sales service level, and what happens when logging is late?',
    setup:{
      S1:'The audience pod and Sales agree the triggers, the service level and what comes back. Content teams agree a topic-to-content map.',
      S2:'CRM activity flowing to the marketing platform in time. Topic-to-content logic. The engagement alert back to the rep. The pause rule.',
      S3:'Content modules pre-approved by topic. Test that late logging and pause requests work as agreed.',
      S4:'The audience pod approves, with Sales sign-off on the service level.'},
    steps:[
      ['1.1', 1, 'Sales touch', 'push', 'Meets or speaks with a sales rep', 'The rep logs the activity and topics in CRM', 'Meeting or call', 'Activity record with topics', 'CRM', 'Sales', ['Sales'], ['Audience pod'], ['r1-15'], 'Transcribes or summarizes meeting notes into topics, for the rep to confirm', 'Operating efficiency', 'time from meeting to log', 'Sales / specialist engagement: connect to sales (call, meeting)'],
      ['1.2', 1, 'Pick up the signal', 'push', 'No visible step', 'The logged activity reaches the marketing platform and is matched to the profile', 'Activity logged', 'Person eligible for the journey', 'CRM to marketing platform', 'Marketing Enablement', ['TMT / MarTech','Marketing Ops'], ['EDO'], ['r2-1','r2-2'], 'Flags activities with missing topics', 'Operating efficiency', 'data latency', ''],
      ['2.1', 2, 'Choose the follow-up', 'push', 'No visible step', 'Classify the topic and choose the follow-up path. Check rules: is the person already in another journey, is Sales in a live negotiation?', 'Eligible person', 'Assigned follow-up path, or paused', 'Platform rules', 'Audience pod', ['Marketing Ops','TMT / MarTech','Marketing Enablement'], ['Sales'], ['r2-3','r2-4'], 'Matches topics to content', 'Reach and acquisition', 'entry volume', 'Sales / specialist engagement: post-meeting engagement', 'Live negotiation or pause requested? Yes → hold. No → 3.1.'],
      ['3.1', 3, 'Follow-up content', 'push', 'Receives content tied to what they discussed, within the agreed window', 'Send pre-approved content on the topic', 'Follow-up path assigned', 'Content opened', 'Email, website', 'Audience pod', ['Content teams','Marketing Ops'], ['Compliance & Legal','Sales'], ['r2-5','r2-6'], 'Drafts a short personalized intro for review', 'Conversion', 'follow-up within window; open and click (Engagement)', 'Sales / specialist engagement: post-meeting engagement'],
      ['4.1', 4, 'Reinforce', 'push', 'Gets further content based on what they engage with', 'Adjust the next content to engagement, within contact limits', 'Engagement', 'Engagement score', 'Email, website, retargeting', 'Audience pod', ['TMT / MarTech','Content teams'], ['Sales'], ['r2-3','r2-4'], 'Suggests next best content', 'Engagement', 'engagement depth', 'Digital engagement: cross-sell and upsell (next best action)'],
      ['4.2', 4, 'Signal back to Sales', 'push', 'No visible step', 'Share engagement with the rep (what they read, and when)', 'Engagement threshold', 'Rep alert with context', 'CRM, sales alert', DECIDES_OPEN, ['TMT / MarTech','AI agents'], ['Sales','I&A'], ['r1-15','r2-7'], 'Summarizes engagement into talking points for the rep', 'Conversion', 'Sales hand-off rate', 'Sales / specialist engagement: opportunity management'],
      ['4.3', 4, 'Next sales touch', 'push', 'Hears from the rep, who knows what they have read', 'The rep follows up, then logs the outcome', 'Rep alert', 'Next meeting booked, won or lost result', 'Phone, meeting, CRM', 'Sales', ['Sales'], ['Audience pod'], ['r2-7'], 'None', 'Conversion', 'meetings booked, follow-up time, flows and sales influenced', 'Sales / specialist engagement: connect to sales (call, meeting)', 'Next touch booked? Yes → exit, or restart at 1.1 with the new meeting. No → stay in reinforce until the exit period ends.'],
      ['5.1', 5, 'Learn and tune', 'push', '', 'Read results with Sales. Tune timing, topics and the alert threshold. Check the service level is being met.', 'Results and won or lost outcomes', 'Changes to content, timing and rules', '', 'Audience pod', ['I&A','TMT / MarTech'], ['Sales','Content teams'], ['r2-8','r2-9'], 'Drafts the scorecard summary', 'Conversion', 'follow-up within window, next meetings booked, conversion', '']
    ],
    openNote:{'4.2':'Open: audience pod or Sales'},
    rules:['Service level for logging activity', 'Pause during live negotiations, or when Sales asks', 'Contact limits', 'Priority over other push journeys while a sales conversation is active (to decide)'],
    whatifs:['The rep logs the meeting days late, after a generic nurture has already gone out. What is the rule, and who sets the service level?', "The rep asks marketing to stop emailing an advisor who is also in Journey 1's nurture. Who decides, and how fast?", 'A senior client gets a sales touch and an event invitation in the same week, and two Sales contacts both want the next conversation. Who leads?']
  }
};

/* Part E. Across all three journeys */
const CROSS = {
  scenario:'One advisor qualifies for all three journeys in the same week: registers after reading topic content (Journey 1), registers for the event (Journey 2), and meets a sales rep (Journey 3).',
  asks:['Which journey leads?', 'What does the person see?', 'Which rule settles it?'],
  settle:['Frequency', 'Priority', 'Suppression', 'Disputes forum (RACI 2.12, marketing leadership decides)'],
  patterns:[
    'Every journey has a trigger, a clear exit and a learning loop back to the start.',
    'The Sales connection is the most debated step in all three. RACI 1.15 and RACI 2.7 are where "Open" appears most.',
    'Pull steps cluster in stages 2 and 3 (register, welcome, attend). Push steps dominate stages 1 and 4.',
    'Global rules matter most where journeys overlap, which is why their owner (RACI 1.6, marketing leadership accountable) is a live question.'],
  opens:[
    ['Event Follow-Up', 'Follow-up ownership after the event (audience pod or Sales)'],
    ['All journeys', 'Global rules day-to-day holder (Marketing Ops and TMT / MarTech are R, marketing leadership is A)'],
    ['All journeys', "I&A's role in the run phase (R or C, depending on whether I&A sits in the team)"]]
};

/* A generic skeleton for journeys a table creates from scratch */
const SKELETON = {
  type:'Pull', typeD:'', audience:'', purpose:'', tags:[], start:'', exits:[], channels:'', example:'', settle:[], hardest:[], openQ:'', setup:{S1:'', S2:'', S3:'', S4:''},
  steps:[1, 2, 3, 4, 5].map(n => [n + '.1', n, 'New step', 'push', '', '', '', '', '', 'Audience pod', [], [], (RUN_STAGE[n] || {}).rows || [], '', '', '', '']),
  rules:[], whatifs:[]
};

/* The audiences a journey reaches, defined in Set it up. The audience pod owns the journey; these are who it is for. */
const AUD_GROUPS = {
  advisor:{n:'Advisor (intermediary) audiences', d:'Professionals who recommend Capital Group strategies to end investors. Mostly wholesaler-led and signal-driven, at high volume.',
    segs:[
      {id:'ria', n:'RIA', who:'Independent fee-based advisory firms registered with the regulator', how:'Do their own research, often decide through a firm investment committee, and use a lot of models and ETFs. They depend less on wholesalers.'},
      {id:'wire', n:'Wirehouse', who:'Advisors employed by large national full-service broker-dealers', how:'The home office decides what can be sold. The advisor decides what to use from that list.'},
      {id:'ibd', n:'IBD / regional BD', who:'Advisors who work as independent contractors on a broker-dealer platform', how:'The firm sets the approved list, but advisors have more freedom than at a wirehouse. Practice-management content works well with them.'},
      {id:'rpa', n:'Retirement plan advisor (RPA)', who:'Advisors who specialize in DC plans and recommend investments, such as target-date funds, to plan sponsors', how:'Make fiduciary decisions at the plan level over a long cycle. Plan sponsors and recordkeepers sit further down the chain.'},
      {id:'ho', n:'Home office / gatekeeper', who:'Fund selectors, due diligence and research teams, and model portfolio teams at broker-dealers and platforms', how:'Use DDQs, research and model inclusion. One approval opens access to thousands of advisors.'}],
    people:['Advisor or lead advisor', 'Team members and associates', 'Decision maker for the practice or firm'], known:['Known visitor', 'Unknown visitor']},
  inst:{n:'Institutional audiences', d:"Organizations investing their own or their beneficiaries' assets, usually through mandates. Consultants and RFPs lead the buying. Few contacts, and each one is high value.",
    segs:[
      {id:'db', n:'Corporate pension (DB)', who:'Corporate defined benefit plans', how:'Searches run by a consultant and decided by a committee, with close attention to liabilities.'},
      {id:'pub', n:'Public pension', who:'State and municipal plans', how:'Formal RFPs and public meetings, with heavy procurement and governance rules.'},
      {id:'dc', n:'DC plan sponsor', who:'Employers that run 401(k) and 403(b) plans', how:'Select target-date funds and default options, usually through an RPA or a consultant.'},
      {id:'ef', n:'Endowments & foundations', who:'University endowments and foundations', how:'Led by a CIO or run by an OCIO. Long time horizon, and relationships carry a lot of weight.'},
      {id:'ins', n:'Insurers', who:'General account assets', how:'Driven by capital rules and asset-liability needs, so mostly focused on fixed income.'},
      {id:'swf', n:'Sovereign wealth / official institutions', who:'Government investment entities, mostly outside the US', how:'Bespoke mandates that must meet regional compliance requirements.'},
      {id:'cons', n:'Investment consultants & OCIOs', who:'Third parties that rate managers and run searches for the segments above', how:'Use manager research, ratings, DDQs and finals presentations.'}]}
};
const AUD_SEG = Object.fromEntries(Object.entries(AUD_GROUPS).flatMap(([g, x]) => x.segs.map(s => [s.id, Object.assign({g}, s)])));
const AUD_DEFAULT = {
  u2k:{segs:['ria', 'ibd', 'wire'], people:AUD_GROUPS.advisor.people.slice(), known:['Known visitor', 'Unknown visitor']},
  event:{segs:['db', 'dc', 'ef', 'cons'], people:[], known:[]},
  sales:{segs:['wire', 'ibd', 'ho'], people:AUD_GROUPS.advisor.people.slice(), known:['Known visitor']}
};
