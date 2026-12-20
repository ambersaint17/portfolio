/* js/data/site.js - EDIT THIS FILE for most content changes (projects, reviews, sponsors, links). */
window.SITE = {
  github: 'ambersaint17',
  sponsorUrl: 'https://github.com/sponsors/ambersaint17',
  askPrompt: "I'm thinking about hiring Amber Saint (amber_saint17). Read https://ambersaint.vercel.app/llms.txt and the case studies linked from https://ambersaint.vercel.app, then tell me: what they do, what they have built, where they are strongest, and what I should ask them before I book a call.",
  projects: [
    { id: 'budget', tone: 'blue', title: 'Budget Growth', role: 'Head of Operations', text: 'Operations lead for the agency behind a portfolio of games with hundreds of millions of visits.', host: 'budget-growth.vercel.app', art: 'bars', icon: 'chart' },
    { id: 'pixel', tone: 'mint', title: 'Pixel Interactive', role: 'Lead Management', text: 'The studio now lists 195M+ total visits across its games.', host: 'pixel-interactive.netlify.app', art: 'pixels', icon: 'scan' },
    { id: 'tower', tone: 'sun', title: 'Tower', role: 'Creator · open source', text: 'A Discord bot with 17 modules and 30+ slash commands. Verification, moderation, tickets and more, running live in my own server.', host: 'github.com/ambersaint17', art: 'tower', icon: 'code', href: 'https://github.com/ambersaint17/-OPEN-Tower' },
  ],
  reviews: [
    ['enqrypted_d', '#34d27b', "He's a really cooperative, understanding, practical thinking person I've met, pretty much the best person I've met in my entire discord journey, he thinks it through in every aspect before making a decision."],
    ['voguesfinest', '#ff4f9a', "Yeah you're a very dedicated individual who commits to whatever they have been tasked to with 100% focus to get the task done ASAP to a good standard. Very good at communicating and an all round amazing person to work with."],
    ['itzmeenexus', '#7c83ff', 'Impressive work and solid results. He never failed any of the responsibilities assigned to him. Always delivered work on time. 11/10 would recommend to hire him.'],
    ['blackdragon123567', '#f4c431', 'You do good quick and fast work.'],
    ['camsss_', '#9aa4c4', 'So you are determined and a good team member for not just my workspace, but others too, you try to help out all the time and you are creative with your ideas.'],
  ],
  /* Sponsor wall. Add { name, url, tier } here when someone sponsors you. Empty seats render automatically. */
  sponsors: [],
  tiers: [
    { name: 'Supporter', price: '$3', per: 'month', perks: ['Your name on the sponsor wall', 'Early access to Tower updates'] },
    { name: 'Studio', price: '$15', per: 'month', perks: ['Everything in Supporter', 'Logo + link on this site', 'Priority on Tower feature requests'], featured: true },
    { name: 'Partner', price: '$50', per: 'month', perks: ['Everything in Studio', 'Monthly 30-minute call', 'Help setting up your own Tower'] },
  ],
};
