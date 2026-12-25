export function mountSubscriptions(main,{elem,icon}){
 const page=elem('section','','subscriptions-page');
 const hero=elem('header','','hero subscriptions-hero');
 const label=elem('span','','maruty-corner subscriptions-brand'),crest=elem('span','','subscriptions-crest');
 const logo=elem('img');logo.src='./maruty-account-mark.png';logo.alt='Maruti';logo.width=76;logo.height=76;
 label.append(logo);crest.append(icon('subscriptions'));
 hero.append(label,elem('h1','Subscriptions'),elem('p','See your membership and explore upcoming plans.'),crest);

 const account=elem('section','','box subscriptions-account');
 const state=elem('span','Not active','subscriptions-status');
 account.append(elem('div','My Subscription','subscriptions-section-label'),state,
  elem('h2','No active subscription'),elem('p','Your subscription will appear here when you have one.'));

 const plans=elem('section','','subscriptions-plans');
 plans.append(elem('h2','Explore plans','subscriptions-section-label'),elem('p','There are no live plans yet.'));
 const demo=elem('article','','box subscriptions-plan');
 const badge=elem('span','Coming soon','subscriptions-demo-tag');
 demo.append(badge,elem('h3','Ad-free Classroom'),elem('p','Not available yet.'));
 const details=elem('details','','subscriptions-plan-details');
 details.append(elem('summary','Plan details'),elem('p','Plan details will be announced when available.'),
  elem('p','No pricing, payment, or activation is available.'));
 demo.append(details);plans.append(demo);
 page.append(hero,account,plans);main.append(page);
}
