(()=>{"use strict";
const data=window.SSBS,$=id=>document.getElementById(id);let filter="upcoming";
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const bilingual=(tag,ja,en,cls)=>{let node=el(tag,cls);node.append(el("span","en",en),el("span","jp",ja));return node};
function validWeb(s){try{const u=new URL(s);return ["https:","http:"].includes(u.protocol)?u.href:null}catch{return null}}
function link(url,txt){let a=el("a","",txt);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a}
function asset(s){if(typeof s!=="string"||!s)return "";return window.SSBS_ASSETS?.[s]||((/^assets\/[\w./%+-]+$/i.test(s)&&!s.includes(".."))?s:validWeb(s)||"")}
function mediaUrl(s){return asset(s)||null}
const eventTitle=i=>[i.ja||i.en||"",i.en||i.ja||""];
const eventVenue=i=>[i.venueJa||i.venueEn||"",i.venueEn||i.venueJa||""];
const eventID=(i,n)=>/^[a-zA-Z0-9_-]+$/.test(i.id||"")?i.id:"live-legacy-"+n;
const liveItems=(data.live||[]).map((i,n)=>({...i,_id:eventID(i,n)}));
const eventPhotos=i=>(Array.isArray(i.photos)?i.photos:[]).filter(p=>p&&asset(p.src));
const validEvent=i=>/^\d{4}-\d{2}-\d{2}$/.test(i.date||"")&&Boolean(i.ja||i.en);
function openPhoto(src,ja,en){let dlg=$("lightbox"),img=$("lightbox-img");img.src=asset(src);img.alt=ja||en||"SSBS";$("lightbox-caption").replaceChildren(bilingual("span",ja||en||"",en||ja||""));dlg.showModal()}
function photoButton(p,cls=""){let b=el("button",cls);b.type="button";let img=el("img");img.src=asset(p.src);img.alt=p.ja||p.en||"SSBS live photo";img.loading="lazy";b.append(img);if(p.ja||p.en)b.append(bilingual("span",p.ja||p.en,p.en||p.ja,"photo-caption"));b.addEventListener("click",()=>openPhoto(p.src,p.ja,p.en));return b}
function eventPoster(i){return photoButton({src:i.poster,ja:eventTitle(i)[0],en:eventTitle(i)[1]},"event-poster")}
function eventDetails(i,box){const venue=eventVenue(i);if(venue[0])box.append(bilingual("p",...venue));let text=[i.time,i.price].filter(Boolean).join(" · ");if(text)box.append(el("p","",text));const ja=String(i.performersJa||"").trim(),en=String(i.performersEn||"").trim();if(ja||en){let group=el("div","event-performers");group.append(bilingual("p","出演者","Performers","event-performers-label"));group.append(bilingual("p",ja||en,en||ja,"event-performers-names"));box.append(group)}}
function eventMap(i){
 const address=String(i.mapAddress||"").trim();
 function googleURL(raw,embed){try{const u=new URL(String(raw||""));if(u.protocol!=="https:")return "";if(embed)return ["www.google.com","maps.google.com"].includes(u.hostname)&&u.pathname.startsWith("/maps/embed")?u.href:"";return (["www.google.com","maps.google.com","google.com"].includes(u.hostname)&&u.pathname.startsWith("/maps")||u.hostname==="maps.app.goo.gl")?u.href:""}catch{return ""}}
 const embed=googleURL(i.mapEmbed,true)||(address?"https://maps.google.com/maps?q="+encodeURIComponent(address)+"&output=embed":"");
 const url=googleURL(i.mapUrl,false)||(address?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address):embed);
 if(!embed&&!url)return null;const box=el("div","event-map");box.append(bilingual("h4","会場アクセス","VENUE ACCESS"));if(address)box.append(el("p","",address));if(embed){const frame=el("iframe","event-map-frame");frame.src=embed;frame.title="Google Maps / 会場地図";frame.loading="lazy";frame.referrerPolicy="no-referrer-when-downgrade";box.append(frame)}if(url){const a=link(url,"Googleマップで見る / OPEN GOOGLE MAPS");a.className="outline";a.target="_blank";a.rel="noopener noreferrer";box.append(a)}return box;
}
function eventLink(i){let url=validWeb(i.url);if(!url)return null;let a=link(url,i.announcement?"予約・詳細 / BOOKING & DETAILS":"SOURCE / 元記事");a.className="outline";return a}

// Apply data-managed copy and branding.
const copyMap={genre:"genre",taglineJa:"tagline-ja",taglineEn:"tagline-en",heroCaptionJa:"hero-caption-ja",heroCaptionEn:"hero-caption-en",profileTitleJa:"profile-title-ja",profileTitleEn:"profile-title-en",profileJa:"profile-ja",profileEn:"profile-en",profileNoteJa:"profile-note-ja",profileNoteEn:"profile-note-en",liveNoteJa:"live-note-ja",liveNoteEn:"live-note-en",galleryNoteJa:"gallery-note-ja",galleryNoteEn:"gallery-note-en",contactJa:"contact-ja",contactEn:"contact-en"};
for(const [k,id] of Object.entries(copyMap)){if(typeof data.copy?.[k]==="string")$(id).textContent=data.copy[k]}
const im=data.images||{};
function assignImages(selector,src){if(asset(src))document.querySelectorAll(selector).forEach(x=>x.src=asset(src))}
assignImages("#hero-photo",im.hero);assignImages(".brand-emblem",im.rocket);assignImages(".hero-acronym img",im.acronym);assignImages(".wordmark img",im.wordmark);
if(im.wordmarkMode==="direct")document.documentElement.classList.add("wordmark-direct");
if(im.acronymMode==="direct")document.documentElement.classList.add("acronym-direct");
if(asset(im.rocket))document.querySelector('link[rel="icon"]').href=asset(im.rocket);
const d=data.design||{},desMap={background:"--bg",surface:"--surface",silver:"--silver",muted:"--muted",blue:"--blue",line:"--line",red:"--red",glow:"--glow"};for(const [k,v] of Object.entries(desMap))if(/^#[0-9a-f]{6}$/i.test(d[k]))document.documentElement.style.setProperty(v,d[k]);
if(Number.isFinite(+d.fontSize))document.documentElement.style.fontSize=Math.min(22,Math.max(14,+d.fontSize))+"px";
if(Number.isFinite(+d.heroSize))document.documentElement.style.setProperty("--hero-scale",Math.min(100,Math.max(45,+d.heroSize))+"%");
if(d.previewNotice===false){document.querySelectorAll(".ticker .jp,.ticker .en,footer > p .jp,footer > p .en").forEach(e=>e.hidden=true)}
function empty(ja,en){return bilingual("div",ja,en,"empty")}
function setLang(l){if(!["both","ja","en"].includes(l))l="both";document.documentElement.dataset.lang=l;document.documentElement.lang=l==="en"?"en":"ja";document.querySelectorAll("#contact-subject option[data-ja]").forEach(o=>{o.textContent=l==="ja"?o.dataset.ja:l==="en"?o.dataset.en:o.dataset.ja+" / "+o.dataset.en});document.querySelectorAll("[data-language]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.language===l)));try{localStorage.setItem("ssbs-lang",l)}catch{}}
document.querySelectorAll("[data-language]").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.language)));try{setLang(localStorage.getItem("ssbs-lang")||"both")}catch{setLang("both")}
function closeNav(){$("nav").classList.remove("open");$("menu").setAttribute("aria-expanded","false")}
$("menu").addEventListener("click",()=>{let open=$("nav").classList.toggle("open");$("menu").setAttribute("aria-expanded",String(open))});$("nav").querySelectorAll("a").forEach(a=>a.addEventListener("click",closeNav));
for(const i of liveItems.filter(i=>i.announcement===true&&validEvent(i)).sort((a,b)=>(b.announcementDate||b.date).localeCompare(a.announcementDate||a.date))){let row=el("article","news-row live-announcement"),date=el("time","",i.announcementDate||i.date),box=el("div","announcement-content");date.dateTime=i.announcementDate||i.date;let label=bilingual("p","ライブのお知らせ","LIVE ANNOUNCEMENT","eyebrow");box.append(label,bilingual("h3",...eventTitle(i)),el("p","event-date",i.date));eventDetails(i,box);if(i.announcementJa||i.announcementEn)box.append(bilingual("p",i.announcementJa||i.announcementEn,i.announcementEn||i.announcementJa,"announcement-copy"));if(asset(i.poster))box.append(eventPoster(i));let a=eventLink(i);if(a)box.append(a);let map=eventMap(i);if(map)box.append(map);row.append(date,box);$("news-list").append(row)}
for(const n of data.news){let row=el("article","news-row");let date=el("time","",n.date||"PREVIEW");if(n.date)date.dateTime=n.date;let box=el("div");box.append(bilingual("h3",n.ja,n.en),bilingual("p",n.detailJa,n.detailEn));if(validWeb(n.url))box.append(link(n.url,"SOURCE / 出典"));row.append(date,box);$("news-list").append(row)}
for(const m of data.members){let node=el("div","member");if(asset(m.photo)){let pic=el("img","member-photo");pic.src=asset(m.photo);pic.alt=m.name||m.ja;node.append(pic)}node.append(el("div","short",m.short),bilingual("h3",m.ja,m.en));if(m.name||m.nameJa)node.append(bilingual("p",m.nameJa||m.name,m.name||m.nameJa));else node.append(bilingual("p","氏名確認中","Name pending","note"));if(m.bioJa||m.bioEn)node.append(bilingual("p",m.bioJa||"",m.bioEn||"","note"));$("members").append(node)}
for(const a of data.albums||[]){
const row=el("article","album"),fig=el("figure"),info=el("div","album-info");
if(asset(a.cover)){let p=el("img");p.src=asset(a.cover);p.alt=a.title+" cover";fig.append(p)}else{fig.append(empty("ジャケット未登録","Cover not available"))}
fig.append(bilingual("figcaption",a.captionJa||"",a.captionEn||""));info.append(el("p","eyebrow",a.type),el("h3","",a.title));if(a.releaseDate)info.append(el("p","muted",a.releaseDate));info.append(bilingual("p",a.tracks.length+"曲収録",a.tracks.length+" TRACKS","muted"));let list=el("ol");a.tracks.forEach(t=>list.append(el("li","",t)));info.append(list,bilingual("p",a.noteJa||"",a.noteEn||"","note"));const href=validWeb(a.url);if(href){let l=link(href,"LISTEN / 配信先");l.className="outline";info.append(l)}let l=bilingual("a","楽曲・動画","MUSIC & VIDEO","outline");l.href="#media";info.append(l);row.append(fig,info);$("albums").append(row)
}
function renderLive(){let today=new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"});let items=liveItems.filter(i=>validEvent(i)&&(filter==="past"?i.date<today:i.date>=today)).sort((a,b)=>filter==="past"?b.date.localeCompare(a.date):a.date.localeCompare(b.date));let target=$("live-list");target.replaceChildren();if(!items.length){target.append(filter==="past"?empty("掲載済みの過去公演はありません。","No past shows listed."):empty("現在、公開できる公演情報はありません。","No confirmed upcoming shows."));return}for(const i of items){let row=el("article","live-row"),d=el("time","",i.date);d.dateTime=i.date;let box=el("div");row.id=i._id;box.append(bilingual("h3",...eventTitle(i)));eventDetails(i,box);if(asset(i.poster))box.append(eventPoster(i));let statuses={announced:["旧サイト発表済","Announced on original site"],planned:["企画中・未確定","Tentative"],archive:["過去掲載・実施要確認","Archived listing"],review:["要確認","Review needed"],photo:["写真記録・詳細未確認","Photo archive"],confirmed:["確認済み","Confirmed"]};let st=statuses[i.status];if(st)box.append(bilingual("p",st[0],st[1],"event-status "+i.status));if(i.notesJa||i.notesEn)box.append(bilingual("p",i.notesJa||"",i.notesEn||"","note"));let a=eventLink(i);if(a)box.append(a);if(eventPhotos(i).length){let g=bilingual("a","ライブ写真を見る","VIEW PHOTOS","outline event-album-link");g.href="#album-"+i._id;g.addEventListener("click",()=>{let album=$("album-"+i._id);if(album)album.open=true});box.append(g)}let map=eventMap(i);if(map)box.append(map);row.append(d,box);target.append(row)}}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll("[data-filter]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderLive()}));renderLive();
function normalizeMediaData(d){for(const m of d.media||[]){const strip=t=>String(t||"").replace(/^\s*\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2}\s*/, "").replace(/\s*\/\s*STARSHIP B SHINE\s*$/i,"").replace(/\s+V\d+\s*$/i,"").trim();const match=String(m.ja||m.en||"").match(/^\s*(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})(?:\s|$)/);if(!Object.prototype.hasOwnProperty.call(m,"eventDate"))m.eventDate=match?match[1]+"-"+match[2].padStart(2,"0")+"-"+match[3].padStart(2,"0"):"";if(!Object.prototype.hasOwnProperty.call(m,"eventJa"))m.eventJa=m.eventDate?strip(m.ja||m.en):"";if(!Object.prototype.hasOwnProperty.call(m,"eventEn"))m.eventEn=m.eventDate?strip(m.en||m.ja):"";}return d;}
function makeMediaCard(m){let card=el("div","media-card");card.append(bilingual("h3",m.ja,m.en));let url=mediaUrl(m.url);if(url&&["audio","video"].includes(m.type)){let player=el(m.type);player.controls=true;player.preload="metadata";player.src=url;card.append(player)}else if(m.type==="youtube"&&url&&/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]+(?:\?.*)?$/.test(url)){let frame=el("iframe");frame.title=m.en;frame.src=url;frame.loading="lazy";frame.allow="encrypted-media; picture-in-picture; fullscreen";frame.allowFullscreen=true;card.append(frame)}else if(m.type==="link"&&validWeb(m.url)){let a=link(validWeb(m.url),"WATCH / 動画を見る ↗");a.className="outline";card.append(a)}else card.append(bilingual("p","音源・動画の登録待ち","Media not yet available","note"));return card}
normalizeMediaData(data);
const mediaGroups=new Map(),otherMedia=[];
for(const m of data.media||[]){const date=String(m.eventDate||"").trim(),ja=String(m.eventJa||"").trim(),en=String(m.eventEn||"").trim();
if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||(!ja&&!en)){otherMedia.push(m);continue}
const key=date+"|"+(ja||en).normalize("NFKC").toLowerCase().replace(/\s+/g," ");
if(!mediaGroups.has(key))mediaGroups.set(key,{date,ja:ja||en,en:en||ja,items:[]});mediaGroups.get(key).items.push(m)}
const sortedMedia=[...mediaGroups.values()].sort((a,b)=>b.date.localeCompare(a.date));
const recentMedia=$("media-list"),pastMedia=$("past-media-list"),otherTarget=$("other-media-list");
$("media-archive").hidden=sortedMedia.length<=5;$("other-media").hidden=!otherMedia.length;
for(const [i,g] of sortedMedia.entries()){const detail=el("details","live-album media-event");
const summary=el("summary","live-album-summary");const heading=el("div","live-album-heading");
heading.append(el("time","",g.date),bilingual("h3",g.ja,g.en),bilingual("p",g.items.length+"件の楽曲・動画",g.items.length+" media item"+(g.items.length===1?"":"s"),"note"));
summary.append(heading);const grid=el("div","media-grid media-event-grid");g.items.forEach(m=>grid.append(makeMediaCard(m)));detail.append(summary,grid);(i<5?recentMedia:pastMedia).append(detail)}
otherMedia.forEach(m=>otherTarget.append(makeMediaCard(m)));
if(!sortedMedia.length&&!otherMedia.length)recentMedia.append(empty("楽曲・動画は準備中です。","Music and videos will appear here."));

let dialog=$("lightbox");for(const g of data.gallery){if(!asset(g.src))continue;let b=el("button");b.type="button";let img=el("img");img.src=asset(g.src);img.alt=g.en+" / "+g.ja;img.loading="lazy";b.append(img,el("span","en",g.en),el("span","jp",g.ja));b.addEventListener("click",()=>{$("lightbox-img").src=asset(g.src);$("lightbox-img").alt=img.alt;$("lightbox-caption").replaceChildren(bilingual("span",g.ja,g.en));dialog.showModal()});$("gallery-grid").append(b)}$("close").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
const albumTarget=$("live-albums");if(albumTarget){let albums=liveItems.filter(i=>validEvent(i)&&eventPhotos(i).length).sort((a,b)=>b.date.localeCompare(a.date));if(!albums.length)albumTarget.append(empty("ライブ写真は準備中です。","Live photos will appear here."));const archive=$("live-archive"),pastTarget=$("past-live-albums");if(archive)archive.hidden=albums.length<=5;for(const [index,i] of albums.entries()){let photos=eventPhotos(i),album=el("details","live-album");album.id="album-"+i._id;let summary=el("summary","live-album-summary"),cover=el("img","live-album-cover");cover.src=asset(photos[0].src);cover.alt="";cover.loading="lazy";let heading=el("div","live-album-heading");heading.append(el("time","",i.date),bilingual("h3",...eventTitle(i)));let venue=eventVenue(i);if(venue[0])heading.append(bilingual("p",...venue));heading.append(bilingual("p",photos.length+"枚の写真",photos.length+" photos","note"));summary.append(cover,heading);let grid=el("div","gallery live-album-grid");for(const photo of photos)grid.append(photoButton({...photo,ja:photo.ja||photo.en||eventTitle(i)[0],en:photo.en||photo.ja||eventTitle(i)[1]}));album.append(summary,grid);(index<5||!pastTarget?albumTarget:pastTarget).append(album)}function openAlbumHash(){let id=location.hash.slice(1);if(id.startsWith("album-")){let target=$(id);if(target){target.open=true;const parent=target.closest("#live-archive");if(parent)parent.open=true}}}window.addEventListener("hashchange",openAlbumHash);openAlbumHash()}
for(const a of data.photoAlbums||[]){let r=el("article","archive-link");r.append(el("time","",a.date||""),bilingual("h3",a.ja,a.en));if(asset(a.src)){let im=el("img","archive-cover");im.src=asset(a.src);im.alt=a.ja||a.en;r.append(im)}if(validWeb(a.url))r.append(link(a.url,"PHOTO ALBUM / 写真を見る ↗"));if(a.noteJa||a.noteEn)r.append(bilingual("p",a.noteJa||"",a.noteEn||"","note"));$("photo-albums").append(r)}
for(const s of data.socials){let r=el("div","social-row"),url=validWeb(s.url);r.append(el("span","",s.name),url?link(url,"OPEN"):bilingual("span","未登録","Not linked","note"));if(s.noteJa||s.noteEn)r.append(bilingual("small",s.noteJa||"",s.noteEn||"","note social-note"));$("socials").append(r)}
for(const a of data.links||[]){let r=el("div","social-row");r.append(el("span","",a.name));if(validWeb(a.url))r.append(link(a.url,"OPEN"));$("venue-links").append(r)}
const contactForm=$("contact-form"),contactStatus=$("contact-form-status"),contactSubmit=$("contact-submit"),mailAddress=String(data.contactEmail||"").trim();
const contactTopics={ticket:["チケット予約","Ticket reservation"],offer:["出演オファー","Performance offer"],other:["その他","Other"]};
const emailOK=/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(mailAddress);
function mailRecipient(email){const at=email.lastIndexOf("@");return encodeURIComponent(email.slice(0,at))+"@"+email.slice(at+1)}
function contactMessageURL(recipient,name,email,topic,message){const [ja,en]=contactTopics[topic];const subject="[SSBS] "+ja+" / "+en;const body=["お名前 / Name: "+name,"メールアドレス / Email: "+email,"件名 / Subject: "+ja+" / "+en,"","内容 / Message:",message].join("\r\n");return "mailto:"+mailRecipient(recipient)+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body)}
function contactFeedback(ja,en){contactStatus.replaceChildren(bilingual("span",ja,en))}
if(contactForm&&contactSubmit){contactSubmit.disabled=!emailOK;contactForm.addEventListener("submit",e=>{e.preventDefault();if(!emailOK||!contactForm.reportValidity())return;const name=$("contact-name").value.trim(),email=$("contact-email").value.trim(),topic=$("contact-subject").value,message=$("contact-message").value.trim();if(!name||!email||!Object.hasOwn(contactTopics,topic)||!message){contactFeedback("すべての必須項目を入力してください。","Please complete all required fields.");return}contactFeedback("メールアプリで内容をご確認のうえ、送信してください。まだ送信されていません。","Check the email in your mail app and send it. It has not been sent yet.");window.location.href=contactMessageURL(mailAddress,name,email,topic,message)});if(!emailOK)contactFeedback("メール送信先は設定中です。","The contact email is not configured yet.")}
if(emailOK){let a=el("a","contact-email-link",mailAddress);a.href="mailto:"+mailRecipient(mailAddress);$("contact-link").append(a)}else if(validWeb(data.contactUrl)){let a=link(data.contactUrl,"CONTACT FORM / 旧サイトのお問い合わせ");a.className="outline";$("contact-link").append(a)}
// Public, shared visitor statistics via a dedicated GoatCounter account.
// In the local site manager and file previews, never send tracking requests.
(function accessCounter(){
 const panel=$("access-counter"),status=$("counter-status");if(!panel||!status)return;
 const config=data.counter||{};if(config.enabled===false){panel.hidden=true;return;}
 const setStatus=(ja,en)=>status.replaceChildren(bilingual("span",ja,en));
 const code=String(config.account||"").trim().toLowerCase();
 if(!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(code)){setStatus("集計準備中","Preparing statistics");return;}
 if(window.SSBS_ASSETS||location.protocol!=="https:"||window.top!==window.self){setStatus("プレビュー（集計対象外）","Preview — not counted");return;}
 const origin="https://"+code+".goatcounter.com";
 const today=new Date();const jpDate=t=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).format(t);
 const day=jpDate(today),prev=jpDate(new Date(today.getTime()-86400000));
 const pixel=el("img");pixel.hidden=true;pixel.alt="";pixel.width=1;pixel.height=1;pixel.referrerPolicy="no-referrer";pixel.src=origin+"/count?p="+encodeURIComponent(location.pathname||"/");document.body.append(pixel);
 // The public counter uses date boundaries: today starts at day; yesterday ends at the start of today.
 const fields=[[$("counter-total"),""],[$("counter-today"),"?start="+day],[$("counter-yesterday"),"?start="+prev+"&end="+day]];
 setStatus("集計中…","Loading…");
 async function readCount([target,query]){const r=await fetch(origin+"/counter/TOTAL.json"+query,{credentials:"omit",referrerPolicy:"no-referrer"});if(!r.ok)throw Error("Counter unavailable");const value=(await r.json()).count;if(!/^[0-9][0-9,.\s]*$/.test(String(value)))throw Error("Invalid counter response");target.textContent=String(value);}
 Promise.allSettled(fields.map(readCount)).then(results=>{if(results.some(x=>x.status==="rejected"))setStatus("一部の集計値を取得できません（—）","Some statistics unavailable (—)");else setStatus("アクセス集計（日本時間・更新に時間差があります）","Visitor statistics · Japan time · delayed updates");});
})();

})();
