export const primaryNavigation=Object.freeze([
 ['Classroom','#classroom','classroom'],['Dashboard','#dashboard','dashboard'],
 ['Library','#library','library'],['Purchased','#purchased','purchased'],['Profile','#profile','profile']
]);
export const menuNavigation=Object.freeze([
 ['Switch Classroom',null,'switch-classroom'],
 ['Subscriptions','#subscriptions','subscriptions'],
 ['Downloads','#downloads','downloads'],
 ['Personalize',null,'personalization'],
 ['Share',null,'share'],
 ['Purchase History','#purchased','history'],
 ['Help & Feedback',null,'help'],
 ['Terms and Conditions',null,'terms'],
 ['About App',null,'about'],
 ['Become Partner','#become-partner','become-partner']
]);
export const isMenuPage=route=>route==='subscriptions'||route==='become-partner';
export function routeFor(hash){
 const route=String(hash||'').slice(1).split('?')[0];
 return primaryNavigation.some(row=>row[2]===route)||route==='downloads'||route==='study'||isMenuPage(route)?route:'classroom';
}
export function mountPurchased(main,elem){
 const page=elem('section','','folio-purchased');
 const hero=elem('header','','hero brand-card purchased-hero');
 const corner=elem('span','','maruty-corner'),brand=elem('img');
 brand.src='./maruty-account-mark.png';brand.alt='MARUTY';brand.width=56;brand.height=56;corner.append(brand);
 hero.append(corner,elem('h1','Purchased'),elem('p','Your purchased material'));
 const notices=elem('section','','box purchased-empty');
 notices.append(elem('h2','Purchase history isn’t available yet'),elem('p','Confirmed purchases will appear here when purchase history is available. Saved files are still in Menu → Downloads.'));
 page.append(hero,notices);main.append(page);
}
