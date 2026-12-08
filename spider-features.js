// Spider Stats collection, archive, lore and map preview pages.
(() => {
  const featurePages = new Set(['guns', 'stickers', 'cards', 'bundles', 'inventory', 'lore', 'creator']);
  const titles = {guns:'GUNS & SKINS',stickers:'STICKERS & SPRAYS',cards:'PLAYER CARDS',bundles:'BUNDLES',inventory:'MY INVENTORY',lore:'ALPHA & OMEGA',creator:'MEET THE CREATOR',patches:'PATCH UPDATES'};
  const originalRender = window.render;
  const originalNav = window.nav;
  let catalog = null;
  let catalogLoading = null;
  let activeCollection = 'buddies';
  let activeInventory = 'guns';
  let pageNumber = 0;
  let query = '';
  let weaponFilter = 'All';
  let onlyUnowned = false;
  let showAllItems = false;
  const pageSize = 72;
  const ownedKey = 'spiderstats-owned-v1';
  const owned = () => { try { return new Set(JSON.parse(localStorage.getItem(ownedKey) || '[]')); } catch { return new Set(); } };
  const esc = s => escapeHtml(String(s ?? ''));
  const data = key => catalog?.categories?.[key] || [];

  const patchArchive = [
    {version:'13.11',date:'December 1, 2026',title:'Warden buff and a safer ranked queue',groups:[['Warden','Fire rate rose from 6.5 to 7 rounds per second and wall penetration went from Medium to High.'],['Hush','Several Hush bugs were fixed.'],['Fair play','From December 11, Ascendant and above players on Windows 10 need TPM 2.0 and Secure Boot turned on.'],['Season','Riot called 13.11 the last patch of the year.']]},
    {version:'13.10',date:'November 10, 2026',title:'Sentinels and replay bookmarks',groups:[['Sentinels','Cypher Spycam, Killjoy Turret and Vyse Arc Rose now come back 45 seconds after being destroyed instead of 60.'],['Cypher','Spycam reclaim cooldown went up from 15 to 20 seconds.'],['Sage','Healing Orb targeting was improved.'],['Replays','You can now bookmark moments in replays.'],['Gauntlet: Glitched','New glitches, including a weapon-wielding Spycam and Trailblazer, plus balance changes.']]},
    {version:'13.09',date:'October 27, 2026',title:'Hush enters the protocol',groups:[['Agents','Hush joined as a Duelist.'],['Weapons','Warden recoil and follow-up spread were tuned.'],['Clarity','Ability tooltips received a wording refresh.']]},
    {version:'13.08',date:'October 13, 2026',title:'A refreshed battlefield',groups:[['Maps','Bind and Corrode entered the rotation; Ascent and Split left.'],['Corrode','Defender paths, mid cover and the A plant area were adjusted.'],['Competitive','Map Rating was added to the in-game client.']]},
    {version:'13.06',date:'September 22, 2026',title:'A new home for players',groups:[['Client','The Home and Lobby experience was refreshed.'],['Progression','Agent Mastery and Gauntlet: Glitched arrived.'],['Practice','The Practice Range became available while queueing.'],['Competitive','Ranked systems received changes.']]},
    {version:'13.05',date:'September 1, 2026',title:'Cleaner play and clearer audio',groups:[['Audio','Sound-spray attenuation was adjusted.'],['Fair play','Anti-stream-sniping and instalock behavior penalties were updated.'],['Agents','Agent Gear progression rules changed before updates.']]},
    {version:'13.04',date:'August 18, 2026',title:'Map rotation update',groups:[['Maps','Abyss entered the rotation and Breeze left.'],['Competitive','Premier and map pool adjustments were included.'],['Stability','Gameplay bugs were fixed.']]},
    {version:'13.02',date:'July 28, 2026',title:'Agent and Retake adjustments',groups:[['Phoenix','Run It Back ultimate cost increased from 6 to 7 points.'],['Retake','Split, Corrode and Lotus entered the map selection.'],['Stability','Gameplay bugs were fixed.']]},
    {version:'13.01',date:'July 14, 2026',title:'Iso, Yoru and Outlaw tuning',groups:[['Iso','Double Tap can equip instantly after unequipping.'],['Yoru','Gatecrash duration increased from 15 to 20 seconds; clones retain their last weapon.'],['Outlaw','Recovery, spread and recoil were adjusted.']]},
    {version:'13.00',date:'June 23, 2026',title:'Competitive season changes',groups:[['Agents','Sentinels received major buffs and Initiator cooldowns changed.'],['Maps','Summit entered Competitive.'],['Ranked','RR calculations were adjusted.'],['Weapons & modes','Bandit was tuned and Retake mode launched.']]},
    {version:'12.11',date:'June 9, 2026',title:'A light patch to end Act 3',groups:[['Social','My VALORANT Card launched.'],['Competitive','Premier playoffs were spread across two days.'],['Console','Judge minimum spread was increased.'],['Stability','Agent, map, and store bugs were fixed.']]},
    {version:'12.10',date:'May 27, 2026',title:'Replays and new Skirmish maps',groups:[['Replays','Players could watch eligible matches shared by friends from their Career page.'],['Skirmish','Maps D and E were added to Skirmish: Ascension.'],['Esports','Masters London Pick’ems returned.'],['Stability','Agent, mode, and store fixes were included.']]},
    {version:'12.09',date:'May 12, 2026',title:'Neon and shotgun tuning',groups:[['Neon','High Gear no longer grants a speed bonus while airborne; fuel from kills now returns only during Overdrive.'],['Shotguns','Moving and rope accuracy were reduced across shotguns.'],['Matchmaking','MMR testing expanded to several non-ranked modes.'],['Fair play','Text comms abuse detection was improved for more languages.']]},
    {version:'12.08',date:'April 28, 2026',title:'Skirmish: Ascension',groups:[['Modes','Skirmish: Ascension added a new 1v1 and 2v2 experience.'],['Maps','Ascent entered the rotation and Bind left.'],['Competitive','Premier updates accompanied the new Act.']]},
    {version:'12.06',date:'March 31, 2026',title:'Waylay and quality updates',groups:[['Waylay','Saturate changed from instant cast to equip, adding more commitment before use.'],['Presentation','Victory, Defeat, and Draw end-of-game visuals and sounds were updated.'],['Consistency','Viper’s Pit behavior was made more consistent around map geometry.'],['Interface','Additional end-of-game and interface fixes shipped.']]},
    {version:'12.05',date:'March 17, 2026',title:'Miks joins the roster',groups:[['Agents','Miks joined as a Controller; Yoru, Clove, and Skye received balance changes.'],['Maps','The Competitive map pool changed and Lotus A site was adjusted.'],['Modes','Knockout arrived as a limited-time mode.'],['Teamplay','Killfeed assist information and ally targeting were improved.']]},
    {version:'12.04',date:'March 3, 2026',title:'A quality of life refresh',groups:[['Killjoy','Turret placement gained a direction control while holding Alt Fire.'],['Client','Progression, end-of-game, and Career screens were refreshed.'],['Competitive','A new post-match screen explains RR gains and losses.'],['Stability','Agent, map, and performance fixes were included.']]},
    {version:'12.03',date:'February 17, 2026',title:'Skirmish arrives',groups:[['Modes','Skirmish launched as a limited-time 2v2 gunplay mode.'],['Gekko','Mosh Pit became reclaimable and Globule reclaim time increased.'],['All Random, One Site','Loadouts were adjusted.'],['Esports & client','Masters Santiago Pick’ems and other quality updates arrived.']]},
    {version:'12.02',date:'February 3, 2026',title:'Harbor and Reyna adjustments',groups:[['Harbor','Cove, High Tide, Storm Surge, and Reckoning were strengthened or adjusted.'],['Reyna','Devour overheal became temporary and her ultimate cost increased.'],['Agents','Some deployable abilities could now be concussed.'],['Client','The Social Panel appearance was updated.']]},
    {version:'12.01',date:'January 20, 2026',title:'Esports hub and EU security changes',groups:[['Competitive','EU Ascendant+ accounts and accounts detected for sharing needed Riot Mobile MFA to enter Competitive.'],['Esports','The VCT 2026 Esports Hub returned.'],['Stability','An Agent ability icon update issue was fixed.']]},
    {version:'12.00',date:'January 6, 2026',title:'Season 2026 begins',groups:[['Maps','Breeze returned with a major rework; Sunset left the Competitive and Deathmatch rotation.'],['Weapons & agents','The Bandit sidearm arrived alongside updates to several Agents.'],['Modes','All Random, One Site launched as a limited-time mode.'],['Replay & ranked','Custom-game replays and hidden MMR improvements were introduced.'],['Client','Home, Lobby, and Social Panel screens were refreshed.']]}
  ];
  let selectedArchive = '13.11';

  const pageHead = (kicker,title,desc) => `<div class="page-header"><div class="eyebrow">${kicker}</div><h1 class="display-title">${title}</h1><p class="lead">${desc}</p></div>`;
  // Skin tiers come from the catalog's content-tier ids. Prices are typical store prices, used only for an estimate.
  const TIERS = {
    '12683d76-48d7-84a3-4e09-6985794f0445': {name:'Select', vp:875, color:'#5a9fe2'},
    '0cebb8be-46d7-c12a-d306-e9907bfc5a25': {name:'Deluxe', vp:1275, color:'#16b39a'},
    '60bca009-4182-7998-dee7-b8a2558dc369': {name:'Premium', vp:1775, color:'#d1548d'},
    'e046854e-406c-37f4-6607-19a9ba8426fc': {name:'Exclusive', vp:2175, color:'#f5955b'},
    '411e4a55-4e59-7757-41f0-86a53f101bb5': {name:'Ultra', vp:2475, color:'#fad663'}
  };
  const tierOf = item => TIERS[item?.tier] || null;
  // Player cards have full tall art (fullImage) as well as the small square icon.
  const artOf = item => item?.fullImage || item?.image || '';
  const vpOf = item => { const t = tierOf(item); return t ? t.vp * (item.weapon === 'Melee' ? 2 : 1) : 0; };
  window.spiderTierOf = tierOf; window.spiderVpOf = vpOf;
  let tierFilter = 'All';
  let onlyWishlist = false;
  const wishKey = 'spiderstats-wishlist-v1';
  const readSet = k => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return new Set(Array.isArray(v) ? v.map(String) : []); } catch { return new Set(); } };
  const wishlist = () => readSet(wishKey);
  const saveSet = (k, set) => { try { localStorage.setItem(k, JSON.stringify([...set])); return true; } catch { return false; } };
  function filteredRows(key) {
    const q = query.trim().toLowerCase(), have = owned(), wish = wishlist();
    let rows = data(key);
    if (q) rows = rows.filter(x => `${x.name} ${x.weapon||''} ${x.skin||''} ${x.description||''} ${tierOf(x)?.name||''}`.toLowerCase().includes(q));
    if (key === 'guns' && weaponFilter !== 'All') rows = rows.filter(x => x.weapon === weaponFilter);
    if (key === 'guns' && tierFilter !== 'All') rows = rows.filter(x => tierOf(x)?.name === tierFilter);
    if (onlyUnowned) rows = rows.filter(x => !have.has(x.id));
    if (onlyWishlist) rows = rows.filter(x => wish.has(x.id));
    return rows;
  }
  function collectButton(item, have) {
    const on = have.has(item.id);
    return `<button class="collect-button ${on?'is-owned':''}" data-collect="${esc(item.id)}" aria-pressed="${on}">${on?'✓ COLLECTED':'+ MARK COLLECTED'}</button>`;
  }
  function wishButton(item, wish) {
    const on = wish.has(item.id);
    return `<button class="wish-button ${on?'is-wished':''}" data-wish="${esc(item.id)}" aria-pressed="${on}" aria-label="${on?'Remove from':'Add to'} wishlist: ${esc(item.name)}" title="${on?'On your wishlist':'Add to wishlist'}">${on?'★':'☆'}</button>`;
  }
  function itemCard(item, have, wish, extraClass, label) {
    const t = tierOf(item);
    return `<article class="collection-card ${extraClass||''} ${item.fullImage?'has-full':''} ${have.has(item.id)?'is-owned-card':''}"><button class="collection-preview" data-preview="${esc(item.id)}" aria-label="View ${esc(item.name)} details"><div class="collection-image-wrap"><img loading="lazy" decoding="async" src="${esc(artOf(item))}" alt="${esc(item.name)}"><span class="collection-category">${esc(item.weapon||item.group||label||'COLLECTIBLE')}</span>${t?`<span class="tier-badge" style="--tier:${t.color}">${t.name}</span>`:''}<span class="collection-zoom">VIEW ITEM ↗</span></div><span class="collection-card-name" title="${esc(item.name)}">${esc(item.name)}</span></button>${wishButton(item, wish)}<div class="collection-card-copy">${collectButton(item, have)}</div></article>`;
  }
  function collectionResults(key) {
    const rows = filteredRows(key), have = owned(), wish = wishlist();
    const pages = Math.max(1, Math.ceil(rows.length / pageSize)); pageNumber = Math.min(pageNumber, pages - 1);
    const visible = showAllItems ? rows : rows.slice(pageNumber * pageSize, (pageNumber + 1) * pageSize);
    const cardClass = key === 'cards' ? 'collection-card-playercard' : key === 'flexes' ? 'collection-card-flex' : '';
    const ownedHere = data(key).filter(x => have.has(x.id)).length, totalHere = data(key).length;
    return `<div class="collection-expand-row"><button class="filter-button collection-show-all ${showAllItems?'selected':''}" id="allItemsToggle" aria-expanded="${showAllItems}">${showAllItems?'Show pages':'Show entire collection'} <span>${rows.length.toLocaleString()} items</span></button><span class="collection-count">${rows.length.toLocaleString()} shown · <b data-owned-count="${esc(key)}">${ownedHere.toLocaleString()}</b> / ${totalHere.toLocaleString()} collected</span></div><div class="collection-grid">${visible.map(item=>itemCard(item, have, wish, cardClass)).join('')||'<div class="empty-state">No items match those filters.</div>'}</div>${showAllItems||pages<2?'':`<div class="pagination"><button class="filter-button" id="prevPage" ${pageNumber===0?'disabled':''}>← Previous</button><span>Page ${pageNumber+1} of ${pages}</span><button class="filter-button" id="nextPage" ${pageNumber>=pages-1?'disabled':''}>Next →</button></div>`}`;
  }
  function collectionPage(key, heading, desc) {
    const all = data(key);
    if (!catalog) return `${pageHead('COLLECTION LIBRARY',heading,'Loading the artwork and item list included with Spider Stats…')}<div class="empty-state">Your collection is loading. If this stays here, refresh the page.</div>`;
    const filters = key === 'guns' ? `<select class="collection-select" id="weaponFilter" aria-label="Filter by weapon"><option value="All">All weapons</option>${(catalog.weapons||[]).map(w=>`<option ${w===weaponFilter?'selected':''}>${esc(w)}</option>`).join('')}</select><select class="collection-select" id="tierFilter" aria-label="Filter by skin tier"><option value="All">All tiers</option>${Object.values(TIERS).map(t=>`<option ${t.name===tierFilter?'selected':''}>${t.name}</option>`).join('')}</select>` : '';
    const collectionLabel = key === 'buddies' ? 'gun buddies' : key === 'skinVariants' ? 'skin colours' : key;
    const dialogClass = key === 'cards' ? ' player-card-dialog' : key === 'flexes' ? ' flex-item-dialog' : '';
    return `${pageHead('YOUR COLLECTION / '+all.length.toLocaleString()+' ITEMS',heading,desc)}<div class="collection-tools"><input class="search" id="collectionSearch" type="search" value="${esc(query)}" placeholder="Search ${esc(collectionLabel)}…" aria-label="Search ${esc(collectionLabel)}" autocomplete="off">${filters}<button class="filter-button ${onlyUnowned?'selected':''}" id="unownedToggle" aria-pressed="${onlyUnowned}">Uncollected only</button><button class="filter-button ${onlyWishlist?'selected':''}" id="wishlistToggle" aria-pressed="${onlyWishlist}">★ Wishlist</button></div><div id="collectionResults" data-key="${esc(key)}">${collectionResults(key)}</div><dialog class="collection-dialog ${dialogClass}" id="collectionDialog" aria-label="Collection item details"></dialog>`;
  }
  function refreshResults() {
    const box = content.querySelector('#collectionResults');
    if (box) box.innerHTML = collectionResults(box.dataset.key); else customRender();
  }
  // Update a toggled item everywhere on screen without rebuilding the page.
  function syncItemButtons(id) {
    const have = owned(), wish = wishlist(), on = have.has(id), wished = wish.has(id);
    content.querySelectorAll('[data-collect]').forEach(b => { if (b.dataset.collect !== id) return; b.classList.toggle('is-owned', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '✓ COLLECTED' : '+ MARK COLLECTED'; b.closest('.collection-card')?.classList.toggle('is-owned-card', on); });
    content.querySelectorAll('[data-wish]').forEach(b => { if (b.dataset.wish !== id) return; b.classList.toggle('is-wished', wished); b.setAttribute('aria-pressed', String(wished)); b.textContent = wished ? '★' : '☆'; b.title = wished ? 'On your wishlist' : 'Add to wishlist'; });
    content.querySelectorAll('[data-owned-count]').forEach(el => { el.textContent = data(el.dataset.ownedCount).filter(x => have.has(x.id)).length.toLocaleString(); });
  }
  function itemPage(key) {
    const conf={guns:['GUN VAULT','Weapon skins and their colour variants from the bundled catalog.','guns'],buddies:['STICKERS & SPRAYS','Browse gun buddies (stickers), sprays and Flex items in separate collections.','stickers'],stickers:['STICKERS & SPRAYS','Browse gun buddies (stickers), sprays and Flex items in separate collections.','stickers'],cards:['PLAYER CARDS','Browse the bundled player card catalog and keep track of cards you own.','cards'],bundles:['BUNDLE ARCHIVE','Browse bundle artwork from the catalog. It includes past releases and does not show live store availability.','bundles']};
    if(key==='guns') { if(!['guns','skinVariants'].includes(activeCollection))activeCollection='guns'; const selected=activeCollection==='skinVariants'?'skinVariants':'guns'; return `${pageHead('COLLECTION LIBRARY','GUN VAULT','Browse weapon skins and track individual skin colour variants separately.') }<div class="collection-tabs" aria-label="Weapon skin collections"><button class="filter-button ${selected==='guns'?'selected':''}" data-collection="guns" aria-pressed="${selected==='guns'}">Weapon skins · ${data('guns').length.toLocaleString()||'?'}</button><button class="filter-button ${selected==='skinVariants'?'selected':''}" data-collection="skinVariants" aria-pressed="${selected==='skinVariants'}">Gun skin colours · ${data('skinVariants').length.toLocaleString()||'?'}</button></div>${collectionPage(selected,selected==='guns'?'WEAPON SKINS':'GUN SKIN COLOURS',selected==='skinVariants'?'Individual colour variants are shown as their own items so you can mark each collected colour.':'Browse the weapon skin catalog, then open Gun skin colours to track variants.')}`; }
    if(key==='stickers') { if(!['buddies','sprays','flexes'].includes(activeCollection))activeCollection='buddies'; return `${pageHead('COLLECTION LIBRARY',conf[key][0],'Browse gun buddies, sprays and Flex items in separate collections. Open an item to see its artwork, then mark what you own.') }<div class="collection-tabs" aria-label="Gun buddy, spray and Flex collections"><button class="filter-button ${activeCollection==='buddies'?'selected':''}" data-collection="buddies" aria-pressed="${activeCollection==='buddies'}">Gun buddies / stickers &middot; ${data('buddies').length.toLocaleString()||'?'}</button><button class="filter-button ${activeCollection==='sprays'?'selected':''}" data-collection="sprays" aria-pressed="${activeCollection==='sprays'}">Sprays &middot; ${data('sprays').length.toLocaleString()||'?'}</button><button class="filter-button ${activeCollection==='flexes'?'selected':''}" data-collection="flexes" aria-pressed="${activeCollection==='flexes'}">Flexes &middot; ${data('flexes').length.toLocaleString()||'?'}</button></div>${collectionPage(activeCollection,activeCollection==='buddies'?'GUN BUDDIES / STICKERS':activeCollection==='sprays'?'SPRAYS':'FLEXES',activeCollection==='flexes'?'Browse Flex cosmetics, preview their locally bundled Spider Stats artwork, and mark your collection.':conf[key][1])}`; }
    return collectionPage(conf[key][2],conf[key][0],conf[key][1]);
  }
  function inventoryPage() {
    const have=owned(), wish=wishlist(), keys=['guns','skinVariants','buddies','sprays','flexes','cards','bundles','wishlist'];
    const labels={guns:'Weapon skins',skinVariants:'Gun skin colours',buddies:'Gun buddies',sprays:'Sprays',flexes:'Flexes',cards:'Player cards',bundles:'Bundles',wishlist:'Wishlist'};
    const all=key=>key==='wishlist'?['guns','skinVariants','buddies','sprays','flexes','cards','bundles'].flatMap(k=>data(k)).filter(x=>wish.has(x.id)):data(key);
    const counts=keys.map(k=>k==='wishlist'?[k,all(k).filter(x=>have.has(x.id)).length,all(k).length]:[k,data(k).filter(x=>have.has(x.id)).length,data(k).length]);
    const real=counts.filter(r=>r[0]!=='wishlist');
    const total=real.reduce((sum,row)=>sum+row[1],0), max=real.reduce((sum,row)=>sum+row[2],0);
    const ownedSkins=data('guns').filter(x=>have.has(x.id));
    const lockerVp=ownedSkins.reduce((sum,x)=>sum+vpOf(x),0);
    const wishVp=data('guns').filter(x=>wish.has(x.id)&&!have.has(x.id)).reduce((sum,x)=>sum+vpOf(x),0);
    const tierRows=Object.values(TIERS).map(t=>{const n=ownedSkins.filter(x=>tierOf(x)===t).length,of=data('guns').filter(x=>tierOf(x)===t).length;return `<div class="tier-row" style="--tier:${t.color}"><span>${t.name}</span><span class="inventory-bar"><i style="width:${of?100*n/of:0}%"></i></span><b>${n}<i> / ${of}</i></b></div>`;}).join('');
    const weaponTop=(catalog?.weapons||[]).map(w=>[w,ownedSkins.filter(x=>x.weapon===w).length]).filter(r=>r[1]).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const collected=activeInventory==='wishlist'?all('wishlist'):data(activeInventory).filter(x=>have.has(x.id));
    const activeName=labels[activeInventory]||'Weapon skins';
    const cards=collected.map(item=>itemCard(item,have,wish,activeInventory==='cards'?'collection-card-playercard':'',activeName)).join('');
    const browse=`<button class="button small" data-open-collection="${activeInventory==='wishlist'?'guns':activeInventory}">BROWSE ${esc((activeInventory==='wishlist'?'Weapon skins':activeName).toUpperCase())} →</button>`;
    return `${pageHead('YOUR COLLECTION','MY INVENTORY','Everything you have marked collected or wished for. Your checkmarks stay in this browser on this device; use Backup in the match tracker to move them.')}<div class="inventory-summary"><div><span>MARKED COLLECTED</span><b>${total.toLocaleString()}</b></div><div><span>COLLECTION COMPLETE</span><b>${max?(total/max*100).toFixed(1):0}%</b></div><div class="vp-stat"><span>EST. SKIN LOCKER VALUE</span><b>${lockerVp.toLocaleString()} <small>VP</small></b></div><div><span>WISHLIST LEFT TO BUY</span><b>${wishVp.toLocaleString()} <small>VP</small></b></div></div><div class="locker-breakdown"><section><div class="card-kicker">SKINS BY TIER</div>${tierRows}</section><section><div class="card-kicker">MOST-SKINNED WEAPONS</div>${weaponTop.length?weaponTop.map(([w,n],i)=>`<div class="weapon-rank"><span>${String(i+1).padStart(2,'0')}</span><b>${esc(w)}</b><i>${n} skin${n===1?'':'s'}</i></div>`).join(''):'<p class="muted-note">Mark some weapon skins collected to see your favourite weapons here.</p>'}</section></div><p class="guide-source">Locker value is an estimate from each skin's tier at its usual store price (melee counts double). Bundle discounts, battle-pass skins and price changes are not included.</p><div class="section-head"><h2 class="section-title">YOUR COLLECTIONS</h2><span class="section-hint">TAP A CATEGORY TO OPEN IT</span></div><div class="inventory-categories">${counts.map(([key,n,t])=>`<button class="inventory-category ${activeInventory===key?'selected':''} ${key==='wishlist'?'is-wishlist':''}" data-inventory="${key}" aria-expanded="${activeInventory===key}"><span>${key==='wishlist'?'★ ':''}${esc(labels[key])}</span><b>${(key==='wishlist'?t:n).toLocaleString()} <i>${key==='wishlist'?`· ${n} owned`:`/ ${t.toLocaleString()}`}</i></b><span class="inventory-bar"><i style="width:${t?100*n/t:0}%"></i></span><small>${activeInventory===key?'OPEN':'VIEW ITEMS'} →</small></button>`).join('')}</div><section class="inventory-open-panel"><div class="section-head"><div><div class="card-kicker">${activeInventory==='wishlist'?'ITEMS YOU WANT':'COLLECTED ITEMS'}</div><h2 class="section-title">${esc(activeName)}</h2></div><span class="section-hint">${collected.length.toLocaleString()} ITEMS</span></div>${collected.length?`<div class="collection-grid">${cards}</div>`:`<div class="empty-state"><p>${activeInventory==='wishlist'?'Your wishlist is empty. Tap ☆ on any item to add it.':`You have not marked any ${esc(activeName.toLowerCase())} yet.`}</p>${browse}</div>`}</section><dialog class="collection-dialog" id="collectionDialog" aria-label="Collection item details"></dialog>`;
  }
  const omegaAgentLore = {
    Sage:'Omega Sage is shown training at VALORANT Legion headquarters in REVELATION. Her locker identifies her as Legion Agent 10, while Alpha Sage is the Protocol’s seventh recruit. Omega Sage is also honored for helping protect Lisbon from the rising sea. In the 2026 story she is seen in a medical chamber; the reason and outcome have not been fully explained.',
    Jett:'Omega Jett carried a Spike into Venice during the DUELISTS story. The detonation tore part of the city from the ground and became known as the Rise of Venice. Alpha Jett was wrongly blamed before the existence of Omega was understood. Later stories show Omega Jett living openly with Legion teammates.',
    Brimstone:'Omega Brimstone led the VALORANT Legion, a public organization on Omega. The 2026 story shows the Legion challenging his leadership after heavy losses; Viper takes command. Alpha Brimstone remains a leader of the covert VALORANT Protocol.',
    Viper:'Omega Viper is a Legion agent whose 2026 story places her at the center of a leadership break with Omega Brimstone. She also has a close, complicated connection with Omega Chamber. The story explicitly treats the Alpha and Omega versions as separate people whose relationships can develop differently.',
    Sova:'Omega Sova is a Legion agent. The 2026 story shows an older conflict with Alpha Sova and a serious injury to Omega Sova’s eye. Their full history and the cause of the conflict have not been completely explained.',
    Breach:'Omega Breach appears helping children on Omega, including repairing a child’s prosthetic leg. This gives a glimpse of his life between Legion missions and shows Omega agents also live among people they are trying to protect.',
    Chamber:'Omega Chamber serves with the Legion. In the 2026 story he is badly injured during a mission into Alpha, and Omega Viper is distressed when Brimstone orders the team to withdraw. Omega Chamber and Viper share a close, complicated connection.',
    Yoru:'Omega Yoru is shown rescuing people during a dangerous collapse on Omega. Later, he appears with Legion teams sent to Alpha. His full personal story on Omega has not yet been told.',
    Omen:'Omega Omen is shown at Legion headquarters training alongside Omega Sage in REVELATION. He helps protect her during the exercise. The story has not explained how his past or powers differ from Alpha Omen’s.',
    Killjoy:'Omega Killjoy appears spending time with Omega Raze and Jett in Seoul in REVELATION. The cinematic shows a friendly life outside missions, while Alpha Killjoy belongs to the covert Protocol.',
    Raze:'Omega Raze appears with Omega Killjoy and Jett in Seoul in REVELATION. This confirms a relaxed, friendly side of Legion life; it does not establish that every relationship is identical on Alpha.',
    Fade:'Omega Fade is shown operating undercover on Omega during REVELATION before Legion agents receive an alert about an Alpha incursion.'
  };
  window.spiderWorldAgents=window.spiderWorldAgents||{alpha:'Sage',omega:'Sage'};
  function worldAgentDossier(world,name){
    const agent=agents.find(x=>x.name===name)||agents[0],portrait=window.spiderArtworkManifest?.agents?.[name]?.portrait;
    const body=world==='alpha'?(agentLore[name]||agent?.story||'No further Alpha dossier has been added yet.'):(omegaAgentLore[name]||`The released story has not yet given ${name} a detailed Omega biography or confirmed how their choices differ from Alpha ${name}. Spider Stats leaves this part open rather than inventing lore.`);
    const source=world==='alpha'?'ALPHA / EARTH 1 DOSSIER':'OMEGA / EARTH 2 DOSSIER';
    return `<div class="world-agent-profile">${portrait?`<img src="${esc(portrait)}" alt="${esc(name)} portrait">`:''}<div><span>${source}</span><h3>${esc(name)}</h3><small>${esc(agent?.role||'Agent')} · ${esc(agent?.origin||'')}</small></div></div><p class="world-agent-story-copy">${esc(body)}</p><p class="world-lore-note">Canon summary · unknown details are left unconfirmed.</p>`;
  }
  function worldAgentPanel(world){
    const name=window.spiderWorldAgents[world]||'Sage',omega=world==='omega',image=omega?'./worlds/omega.svg':'./worlds/alpha.svg';
    const opening=omega?`Earth 2 is a parallel world shaped by a growing environmental crisis and a shortage of radianite. Kingdom Industries and the VALORANT Legion helped protect coastal communities with geodomes. Omega is not a world of simple villains: its people are fighting to survive, even when Legion missions put Alpha at risk.`:`Earth 1 is the world followed most closely in the story. After First Light and the discovery of radianite, the VALORANT Protocol formed as a covert team to protect its people. Its members come from different countries and backgrounds, and many learn about Omega only after the first incursions.`;
    const history=omega?`Omega’s climate and rising seas threaten its coastal cities. Radianite has become essential to life there, and scarcity helps explain why Legion missions target Alpha’s supplies. Omega’s Legion is public and celebrated; recent events also show internal conflict and losses.`:`Alpha and Omega share many people, places, and parts of history, but their paths split. Alpha’s Protocol first encountered the mirror world through Spike attacks, including the event that created the floating ruins of Venice. Later, a teleporter let Protocol agents travel to Omega and discover the people behind the raids.`;
    return `<details class="lore-world lore-world-details ${omega?'omega-world':'alpha-world'}" data-world="${world}"><summary class="lore-world-summary"><div class="world-visual"><img src="${image}" alt="Original illustration of ${omega?'Omega':'Alpha'} Earth"><span>${omega?'EARTH 2 / OMEGA':'EARTH 1 / ALPHA'}</span></div><div class="world-summary-copy"><div class="world-label">${omega?'THE MIRROR WORLD':'THE HOME WORLD'}</div><h2>${omega?'OMEGA EARTH':'ALPHA EARTH'}</h2><p>${omega?'A parallel Earth fighting to protect its future.':'The Earth at the center of the Protocol’s story.'}</p><span class="world-expand-label">OPEN WORLD LORE <b>+</b></span></div></summary><div class="world-body"><p class="world-intro">${opening}</p><details class="world-history"><summary>How this Earth reached the current conflict</summary><p>${history}</p></details><div class="world-agent-browser"><div class="world-agent-browser-head"><div><span class="card-kicker">${omega?'OMEGA COUNTERPARTS':'ALPHA PROTOCOL'}</span><h3>Choose an Agent</h3></div><span class="section-hint">${agents.length} STORIES</span></div><input class="search lore-agent-search" data-world-search="${world}" type="search" placeholder="Find an Agent…" aria-label="Search ${omega?'Omega':'Alpha'} Agent lore"> <div class="lore-agent-buttons">${agents.map(a=>{const pic=window.spiderArtworkManifest?.agents?.[a.name]?.portrait;return `<button class="lore-agent-button ${a.name===name?'selected':''}" data-lore-world-agent="${world}:${esc(a.name)}" aria-pressed="${a.name===name}">${pic?`<img src="${esc(pic)}" alt="">`:''}<span>${esc(a.name)}</span></button>`}).join('')}</div><div class="world-agent-dossier" aria-live="polite">${worldAgentDossier(world,name)}</div></div></div></details>`;
  }
  function lorePage() {
    return `${pageHead('TWO EARTHS / MANY MIRRORS','ALPHA & OMEGA','Open either world, explore its story, then choose any Agent to read their lore in that Earth. Confirmed counterpart differences are included; unknown details stay marked unknown.')}<div class="lore-columns">${worldAgentPanel('alpha')}${worldAgentPanel('omega')}</div><p class="guide-source lore-canon-note">Alpha and Omega Agents are separate people. A counterpart’s choices, loyalties, and relationships can differ. The game has not revealed a full personal dossier for every mirror Agent, so this guide only states what the released story establishes.</p>`;
  }
  function creatorPage() {
    return `${pageHead('THE PERSON BEHIND SPIDER STATS','MEET THE CREATOR','A little about the player and the dream behind this community project.')}<section class="creator-card"><div class="creator-art" aria-hidden="true"><img src="spider-logo.svg" alt=""></div><div class="creator-copy"><span class="card-kicker">PLAYER / DREAMER / BUILDER</span><h2>Hi, I'm Spiderlily.</h2><p class="creator-lead">I'm 20, I play VALORANT, and I'm always changing my in-game name. I started Spider Stats because I wanted a clear, welcoming place I could return to whenever I needed help or information about the game.</p><p>I know how frustrating it can feel when useful details are scattered across different places. My hope is to bring the things players look for together in one easy-to-use companion, free and accessible to everyone.</p><p>This project is a work in progress, and I'm committed to learning, listening, and improving it through regular updates. I want Spider Stats to be something players can rely on, whether they are learning the game, finding a lineup, exploring the story, or keeping track of their collection.</p><p class="creator-signoff">I'm still learning and building, one update at a time. Thank you for being here and supporting the journey. I hope you enjoy Spider Stats.</p><div class="creator-signature"><span class="creator-sigil">&#10022;</span><div><b>SPIDERLILY</b><small>CREATOR OF SPIDER STATS</small></div></div></div></section><section class="creator-values"><article><span>01</span><b>Made to help</b><p>A friendly field guide you can come back to when you need a hand.</p></article><article><span>02</span><b>For everyone</b><p>Free to explore, with information organized to be easy to find.</p></article><article><span>03</span><b>Always growing</b><p>Built with care and improved as the game and community change.</p></article></section><p class="creator-note">Spider Stats is an independent fan-made project. It is not affiliated with or endorsed by Riot Games.</p>`;
  }
  function patchArtwork(p) {
    const topic = p.groups?.[0]?.[0] || 'UPDATE';
    const mark = topic.toLowerCase().includes('map') ? '<path d="M46 36 22 47v39l24-12 28 12V47L46 36Z"/><path d="M46 36v38m28-27v39"/>' : topic.toLowerCase().includes('agent') ? '<circle cx="50" cy="58" r="25"/><path d="M50 18v18m0 44v18M10 58h18m44 0h18M50 45l7 13-7 13-7-13z"/>' : '<path d="M25 38h50v40H25zM34 28h32v10H34zm-9 25h50m-50 12h50"/>';
    return `<svg class="patch-art-svg" viewBox="0 0 100 100" role="img" aria-label="Original Spider Stats illustration for patch ${esc(p.version)}: ${esc(topic)}"><circle class="patch-art-orbit" cx="50" cy="50" r="43"/><g class="patch-art-mark">${mark}</g><text x="50" y="91">${esc(p.version)}</text></svg>`;
  }
  function patchPage() {
    const p=patchArchive.find(x=>x.version===selectedArchive)||patchArchive[0];
    return `${pageHead('2026 RELEASE ARCHIVE','PATCH UPDATES','Browse every 2026 release in a compact archive. Open a patch to see its main changes, grouped into clear topics.') }<section class="patch-feature card"><div class="patch-feature-art">${patchArtwork(p)}</div><div class="patch-feature-copy"><div class="card-kicker">PATCH ${esc(p.version)} · ${esc(p.date)}</div><h2>${esc(p.title)}</h2><p>${p.groups.length} topics · short in-app summaries</p></div></section><div class="patch-change-grid">${p.groups.map(([g,t])=>`<article class="patch-change"><span>${esc(g)}</span><p>${esc(t)}</p></article>`).join('')}</div><details class="patch-archive-browser"><summary>Browse all 2026 patches <span>${patchArchive.length} releases</span></summary><div class="patch-archive-list">${patchArchive.map(x=>`<button class="patch-archive-item ${x.version===p.version?'active':''}" data-archive="${esc(x.version)}"><span class="patch-archive-thumb">${patchArtwork(x)}</span><span class="patch-archive-version">PATCH ${esc(x.version)}</span><b>${esc(x.title)}</b><i>${esc(x.date)}</i></button>`).join('')}</div></details><p class="guide-source">These are original Spider Stats illustrations and concise summaries, not copied Riot patch-note artwork or full official text. Riot’s IP rules restrict game art in apps without the required permission, so official patch images are not bundled here.</p>`;
  }
  function customRender() {
    if (!catalog && featurePages.has(activePage) && !['lore','creator'].includes(activePage) && typeof loadCatalog==='function') loadCatalog();
    if (featurePages.has(activePage)) content.innerHTML = activePage==='inventory'?inventoryPage():activePage==='lore'?lorePage():activePage==='creator'?creatorPage():itemPage(activePage);
    else if (activePage==='patches') { const p=patchArchive.find(x=>x.version===selectedArchive)||patchArchive[0];document.documentElement.style.setProperty('--accent',p.accent);document.documentElement.style.setProperty('--accent-rgb',p.accentRgb);document.documentElement.style.setProperty('--glow',`rgba(${p.accentRgb},.24)`);content.innerHTML=patchPage(); }
    else { applyTheme(patchData[0]); return originalRender(); }
  }
  window.render=customRender;
  window.nav=function(page){
    if (!featurePages.has(page) && page!=='patches') return originalNav(page);
    activePage=page;
    document.querySelectorAll('.nav-link[data-page]').forEach(n=>{const current=n.dataset.page===page;n.classList.toggle('active',current);if(current)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');});
    document.querySelector('#crumb').textContent=titles[page]||'COLLECTIONS';
    document.querySelector('#sidebar').classList.remove('open');document.querySelector('#menuButton').setAttribute('aria-expanded','false');
    content.classList.remove('page-enter');void content.offsetWidth;content.classList.add('page-enter');query='';pageNumber=0;onlyUnowned=false;onlyWishlist=false;weaponFilter='All';tierFilter='All';showAllItems=false;customRender();window.scrollTo(0,0);
  };
  let searchTimer;content.addEventListener('input',e=>{if(e.target.id==='collectionSearch'){query=e.target.value;pageNumber=0;clearTimeout(searchTimer);searchTimer=setTimeout(refreshResults,120);}else if(e.target.matches('.lore-agent-search')){const q=e.target.value.trim().toLowerCase(),panel=e.target.closest('.lore-world-details');panel.querySelectorAll('[data-lore-world-agent]').forEach(button=>button.hidden=!button.dataset.loreWorldAgent.split(':').slice(1).join(':').toLowerCase().includes(q));}});
  content.addEventListener('change',e=>{if(e.target.id==='weaponFilter'){weaponFilter=e.target.value;pageNumber=0;refreshResults();}if(e.target.id==='tierFilter'){tierFilter=e.target.value;pageNumber=0;refreshResults();}});
  content.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.collect){const id=b.dataset.collect,have=owned();if(have.has(id))have.delete(id);else have.add(id);if(!saveSet(ownedKey,have)){toast('Browser storage is unavailable, so this was not saved.');return;}if(activePage==='inventory'&&!b.closest('dialog'))customRender();else syncItemButtons(id);return;}
    if(b.dataset.wish){const id=b.dataset.wish,wish=wishlist();if(wish.has(id))wish.delete(id);else wish.add(id);if(!saveSet(wishKey,wish)){toast('Browser storage is unavailable, so this was not saved.');return;}if(activePage==='inventory'&&activeInventory==='wishlist'&&!b.closest('dialog'))customRender();else syncItemButtons(id);return;}
    if(b.dataset.preview){const id=b.dataset.preview,item=['guns','skinVariants','buddies','sprays','flexes','cards','bundles'].map(k=>data(k).find(x=>String(x.id)===id)).find(Boolean);const dialog=content.querySelector('#collectionDialog');if(item&&dialog){const t=tierOf(item),have=owned(),wish=wishlist();dialog.classList.toggle('player-card-dialog',item.id.startsWith('card:'));dialog.classList.toggle('has-full-art',!!item.fullImage);dialog.innerHTML=`<form method="dialog"><button class="collection-dialog-close" aria-label="Close item details">×</button></form><div class="collection-dialog-art"><img src="${esc(artOf(item))}" alt="${esc(item.name)}"></div><div class="collection-dialog-copy"><div class="eyebrow">${esc(item.weapon||item.group||'Collectible')}</div><h2>${esc(item.name)}</h2>${t?`<p class="dialog-tier" style="--tier:${t.color}"><span class="tier-badge">${t.name} tier</span> about ${vpOf(item).toLocaleString()} VP</p>`:''}<p>${esc(item.description||'Collection artwork from the Spider Stats item library.')}</p><div class="dialog-actions">${collectButton(item,have)}${wishButton(item,wish)}</div></div>`;dialog.showModal();}return;}
    if(b.dataset.openCollection){activeCollection=b.dataset.openCollection;window.nav(({guns:'guns',skinVariants:'guns',buddies:'stickers',sprays:'stickers',flexes:'stickers',cards:'cards',bundles:'bundles'})[activeCollection]||'guns');return;}
    if(b.dataset.collection){activeCollection=b.dataset.collection;query='';pageNumber=0;showAllItems=false;tierFilter='All';weaponFilter='All';customRender();return;}
    if(b.id==='allItemsToggle'){showAllItems=!showAllItems;pageNumber=0;refreshResults();return;}
    if(b.id==='unownedToggle'){onlyUnowned=!onlyUnowned;pageNumber=0;b.classList.toggle('selected',onlyUnowned);b.setAttribute('aria-pressed',String(onlyUnowned));refreshResults();return;}
    if(b.id==='wishlistToggle'){onlyWishlist=!onlyWishlist;pageNumber=0;b.classList.toggle('selected',onlyWishlist);b.setAttribute('aria-pressed',String(onlyWishlist));refreshResults();return;}
    if(b.id==='prevPage'){pageNumber=Math.max(0,pageNumber-1);showAllItems=false;refreshResults();content.querySelector('.collection-tools')?.scrollIntoView({block:'start'});return;}
    if(b.id==='nextPage'){pageNumber++;showAllItems=false;refreshResults();content.querySelector('.collection-tools')?.scrollIntoView({block:'start'});return;}
    if(b.dataset.inventory){activeInventory=b.dataset.inventory;customRender();return;}
    if(b.dataset.loreWorldAgent){const [world,...parts]=b.dataset.loreWorldAgent.split(':'),name=parts.join(':');window.spiderWorldAgents[world]=name;const panel=b.closest('.lore-world-details');panel.querySelectorAll('[data-lore-world-agent]').forEach(button=>{const selected=button===b;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});panel.querySelector('.world-agent-dossier').innerHTML=worldAgentDossier(world,name);return;}
    if(b.dataset.loreAgent){window.spiderLoreAgent=b.dataset.loreAgent;customRender();return;}
    if(b.dataset.archive){selectedArchive=b.dataset.archive;customRender();}
  });

  // Extend the existing selected patch theme with archived release accents.
  const archivedAccents={'13.11':['#ff4655','255,70,85'],'13.10':['#ff5f6d','255,95,109'],'13.06':['#ff7a83','255,122,131'],'13.05':['#ff5968','255,89,104'],'13.04':['#ff8390','255,131,144'],'13.02':['#ff4b5c','255,75,92'],'13.01':['#ff6976','255,105,118'],'13.00':['#ff4655','255,70,85']};
  patchArchive.forEach(p=>{const pair=archivedAccents[p.version]||['#ff4655','255,70,85'];p.accent=pair[0];p.accentRgb=pair[1];});

  // Interactive team-planning board. Pins are editable player notes, not verified throws.
  function addMapPreview(){
    const detail=content.querySelector('#mapDetail'), title=detail?.querySelector('.profile-top .section-title');
    if(!detail||!title||detail.querySelector('.map-team-preview'))return;
    const m=maps.find(x=>x.name===title.textContent.trim());if(!m)return;
    const manifest=window.spiderArtworkManifest||{},mini=manifest.maps?.[m.name]?.minimap||'';
    const art=document.createElement('section');art.className='map-team-preview';
    art.innerHTML=`<div class="section-head"><h3 class="section-title">AGENT ABILITY PLANNER</h3><span class="section-hint">${agents.length} AGENT GUIDES</span></div><p>Choose an Agent to see their role, ability list, portrait, and starter playstyle note. Pick an ability, then tap the map to place a personal team-planning marker.</p><label class="map-agent-search-label">FIND AN AGENT<input class="search mapAgentSearch" type="search" placeholder="Search the full Agent roster" aria-label="Search Agents for this map"></label><div class="map-agent-pick-list">${agents.map(a=>{const pic=manifest.agents?.[a.name]?.portrait;return `<button class="map-agent-pick" data-map-agent="${esc(a.name)}" aria-pressed="false">${pic?`<img src="${esc(pic)}" alt="${esc(a.name)} portrait" loading="lazy">`:`<span class="map-agent-initial">${esc(a.name.slice(0,1))}</span>`}<span><b>${esc(a.name)}</b><small>${esc(a.role)}</small></span></button>`}).join('')}</div><div class="map-selected-guide" aria-live="polite"><span>Choose an Agent to read their guide and select an ability.</span></div><div class="map-team-controls"><label>Focus site <select class="mapFocusSite collection-select">${[...m.sites,'Mid'].filter((x,i,a)=>a.indexOf(x)===i).map(site=>`<option>${esc(site)}</option>`).join('')}</select></label><label>Ability <select class="mapAbilitySelect collection-select" disabled><option>Choose an Agent first</option></select></label><button class="filter-button mapClearPins" type="button">Clear placed markers</button></div><div class="map-pin-hint">Select an Agent and ability, then tap the map to place that ability pin. You can add more pins for your team's plan.</div><div class="map-outline-wrap" aria-label="Tap the ${esc(m.name)} map outline to place the selected ability marker">${mini?`<img class="map-outline-img" src="${esc(mini)}" alt="${esc(m.name)} map outline">`:`<div class="map-outline-placeholder">${esc(m.name)} map outline is not included yet</div>`}</div><div class="map-focus-caption" aria-live="polite">Your ability pins will appear here.</div><div class="map-pin-list" aria-label="Placed ability markers"></div><p class="guide-disclaimer">Markers are custom planning notes placed by you. They do not show verified lineups, exact throw instructions, or guaranteed ability results.</p>`;
    detail.append(art);
    restorePins(art);
  }
  new MutationObserver(addMapPreview).observe(content,{childList:true,subtree:true});
  content.addEventListener('input',e=>{if(!e.target.matches('.mapAgentSearch'))return;const q=e.target.value.trim().toLowerCase();e.target.closest('.map-team-preview').querySelectorAll('[data-map-agent]').forEach(btn=>btn.hidden=!btn.dataset.mapAgent.toLowerCase().includes(q));});
  content.addEventListener('click',e=>{
    const agentButton=e.target.closest('[data-map-agent]');
    if(agentButton){const panel=agentButton.closest('.map-team-preview'),agent=agents.find(x=>x.name===agentButton.dataset.mapAgent),guide=panel.querySelector('.map-selected-guide'),select=panel.querySelector('.mapAbilitySelect'),pic=window.spiderArtworkManifest?.agents?.[agent?.name]?.portrait;panel.dataset.selectedAgent=agentButton.dataset.mapAgent;panel.querySelectorAll('[data-map-agent]').forEach(button=>{const selected=button===agentButton;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});select.innerHTML=(agent?.abilities||[]).map(ability=>`<option>${esc(ability)}</option>`).join('');select.disabled=!agent;guide.innerHTML=agent?`${pic?`<img src="${esc(pic)}" alt="${esc(agent.name)} portrait">`:''}<div><div class="eyebrow">${esc(agent.role)} · AGENT STARTER GUIDE</div><b>${esc(agent.name)}</b><p>${esc(agent.focus||agent.story||'Review the agent ability kit and coordinate your plan with teammates.')}</p><span>${(agent.abilities||[]).map(ability=>`<i>${esc(ability)}</i>`).join('')}</span></div>`:'Choose an Agent to see their starter guide.';return;}
    if(e.target.closest('.mapClearPins')){const panel=e.target.closest('.map-team-preview'),all=readPins();delete all[mName(panel)];savePins(all);panel.querySelectorAll('.map-ability-pin').forEach(pin=>pin.remove());panel.querySelector('.map-pin-list').innerHTML='';panel.querySelector('.map-focus-caption').textContent='All planning markers cleared.';return;}
    const map=e.target.closest('.map-outline-wrap');if(map&&!e.target.closest('.map-ability-pin')){const panel=map.closest('.map-team-preview'),name=panel?.dataset.selectedAgent,ability=panel?.querySelector('.mapAbilitySelect')?.value;if(!name||!ability){panel.querySelector('.map-focus-caption').textContent='Choose an Agent and ability first, then tap the map.';return;}const box=map.getBoundingClientRect(),pin={agent:name,ability,site:panel.querySelector('.mapFocusSite').value,left:+Math.max(4,Math.min(96,(e.clientX-box.left)/box.width*100)).toFixed(2),top:+Math.max(5,Math.min(95,(e.clientY-box.top)/box.height*100)).toFixed(2)};const mapName=mName(panel),all=readPins();(all[mapName]=all[mapName]||[]).push(pin);savePins(all);drawPin(panel,pin,all[mapName].length-1);panel.querySelector('.map-focus-caption').textContent=`Added ${name} · ${ability} · ${mapName} ${pin.site} focus. Pins are saved on this device.`;}
  });
  content.addEventListener('change',e=>{if(e.target.matches('.mapAbilitySelect')){const panel=e.target.closest('.map-team-preview'),agent=agents.find(x=>x.name===panel.dataset.selectedAgent);panel.querySelector('.map-focus-caption').textContent=agent?`Ready to place ${agent.name} · ${e.target.value} on the map.`:'Choose an Agent first.';}});
  const pinKey='spiderstats-map-pins-v1';
  function readPins(){try{const v=JSON.parse(localStorage.getItem(pinKey)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}}
  function savePins(all){try{localStorage.setItem(pinKey,JSON.stringify(all));}catch{toast('Browser storage is unavailable, so pins will not be kept.');}}
  function drawPin(panel,pin,index){const map=panel.querySelector('.map-outline-wrap');if(!map)return;const agent=agents.find(x=>x.name===pin.agent),pic=window.spiderArtworkManifest?.agents?.[pin.agent]?.portrait;const marker=document.createElement('span');marker.className='map-ability-pin';marker.style.left=`${Number(pin.left)||50}%`;marker.style.top=`${Number(pin.top)||50}%`;marker.innerHTML=`${pic?`<img src="${esc(pic)}" alt="">`:''}<b>${esc(pin.agent)}</b><small>${esc(pin.ability)}</small>`;marker.title=`${pin.agent} · ${pin.ability} · ${pin.site}`;map.append(marker);const row=document.createElement('div');row.className='map-pin-row';row.innerHTML=`<span>${pic?`<img src="${esc(pic)}" alt="">`:''}<b>${esc(pin.agent)}</b><i>${esc(agent?.role||'')}</i><strong>${esc(pin.ability)}</strong><small>${esc(pin.site)} focus</small></span><button type="button" class="filter-button mapRemovePin">Remove</button>`;row.querySelector('.mapRemovePin').addEventListener('click',()=>{const all=readPins(),name=mName(panel),list=all[name]||[],at=list.findIndex(p=>p.agent===pin.agent&&p.ability===pin.ability&&p.left===pin.left&&p.top===pin.top);if(at>-1)list.splice(at,1);all[name]=list;savePins(all);marker.remove();row.remove();});panel.querySelector('.map-pin-list').append(row);}
  function restorePins(panel){const list=readPins()[mName(panel)]||[];list.forEach((pin,i)=>drawPin(panel,pin,i));if(list.length)panel.querySelector('.map-focus-caption').textContent=`${list.length} saved pin${list.length===1?'':'s'} restored for this map.`;}
  function mName(panel){return maps.find(x=>x.name===panel.closest('#mapDetail')?.querySelector('.profile-top .section-title')?.textContent.trim())?.name||'Map';}

  // Native install prompt when supported; otherwise provide plain browser steps.
  const installButton=document.querySelector('#installButton');let installPrompt=null;
  const inApp=/SpiderStatsApp\//.test(navigator.userAgent);
  if(inApp){document.documentElement.classList.add('in-app');if(installButton)installButton.hidden=true;}
  if(installButton&&window.matchMedia('(display-mode: standalone)').matches)installButton.hidden=true;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
  installButton?.addEventListener('click',async()=>{
    if(/Android/i.test(navigator.userAgent)){location.href='download.html';return;}
    if(installPrompt){installPrompt.prompt();const result=await installPrompt.userChoice;installPrompt=null;if(result.outcome==='accepted')toast('Spider Stats is installing.');return;}
    if(window.matchMedia('(display-mode: standalone)').matches){toast('Spider Stats is already installed.');return;}
    location.href='download.html';
  });
  window.addEventListener('appinstalled',()=>{installPrompt=null;if(installButton)installButton.hidden=true;toast('Spider Stats was installed.');});

  // Address-bar routing: each page gets its own #link, so refresh, sharing and the Back button work.
  const routes=new Set(['home','agents','maps','competitive','tracker','lore','creator','guns','stickers','cards','bundles','inventory','patches']);
  const baseNav=window.nav;
  window.nav=function(page){if(!routes.has(page))page='home';baseNav(page);const hash='#'+page;if(location.hash!==hash)history.pushState(null,'',hash);};
  window.addEventListener('popstate',()=>{const page=location.hash.slice(1)||'home';if(routes.has(page)&&page!==activePage)baseNav(page);});
  { const start=location.hash.slice(1); if(routes.has(start)&&start!=='home')baseNav(start); }

  // The collection list is large, so it loads when a collection page needs it or once the browser is idle.
  function loadCatalog(){
    if(catalogLoading)return catalogLoading;
    catalogLoading=fetch('./collection-catalog.json?v=4').then(r=>{if(!r.ok)throw new Error('catalog');return r.json();}).then(x=>{catalog=x;}).catch(()=>{catalog={weapons:[],categories:{guns:[],skinVariants:[],buddies:[],sprays:[],flexes:[],cards:[],bundles:[]}};}).then(()=>{if(featurePages.has(activePage))customRender();});
    return catalogLoading;
  }
  window.spiderLoadCatalog=loadCatalog;
  if(featurePages.has(activePage))loadCatalog();
  else if('requestIdleCallback' in window)requestIdleCallback(()=>loadCatalog(),{timeout:5000});
  else setTimeout(loadCatalog,2500);
})();
