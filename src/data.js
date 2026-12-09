/* MAP Journey Designer · data
   Everything the screens show comes from here plus the saved state. Illustrative content. */
'use strict';

const TEAMS = ['Audience team','Content teams','Marketing Operations','TMT / MarTech','Marketing leadership','Marketing Enablement','Sales','I&A','EDO','Compliance and Legal'];
const AUDS = ['Advisor','Institutional','SRG'];
const AUD_SHORT = {SRG:'SRG'};
const AUD_LABEL = {Advisor:'Advisor',Institutional:'Institutional',SRG:'Strategic Relationship Group'};
/* Each journey belongs to one audience team */
const JAUD = {u2k:'Advisor', event:'Institutional', sales:'SRG'};
const OUTCOME = {
  u2k:{n:1, t:'Unknown visitors become known, and known advisors keep engaging'},
  event:{n:2, t:'Event invitations turn into attendance and months of follow-up'},
  sales:{n:3, t:'Sales conversations start sooner, and results flow back to Sales'}
};
function audOfJ(jid){ return JAUD[jid] || (((typeof S !== 'undefined' && S && S.custom) || {})[jid] || {}).team || (typeof S !== 'undefined' && S && S.aud) || 'Advisor'; }
function jOfAud(a){ return Object.keys(JAUD).find(k => JAUD[k] === a); }
function teamName(a){ return AL(a) + ' audience team'; }
const REASONS = ['Decision right','Skills','Capacity','Tool access','Not how it works today'];

const STAGES = [
  {n:0,name:'Set it up',long:'Set it up · once per journey',color:'#5B6472'},
  {n:1,name:'Identify and segment',sub:'Who matters, and why',color:'#0B2E59'},
  {n:2,name:'Qualify and classify',sub:'Intent and the right journey',color:'#0A63B0'},
  {n:3,name:'Activate and execute',sub:'Launch the journey',color:'#0F7D8C'},
  {n:4,name:'Engage and deepen',sub:'Personalize, Sales gets the lead',color:'#0D7F6B'},
  {n:5,name:'Measure and learn',sub:'Feed outcomes back',color:'#6D1F5F'}
];

/* RACI: letters in TEAMS order, then the AI agents column. dec8 = cells updated on Dec 8 (was). */
const RACI = {
  r1: {title:'RACI 1 · Set up a journey', rows:[
    {t:'Set the big idea, goals and success measures', l:['A/R','R','I','I','C','C','C','C','C','I',''], step:1},
    {t:'Define the audience and entry and exit rules', l:['A/R','C','I','C','I','C','C','R','C','C','R'], step:2},
    {t:'Write the joint brief', l:['A/R','R','R','C','I','C','C','C','I','C','R'], step:1},
    {t:'Intake, prioritize and schedule in Workfront', l:['A','C','R','C','C','C','C','I','I','I','R'], step:1},
    {t:'Confirm data readiness and consent', l:['A','I','I','R','I','R','I','R','C','C',''], dec8:{8:'R'}, step:5},
    {t:'Set global rules in the platform', l:['C','C','R','R','A','R','C','C','C','C',''], step:3},
    {t:'Set journey rules (priority, exclusions, calendar)', l:['A/R','C','R','C','I','R','I','I','I','C',''], step:3},
    {t:'Set audience rules (suppression, cross-audience entry and exit)', l:['A/R','C','C','C','I','R','C','C','C','C',''], step:2},
    {t:'Plan and create source content (modular)', l:['C','A/R','C','I','I','I','C','I','','C','R'], step:4},
    {t:'Create journey content and audience variants', l:['A/R','C','C','I','I','I','C','I','','C','R'], step:4},
    {t:'Review and approve content and disclosures', l:['C','C','R','I','I','I','I','I','','A/R','R'], step:4},
    {t:'Design the journey flow and decision logic', l:['A/R','C','C','R','I','C','C','C','','C',''], step:5},
    {t:'Build and integrate in AEP, AJO, SFMC, etc.', l:['A','I','C','R','I','R','I','C','C','I','R'], step:5},
    {t:'Test and QA (links, consent, suppression, rules)', l:['A','I','C','R','I','C','I','I','','C','R'], step:5},
    {t:'Agree the Sales hand-off and SLA', l:['A/R','I','I','C','I','I','R','C','','I',''], step:6},
    {t:'Define KPIs and build the scorecard', l:['A','C','C','R','I','R','C','R','C','I',''], step:6},
    {t:'Register and approve AI agents for this journey', l:['R','I','C','R','A','C','I','C','C','C',''], step:6, ai:true},
    {t:'Approve go-live', l:['A/R','C','R','R','I','C','I','I','I','C',''], step:6}
  ]},
  r2: {title:'RACI 2 · Run and refine', rows:[
    {t:'Watch data quality, consent and delivery health', st:'Stage 1 · merged Dec 8', l:['I','I','R','R','I','A/R','I','C','I','I','R'], dec8:{7:'R',8:'A/R'}},
    {t:'Monitor journey health, daily and weekly', st:'Stage 1', l:['A/R','I','C','R','I','C','I','C','I','I','R']},
    {t:'Apply rules on every send: cap, priority, suppression', st:'Stage 2', l:['A','I','R','R','I','R','I','I','I','I','R']},
    {t:'Tune the dials: entry and exit, cadence, timing', st:'Stage 2', l:['A/R','C','C','R','I','C','C','C','I','C','R']},
    {t:'Refresh or swap content and test variants', st:'Stage 3', l:['A','R','C','R','I','I','C','C','','C','R']},
    {t:'Review changed content and disclosures', st:'Stage 3', l:['C','C','R','I','I','I','I','I','','A/R','R']},
    {t:'Follow up Sales hand-offs and return won and lost results', st:'Stage 4', l:['C','I','I','I','I','I','A/R','C','','I','R']},
    {t:'Read the scorecard and learn, monthly', st:'Stage 5', l:['A/R','C','C','I','I','I','C','C','I','I','R'], dec8:{7:'R'}},
    {t:'Reuse and evolve a journey for a new audience', st:'Stage 5', l:['A/R','C','C','R','I','C','C','C','C','C','R']},
    {t:'Scale, merge or retire a journey', st:'Stage 5', l:['A','C','C','I','C','C','C','C','I','I','R']},
    {t:'Review AI agent performance and autonomy', st:'Stage 5', l:['R','I','C','R','A','R','I','C','I','C',''], dec8:{8:'C'}, ai:true},
    {t:'Settle disputes and exceptions, add a rule if needed', st:'All stages', l:['R','C','R','I','A','C','C','I','I','C','']}
  ]}
};

/* Agents. level: 0 drafts, 1 recommends, 2 acts with approval */
const LEVELS = ['Drafts','Recommends','Acts with approval'];
const AGENTS = [
  {id:'meeting', name:'Meeting assistant', stage:0, does:'Hands kickoff notes to the briefing agent', owner:'The person using it', level:0},
  {id:'briefing', name:'Briefing', stage:0, does:'Drafts the brief and raises the work requests', owner:'Audience team', level:0},
  {id:'compliance', name:'Compliance', stage:0, does:'Checks drafts against disclosures', owner:'Compliance and Legal', level:1},
  {id:'check', name:'Journey check', stage:0, does:'Checks consent, rules and links before go-live', owner:'TMT / MarTech', level:1},
  {id:'audience1', name:'Audience', stage:1, does:'Proposes who to add or hold', owner:'Audience team', level:1},
  {id:'audience2', name:'Audience', stage:2, does:'Flags over-contact and overlap', owner:'Audience team', level:1},
  {id:'content', name:'Content', stage:3, does:'Suggests versions and reuse', owner:'Content teams', level:0},
  {id:'tagging', name:'Tagging', stage:3, does:'Tags content to the shared taxonomy', owner:'Content teams', level:1},
  {id:'salessignal', name:'Sales signal', stage:4, does:'Passes ready advisors to Sales', owner:'Audience team with Sales', level:2},
  {id:'signals', name:'Signals', stage:5, does:'Raises what needs a decision, with evidence', owner:'Audience team', level:1}
];

/* Brief template */
/* The joint brief: one template for every journey, built on CG's 2026 brief (Alpha proposal, to test at the onsite).
   light: true = filled in a light brief too. o = who fills it in. q = what it captures. */
const BRIEF_PARTS = [{n:1, t:'Outcome'}, {n:2, t:'Audience and triggers'}, {n:3, t:'Content and channels'}, {n:4, t:'Rules and partners'}, {n:5, t:'Approvals and AI'}];
const BRIEF_SECTIONS = [
  {k:'background', p:1, t:'Background', q:'Why this journey, why now, and what past work taught us', o:'Audience team, with content teams', light:false},
  {k:'goal', p:1, t:'Goal', q:'The one action we want people to take, and the goal it supports', o:'Audience team', light:true},
  {k:'success', p:1, t:'Success measures', q:'How we will know it worked, at launch and after 3 months', o:'Audience team, with I&A', light:true},
  {k:'audience', p:2, t:'Audience', q:"Who the journey is for, including people we don't know yet", o:'Audience team, with I&A', light:false},
  {k:'entry', p:2, t:'Entry signals', q:'What puts someone in: what they tell us or what they do', o:'Audience team', light:true},
  {k:'exit', p:2, t:'Exit rules', q:'What takes someone out: goal reached, Sales steps in, or no response', o:'Audience team', light:true},
  {k:'overlaps', p:2, t:'Overlaps', q:'Other journeys the same person may be in, and which goes first', o:'Audience team, flagged by the central team', light:false},
  {k:'content', p:3, t:'Content', q:'Content needed, which team supplies it, and what already exists', o:'Content teams', light:true},
  {k:'versions', p:3, t:'Versions', q:'How the content changes for each audience or segment', o:'Content teams', light:false},
  {k:'channels', p:3, t:'Channels and timing', q:'Where people hear from us, how often, and when', o:'Audience team', light:true},
  {k:'rules', p:4, t:'Rules', q:'Contact limits, priority, suppression, and who hears when content is held', o:'Audience team, central team for global rules', light:false},
  {k:'sales', p:4, t:'Sales connection', q:'When a lead is ready for Sales, who follows up, and what comes back', o:'Audience team, with Sales', light:false},
  {k:'data', p:4, t:'Data and consent', q:'Proof we can identify people and have their consent before launch', o:'Marketing Enablement and TMT', light:true},
  {k:'compliance', p:5, t:'Compliance', q:'Required disclosures and the approval route for each piece', o:'Compliance and Legal', light:true},
  {k:'ai', p:5, t:'AI use', q:'What AI drafts or runs, and who approves its output', o:'Audience team', light:false},
  {k:'signoff', p:5, t:'Sign-off and changes', q:'Who approved the brief, when, and what has changed since', o:'Audience team', light:true}
];
/* How the brief changes by kind of journey: as the decision moves from the person, to us, to the engine, the brief says less about content and more about rules */
const BRIEF_KINDS = [
  {id:'pull', name:'Pull', sub:'behavioral', starts:'The person acted: registered, subscribed, attended', ex:'CI Pro profile registration, new profile orientation, webinar and event series, plan servicing, post meeting', size:'Light', sizeD:'Set once from a template, then reused', role:'The brief describes how we respond to what they asked for',
   who:'Audience team, with the content owner', ask:'What did they ask for, and how do we deliver it?', weight:'Trigger, content and consent', changes:'Rarely. Reviewed on a set rhythm', ai:'Drafts confirmations and reminders'},
  {id:'push', name:'Push', sub:'nurturing', starts:'We found the person through data and placed them in a journey', ex:'Unknown to known, Schedule a Meeting (model-led), product launch, market-event response, topic nurture such as fixed income', size:'Full and joint', sizeD:'Every section filled in', role:'The brief justifies reaching out and manages what else they get',
   who:'Audience team, content teams, Sales, Marketing Operations and Compliance', ask:'Who should get this, why, and what else are they getting?', weight:'Audience, entry and exit rules, overlaps, global rules and the Sales connection', changes:'Often. A light update for each new burst or audience', ai:'Drafts versions and suggests who to target'},
  {id:'indiv', name:'Individualized', sub:'future', starts:'The decision engine picks the next best touch for one person', ex:'The tailored product tile on the CI Pro For You page (live for LPL, EACG and RIA), and Prep Me recommendations for Sales', size:'Full on rules', sizeD:'Light on content', role:'The brief sets the limits the engine works within',
   who:'Audience team with the decision-engine owner, Marketing Operations, Compliance and I&A', ask:'What may the engine do, and when does a person step in?', weight:'Rules, the approved content library, data use and human review', changes:'Rules on a set rhythm. The content library keeps growing', ai:'Picks the next touch within the rules. A person reviews'}
];
const BRIEF_STATUS = ['Draft', 'In review', 'Agreed'];
/* What a field needs for each kind: full, short (a line or two) or none */
function briefNeed(kind, s){ if (kind === 'pull') return s.light ? 'full' : 'none'; if (kind === 'indiv') return ['content', 'versions', 'channels'].includes(s.k) ? 'short' : 'full'; return 'full'; }
/* Starting text for each journey's brief. [to confirm] marks what CG still needs to confirm. */
const BRIEF_START = {
  u2k: {kind:'push', bgoal:'Grow digital engagement with known audiences: the LTSP milestone of at least a 20% increase by year-end 2027.',
    background:'About 90% of site visitors remain unknown, and AI-driven search is reducing web traffic. Over five years, web traffic grew about 8% while known intermediary reach grew about 1%. Past work: CI Pro sign-up banners on the homepage and right rail, and a registration email twice a year. Asking for CI Pro registration on a first visit is a big hurdle.',
    goal:'Advisors who read the market outlook sign up with their email, then register for CI Pro. Supports more engagement with known audiences.',
    success:'At launch: share of readers who sign up with an email, and time from sign-up to the first email. After 3 months: digital reach and consistency, share who register for CI Pro, and lead conversion (meetings booked after a Sales alert), against a holdout.',
    audience:"US financial advisors who read the market outlook, including people we don't know yet who arrive from the web, paid media and social. Segments: RIAs, wirehouse and broker-dealer advisors, and retirement plan advisors [to confirm].",
    entry:'Reads two outlook pieces in 30 days, or signs up with an email to read the full outlook.',
    exit:'Goal reached: registers for CI Pro and finishes the nurture. Sales steps in: an engagement alert moves them to Sales follow-up. No response: no opens or visits for 60 days [to confirm].',
    overlaps:'Sales Follow-Up and Event Follow-Up. A live product launch goes first. After a logged sales touch, Sales Follow-Up goes first. Otherwise this journey runs.',
    content:'Outlook articles and a five-minute summary (content teams, already exist). Sign-up prompt and welcome email (to write). Three nurture emails, built from approved outlook modules where possible.',
    versions:'One version each for RIAs, wirehouse and broker-dealer advisors, and retirement plan advisors [to confirm].',
    channels:'Web and email first. Paid media and social bring readers in. At most one marketing email a week, sent when each person is ready rather than on a fixed day.',
    rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Operations [to confirm]). Ranks below a live product launch. Held back: anyone opted out, and anyone in Sales follow-up for 30 days after a touch [to confirm]. The audience team is told when content is held.',
    sales:'When engagement reaches the agreed level, the wholesaler (SFM) gets an alert in Salesforce with what the advisor read. Sales defines what a warmed-up lead looks like, and reports back whether a meeting was booked.',
    data:'Web, paid media and social behavior for unknown visitors. Email sign-ups and CI Pro registration joined to one profile in AEP, with Party ID as the client ID. Salesforce for known advisors. Consent captured once, at the first sign-up, in the one consent record EDO owns.',
    compliance:'New pieces get a full review. Approved outlook modules are reviewed once and reused. Required disclosures on every email. Circulation and record keeping stay as they are [to confirm with Compliance and Legal].',
    ai:'The briefing agent drafts this brief from the kickoff notes. The content agent drafts versions, and the audience agent suggests who to add or hold. A person approves anything client-facing.',
    signoff:'', ai_drafted:['background', 'overlaps']},
  event: {kind:'push', bgoal:'More meetings with top plan sponsors and their consultants from the events we already run, for retention as well as acquisition [CG to confirm].',
    background:'The Global Investment Summit starts with registration (pull) and continues with months of follow-up (push). Follow-up today depends on the event and the team running it [CG to confirm]. Past work: attendance and follow-up time are tracked, but not the same way for every event [to fill with I&A].',
    goal:'Every attendee gets to a next conversation with Institutional Sales. Supports more meetings from events.',
    success:'At launch: registered to attended, and time to first follow-up. After 3 months: engagement after the event and meetings booked, against a holdout.',
    audience:'Plan sponsors and investment consultants, clients and prospects, from NACG and EACG coverage, who register for or attend a CG event.',
    entry:'Registers for or attends any CG event, from Cvent. People who attended and people who registered but missed it get different follow-up.',
    exit:'Goal reached: a meeting is booked. Sales steps in: an RFP or due diligence starts, and Sales takes the relationship over. No response: 90 days after the event.',
    overlaps:'Sales Follow-Up and Unknown to Known. During an event window, event follow-up goes first for people who registered. An active RFP overrides it.',
    content:'Invitation, agenda and logistics (events team). Thank-you note and recording email (already exist). Session recaps and topic nurture (content teams, new for each event).',
    versions:'Consultants get a plan-level summary. Plan sponsors get the session recap.',
    channels:'Events, then email and web. Relationship managers can send a personal note first. At most one marketing email a week. Logistics emails are separate.',
    rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Operations [to confirm]). Registration confirmations and logistics always send. Held back: anyone who declined or opted out, and accounts in an active RFP if Sales asks.',
    sales:'Relationship managers get a summary of who attended what within a week of the event. Sales reports back whether a meeting followed.',
    data:'Cvent registration and attendance. Salesforce for the account and the role (sponsor or consultant, client or prospect). Consent captured at registration.',
    compliance:'Speaker content and recaps get a fresh review before they go out [to confirm]. Templates are reviewed once and reused.',
    ai:'The content agent drafts recaps and versions. The signals agent flags who is ready for Sales. A person approves anything client-facing.',
    signoff:'', ai_drafted:['background', 'overlaps']},
  sales: {kind:'push', bgoal:'Every SRG meeting leads to a warmer next conversation with the firm [CG to confirm].',
    background:'Meetings often end without consistent follow-up, and Marketing rarely hears what happened next [CG to confirm]. Meetings are logged in Salesforce, often days late.',
    goal:'Keep the conversation going after every SRG meeting, so the next meeting gets booked. Supports the SRG relationship with each firm.',
    success:'At launch: time from a meeting being logged to the first follow-up. After 3 months: content engaged, next meeting booked, and results returned to Sales.',
    audience:'Contacts at enterprise clients (broker-dealers, platforms and home offices) that an SRG relationship lead has met, limited to priority-tier firms [to confirm].',
    entry:'An SRG meeting logged in Salesforce with a usable topic.',
    exit:'Goal reached: the next meeting is booked. Sales steps in: the SRG lead asks to stop. No response: no engagement after 60 days.',
    overlaps:'Unknown to Known and Event Follow-Up. After a logged meeting, this journey goes first for a set number of days [to confirm], and other nurture for that contact pauses. Advisors at the same firm who are in a wholesaler follow-up stay there.',
    content:'A meeting recap template (to write) and topic pieces matched to the meeting topic (content teams, mostly already exist).',
    versions:'Some broker-dealers and platforms need firm-approved versions [to confirm with Compliance and Legal].',
    channels:'A logged meeting starts it. A recap by email within two days, then topic pieces by email and web. At most one marketing email a week. The SRG lead\'s own emails are separate.',
    rules:'One marketing email a week across all journeys (a global rule, held centrally, likely by Marketing Operations [to confirm]). This journey goes first after a meeting. Held back: do-not-contact flags, and firms in an active RFP or contract renewal [to confirm].',
    sales:'Before the meeting, the SRG lead sees what the firm has read. After it, results go back to Salesforce with what each contact engaged with. Meeting notes can start a new journey.',
    data:'The Salesforce activity log with the meeting topic classified, and consent on the contact record.',
    compliance:'Topic pieces are pre-approved and reused. Anything new gets a full review.',
    ai:'The content agent matches pieces to the meeting topic. The sales signal agent summarizes engagement for the SRG lead. A person approves anything client-facing.',
    signoff:'', ai_drafted:['background', 'overlaps']}
};

/* Set-up steps (same six for every journey) */
const SETUP_STEPS = [
  {n:1, d:'Outcome, audience, content, rules and approvals', t:'Define the Brief', complete:['Outcome','Audience and triggers','Content and channels','Rules and partners','Approvals and AI'], rows:['r1-1','r1-3','r1-4'], primary:'r1-1', agent:'briefing', label:'RACI 1 rows 1.1–1.4'},
  {n:2, d:'Who it is for, entry and exit', t:'Define the Audience', complete:['Who we target','Who is kept out or routed elsewhere','Entry and exit'], rows:['r1-2','r1-8'], primary:'r1-2', agent:'audience1', label:'Rows 1.2, 1.8'},
  {n:3, d:'Priority, caps and who is held back', t:'Set the Rules', complete:['Priority against other journeys','Contact cap per channel','Suppressions'], rows:['r1-6','r1-7'], primary:'r1-7', agent:'audience2', label:'Rows 1.6–1.7'},
  {n:4, d:'What we write and who clears it', t:'Content and Approvals', complete:['Assets to write or reuse','Approved modules to use','Disclosures and review'], rows:['r1-9','r1-10','r1-11'], primary:'r1-9', agent:'compliance', check:'Compliance check', label:'Rows 1.9–1.11'},
  {n:5, d:'Consent, build and test', t:'Data, Build and Test', complete:['Consent and data needed','Build in AEP and AJO','Test plan and sign-off'], rows:['r1-5','r1-12','r1-13','r1-14'], primary:'r1-13', agent:'check', check:'Consent check', see:'SeeBuild', label:'Rows 1.5, 1.12–1.14'},
  {n:6, d:'KPIs, Sales hand-off and go-live', t:'Measures, Sales and Go-Live', complete:['KPIs and targets','Sales alert threshold','Go-live check'], rows:['r1-15','r1-16','r1-17','r1-18'], primary:'r1-16', agent:'signals', see:'SeeScorecard', label:'Rows 1.15–1.18'}
];
const BUILD_STAGES = ['Consent','AEP profile','AJO journey','Test','Go-live'];
const ASSET_STATES = ['To write','In review','Approved module'];

/* The flow is the same shape in every journey. Positions are on the 1776-wide journey canvas. */
const FLOW = {
  nodes: [
    {id:'n1', x:272, y:272, w:160, h:112, stage:1},
    {id:'n2', x:488, y:448, w:160, h:96, stage:2},
    {id:'n3', x:704, y:448, w:160, h:96, stage:3},
    {id:'n4', x:920, y:448, w:160, h:96, stage:4},
    {id:'n7', x:704, y:632, w:160, h:96, stage:3, added:true},
    {id:'n5', x:920, y:784, w:160, h:96, stage:4},
    {id:'n6', x:1136, y:784, w:160, h:96, stage:5}
  ],
  order: ['n1','n2','n3','n7','n4','n5','n6'],
  diamonds: [ {id:'d1', x:480, y:268, w:176, h:120}, {id:'d2', x:912, y:600, w:176, h:128} ],
  /* polyline connectors [points], color, dashed, arrow */
  edges: [
    {p:[[432,328],[478,328]]},
    {p:[[568,268],[568,250],[352,250],[352,270]], label:['No',580,251]},
    {p:[[568,388],[568,446]], label:['Yes',580,409]},
    {p:[[648,496],[702,496]]},
    {p:[[864,480],[918,480]]},
    {p:[[1000,544],[1000,598]]},
    {p:[[912,664],[888,664],[888,512],[918,512]], label:['Not yet',816,600]},
    {p:[[1000,728],[1000,782]], label:['$reached',1012,747]},
    {p:[[1080,832],[1134,832]]},
    {p:[[1080,496],[1134,496]], color:'#A3195B', dash:true, label:['$tactic',1086,468]},
    {p:[[784,544],[784,630]], color:'#1D6B4F', dash:true}
  ],
  checks: [ {x:480,y:440,node:'n2'}, {x:696,y:440,node:'n3'}, {x:912,y:440,node:'n4'} ],
  bolts: [ {x:264,y:264,node:'n1'}, {x:506,y:440,node:'n2'}, {x:912,y:776,node:'n5'} ],
  see: [ {x:368,y:262,to:'SeeOutlook'}, {x:584,y:438,to:'SeeRegister'}, {x:800,y:438,to:'SeeWelcome'}, {x:1016,y:774,to:'SeeSalesAlert'}, {x:1232,y:774,to:'SeeScorecard'} ]
};

/* Branches, feedback loops and campaign bursts drawn on top of the shared flow.
   k: branch | loop | burst. edge: dashed connector points. Each one is a proposal the team keeps or drops. */
const BRANCHES = {
  u2k: [
    {id:'b1', k:'branch', x:272, y:448, w:160, h:112, kick:'Never signs up', t:'Keep reaching them with ads',
     d:'Some readers never share their email, so we never learn who they are. Brand ads and retargeting (showing our ads again to people who visited our site) keep bringing them back, so they may sign up later.', owner:'Advisor audience team, with the paid media team', ch:['Paid media', 'Social', 'Web'],
     ask:'Who is responsible for readers who never sign up, during a campaign and after it ends? Today nobody clearly is.', edge:[[352,386],[352,446]]},
    {id:'b2', k:'branch', x:488, y:632, w:160, h:112, kick:'Email not recognized', t:'Wealth sales desk calls them',
     d:"Someone signs up, but we can't match their details to an advisor we know. If they did something valuable, such as downloading a model portfolio guide, the internal wealth sales desk calls to find out who they are. This builds on the lead management pilot.", owner:'Wealth sales desk, with the Advisor audience team', ch:['Sales connection'],
     ask:'Which actions are valuable enough to justify a call from the wealth sales desk?', edge:[[568,546],[568,630]]},
    {id:'b3', k:'burst', x:272, y:784, w:376, h:96, kick:'Campaign burst · 3 months', t:'ETF or tax-efficient investing push',
     d:'A time-bound campaign plugs into step 1. Paid media brings new readers in, and the always-on journey does the rest.', owner:'Audience team', ch:['Paid media', 'Web', 'Email'],
     ask:'Which campaigns next year should run as bursts inside this journey?'}
  ],
  event: [
    {id:'b1', k:'burst', x:272, y:784, w:376, h:96, kick:'Campaign burst · event season', t:'Global Investment Summit',
     d:'One event plugs into the always-on follow-up journey for its run. Follow-up keeps going after the event ends.', owner:'Audience team, with the events team', ch:['Events', 'Email', 'Web'],
     ask:'Which other events should plug into this journey the same way?'}
  ],
  sales: [
    {id:'b1', k:'branch', x:272, y:448, w:160, h:112, kick:'Before the meeting', t:'SRG lead sees what the firm has read',
     d:'A short view of what contacts at the firm read and clicked, ready before the meeting.', owner:'Audience team prepares it; the SRG lead uses it', ch:['Sales connection'],
     ask:'What would the SRG lead want to see before walking into the meeting?', edge:[[352,446],[352,388]]},
    {id:'b2', k:'loop', x:704, y:784, w:160, h:112, kick:'Feedback loop', t:'Meeting notes start the next journey',
     d:'What the SRG lead logs after the meeting updates the profile and can put contacts on a new journey.', owner:'SRG lead logs it; the audience team acts on it', ch:['Sales connection', 'Email'],
     ask:'Which meeting notes should automatically start a new journey?', edge:[[918,832],[866,832]]},
    {id:'b3', k:'burst', x:272, y:784, w:376, h:96, kick:'Campaign burst · topic', t:'Active ETF conversations',
     d:'When the SRG lead starts talking with a firm about active ETFs, the matching topic journey runs alongside the conversation, so interest stays up between meetings.', owner:'Audience team, in sync with Sales', ch:['Email', 'Web', 'Sales connection'],
     ask:'How does Sales tell Marketing a topic conversation has started?'}
  ]
};
const BRANCH_STYLE = {branch:{c:'#5B3591', bg:'#F7F2FC', l:'Branch'}, loop:{c:'#1D6B4F', bg:'#F1FAF5', l:'Feedback loop'}, burst:{c:'#B26A00', bg:'#FFF8EC', l:'Campaign burst'}};
const CENTRAL_OWNER = 'Central rules owner (to confirm)';
/* Channel phasing: email and web go live first */

/* Node meta shared by every journey: the RACI rows and the agent behind each step */
const NODE_META = {
  n1:{tag:'OWNED', raci:'r1-2', also:'r2-2', agent:'audience1', line:'Audiences · Content'},
  n2:{tag:'OWNED', raci:'r1-5', also:'r2-1', agent:'audience2', line:'Audiences · Consent'},
  n3:{tag:'OWNED', raci:'r1-10', also:'r2-5', agent:'content', line:'Content · Approvals'},
  n4:{tag:'RE-MARKET', raci:'r1-12', also:'r2-4', agent:'tagging', line:'Rules · Content'},
  n7:{tag:'ADDED', raci:'r1-10', also:'r2-9', agent:'content', line:'Audience version'},
  n5:{tag:'SALES', raci:'r2-7', also:'r1-15', agent:'salessignal', line:'Sales · Signals'},
  n6:{tag:'LEARN', raci:'r1-16', also:'r2-8', agent:'signals', line:'Measures · Learning'}
};

/* Channels, timing and tactic type for each step. Based on CG's journey frameworks:
   an entry trigger, then Day 0 to Week 4 by channel, with CG's tactic types. */
const CHANNELS = [
  {k:'Email', ic:'mail', lane:'Email'},
  {k:'Web', ic:'globe', lane:'Web'},
  {k:'Events', ic:'calendar', lane:'Events'},
  {k:'Sales connection', ic:'phone', lane:'Sales'},
  {k:'Paid media', ic:'megaphone', lane:'Paid media'},
  {k:'Social', ic:'share', lane:'Social'}
];
/* Older channel names map onto the six channels we use. */
const CH_MAP = {'Search (SEO/SEM)':'Web', 'CI Pro':'Web', 'Paid social':'Paid media', 'LinkedIn':'Social', 'Event or webinar':'Events', 'Salesforce alert':'Sales connection', 'Sales call or meeting':'Sales connection', 'Reporting (CJA)':null};
const chNorm = list => [...new Set((list || []).map(k => k in CH_MAP ? CH_MAP[k] : k).filter(Boolean))].sort((x, y) => CHANNELS.findIndex(c => c.k === x) - CHANNELS.findIndex(c => c.k === y));
const LANES = ['Email', 'Web', 'Events', 'Sales', 'Paid media', 'Social'];
const TIMES = ['Day 0', 'Week 1', 'Week 2', 'Week 3', 'Week 4+', 'Ongoing'];
const TACTICS = {'Experience':'#3FA7A0', 'Owned (Organic)':'#2B5797', 'Paid':'#6B2453', 'Re-Market':'#4A90D9', 'Re-Target':'#8E8E8E', 'SEO/SEM':'#2E7D6B', 'Sales':'#A3195B', 'Measure':'#5B6472'};
const STEP_CH_DEFAULT = {
  n1:{ch:['Web','Paid media','Social'], col:[0,0], when:'Any day: the way in', tac:'Owned (Organic)'},
  n2:{ch:['Web'], col:[0,0], when:'Day 0', tac:'Owned (Organic)'},
  n3:{ch:['Email'], col:[0,1], when:'Day 0 to Week 1', tac:'Owned (Organic)'},
  n7:{ch:['Email'], col:[1,1], when:'Week 1', tac:'Owned (Organic)'},
  n4:{ch:['Email','Web'], col:[2,3], when:'Weeks 2 and 3', tac:'Re-Market'},
  n5:{ch:['Sales connection'], col:[4,4], when:'When the threshold is reached', tac:'Sales'},
  n6:{ch:[], col:[5,5], when:'Monthly, against a holdout', tac:'Measure'}
};
const STEP_CH = {
  u2k:{
    n1:{ch:['Web','Paid media','Social'], col:[0,0], when:'Any day someone reads the outlook', tac:'Owned (Organic)'},
    n2:{ch:['Web'], col:[0,0], when:'Day 0: signs up with an email', tac:'Owned (Organic)'},
    n3:{ch:['Email','Web'], col:[0,1], when:'Day 0 welcome, orientation in Week 1', tac:'Owned (Organic)'},
    n7:{ch:['Email'], col:[1,1], when:'Week 1', tac:'Owned (Organic)'},
    n4:{ch:['Email','Web','Paid media','Social'], col:[2,4], when:'One email a week, Weeks 2 to 4', tac:'Re-Market'},
    n5:{ch:['Sales connection'], col:[4,4], when:'When engagement reaches the agreed level', tac:'Sales'},
    n6:{ch:[], col:[5,5], when:'Monthly, against a holdout', tac:'Measure'}
  },
  event:{
    n1:{ch:['Email','Web','Events','Social'], col:[0,0], when:'Any day an event opens for registration', tac:'Owned (Organic)'},
    n2:{ch:['Events'], col:[0,0], when:'Event day: attendance lands from Cvent', tac:'Experience'},
    n3:{ch:['Email'], col:[1,1], when:'Thank-you within a day, recording in Week 1', tac:'Owned (Organic)'},
    n7:{ch:['Email'], col:[1,1], when:'Week 1', tac:'Owned (Organic)'},
    n4:{ch:['Email','Web'], col:[2,3], when:'Weeks 2 and 3', tac:'Re-Market'},
    n5:{ch:['Sales connection'], col:[1,1], when:'Within two days of the event', tac:'Sales'},
    n6:{ch:[], col:[5,5], when:'After each event, and quarterly', tac:'Measure'}
  },
  sales:{
    n1:{ch:['Sales connection'], col:[0,0], when:'Any day a meeting is logged', tac:'Sales'},
    n2:{ch:['Sales connection'], col:[0,0], when:'Day 0: the meeting is logged in Salesforce', tac:'Sales'},
    n3:{ch:['Email'], col:[0,1], when:'Recap within two days', tac:'Owned (Organic)'},
    n7:{ch:['Email'], col:[1,1], when:'Week 1', tac:'Owned (Organic)'},
    n4:{ch:['Email','Web','Social'], col:[2,4], when:'Weekly until the next step is booked', tac:'Re-Target'},
    n5:{ch:['Sales connection'], col:[5,5], when:'Weekly digest to the Sales contact', tac:'Sales'},
    n6:{ch:[], col:[5,5], when:'Monthly: next step booked, won and lost', tac:'Measure'}
  }
};

/* The worked journeys */
const JOURNEYS = {
  u2k: {
    id:'u2k', num:1, session:1, name:'Unknown to Known', badge:'Reach', icon:'users', kind:'Pull',
    blurb:'Paid media and content bring people in. A short sign-up that asks only for an email (to read the full outlook) makes them known, before we ask them to register for CI Pro. They then move through our own channels until they are ready for a Sales connection.',
    tests:['What changes once AEP runs it','How rules handle audience overlap'],
    example:'Example: market outlook and CI Pro', briefTitle:'Unknown to Known: market outlook to CI Pro',
    kpis:['Time from brief to live','Reach: identified people','Unknown to known, time to qualification','Entries, how fast we notice a signal','Progression, filtered engagement, meetings booked','Lift against a holdout, conversion'],
    diamonds:['Signs up with an email to read more?','Engagement threshold reached?'], reached:'Reached', tacticIf:'if in J3',
    tactic:{t:'Already in sales follow-up?', s:'Pops up as overlap 2'}, overlap:2,
    nodes:{
      n1:{t:'Engage with market outlook content', d:'Outlook articles on the web, paid media and social bring readers in. Nobody is known yet.', kind:'Pull', status:'agreed'},
      n2:{t:'Becomes known', d:"We match the email to a person we already know of and connect it to what they read before signing up.", kind:'Pull', status:'changed'},
      n3:{t:'CI Pro invitation and welcome', d:'Once we know who they are, they get a welcome email the same day and an invitation to register for CI Pro. Asking for CI Pro registration later, not first, removes the biggest hurdle.', kind:'Push', status:'notyet'},
      n4:{t:'Outlook nurture', d:'Three nurture emails on what the outlook means for client conversations.', kind:'Push', status:'notyet'},
      n5:{t:'Sales gets an alert', d:'Once engagement reaches the agreed level, Sales gets an alert with what the person read.', kind:'Push', status:'changed'},
      n6:{t:'Measure and learn', d:'Results against a holdout feed the next brief.', kind:'Push', status:'notyet'},
      n7:{t:'Audience step', d:'A step only this audience adds.', kind:'Push', status:'notyet'}
    },
    aud:{
      Institutional:{setup:'Outlook readers not yet known. Institutional readers get our version.', n5:'Institutional Sales gets an alert', n7:'Consultant gets a plan-level summary', n7d:'Consultants who advise several plan sponsors get a plan-level summary instead of the nurture.', n2d:"The new profile is matched to a plan sponsor or consultant firm and the visitor's earlier behavior.", pop:'Someone who met their Sales contact last week just registered'},
      Advisor:{setup:'Advisors reading the outlook who are not yet known', n5:'Wholesaler gets an alert', n7:'CI Pro For You tile shows the next piece', n7d:'Once registered, the CI Pro For You tile shows the next piece the advisor should read.', n2d:"We match the email to an advisor we already know of, using CRM and industry data such as Broadridge and DST, and connect it to what they read before signing up.", pop:'Someone who met their Sales contact last week just registered'},
      SRG:{setup:'Outlook readers at enterprise clients: dealers, broker-dealers and platforms', n5:'SRG relationship lead gets a firm summary', n7:'Home office gets a platform-level view', n7d:'The home office sees a platform-level view of engagement across its advisors.', n2d:'The new profile is matched to the enterprise client firm, so SRG sees engagement across the firm.', pop:'Someone who met their Sales contact last week just registered'}
    },
    setup:{goal:'Known contacts, then CI Pro members', out:'In Sales follow-up or opted out', rules:'Ranks below a product launch. One email a week.', content:'Web promo, welcome email, three nurture emails', channels:'Email, web, paid media and social, with Sales connection', measures:'Unknown to known, reach, engagement, meetings booked', sales:'Alerted at a set engagement level', approves:'Audience team'},
    audName:'Market Outlook',
    target:"US financial advisors who engage with CG's market outlook. That covers unknown web and paid media and social visitors (the goal is to make them known) and known advisors already in CRM (the goal is consistent engagement).",
    segments:['RIAs', 'Wirehouse and broker-dealer advisors', 'Retirement plan advisors'],
    confirm:'Alpha proposes these segments. CG needs to confirm which ones are in scope.',
    source:'Web, paid media and social behavior for unknown visitors, email sign-ups and CI Pro registration for newly known advisors, CRM for existing ones.',
    enters:'Reads or downloads outlook content', leaves:'Finishes the nurture, opts out, or gets a Sales alert and moves to the sales-led journey',
    keptOut:'Institutional consultants and plan sponsors who register for CI Pro go to the institutional orientation (overlap 1). PCS contacts go to whatever PCS decides. End investors are never targeted.', outShort:'Institutional, PCS and end investors',
    clash:['Live product launch','Sales follow-up','This journey'], cap:1,
    assets:[['Web promo',2],['Welcome email',2],['Nurture 1',1],['Nurture 2',0],['Nurture 3',0]],
    buildNote:'Email and web first, then paid media and social.',
    measures:['Unknown to known','Reach','Consistent engagement','Meetings booked'],
    brief:{
      business:'About 90% of site visitors are unknown today. Why now: the LTSP milestone is at least 20% growth in engagement with known audiences by YE 2027 [CG to confirm].',
      objective:'Turn outlook readers into known contacts through a short email sign-up, invite them to CI Pro, then nurture them until Sales can have a useful conversation. Measure: unknown-to-known rate and meetings booked.',
      audience:'People reading outlook content on capitalgroup.com who are not yet known. Out: anyone in Sales follow-up or opted out. For Institutional: these readers go to the institutional version.',
      learnings:"What we know: reach and consistent engagement are today's leading KPIs. What we don't know: [to fill with I&A].",
      design:'Outlook content, then a short email sign-up to read the full outlook (pull), then a CI Pro invitation, then a short nurture (push) until Sales is alerted. Test against a holdout. Sales follow-up leads after a sales touch.',
      rules:'Exit on booking a meeting or opting out. Weekly email cap. Consent captured once at registration.'
    },
    creative:[['Web promo','Register to keep your outlook current','Register for CI Pro'],['Welcome email','You are in, here is what is next','Explore CI Pro'],['Nurture emails (3)','What it means for client conversations','Book a meeting']]
  },
  event: {
    id:'event', num:2, session:2, name:'Event Follow-Up', badge:'Consistency', icon:'building', kind:'Pull',
    blurb:'One always-on journey that every event plugs into. Registering or attending is the way in, then months of follow-up alongside Sales. The Global Investment Summit is one campaign burst inside it.',
    tests:['Any event feeding one follow-up journey','A campaign burst inside always-on'],
    example:'Example: Global Investment Summit', briefTitle:'Event Follow-Up: Global Investment Summit',
    kpis:['Time from brief to live','Invited and registered','Registered to attended','Time to first follow-up','Engagement after the event, meetings booked',"Attendee to meeting, next year's invite list"],
    diamonds:['Attended or watched?','Engagement threshold reached?'], reached:'Reached', tacticIf:'if in J3',
    tactic:{t:'Already in sales follow-up?', s:'Pops up as overlap 3'}, overlap:3,
    nodes:{
      n1:{t:'Registers for any event', d:'Registration for any CG event or webinar is the way in.', kind:'Pull', status:'agreed'},
      n2:{t:'Joins event follow-up', d:'Attendance from Cvent lands in the profile and starts follow-up. Non-attendees get the recording.', kind:'Pull', status:'changed'},
      n3:{t:'Thank-you and recording', d:'A thank-you note within a day, then the recording and session recap.', kind:'Push', status:'notyet'},
      n4:{t:'Topic nurture', d:'Two topic emails on the sessions the person attended.', kind:'Push', status:'notyet'},
      n5:{t:'Relationship manager gets a summary', d:'Sales gets a summary of what the person attended and read.', kind:'Push', status:'changed'},
      n6:{t:'Measure and learn', d:"Attendance to meeting rate feeds next year's invite list.", kind:'Push', status:'notyet'},
      n7:{t:'Audience step', d:'A step only this audience adds.', kind:'Push', status:'notyet'}
    },
    aud:{
      Institutional:{setup:'Anyone who registers for or attends a CG event', n5:'Relationship manager gets a summary', n7:'Consultant gets the session recap', n7d:'Consultants get a session recap they can pass to the plan sponsors they advise.', pop:'An SRG contact just registered for the Summit'},
      Advisor:{setup:'Advisors who register for any CG event or webinar', n5:'Wholesaler gets a summary', n7:"Recap for the advisor's team", n7d:"A recap the advisor can share with their team.", pop:'An advisor in Sales follow-up just registered for a webinar'},
      SRG:{setup:'Enterprise client contacts who register for any CG event', n5:'SRG relationship lead gets a firm summary', n7:'Home office gets a firm attendance recap', n7d:'The home office gets a recap of who from the firm attended.', pop:'Advisors at the same enterprise client also registered'}
    },
    setup:{goal:'Follow up within a week, then nurture to a meeting', out:'In Sales follow-up or opted out', rules:'Below a product launch. One email a week.', content:'Thank-you, recording, recap, topic nurture', channels:'Events, email and web, with Sales connection', measures:'Attended, time to follow-up, meetings', sales:'Alerted at a set engagement level', approves:'Audience team'},
    audName:'Global Investment Summit',
    target:'Top plan sponsors and their investment consultants, both clients and prospects, from NACG and EACG coverage. A small named invite list built jointly by the Institutional audience team and Institutional Sales.',
    segments:['Plan sponsors', 'Investment consultants', 'Clients', 'Prospects'],
    confirm:'CG to confirm whether advisors and SRG firm contacts stay out.',
    source:"The named list from Sales and the audience team. There's no open self-registration.",
    enters:'On the invite list. People are then classified as sponsor or consultant, and client or prospect', leaves:'Declines, finishes the post-event track, or Sales takes the relationship over (RFP or due diligence)',
    keptOut:'Advisors and SRG firm contacts, unless CG decides otherwise (overlap 3). Accounts in an active RFP are held back if Sales asks.', outShort:'Advisors, SRG firm contacts, active RFPs',
    clash:['Live product launch','Sales follow-up','This journey'], cap:1,
    assets:[['Thank-you note',2],['Recording email',2],['Session recap',1],['Topic nurture 1',0],['Topic nurture 2',0]],
    buildNote:'Attendance comes in from Cvent. Email and web first.',
    measures:['Registered to attended','Time to follow-up','Consistent engagement','Meetings booked'],
    brief:{
      business:'Events cost a lot and the follow-up is uneven. Attendees who hear from us within a week are more likely to meet Sales [CG to confirm].',
      objective:'Turn every event attendee into an ongoing conversation. Follow up within a week, then nurture on the topics they attended.',
      audience:'Anyone who registers for or attends a CG event. Out: anyone in Sales follow-up or opted out. For Institutional: plan sponsors and consultants, with RM personal invites first.',
      learnings:"Attendance and follow-up time are tracked today, unevenly by event. What we don't know: the best follow-up window [to fill with I&A].",
      design:'Registration or attendance (pull) starts it. Recap and recording, then topic nurture (push). Each event is a campaign burst inside it.',
      rules:'Exit on a meeting, opting out or 90 days. RMs can send a personal note first. Consent captured at registration.'
    },
    creative:[['Thank-you note','Thanks for joining us','Watch the recording'],['Session recap','The three ideas worth keeping','Read the recap'],['Topic nurture (2)','More on what you came for','Book a meeting']]
  },
  sales: {
    id:'sales', num:3, session:3, name:'Sales Follow-Up', badge:'Sales-ready', icon:'calendar', kind:'Pull',
    blurb:'Marketing runs a journey in sync with the Sales conversation: a view of what the firm has read before the meeting, follow-up after it, and meeting notes that feed back in and start the next journey.',
    tests:['How Marketing stays in sync with a sales conversation','Meeting notes feeding back into new journeys'],
    example:'Example: after a meeting with a Sales contact', briefTitle:'Sales Follow-Up: after a meeting',
    kpis:['Time from brief to live','Meetings logged','Time from meeting to log','Time to first follow-up','Content engaged, next step booked','Won and lost returned to Sales'],
    diamonds:['Meeting logged in Salesforce?','Next step booked?'], reached:'Booked', tacticIf:'if in J1',
    tactic:{t:'Also in Unknown to known?', s:'Pops up as overlap 5'}, overlap:5,
    nodes:{
      n1:{t:'Meets their Sales contact', d:'A meeting with a Sales contact is where it starts.', kind:'Pull', status:'agreed', tag:'SALES'},
      n2:{t:'Enters sales follow-up', d:'A logged meeting in Salesforce starts follow-up. The Sales contact picks the topics.', kind:'Pull', status:'changed'},
      n3:{t:'Recap and follow-up content', d:'A meeting recap within two days, with the content the Sales contact picked.', kind:'Push', status:'notyet'},
      n4:{t:'Topic pieces', d:'Two topic pieces until the next step is booked.', kind:'Push', status:'notyet'},
      n5:{t:'Results go back to Sales', d:'What the person read and did goes back to Sales, with won and lost results.', kind:'Push', status:'changed'},
      n6:{t:'Measure and learn', d:'Next step booked and won and lost results feed the next brief.', kind:'Push', status:'notyet'},
      n7:{t:'Audience step', d:'A step only this audience adds.', kind:'Push', status:'notyet'}
    },
    aud:{
      Institutional:{setup:'Anyone a Sales contact met and logged', n5:'Results go back to Sales', n7:'Consultant gets a plan-level recap', n7d:'Consultants get a plan-level recap of the meeting.', pop:'A second Sales team just logged a meeting with the same contact'},
      Advisor:{setup:'Advisors a wholesaler met and logged', n1:'Meets their wholesaler', n5:'Results go back to the wholesaler', n7:"Advisor's team gets the recap", n7d:"The advisor's team gets the recap too.", n2d:'A logged meeting in Salesforce starts follow-up. The wholesaler picks the topics.', pop:'A second wholesaler just logged a meeting with the same advisor'},
      SRG:{setup:'Enterprise client contacts an SRG lead met', n1:'Meets their SRG relationship lead', n5:'Results go back to the SRG lead', n7:'Home office gets a firm-level recap', n7d:'The home office gets a firm-level recap.', n2d:'A logged meeting in Salesforce starts follow-up. The SRG lead picks the topics.', pop:'A wholesaler just logged a meeting with an advisor at the same firm'}
    },
    setup:{goal:'A warmer next conversation', out:'Opted out or in an RFP quiet period', rules:'Leads after a sales touch. One email a week.', content:'Recap, follow-up content, topic pieces', channels:'Sales connection, email and web', measures:'Time to follow-up, next step booked', sales:'Gets results back', approves:'Audience team'},
    audName:'Sales-Led Enterprise Client Journey',
    target:"Known contacts at enterprise clients (broker-dealers, platforms and home offices) with an SRG relationship lead meeting or call logged in CRM in the last X days, limited to SRG coverage priorities.",
    segments:['Priority-tier firms', 'Every logged touch'], segDefault:['Priority-tier firms'], segOne:true,
    confirm:'Open choice: every touch qualifies, or only priority-tier firms. Alpha suggests starting with priority tiers so the content library and Sales capacity stay manageable.',
    source:'The CRM activity log, with the meeting topic classified (for example, model portfolios).',
    enters:'A logged touch with a usable topic', leaves:'Next meeting booked, no engagement after X weeks, or the SRG lead asks to stop',
    keptOut:'Contacts the SRG lead flags "do not contact," and advisors at the same firm already in a wholesaler follow-up (overlap 5).', outShort:'Do-not-contact and wholesaler-led advisors',
    clash:['This journey after a sales touch','Event follow-up','Unknown to known nurture'], cap:1,
    assets:[['Meeting recap',2],['Follow-up content',2],['Topic piece 1',1],['Topic piece 2',0],['Results to Sales',0]],
    buildNote:'Meetings come in from Salesforce. Email first.',
    measures:['Time to follow-up','Content engaged','Next step booked','Won and lost returned'],
    brief:{
      business:'Sales meetings end without consistent follow-up, and Marketing rarely hears what happened next [CG to confirm].',
      objective:'Follow every logged meeting with relevant content within two days, and send results back so the next conversation starts warmer.',
      audience:'Anyone a Sales contact met and logged in Salesforce. Out: opted out, or in an RFP quiet period [to confirm]. For Institutional: the relationship manager picks the topics.',
      learnings:"Meetings are logged in Salesforce, often days late. What we don't know: how fast follow-up has to land [to fill with I&A].",
      design:'A logged meeting (pull) starts it. A recap and follow-up content, then topic pieces (push) until the next step is booked. Results go back to Sales.',
      rules:'Leads after a sales touch. Exit on a booked next step, opting out or 60 days. Consent applies.'
    },
    creative:[['Meeting recap','What we covered, and what is next','Reply to your Sales contact'],['Follow-up content','The pieces you asked about','Read more'],['Topic pieces (2)','Going deeper on your topics','Book the next step']]
  }
};

/* Overlaps. q1 and q3 options are specific; q2 and q4 are the same everywhere */
const Q2 = ['Lead audience team','CI Pro / programs','Marketing Operations','Sales','Leadership forum'];
const Q4_TIER = ['Global','Journey','Audience'];
const Q4_RULE = ['Priority','Suppression','Frequency cap','Exclusion'];
const OVERLAPS = [
  {id:1, t:'Institutional consultant registers for CI Pro', at:'Engage with outlook content', journeys:['u2k','event'],
   head:'A consultant who advises several plan sponsors registers for CI Pro',
   sub:'CI Pro is built for advisors. The consultant now qualifies for the advisor welcome and the institutional outlook nurture.',
   week:[['Mon','u2k','Reads the outlook'],['Tue','u2k','Registers for CI Pro'],['Tue','u2k','Advisor welcome email'],['Wed','event','Invitation to a plan sponsor webinar'],['Thu','u2k','Outlook nurture email']],
   q1:['Unknown to known','Event follow-up','Merge into one touch','Pause one'], q3:['Institutional welcome only','Advisor welcome only','Plan-level summary','No email this week'],
   lens:'Would the answer change if the consultant only advises one plan sponsor?', ai:'Should the audience agent route consultants to the institutional version on its own, or suggest it for a person to approve?', feeds:'Feeds on-site open questions #4 (AEP, CCE and SFMC) and #8 (cross-audience lead).'},
  {id:2, t:'Someone already in sales follow-up registers', at:'Becomes known', journeys:['u2k','sales'],
   head:'Someone met their Sales contact last week, then reads the outlook and registers for CI Pro',
   sub:'Sales follow-up is already running. Registration now starts the welcome and the outlook nurture. Both land in the same week.',
   week:[['Mon','sales','Meets their Sales contact'],['Tue','sales','Follow-up email: topics from the meeting'],['Wed','u2k','Registers for CI Pro'],['Wed','u2k','Welcome email'],['Thu','u2k','Outlook nurture email'],['Thu','sales','Follow-up content, second email'],['Fri','event','Event invitation']],
   q1:['Unknown to known','Sales follow-up','Merge into one touch','Pause one','Sales decides'], q3:['Welcome only','Follow-up only','Welcome now, nurture after','Sales call, no email'],
   lens:'Would the answer change for a consultant who advises several plan sponsors?', ai:'An audience agent flags the overlap before either send. Should it hold one send on its own, or only suggest, with a person approving?', feeds:'Feeds on-site open questions #8 (who leads cross-audience journeys) and #2 (global rules).'},
  {id:3, t:'SRG contact attends the Summit', at:'Event follow-up starts', journeys:['event','sales'],
   head:'A contact at an enterprise client attends the Summit while their firm is in an SRG conversation',
   sub:'Event follow-up wants to send the recap and topic nurture. The SRG lead is mid-conversation with the firm.',
   week:[['Mon','event','Attends the Summit'],['Tue','event','Thank-you note'],['Wed','sales','SRG lead meets the home office'],['Wed','event','Recording email'],['Thu','sales','Follow-up content from the SRG lead'],['Fri','event','Topic nurture 1']],
   q1:['Event follow-up','Sales follow-up','Merge into one touch','Pause one'], q3:['Thank-you only','SRG lead sends the recap','Recap now, nurture after','Nothing until the SRG lead says'],
   lens:'Would the answer change if the contact were an advisor at the firm, not the home office?', ai:'Should the sales signal agent tell the SRG lead before the event follow-up sends?', feeds:'Feeds on-site open questions #8 (cross-audience lead) and #5 (first channels).'},
  {id:4, t:'Recording cleared for institutional only', at:'Session content goes out', journeys:['event'],
   head:'The Summit recording is cleared for institutional audiences only',
   sub:'Advisors who attended expect the recording. Compliance cleared it for institutional use only.',
   week:[['Mon','event','Advisor attends the Summit'],['Tue','event','Thank-you note'],['Wed','event','Recording email (institutional)'],['Thu','event','Advisor asks for the recording']],
   q1:['Build an advisor version','Send the recap instead','Hold the recording','Merge into one touch'], q3:['Recap only','Advisor-cleared clips','Nothing until cleared','Wholesaler sends a note'],
   lens:'Who pays for the advisor version, and how fast can Compliance clear it?', ai:'Should the compliance agent flag content cleared for one audience before it enters another journey?', feeds:'Feeds on-site open question #7 (Compliance turnaround).'},
  {id:5, t:'Two Sales teams want the next touch', at:'Sales gets an alert', journeys:['sales','u2k'],
   head:'Two Sales teams log a meeting with the same contact in the same week',
   sub:'Both want their follow-up to send. The contact would get two recaps and two sets of topic pieces.',
   week:[['Mon','sales','Wholesaler meeting logged'],['Tue','sales','Recap from team A'],['Wed','sales','SRG lead meeting logged'],['Thu','sales','Recap from team B'],['Fri','u2k','Outlook nurture email']],
   q1:['First meeting leads','Latest meeting leads','Merge into one touch','Sales decides'], q3:['One recap, both topics','Two recaps','Recap from the first team only','Sales call, no email'],
   lens:'Does the answer change if one of the teams is Institutional Sales?', ai:'Should the sales signal agent tell both teams before the second recap sends?', feeds:'Feeds on-site open question #8 (cross-audience lead).'},
  {id:6, t:'Meeting logged days late', at:'Follow-up starts', journeys:['sales'],
   head:'A meeting is logged in Salesforce six days after it happened',
   sub:'The two-day follow-up window has passed. The recap would land a week late.',
   week:[['Mon','sales','Meets their Sales contact'],['Sat','sales','Meeting logged'],['Mon','sales','Recap email, a week late']],
   q1:['Send the recap anyway','Skip to topic pieces','Sales sends a personal note','Pause one'], q3:['Late recap','Topic piece only','Personal note from Sales','Nothing'],
   lens:'What is the longest delay where a recap still helps?', ai:'Should the meeting assistant prompt the Sales contact to log the meeting the same day?', feeds:'Feeds on-site open question #9 (measures).'},
  {id:7, t:'One person qualifies for all three', at:'Any entry, in session 3', journeys:['u2k','event','sales'],
   head:'One person registers, attends an event and meets Sales in the same week',
   sub:'All three journeys want to send. With no rule they would get seven messages in five days.',
   week:[['Mon','u2k','Registers for CI Pro'],['Mon','u2k','Welcome email'],['Tue','event','Attends a webinar'],['Wed','event','Thank-you note'],['Wed','sales','Meets their Sales contact'],['Thu','sales','Recap email'],['Thu','u2k','Outlook nurture email'],['Fri','event','Recording email']],
   q1:['Sales follow-up','Event follow-up','Unknown to known','Merge into one touch'], q3:['One weekly digest','Sales recap only','Welcome and recap only','Sales call, no email'],
   lens:'Is a global frequency cap enough, or does this need a journey priority?', ai:'Should the audience agent hold sends over the cap on its own, with a person reviewing after?', feeds:'Feeds on-site open questions #2 (global rules) and #6 (consent).'}
];

const OPEN_QUESTIONS = [
  ['#1 Governance forum','Not covered'],['#2 Global rules','Not covered'],['#3 Marketing Operations and TMT / MarTech','Not covered'],['#4 AEP, CCE and SFMC','Not covered'],
  ['#5 First channels','Not covered'],['#6 Consent','Not covered'],['#7 Compliance turnaround','Not covered'],['#8 Cross-audience lead','Not covered'],
  ['#9 Measures','Not covered'],['#10 Shared language','Not covered'],['#11 AI and Run and tune','Not covered']
];

/* Where each overlap pops up: journey -> step -> overlap ids. Reaching the step opens it. */
const OV_AT = {
  u2k:   {n1:[1], n2:[2], n4:[7], n5:[5]},
  event: {n2:[3], n3:[4], n4:[7]},
  sales: {n1:[5], n2:[6], n4:[7]}
};

/* Seed: the state the room starts from. "Clear all answers" brings it back. */
function seedState(){
  // Workshop start: no table has reacted yet. Answers fill in as tables agree, challenge and decide.
  const S = {v:4, aud:'Institutional', cur:'u2k', jv:{}, raci:{}, forum:{}, ov:{}, agents:{}, dec:[], parking:[], custom:{}, briefs:{}, hub:{}, created:Date.now()};
  AUDS.forEach(a=>{S.raci[a]={}; S.ov[a]={}});
  return S;
}

/* =================== SET IT UP: QUESTIONS =================== */
/* Every answer, decider and informer is a proposal for the room to edit.
   Step 2 uses the audience definitions. Steps 3 to 6 are Alpha proposals based on RACI 1. Step 1 is the brief. */
const STEP_Q_META = {
  2: {intro:'These questions define who this journey is for.', ai:['Audience agent', 'Flags people already in another live journey and proposes who to add or hold. A person approves who enters.'], comp:'Exclusions that rest on regulation are confirmed with Legal and Compliance.', src:'RACI 1 rows 2 and 8'},
  3: {intro:'These questions settle how this journey behaves next to every other journey.', ai:['Audience agent', 'Flags over-contact and clashes with other journeys before a send goes out. A person decides what changes.'], comp:'Which messages always send is confirmed with Legal and Compliance.', src:'RACI 1 rows 6, 7 and 8'},
  4: {intro:'These questions settle what content the journey needs and how it gets approved.', ai:['Content agent and Compliance agent', 'The content agent suggests reuse and versions. The compliance agent checks drafts against disclosures before Compliance reviews them.'], comp:'Compliance and Legal approve content and disclosures. Approval is never removed.', src:'RACI 1 rows 9, 10 and 11'},
  5: {intro:'These questions settle the data, the build and what must pass before go-live.', ai:['Journey check agent', 'Checks consent, suppression, rules and links before go-live, and lists anything missing.'], comp:'Consent and data use are confirmed with Legal and Compliance and EDO.', src:'RACI 1 rows 5, 12, 13 and 14'},
  6: {intro:'These questions settle how we know it works, when Sales steps in, and who says go.', ai:['Signals agent', 'Watches the scorecard once live and raises what needs a decision, with the evidence.'], comp:'Go-live needs Compliance sign-off on content and consent.', src:'RACI 1 rows 15 to 18'}
};
// [question, proposed answer, open point, who decides, who informs]
const STEP_Q = {
  u2k: {
    2: [
      ['Who is it for?', "US financial advisors who engage with CG's market outlook. That covers unknown web and paid media and social visitors, where the goal is to make them known, and known advisors already in CRM, where the goal is consistent engagement. Segments to name in the brief: RIAs, wirehouse and broker-dealer advisors, and retirement plan advisors.", 'Alpha proposes these segments. CG confirms which are in scope.', 'Advisor audience team', 'I&A, Sales'],
      ['Who is kept out, or sent elsewhere?', 'Institutional consultants and plan sponsors who register for CI Pro go to the institutional orientation (scenario 1). PCS contacts go wherever PCS decides. End investors are never targeted.', '', 'Advisor audience team', 'Institutional audience team, PCS, Compliance and Legal'],
      ['Where do we find them?', 'Web, paid media and social behavior for unknown visitors. Email sign-ups and CI Pro registration for newly known advisors. CRM for existing ones.', '', 'Advisor audience team', 'TMT / MarTech, EDO'],
      ['When do they enter and leave?', 'Enter: reads or downloads outlook content. Leave: finishes the nurture, opts out, or gets a Sales alert and moves to the sales-led journey.', '', 'Advisor audience team', 'Sales, Marketing Operations']],
    3: [
      ['Which journey wins when someone qualifies for two?', 'A live product launch comes first. After a logged sales touch, the sales-led journey leads. This journey runs whenever neither applies.', '', 'Advisor audience team', 'Marketing Operations, Marketing Enablement'],
      ['How many messages can one person get?', 'One marketing email a week across all journeys, set as a global rule [to confirm].', 'If every audience needs the same cap, it is a global rule and Marketing leadership decides.', 'Marketing leadership', 'Marketing Operations, TMT / MarTech, Audience teams'],
      ['Who is held back?', 'Anyone who opted out, anyone in the sales-led journey for 30 days after a touch [to confirm], and PCS contacts.', '', 'Advisor audience team', 'Sales, EDO'],
      ['Which messages always send?', 'The CI Pro registration confirmation and welcome send outside the cap. Consent still applies.', '', 'Compliance and Legal', 'Marketing Operations, Advisor audience team']],
    4: [
      ['What does each stage need?', 'The quarterly outlook and a five-minute summary to draw people in. A registration prompt. Three nurture emails on what the outlook means for client conversations. A model-fit one-pager.', '', 'Content teams', 'Advisor audience team, Sales'],
      ['What do we reuse, and what is new?', 'Reuse the outlook modules each quarter. The registration prompt and nurture emails are new, built from pre-approved modules where possible.', '', 'Advisor audience team', 'Content teams'],
      ['Who approves, and how fast?', 'New pieces get a full review. Pre-approved modules are reviewed once and reused. Target turnaround [to define].', '', 'Compliance and Legal', 'Marketing Operations, Content teams'],
      ['Do we need versions by segment?', 'One version for RIAs, one for wirehouse and broker-dealer advisors, one for retirement plan advisors [to confirm].', 'Alpha would start with one version and add segments once the data shows a gap.', 'Advisor audience team', 'Content teams, I&A']],
    5: [
      ['What data and consent do we need?', 'Web, paid media and social behavior in AEP for unknown visitors. Email sign-ups and CI Pro registration linked to the profile. CRM for known advisors. Consent captured once, at the first sign-up.', '', 'Advisor audience team', 'TMT / MarTech, EDO, I&A'],
      ['Where is it built, and in which channels?', 'Built in AJO. Email and web first, then paid media and social. Sales connection when someone is ready.', '', 'Advisor audience team', 'TMT / MarTech, Marketing Enablement'],
      ['How fast does a signal reach the journey?', 'Email and web behavior arrives in near real time. Profile attributes update nightly.', '', 'TMT / MarTech', 'EDO, Advisor audience team'],
      ['What must pass before go-live?', 'Consent, suppression, rules and links tested. A holdout group set up for measurement.', '', 'Advisor audience team', 'TMT / MarTech, Compliance and Legal']],
    6: [
      ['What does success look like?', 'Unknown-to-known rate, reach, consistent engagement and meetings booked. Lift against a holdout. Targets set with I&A.', '', 'Advisor audience team', 'I&A, TMT / MarTech, Marketing Enablement'],
      ['When does Sales get the lead, and what do they get?', 'At a set engagement level. The wholesaler gets a short summary of what the advisor read, in Salesforce.', 'What engagement level triggers the alert is still open.', 'Advisor audience team', 'Sales, I&A'],
      ['Which AI agents are switched on?', 'Briefing, audience, content and sales signal agents, each at its set level. A person approves anything client-facing.', '', 'Marketing leadership', 'Advisor audience team, TMT / MarTech, Compliance and Legal'],
      ['Who says go?', 'The audience team approves go-live once the journey check passes and Compliance has signed off.', '', 'Advisor audience team', 'Marketing Operations, TMT / MarTech']]
  },
  event: {
    2: [
      ['Who is it for?', 'Top plan sponsors and their investment consultants, both clients and prospects, from NACG and EACG coverage. A small named invite list built jointly by the Institutional audience team and Institutional Sales.', '', 'Institutional audience team', 'Institutional Sales'],
      ['Who is kept out, or sent elsewhere?', 'Advisors, and SRG firm contacts, unless CG decides otherwise (scenario 3). Accounts in an active RFP are held back if Sales asks.', '', 'Institutional audience team', 'Institutional Sales, Advisor and SRG audience teams, Compliance and Legal'],
      ['Where do we find them?', 'The named list from Sales and the audience team. There is no open self-registration.', '', 'Institutional audience team', 'Institutional Sales'],
      ['When do they enter and leave?', 'Enter: on the invite list. People are then classified as sponsor or consultant, and client or prospect. Leave: declines, finishes the post-event track, or Sales takes the relationship over (RFP or due diligence).', '', 'Institutional audience team', 'Institutional Sales, I&A']],
    3: [
      ['Which journey wins when someone qualifies for two?', 'During the Summit window, the Summit track leads for invitees. An active RFP or due diligence overrides it, and Sales takes over.', '', 'Institutional audience team', 'Institutional Sales, Marketing Operations'],
      ['How many messages can one person get?', 'The invite and logistics sequence counts toward the weekly cap. Personal notes from relationship managers do not [to confirm].', '', 'Marketing leadership', 'Marketing Operations, Institutional audience team'],
      ['Who is held back?', 'Anyone who declined, and accounts in an active RFP if Sales asks.', '', 'Institutional audience team', 'Institutional Sales, Compliance and Legal'],
      ['Which messages always send?', 'Registration confirmations and event logistics.', '', 'Compliance and Legal', 'Marketing Operations']],
    4: [
      ['What does each stage need?', 'Invitation and agenda. Logistics. Recordings and session recaps after the event. A consultant summary. A note template for relationship managers.', '', 'Content teams', 'Institutional audience team, Institutional Sales'],
      ['What do we reuse, and what is new?', 'Event templates and the post-event track are reused each year. Session content and recaps are new each time.', '', 'Institutional audience team', 'Content teams, Events team'],
      ['Who approves, and how fast?', 'Speaker content and recaps need a fresh review before they go out [to confirm]. Templates are reviewed once.', '', 'Compliance and Legal', 'Marketing Operations, Content teams'],
      ['Do we need versions for sponsors and consultants?', 'Yes. Consultants get a plan-level summary, sponsors get the session recap.', '', 'Institutional audience team', 'Content teams, Institutional Sales']],
    5: [
      ['What data and consent do we need?', 'The named list from Salesforce, Cvent registration and attendance, and fields for sponsor or consultant and client or prospect.', 'EACG is not on Party ID yet [to confirm].', 'Institutional audience team', 'TMT / MarTech, EDO, Institutional Sales'],
      ['Where is it built, and in which channels?', 'Invites and logistics in Cvent. The post-event track in AJO, by email and web, with Sales connection after.', '', 'Institutional audience team', 'TMT / MarTech, Events team'],
      ['How fast does a signal reach the journey?', 'Attendance from Cvent lands within a day of the event [to confirm].', '', 'TMT / MarTech', 'Events team, EDO'],
      ['What must pass before go-live?', 'The invite list is de-duplicated, the RFP hold flag works, and recordings link correctly.', '', 'Institutional audience team', 'TMT / MarTech, Compliance and Legal']],
    6: [
      ['What does success look like?', "Registered to attended. Time to first follow-up. Meetings booked after the event. Feeds next year's invite list.", '', 'Institutional audience team', 'I&A, Institutional Sales'],
      ['When does Sales get the lead, and what do they get?', 'Relationship managers get a summary of who attended what, within a week of the event.', '', 'Institutional audience team', 'Institutional Sales'],
      ['Which AI agents are switched on?', 'Briefing, content and signals agents, each at its set level. A person approves anything client-facing.', '', 'Marketing leadership', 'Institutional audience team, Compliance and Legal'],
      ['Who says go?', 'The audience team approves go-live with Institutional Sales, once the list and the journey check pass.', '', 'Institutional audience team', 'Institutional Sales, Marketing Operations']]
  },
  sales: {
    2: [
      ['Who is it for?', "Known contacts at enterprise clients (broker-dealers, platforms and home offices) with an SRG relationship lead meeting or call logged in CRM in the last X days, limited to SRG coverage priorities.", 'Every touch, or only priority-tier firms? Alpha would start with priority tiers, so the content library and Sales capacity stay manageable.', 'SRG audience team', 'Sales, I&A'],
      ['Who is kept out, or sent elsewhere?', 'Contacts the SRG lead flags "do not contact", and advisors at the same firm already in a wholesaler follow-up (scenario 5).', '', 'Sales', 'SRG audience team, Compliance and Legal'],
      ['Where do we find them?', 'The CRM activity log, with the meeting topic classified, for example model portfolios.', '', 'SRG audience team', 'Sales, I&A, TMT / MarTech'],
      ['When do they enter and leave?', 'Enter: a logged touch with a usable topic. Leave: next meeting booked, no engagement after X weeks, or the SRG lead asks to stop.', '', 'SRG audience team', 'Sales']],
    3: [
      ['Which journey wins when someone qualifies for two?', 'After a logged touch, this journey leads for X days. Other marketing nurture pauses for that contact.', '', 'SRG audience team', 'Sales, Marketing Operations'],
      ['How many messages can one person get?', "One marketing email a week. The SRG lead's own follow-up sits outside the cap [to confirm].", '', 'Marketing leadership', 'Marketing Operations, Sales'],
      ['Who is held back?', 'Contacts flagged do not contact, and anyone in an active RFP or contract renewal [to confirm].', '', 'Sales', 'SRG audience team, Compliance and Legal'],
      ['Which messages always send?', 'Service emails only.', '', 'Compliance and Legal', 'Marketing Operations']],
    4: [
      ['What does each stage need?', 'A meeting recap template, then a topic library matched to the meeting topic, for example model portfolios. Pieces the SRG lead can forward.', '', 'Content teams', 'SRG audience team, Sales'],
      ['What do we reuse, and what is new?', 'Reuse existing topic pieces. The recap template and topic mapping are new.', '', 'SRG audience team', 'Content teams, Sales'],
      ['Who approves, and how fast?', 'Topic pieces are pre-approved and reused. Anything new gets a full review.', '', 'Compliance and Legal', 'Marketing Operations, Content teams'],
      ['Do we need versions by firm?', 'Some broker-dealers and platforms need firm-approved versions [to confirm with Legal and Compliance].', '', 'SRG audience team', 'Content teams, Compliance and Legal']],
    5: [
      ['What data and consent do we need?', 'The CRM activity log with the meeting topic classified, and consent on the contact record.', '', 'SRG audience team', 'TMT / MarTech, EDO, Sales'],
      ['Where is it built, and in which channels?', 'Sales connection starts it. Follow-up built in AJO, by email and web. Results go back to Salesforce.', '', 'SRG audience team', 'TMT / MarTech, Marketing Enablement'],
      ['How fast does a signal reach the journey?', 'As fast as the touch is logged. Logging often lags by days, which is the main risk.', 'How quickly Sales logs touches decides how well this works.', 'TMT / MarTech', 'Sales, EDO'],
      ['What must pass before go-live?', 'The topic mapping works, do-not-contact flags hold, and results reach Salesforce.', '', 'SRG audience team', 'TMT / MarTech, Sales']],
    6: [
      ['What does success look like?', 'Time to first follow-up, content engaged, next meeting booked, and won and lost results returned.', '', 'SRG audience team', 'I&A, Sales'],
      ['When does Sales get the lead, and what do they get?', 'Sales already has the relationship. The SRG lead gets results back in Salesforce, with what each contact at the firm engaged with.', '', 'Sales', 'SRG audience team, I&A'],
      ['Which AI agents are switched on?', 'Content and sales signal agents, each at its set level. A person approves anything client-facing.', '', 'Marketing leadership', 'SRG audience team, Compliance and Legal'],
      ['Who says go?', 'The audience team approves go-live with Sales, once the journey check passes.', '', 'SRG audience team', 'Sales, Marketing Operations']]
  }
};
/* Questions added after the 9 Dec SteerCo: entry rules, a central rules owner, who builds, decision rights, Sales input */
const ENTRY_RULE = {
  u2k:'Anyone who reads two outlook pieces in 30 days, or signs up with an email, enters on their own. Nobody pulls a list.',
  event:'Anyone who registers for or attends any CG event enters on their own from Cvent. A named invite list is only used for the Summit burst.',
  sales:'Any SRG meeting logged with a usable topic starts it, the morning after it is logged.'
};
const WARM_LEAD = {
  u2k:'Three outlook reads and a CI Pro visit in 30 days, or a download of a high-value piece [Sales to define].',
  event:'Attended, opened the recap and asked a follow-up question [Sales to define].',
  sales:'Read the pieces from the meeting and came back for more within two weeks [SRG to define].'
};
const TEAM_LBL = {u2k:'Advisor audience team', event:'Institutional audience team', sales:'SRG audience team'};
['u2k', 'event', 'sales'].forEach(k => {
  const q = STEP_Q[k]; const T = TEAM_LBL[k];
  q[2].push(['What rule brings people in, instead of a list?', ENTRY_RULE[k], 'Today I&A pulls a list for each send. The rule replaces that pull.', T, 'I&A, TMT / MarTech']);
  q[3].push(['Who holds the rules across journeys?', 'A central rules owner holds frequency, priority and suppression for every journey. SteerCo agreed these sit centrally [owner to confirm: Marketing Operations?].', 'Who holds it is still open.', 'Marketing leadership', 'Marketing Operations, every audience team']);
  q[5].push(['Who on the audience team builds it?', 'Two people on the audience team build it with the embedded Marketing Operations tech lead, so building journeys is not left to one person.', 'Risk: if only the tech lead learns the tools, the team depends on one person, as happened with the prior build.', T, 'Marketing Operations, Marketing Enablement']);
  q[6].push(['What does a warmed-up lead look like?', WARM_LEAD[k], 'Sales writes this into the brief, so Marketing can build it into the journey.', 'Sales', T + ', I&A']);
  q[6].push(['What can the team decide without escalating?', 'Entry and exit rules, content from approved modules, timing, and pausing its own journey. Cross-journey rules go to the central rules owner; new channels go to the leadership forum.', 'Decision rights are written into the brief.', 'Marketing leadership', T]);
});

/* Today, day one and target: how many times work changes hands at each step, and who it passes through */
const STAGE_VIEWS = [['today', 'Today'], ['day1', 'Day one'], ['target', 'Target']];
const STAGE_NOTE = {
  today:'How it works now, from CG\'s current journey workflow: about 10 teams and 23 weeks from client need to live, with lists moved by hand between Insights360, AIQ, SFMC and AEM.',
  day1:'Journeys move onto AEP: one profile, audiences built from rules in Real-Time CDP, journeys run in AJO. SFMC runs alongside until sends move. I&A and Marketing Enablement still help the team often.',
  target:'The audience team runs the journey on AEP with an enablement partner alongside. The goal: idea to live in under three months, with 4 to 5 teams instead of 10 or more.'
};
const HO_TODAY = {
  n1:{h:[['Marketing leads', 'I&A', 'Model requirements for who to target'], ['I&A', 'AIQ product team', 'A model, with a weekly list uploaded to Insights360'], ['AIQ product team', 'Channel marketing', 'The segment, pushed to AAM and an SFMC data extension'], ['Channel marketing', 'Marketing leads', 'Counts back for sign-off']], ex:'A new model takes I&A 4 to 6 weeks when the data is not already in the CDP. The list then moves from Insights360 to AIQ, AAM and SFMC, with checks at each step.'},
  n2:{h:[['Web team', 'TMT / MarTech', 'New sign-ups, exported'], ['TMT / MarTech', 'I&A', 'Records to match against CRM'], ['I&A', 'Marketing leads', 'Who was found, in a report']], ex:'Known and unknown identity are handled in separate processes today, so a new sign-up is not joined to what the person read before.'},
  n3:{h:[['Marketing leads', 'Creative', 'Content strategy, often without a full brief'], ['Creative', 'Delivery', 'Written and edited copy for circulation'], ['Delivery', 'Creative', 'Circ edits back for rework, then re-circ'], ['Creative', 'Channel marketing', 'Final copy to build emails in SFMC and promos in AEM']], ex:'In the current workflow, content is written, edited, revised, circulated, reworked and re-circulated before it is built: about seven weeks.'},
  n7:{h:[['Marketing leads', 'Creative', 'A request for a version'], ['Creative', 'Channel marketing', 'The version, built as a separate email and web promo']], ex:'Every audience version is a separate build in SFMC and AEM.'},
  n4:{h:[['Marketing leads', 'Channel marketing', 'A request to build each email and automation in SFMC'], ['Channel marketing', 'I&A', 'A request for a fresh list'], ['I&A', 'Channel marketing', 'The next list, through Insights360 and AIQ']], ex:'Changing a message takes several teams and 3 to 4 months to go live.'},
  n5:{h:[['I&A', 'Marketing leads', 'A report of who engaged'], ['Marketing leads', 'Sales', 'Names for wholesalers, through Insights360 and NADIA']], ex:'Wholesalers can see which emails went out and opt an advisor out, but they cannot see engagement as it happens or change the content.'},
  n6:{h:[['I&A', 'Marketing leads', 'Channel-level reporting, after the fact'], ['Marketing leads', 'Marketing leadership', 'Email opens and clicks']], ex:'Reporting lags by channel, and there is little time or ownership to turn what it shows into journey changes.'}
};
const HO_DAY1 = {
  n1:{h:[['Audience team', 'I&A', 'Help writing the first audience rule in Real-Time CDP'], ['I&A', 'Audience team', 'The rule, checked']], ex:'The team writes the audience rule once with I&A. After that, people join on their own, with no list to pull.'},
  n2:{h:[['TMT / MarTech', 'Audience team', 'New profiles matched in AEP on Party ID'], ['Audience team', 'Marketing Operations', 'Who is let into the journey']], ex:'AEP matches people as they sign up; the team checks the first few weeks with I&A.'},
  n3:{h:[['Audience team', 'Content teams', 'Brief, with approved modules to reuse'], ['Content teams', 'Compliance and Legal', 'New pieces only']], ex:'Reused modules skip review. Only new pieces go to Compliance.'},
  n7:{h:[['Audience team', 'Content teams', 'What this audience needs that others do not']], ex:'Versions come from shared modules, built once.'},
  n4:{h:[['Audience team', 'Marketing Operations', 'Rules for the nurture, set once in AJO']], ex:'The nurture sends when each person is ready; Marketing Operations sets it up once. SFMC sends alongside until sends move.'},
  n5:{h:[['Audience team', 'Sales', 'An alert in Salesforce with what the person read']], ex:'The wholesaler gets an alert as it happens, not a list a week later.'},
  n6:{h:[['I&A', 'Audience team', 'A live CJA dashboard, reviewed monthly']], ex:'Results are near real time, across channels. I&A still helps read them.'}
};
/* Target state: handoffs that still leave the audience team (the rest happens inside it) */
const HO_TARGET_OUT = {n1:0, n2:0, n3:1, n7:0, n4:0, n5:1, n6:0};
const hoCount = view => FLOW.order.reduce((t, n) => t + (view === 'today' ? HO_TODAY[n].h.length : view === 'day1' ? HO_DAY1[n].h.length : HO_TARGET_OUT[n]), 0);

/* What the audience team can do on its own, by stage. The rest relies on another team. */
const CAPS = [
  {t:'Write and agree the brief', now:'today', relies:''},
  {t:'Choose the message and the content to use', now:'today', relies:''},
  {t:'Pick who enters from a rule, not a list', now:'day1', relies:'I&A builds a model and uploads each list'},
  {t:'Launch and change sends without a ticket', now:'day1', relies:'Channel marketing builds each send in SFMC'},
  {t:'See results on its own dashboard', now:'day1', relies:'I&A sends channel reports after the fact'},
  {t:'Set priority and caps inside the central rules', now:'target', relies:'Marketing Operations sets them'},
  {t:'Build a new journey from a reusable pattern', now:'target', relies:'TMT / MarTech builds it'},
  {t:'Reach unknown visitors with paid media and retargeting', now:'target', relies:'The paid media team, separately'},
  {t:'Send a signal to Sales when someone is ready', now:'target', relies:'A list through Insights360 and NADIA'},
  {t:'Tune the journey from what the results show', now:'target', relies:'A new brief and a rebuild of 3 to 4 months'}
];
const capOn = (c, view) => ({today:0, day1:1, target:2})[c.now] <= ({today:0, day1:1, target:2})[view];

/* Who sits on each audience team */
const TEAM_MAKEUP = {
  above:[['Audience team lead', 'Accountable for the journey end to end, and its outcomes'], ['Audience marketers', 'Write the brief, run the journey, and tune it']],
  embedded:[['Marketing Operations tech lead', 'Builds and runs the journey in the tools, across channels, not email only'], ['Enablement partner (Marketing Enablement, GDPC)', 'Runs the handshakes day to day: audiences, rules, signals and consent, and brings in new platform features'], ['I&A analyst', 'Audiences, signals and measurement'], ['Copywriter', 'Content for the journey'], ['Delivery lead', 'Keeps the work moving and unblocks it']],
  support:[['Sales', 'Defines a warm lead, takes the signal, and feeds notes back'], ['Compliance and Legal', 'Reviews new content and consent'], ['IT', 'Integrations and platform support, alongside EDO'], ['Central rules owner (likely Marketing Operations, to confirm)', 'Holds the global rules for frequency, priority and suppression, and flags clashes across live journeys']],
  below:'Underneath: Marketing Enablement (GDPC) runs the AEP capabilities with TMT / MarTech, IT and Architecture. I&A owns the models and definitions. EDO owns the profile data and the one consent record. CCE supplies the decision engines.'
};
const TEAM_MODES = ['Dedicated', 'Shared with a similar team', 'Not needed'];
const TEAM_Q = {
  u2k:['Who is responsible for readers who never sign up, including after a campaign ends?'],
  event:['Who decides which events plug into this journey?'],
  sales:['How does the SRG lead tell the team a conversation has started?']
};

const DECIDERS = ['Advisor audience team', 'Institutional audience team', 'SRG audience team', 'Content teams', 'Marketing leadership', 'Compliance and Legal', 'Sales', 'Institutional Sales', 'TMT / MarTech', 'Marketing Operations', 'Marketing Enablement', 'I&A', 'EDO'];

/* =================== TECHNOLOGY AND DATA BY STEP =================== */
/* From the Journey Jam workshop templates (Dec 8): each task's owning team and system, mapped onto
   this designer's steps. Data notes and open points come from the same source and the set-up answers.
   All of it is proposed. Which tool owns which part is not CG-agreed. */
const SYS = {
  'AEP': {c:'#B4231F', d:'Real-Time CDP: one profile, identity and audiences'},
  'AJO': {c:'#D4561E', d:'Adobe Journey Optimizer: builds and runs the journey'},
  'CJA': {c:'#7A3FA0', d:'Customer Journey Analytics: reporting across channels'},
  'AEM': {c:'#0A63B0', d:'Web pages and content'},
  'Workfront': {c:'#1D6B4F', d:'Briefs, intake and content review'},
  'Salesforce': {c:'#0E7C9E', d:'Sales activity, alerts and outcomes'},
  'Event platform': {c:'#8A6D1E', d:'Event registration and attendance (Cvent)'},
  'Paid media and social': {c:'#5B6472', d:'Paid media to bring people in'}
};
// [task, team, RACI letter, system]
const TECH = {
  u2k: {
    n1: {sys:[['Publish and refresh the outlook content', 'Content teams', 'A/R', 'AEM'], ['Run paid media and social to the outlook', 'Content teams', 'R', 'Paid media and social'], ['Capture anonymous and known behavior', 'TMT / MarTech', 'R', 'AEP']],
      data:'Anonymous web and paid media and social behavior, and known advisors already in CRM.'},
    n2: {sys:[['Set the email sign-up offer and where it appears', 'Audience team', 'A/R', 'AEM'], ['Match the anonymous profile to the new known profile', 'TMT / MarTech', 'A/R', 'AEP'], ['Check the profile reaches the journey tool', 'Marketing Operations', 'R', 'AJO']],
      data:'The sign-up email, joined to the visitor\'s earlier behavior. Consent and preferences captured once, at the first sign-up.', open:'Party ID is the identity anchor in CG\'s proposed architecture. Profile fields, identity matching and data contracts are still to agree.'},
    n3: {sys:[['Build and run the orientation journey', 'Marketing Operations', 'A/R', 'AJO'], ['Write the orientation content', 'Content teams', 'R', 'AEM'], ['Review new content', 'Compliance and Legal', 'C', 'Workfront']],
      data:'The new profile and the preferences given at registration.'},
    n7: {sys:[['Pick the audience version for each person', 'Audience team', 'A/R', 'AEP'], ['Send the audience version', 'Marketing Operations', 'R', 'AJO']],
      data:'Audience attributes on the profile decide which version a person gets.', open:'Added in this designer for audience versions. Not in the workshop template.'},
    n4: {sys:[['Set the nurture sequence and cadence', 'Audience team', 'A/R', 'AJO'], ['Supply follow-up content', 'Content teams', 'R', 'AEM']],
      data:'Email and web engagement arrives in near real time. Profile attributes update nightly.'},
    n5: {sys:[['Define the engagement threshold', 'I&A', 'A/R', 'CJA'], ['Run the scoring as a rule', 'TMT / MarTech', 'R', 'AEP'], ['Act on the alert and record the outcome', 'Sales', 'A/R', 'Salesforce'], ['Agree what the alert contains with Sales', 'Audience team', 'R', 'Salesforce']],
      data:'An engagement score across touches, and the topics the advisor read, passed to the wholesaler in Salesforce.', open:'What engagement level triggers the alert is still open.'},
    n6: {sys:[['Report the journey and recommend changes', 'I&A', 'A/R', 'CJA'], ['Update the brief', 'Audience team', 'R', 'Workfront']],
      data:'Registration rate from outlook visits (CJA). Orientation completion (AJO). Sales alerts acted on (Salesforce).'}
  },
  event: {
    n1: {sys:[['Draft the invite list', 'Audience team', 'A/R', 'Salesforce'], ['Agree the list for their accounts', 'Sales', 'R', 'Salesforce'], ['Run invitations and registration', 'Content teams', 'A/R', 'Event platform'], ['Build the invitation and reminder emails', 'Marketing Operations', 'R', 'AJO'], ['Review invitation content', 'Compliance and Legal', 'C', 'Workfront']],
      data:'The named invite list from Salesforce, and registration in the event platform.', open:'EACG is not on Party ID yet [to confirm].'},
    n2: {sys:[['Record attendance', 'Content teams', 'A/R', 'Event platform'], ['Bring attendance into the profile', 'TMT / MarTech', 'R', 'AEP']],
      data:'Attended or missed, from the event platform, joined to the profile.', open:'Agree the event data source, status definitions and identity-linking approach.'},
    n3: {sys:[['Package session content, or recordings and highlights', 'Content teams', 'A/R', 'AEM'], ['Run the attended and missed follow-up', 'Marketing Operations', 'R', 'AJO']],
      data:'Attendance status picks the path: session content for attendees, recordings for those who missed it.'},
    n7: {sys:[['Pick the audience version for each person', 'Audience team', 'A/R', 'AEP'], ['Send the audience version', 'Marketing Operations', 'R', 'AJO']],
      data:'Sponsor or consultant, and client or prospect, decide which version a person gets.', open:'Added in this designer for audience versions. Not in the workshop template.'},
    n4: {sys:[['Set the nurture and cadence', 'Audience team', 'A/R', 'AJO'], ['Supply strategy content', 'Content teams', 'R', 'AEM']],
      data:'Engagement with Summit themes over the following months.'},
    n5: {sys:[['Follow up and record outcomes', 'Sales', 'A/R', 'Salesforce']],
      data:'A summary of who attended what, for relationship managers in Salesforce.'},
    n6: {sys:[['Report acquisition and retention', 'I&A', 'A/R', 'CJA']],
      data:'Registration to attendance (event platform). Follow-up engagement at 90 days (CJA). Meetings from follow-up (Salesforce).'}
  },
  sales: {
    n1: {sys:[['Log the meeting and topic', 'Sales', 'A/R', 'Salesforce'], ['Bring the meeting into the profile', 'TMT / MarTech', 'R', 'AEP']],
      data:'The meeting and its topic, logged in Salesforce.', open:'Logging often lags by days, which is the main risk.'},
    n2: {sys:[['Map topics to follow-up tracks', 'Audience team', 'A/R', 'AJO']],
      data:'The meeting topic, for example model portfolios, picks the follow-up track.', open:'The topic catalog and classification rules are still open.'},
    n3: {sys:[['Run the follow-up', 'Marketing Operations', 'A/R', 'AJO'], ['Supply topic content', 'Content teams', 'R', 'AEM'], ['Review content', 'Compliance and Legal', 'C', 'Workfront']],
      data:'Consent on the advisor record.', open:'Agree how unresolved permission or preference information is handled before outreach. Unknown permission is not permission to send.'},
    n7: {sys:[['Pick the audience version for each person', 'Audience team', 'A/R', 'AEP'], ['Send the audience version', 'Marketing Operations', 'R', 'AJO']],
      data:'Firm and segment on the profile decide which version a person gets.', open:'Added in this designer for audience versions. Not in the workshop template.'},
    n4: {sys:[['Define the engagement threshold', 'I&A', 'A/R', 'CJA'], ['Show the Schedule a Meeting prompt', 'Marketing Operations', 'R', 'AJO']],
      data:'Engagement with the follow-up is scored against a threshold.'},
    n5: {sys:[['Act on the alert', 'Sales', 'A/R', 'Salesforce'], ['Record the meeting outcome', 'Sales', 'A/R', 'Salesforce']],
      data:'The alert, and the outcome the wholesaler records, so the journey can continue or stop.', open:'Minimum return fields and the system path are still open.'},
    n6: {sys:[['Report time to next conversation', 'I&A', 'R', 'CJA']],
      data:'Days from meeting to next conversation, alerts acted on, and outcomes reported back (Salesforce).'}
  }
};

/* Where AI assists, per journey and step. Wording follows the simulator's step notes in lib/map/data.ts:
   AI drafts, compares, flags and summarizes; a person checks and decides. Each row: [what AI does, agent id, short label shown on the step]. */
const AI_ASSIST = {
  u2k: {
    n1:{does:[['Suggests which outlook topics and paid media and social audiences to lead with, from past engagement', 'audience1', 'Picks ad audiences']], person:'Audience team confirms or overrides the suggestion', never:'Does not pick the audience or launch paid media on its own'},
    n2:{does:[['Matches the new profile to earlier anonymous behavior and explains the match', 'audience2', 'Matches new profiles'], ['Flags anyone already in another journey this week', 'audience2', 'Flags double contact']], person:'Audience team verifies the evidence before the person enters', never:'No autonomous classification or send'},
    n3:{does:[['Drafts the welcome and orientation variants from approved core content and the brief', 'content', 'Drafts welcome emails'], ['Compares drafts with approved claim and disclosure references and explains review flags', 'compliance', 'Checks claims']], person:'Content edits; Brand checks presentation; Compliance makes the review decision', never:'Does not invent product facts, approve or publish'},
    n4:{does:[['Drafts the three nurture emails from the approved outlook narrative', 'content', 'Drafts nurture emails'], ['Tags each piece to the shared taxonomy so the next piece can be picked', 'tagging', 'Tags content']], person:'Content edits and approves the tags', never:'Missing references are flagged, not filled in'},
    n7:{does:[['Drafts the audience version from approved core content', 'content', 'Drafts audience version']], person:'Content edits; Compliance clears it', never:'Does not publish or approve'},
    n5:{does:[['Writes the Sales alert: what the person read and why now', 'salessignal', 'Writes the Sales alert']], person:'Sales decides whether and how to follow up', never:'Does not contact the client'},
    n6:{does:[['Summarizes results against the holdout, delivery notes and Sales feedback', 'signals', 'Summarizes results']], person:'Insights and the Audience team verify the findings and decide on changes', never:'Does not change the journey on its own'}
  },
  event: {
    n1:{does:[['Suggests which registrants fit which follow-up topic, from profile and interaction data', 'audience1', 'Sorts registrants by topic']], person:'Audience team confirms or overrides', never:'No autonomous classification'},
    n2:{does:[['Reads attendance from the event platform and flags people already in another journey', 'audience2', 'Flags double contact']], person:'Audience team verifies before follow-up starts', never:'Does not hold or release anyone on its own'},
    n3:{does:[['Drafts the thank-you note and session recap from the session material', 'content', 'Drafts the recap'], ['Compares the recap with approved claim and disclosure references', 'compliance', 'Checks claims']], person:'Content edits; Compliance clears the recap', never:'Does not invent what speakers said, approve or publish'},
    n4:{does:[['Drafts the two topic emails for the sessions attended', 'content', 'Drafts topic emails'], ['Tags the pieces to the shared taxonomy', 'tagging', 'Tags content']], person:'Content edits and approves', never:'Does not publish or approve'},
    n7:{does:[['Drafts the audience recap from approved content', 'content', 'Drafts audience recap']], person:'Content edits; Compliance clears it', never:'Does not publish or approve'},
    n5:{does:[['Writes the relationship manager summary: sessions attended, pieces read', 'salessignal', 'Writes the RM summary']], person:'Sales decides the next conversation', never:'Does not contact the client'},
    n6:{does:[['Summarizes attendance to meeting rate and Sales feedback for next year’s invite list', 'signals', 'Summarizes results']], person:'Insights and the Audience team verify and decide', never:'Does not change the invite list on its own'}
  },
  sales: {
    n1:{does:[['Turns the logged meeting notes into a draft follow-up request', 'meeting', 'Turns notes into a request']], person:'The Sales contact checks the notes and picks the topics', never:'Does not log meetings or pick topics'},
    n2:{does:[['Suggests the follow-up play from the meeting topics and flags overlap with other journeys', 'audience2', 'Suggests the follow-up']], person:'Audience team verifies; the Sales contact confirms the topics', never:'No autonomous classification or send'},
    n3:{does:[['Drafts the meeting recap with the content the Sales contact picked', 'content', 'Drafts the recap'], ['Compares the recap with approved claim and disclosure references', 'compliance', 'Checks claims']], person:'The Sales contact reviews; Compliance clears it', never:'Does not send without approval'},
    n4:{does:[['Drafts the two topic pieces from approved core content', 'content', 'Drafts topic pieces'], ['Tags the pieces to the shared taxonomy', 'tagging', 'Tags content']], person:'Content edits and approves', never:'Does not publish or approve'},
    n7:{does:[['Drafts the audience recap from approved content', 'content', 'Drafts audience recap']], person:'Content edits; Compliance clears it', never:'Does not publish or approve'},
    n5:{does:[['Summarizes what the person read and did for Sales, next to won and lost results', 'salessignal', 'Summarizes for Sales']], person:'Sales decides the next step', never:'Does not update the opportunity on its own'},
    n6:{does:[['Summarizes booked next steps and won and lost results for the next brief', 'signals', 'Summarizes results']], person:'Insights and the Audience team verify and decide', never:'Does not change the journey on its own'}
  }
};

/* Handoffs between teams at each step: [from, to, what passes, when / where], plus a real-life example. Illustrative. */
const HANDOFFS = {
  u2k: {
    n1:{h:[['Content teams', 'Audience team', 'Approved outlook articles and paid media and social creative', 'Before launch, in Workfront'], ['Audience team', 'TMT / MarTech', 'Paid media and social audiences, and tracking tags', 'Launch week']], ex:'The Q1 outlook goes live on the web. Content hands the final pieces over in Workfront; the Audience team sets the paid media and social audiences, and MarTech checks the tags fire before spend starts.'},
    n2:{h:[['TMT / MarTech', 'Audience team', 'New profiles matched to earlier visits', 'Daily, in AEP'], ['Audience team', 'Marketing Operations', 'Who enters the journey and who is held out', 'Same day']], ex:'A reader who read three outlook pieces signs up with an email to get the full outlook. AEP matches it to an advisor we know of and connects those visits; the Audience team confirms they qualify, and Marketing Operations lets them into the journey.'},
    n3:{h:[['Content teams', 'Compliance and Legal', 'Welcome and orientation drafts', 'Two weeks before go-live'], ['Compliance and Legal', 'Marketing Operations', 'Cleared emails, ready to build', 'After review, in AJO']], ex:'Content drafts the welcome email. Compliance clears it with the right disclosures, and Marketing Operations builds it in AJO so it sends the same day someone registers.'},
    n4:{h:[['Content teams', 'Marketing Operations', 'Three tagged nurture emails', 'Before the first send'], ['Marketing Operations', 'I&A', 'Send and engagement data', 'Weekly, into CJA']], ex:'The nurture goes out over three weeks. Marketing Operations sends what Content tagged; I&A watches which pieces get read so the next outlook can reuse what worked.'},
    n7:{h:[['Audience team', 'Content teams', 'What this audience needs that others do not', 'In the brief'], ['Content teams', 'Marketing Operations', 'The audience version, cleared', 'Before go-live']], ex:'Consultants need a plan-level view, not an advisor tip sheet. The Audience team asks for it in the brief; Content adapts the piece and Marketing Operations adds it as an extra step.'},
    n5:{h:[['Marketing Operations', 'Sales', 'An alert with what the person read', 'When engagement hits the agreed level, in Salesforce'], ['Sales', 'Audience team', 'Whether the follow-up happened', 'Within a week']], ex:'A contact opens all three nurture emails. Salesforce shows the Sales contact an alert with the pieces they read; the Sales contact calls, logs the meeting, and the person moves to the sales-led journey.'},
    n6:{h:[['I&A', 'Audience team', 'Results against the holdout', 'Monthly, from CJA'], ['Audience team', 'Marketing leadership', 'What to keep, change or stop', 'At the quarterly review']], ex:'I&A shows that registered readers booked more meetings than the holdout. The Audience team proposes keeping the nurture and cutting the weakest email at the quarterly review.'}
  },
  event: {
    n1:{h:[['Audience team', 'Sales', 'The draft invite list', 'Six weeks out'], ['Sales', 'Marketing Operations', 'The final named list', 'Four weeks out, in Salesforce']], ex:'For the Investment Summit, the Audience team drafts the list from NACG and EACG coverage. Institutional Sales adds and removes names, and Marketing Operations sends invitations from the final list.'},
    n2:{h:[['Events team', 'TMT / MarTech', 'Who registered and who attended', 'Within a day, from the event platform'], ['TMT / MarTech', 'Audience team', 'Attendance on each profile', 'Next morning, in AEP']], ex:'The day after the Summit, attendance lands in AEP. Attendees start the follow-up; people who registered but missed it get the recording instead.'},
    n3:{h:[['Content teams', 'Compliance and Legal', 'Thank-you note and session recap', 'Prepared before the event'], ['Compliance and Legal', 'Marketing Operations', 'Cleared recap, ready to send', 'Day after the event']], ex:'The recap is drafted from the agenda before the event, then updated with what speakers said. Compliance clears it so Marketing Operations can send it within a day.'},
    n4:{h:[['Content teams', 'Marketing Operations', 'Two topic emails for the sessions attended', 'Week 1'], ['Marketing Operations', 'I&A', 'Who read which topic', 'Weekly, into CJA']], ex:'An attendee sat in the fixed income session. Marketing Operations sends them the two fixed income pieces, not the equity ones.'},
    n7:{h:[['Audience team', 'Content teams', 'The audience version of the recap', 'In the brief'], ['Content teams', 'Marketing Operations', 'Cleared audience recap', 'Before the event']], ex:'Consultants get a recap they can pass to their plan sponsor clients. Content writes it once and Marketing Operations sends it only to consultants.'},
    n5:{h:[['Marketing Operations', 'Sales', 'A summary: sessions attended, pieces read', 'Week 1, in Salesforce'], ['Sales', 'Audience team', 'Meeting booked or not', 'Within two weeks']], ex:'The relationship manager sees that a plan sponsor attended two sessions and read the recap. They book a meeting to talk about the fixed income outlook.'},
    n6:{h:[['I&A', 'Audience team', 'Attendee to meeting rate', 'Four weeks after the event'], ['Audience team', 'Sales', "Who to invite next year", 'At planning']], ex:"I&A shows which firms attended and met afterward. The Audience team and Sales use it to build next year's invite list."}
  },
  sales: {
    n1:{h:[['Sales', 'TMT / MarTech', 'The logged meeting and topics discussed', 'Same day, in Salesforce']], ex:'A Sales contact meets a client about retirement income and logs the meeting in Salesforce that afternoon, picking two topics to follow up on.'},
    n2:{h:[['TMT / MarTech', 'Audience team', 'The meeting on the profile', 'Next morning, in AEP'], ['Audience team', 'Marketing Operations', 'Who starts follow-up and who is held', 'Same day']], ex:'The logged meeting reaches AEP overnight. The Audience team checks the client is not already in another journey this week, then starts the follow-up.'},
    n3:{h:[['Sales', 'Content teams', 'The topics picked in the meeting', 'In Salesforce'], ['Content teams', 'Marketing Operations', 'A cleared recap with the chosen content', 'Within two days']], ex:'The client gets a recap two days later with the two retirement income pieces the Sales contact picked, sent in the Sales contact’s name.'},
    n4:{h:[['Content teams', 'Marketing Operations', 'Two topic pieces', 'Weeks 1 and 2'], ['Marketing Operations', 'Sales', 'What was read', 'Weekly, in Salesforce']], ex:'Two more pieces go out until the next meeting is booked. If the client books earlier, the rest are held.'},
    n7:{h:[['Audience team', 'Content teams', "A version for the client's team", 'In the brief']], ex:"The client's team gets a shorter recap they can use with clients."},
    n5:{h:[['Marketing Operations', 'Sales', 'What the person read and did', 'Weekly, in Salesforce'], ['Sales', 'I&A', 'Won and lost results', 'When the opportunity closes']], ex:'Before the next call, the Sales contact sees the client read both pieces. When the opportunity closes, Sales marks it won or lost so I&A can tie it back.'},
    n6:{h:[['I&A', 'Audience team', 'Next steps booked and won and lost', 'Quarterly, from CJA and Salesforce'], ['Audience team', 'Sales', 'Which topics led to a next step', 'At the quarterly review']], ex:'I&A finds the retirement income follow-up booked more second meetings. The Audience team shares that with Sales so Sales contacts pick it more often.'}
  }
};

/* What we set up: plain-language goal, what success looks like, and how each measure is tracked. Illustrative. */
const JGOAL = {
  u2k:{goal:'Turn outlook readers we don\'t know yet into known contacts, then keep them engaged until they are ready to talk to Sales.',
    wins:['Readers sign up with an email, then join CI Pro', 'Known contacts keep reading the outlook', 'Sales hears about them at the right moment']},
  event:{goal:'Turn event attendance into a next conversation: thank people within a day, follow up within a week, and nurture them to a meeting.',
    wins:['More registrants attend', 'Every attendee hears from us within a week', 'Attendees book a meeting with Sales']},
  sales:{goal:'Make every sales meeting count: a recap within two days, the right follow-up content, and results back to Sales.',
    wins:['Every logged meeting gets a recap', 'The client engages with the follow-up', 'The next step gets booked']}
};
const MEASURE_HOW = {
  'Unknown to known':'Share of readers who sign up with an email · CJA',
  'Reach':'Identified people reached each month · AEP',
  'Consistent engagement':'Reads across the nurture, against a holdout · CJA',
  'Meetings booked':'Meetings logged after an alert or summary · Salesforce',
  'Registered to attended':'Share of registrants who attend · Event platform',
  'Time to follow-up':'Days from event or meeting to first email · AJO',
  'Content engaged':'Follow-up pieces opened and read · CJA',
  'Next step booked':'Second meeting booked within 30 days · Salesforce',
  'Won and lost returned':'Opportunities closed with a result · Salesforce'
};

/* The decision at each overlap. ask: the one strategic call. opts: distinct choices, each with what happens,
   the rule it becomes, and its effect on the person's week (messages held, messages added). owners: who makes the call. */
const OV_DEC = {
  1:{ask:'A consultant has landed in the advisor journey. Which experience should they get?',
    opts:[
      {t:'Route them to the institutional version', d:'Swap the advisor welcome and nurture for the institutional ones. The plan sponsor webinar invite still goes.', rule:'Audience routing', hold:['Advisor welcome email','Outlook nurture email'], add:[['Tue','u2k','Institutional welcome email']]},
      {t:'Keep them in the advisor journey', d:'They chose CI Pro, so treat them as an advisor. Hold the plan sponsor webinar invite.', rule:'Journey priority', hold:['Invitation to a plan sponsor webinar']},
      {t:'Hand them to Institutional Sales', d:'No marketing emails this week. The consultant relationship lead reaches out first.', rule:'Suppression', hold:['Advisor welcome email','Outlook nurture email','Invitation to a plan sponsor webinar'], add:[['Wed','sales','Institutional Sales reaches out']]}],
    owners:[['Institutional audience team','Owns the consultant relationship in marketing'],['Advisor audience team','Owns CI Pro and the advisor journey'],['Institutional Sales','Owns the live relationship'],['Leadership forum','Cross-audience: escalate']]},
  2:{ask:'Sales is mid-conversation and the person just registered for CI Pro. Whose messages go out this week?',
    opts:[
      {t:'Sales follow-up leads', d:'The welcome still confirms the registration. The outlook nurture and event invite wait until follow-up ends.', rule:'Journey priority', hold:['Outlook nurture email','Event invitation']},
      {t:'Unknown to Known leads', d:'Welcome and nurture send. Sales follow-up pauses for the week.', rule:'Journey priority', hold:['Follow-up content, second email','Event invitation']},
      {t:'Fold it into Sales follow-up', d:'One message: the second Sales follow-up confirms the registration. No separate welcome or nurture.', rule:'Suppression', hold:['Welcome email','Outlook nurture email','Follow-up content, second email','Event invitation'], add:[['Thu','sales','Follow-up with CI Pro welcome']]},
      {t:'Cap at one email a week', d:'Both journeys keep running, but only the top send each week goes. The welcome is exempt as a confirmation.', rule:'Frequency cap', hold:['Outlook nurture email','Follow-up content, second email','Event invitation']}],
    owners:[['Sales','Owns the live conversation'],['Advisor audience team','Owns the journey the person just joined'],['Marketing Operations','Runs orchestration across journeys'],['Leadership forum','Sets cross-journey priority']]},
  3:{ask:'The firm is mid-conversation with its SRG lead. Does event follow-up still go out?',
    opts:[
      {t:'The SRG lead controls follow-up', d:'The thank-you sends. The recording and nurture wait until the SRG lead says go.', rule:'Suppression', hold:['Recording email','Topic nurture 1']},
      {t:'Follow-up runs, the SRG lead is told first', d:'Everything sends as planned. The SRG lead gets a heads-up the day before.', rule:'Notify, no hold', hold:[], add:[['Mon','sales','Heads-up to the SRG lead']]},
      {t:'The SRG lead sends the recap personally', d:'Marketing drafts the recap and it goes out in the SRG lead’s name. The nurture waits.', rule:'Journey priority', hold:['Recording email','Topic nurture 1','Follow-up content from the SRG lead'], add:[['Thu','sales','Recap and follow-up from the SRG lead']]}],
    owners:[['SRG relationship lead','Owns the firm relationship'],['Institutional audience team','Owns the event journey'],['Marketing Operations','Runs orchestration across journeys'],['Leadership forum','Cross-audience: escalate']]},
  4:{ask:'Advisors attended, but the recording is cleared for institutional use only. What do advisors get?',
    opts:[
      {t:'A written recap instead', d:'A recap cleared for advisors goes out now. No recording.', rule:'Content eligibility', hold:['Recording email (institutional)'], add:[['Wed','event','Advisor recap (cleared)']]},
      {t:'Build and clear an advisor version', d:'Advisors wait about two weeks for clips Compliance clears for them. A short note says it is coming.', rule:'Content eligibility', hold:['Recording email (institutional)'], add:[['Thu','event','“Advisor version coming” note']]},
      {t:'The wholesaler follows up personally', d:'No marketing email. The wholesaler sends a note and offers a call.', rule:'Hand to Sales', hold:['Recording email (institutional)'], add:[['Thu','sales','Note from the wholesaler']]}],
    owners:[['Compliance and Legal','Decides what is cleared for whom'],['Advisor audience team','Owns the advisor experience'],['Content teams','Would build the advisor version'],['Leadership forum','Funding or policy call']]},
  5:{ask:'Two Sales teams met the same contact this week. Whose follow-up goes out?',
    opts:[
      {t:'The first meeting leads', d:'Team A’s recap sends. Team B is told and adds its topics to the next touch.', rule:'Journey priority', hold:['Recap from team B']},
      {t:'The account owner leads', d:'The team that owns the account in Salesforce sends. The other team is copied.', rule:'Account ownership', hold:['Recap from team A']},
      {t:'One combined recap', d:'One email covers both meetings, signed by both teams.', rule:'Merge', hold:['Recap from team A','Recap from team B'], add:[['Thu','sales','One combined recap']]}],
    owners:[['Account owner in Salesforce','Owns the relationship of record'],['Sales leadership','Sets rules across Sales teams'],['Marketing Operations','Runs the follow-up sends'],['Leadership forum','Cross-team: escalate']]},
  6:{ask:'The meeting was logged six days late. What should the person get?',
    opts:[
      {t:'Send the recap anyway', d:'Late but complete. It may feel stale a week on.', rule:'No change', hold:[]},
      {t:'Skip to the first topic piece', d:'Drop the recap and start with the first topic piece.', rule:'Time window', hold:['Recap email, a week late'], add:[['Mon','sales','Topic piece 1']]},
      {t:'The Sales contact sends a short note', d:'Drop the automated recap. Prompt the Sales contact to send a personal note instead.', rule:'Time window', hold:['Recap email, a week late'], add:[['Mon','sales','Personal note from Sales']]}],
    owners:[['Sales','Owns the meeting and the log'],['Sales-led journey owner','Owns the follow-up'],['Marketing Operations','Runs the sends'],['Leadership forum','Sets the logging standard']]},
  7:{ask:'One person is in all three journeys this week. What decides what they get?',
    opts:[
      {t:'A fixed order: Sales, then event, then outlook', d:'The Sales recap and event thank-you send. The outlook nurture and recording wait. The welcome is exempt.', rule:'Journey priority', hold:['Outlook nurture email','Recording email']},
      {t:'One email a week, highest priority wins', d:'A global cap. The welcome confirms registration; everything else rolls into one weekly email.', rule:'Frequency cap', hold:['Thank-you note','Recap email','Outlook nurture email','Recording email'], add:[['Fri','sales','One weekly email from all three']]},
      {t:'Their latest action leads', d:'Whatever they did last (the meeting) drives the week. The other journeys pause.', rule:'Recency', hold:['Thank-you note','Outlook nurture email','Recording email']}],
    owners:[['Marketing Operations','Runs orchestration across journeys'],['Leadership forum','Sets global rules'],['Lead audience team','Owns the person’s main journey'],['Sales','Owns the live relationship']]}
};
const OV_SCOPE = [['Every journey','A global rule, applied everywhere'],['These journeys only','Applies whenever these journeys meet'],['Decide each time','No standing rule; the owner calls it']];

/* =================== BATCH 4: MATURITY, MEASURES, KPI TREE =================== */
/* Proposed path, to agree with CG. Today sits between levels 1 and 2 of the ARB maturity scale; AEP moves CG to level 3. */
const MATURITY = [
  {k:'Today', t:'Channels and lists', d:'Each channel has its own data and audiences. Lists move by hand between Insights360, AIQ, SFMC and AEM.', m:'Opens and clicks, by channel'},
  {k:'Day one', t:'Same audiences, smarter journeys', d:'Journeys run on AEP from one profile. People enter from a rule, not a list. Email and web first, with Sales follow-up in Salesforce.', m:'People on the journey, people identified, time from brief to live'},
  {k:'3 months', t:'Cross-channel', d:'Paid media and social join. A signal in one channel changes what happens in the next.', m:'Engagement score, digital reach and consistency'},
  {k:'6 months', t:'Connected to Sales and results', d:'Sales sees what each person read and returns what happened. Journeys are tuned monthly from the scorecard.', m:'Lead conversion and meetings, linked to flows where the data allows'},
  {k:'North Star', t:'Individualized', d:'The decision engine picks the next best touch for each person: one email with ten things, not ten emails.', m:'Net flows and share of wallet in target segments'}
];
const CCE_LINE = 'MAP and AEP are the activation and delivery layer of Connected Client Experiences (CCE): AEP runs the journeys, the CCE intelligent engine makes client-level decisions, and the data foundation supplies one profile and one consent record.';
/* Phased success measures per journey. Gate: meet one phase before relying on the next. */
const MEASURE_PHASES = {
  u2k: [['Today', 'Email click-through and outlook visits'], ['At launch', 'Share of readers who sign up with an email; time from sign-up to the first email'], ['3 months', 'Engagement score; CI Pro registration; reach of known advisors'], ['6 months', 'Meetings booked after a Sales alert, against a holdout; known engagement linked to flows']],
  event: [['Today', 'Registered and attended, event by event'], ['At launch', 'Registered to attended; time to first follow-up'], ['3 months', 'Engagement after the event; meetings booked, against a holdout'], ['6 months', 'Retention of attending clients; search and RFP win rate']],
  sales: [['Today', 'Meetings logged in Salesforce'], ['At launch', 'Time from a logged meeting to the first follow-up'], ['3 months', 'Content engaged; next meeting booked'], ['6 months', 'Opportunities opened, with won and lost results returned to Sales']]
};
/* KPI tree, from the SteerCo 2 appendix (illustrative; final list agreed with I&A) */
const KPI_TREE = [
  {l:'CG-wide', k:'Net flows from targeted segments; share of wallet; search and RFP win rate', o:'Marketing leadership', c:'Quarterly'},
  {l:'Client group', k:'Journey velocity; time to qualification; conversion to sales opportunity', o:'Audience team lead', c:'Monthly'},
  {l:'Program', k:'Time from brief to live; compliance review time; work in progress against its limit', o:'Audience team lead', c:'Weekly'},
  {l:'Product and content', k:'Content consumption by segment; engagement depth', o:'Content and experience lead', c:'Every 2 weeks'},
  {l:'Journey, by stage', k:'Qualified contacts per stage; drop-off by stage', o:'Journey strategist', c:'Every 2 weeks'},
  {l:'AI and agents', k:'Agent suggestions accepted; overrides; incidents', o:'AI and agent enablement lead', c:'Monthly'}
];
