import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type FormEvent } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUp, Coffee as CoffeeIcon, Download, Menu, Search, ShoppingBag, X, MapPin, Clock, Package, ChevronDown, Moon, Sun } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import coffees from './data/coffees.json';
import bites from './data/bites.json';
import cakes from './data/cakes.json';
import lots from './data/lots.json';
import inventory from './data/inventory.json';
import movements from './data/movements.json';
import type { Coffee, Bite, Lot, InventoryItem, Movement } from './data/types';

type CartLine = { id:string; name:string; kind:'coffee'|'bite'; price:number; qty:number; weight?:number };
type Theme = 'light'|'dark'|'roast';
type ShopContextValue = { currency:'INR'|'USD'; setCurrency:(v:'INR'|'USD')=>void; cart:CartLine[]; add:(line:Omit<CartLine,'qty'>)=>void; remove:(id:string)=>void; openCart:boolean; setOpenCart:(v:boolean)=>void; zone:string; setZone:(v:string)=>void; theme:Theme; setTheme:(v:Theme)=>void };
const ShopContext = createContext<ShopContextValue|null>(null);
const useShop=()=>useContext(ShopContext)!;
const fx=0.012;
function money(n:number,currency:'INR'|'USD'){ return currency==='INR'?`₹${n.toLocaleString('en-IN')}`:`$${(n*fx).toFixed(2)}` }

function App(){
  const {pathname}=useLocation();
  const [currency,setCurrency]=useState<'INR'|'USD'>('INR');
  const [theme,setTheme]=useState<Theme>(()=>{const saved=window.localStorage.getItem('bake-bites-theme');if(saved==='light'||saved==='dark'||saved==='roast')return saved;return window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'});
  const [cart,setCart]=useState<CartLine[]>([]);
  const [openCart,setOpenCart]=useState(false);
  const [zone,setZone]=useState('Karnataka');
  useEffect(()=>{window.localStorage.setItem('bake-bites-theme',theme)},[theme]);
  useEffect(()=>{
    const sections=document.querySelectorAll<HTMLElement>('.site-main > section');
    if(!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
    }),{threshold:0,rootMargin:'0px 0px -36px 0px'});
    sections.forEach(section=>{section.classList.add('scroll-reveal');observer.observe(section)});
    return ()=>observer.disconnect();
  },[pathname]);
  const add=(line:Omit<CartLine,'qty'>)=>setCart(v=>{const found=v.find(x=>x.id===line.id); return found?v.map(x=>x.id===line.id?{...x,qty:x.qty+1}:x):[...v,{...line,qty:1}]});
  const remove=(id:string)=>setCart(v=>v.filter(x=>x.id!==id));
  return <ShopContext.Provider value={{currency,setCurrency,cart,add,remove,openCart,setOpenCart,zone,setZone,theme,setTheme}}>
    <div className="site-shell" data-theme={theme}><Header/><main className="site-main"><Routes>
      <Route path="/" element={<Home/>}/><Route path="/coffee" element={<CoffeePage/>}/><Route path="/bites" element={<BitesPage/>}/>
      <Route path="/supply-chain" element={<Supply/>}/><Route path="/inventory" element={<Inventory/>}/><Route path="/shipping" element={<Shipping/>}/>
      <Route path="/export" element={<Export/>}/><Route path="/compliance" element={<Compliance/>}/><Route path="/insights" element={<Insights/>}/><Route path="/cafe" element={<Cafe/>}/>
    </Routes></main><Footer/><CartDrawer/><ScrollTopButton/><CustomCursor/></div>
  </ShopContext.Provider>
}

function Header(){
  const {currency,setCurrency,cart,setOpenCart,theme,setTheme}=useShop(); const [menu,setMenu]=useState(false); const [scrolled,setScrolled]=useState(false); const progressRef=useRef<HTMLDivElement>(null); const navigate=useNavigate(); const {pathname}=useLocation();
  useEffect(()=>{
    let frame=0;
    const update=()=>{
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const max=document.documentElement.scrollHeight-window.innerHeight;
        const progress=max>0?window.scrollY/max:0;
        progressRef.current?.style.setProperty('--scroll-progress',String(progress));
        const nextScrolled=window.scrollY>12;
        setScrolled(current=>current===nextScrolled?current:nextScrolled);
      });
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update);if(frame)cancelAnimationFrame(frame)};
  },[]);
  const links=[['/coffee','Coffee'],['/bites','Bites'],['/supply-chain','Trace'],['/inventory','Stock'],['/shipping','Shipping'],['/export','Trade'],['/cafe','Cafe']];
  const nextTheme:Theme=theme==='light'?'dark':theme==='dark'?'roast':'light';
  const themeIcon=theme==='light'?<Sun size={16}/>:theme==='dark'?<Moon size={16}/>:<CoffeeIcon size={16}/>;
  return <header className={scrolled?'header scrolled':'header'}><div ref={progressRef} className="scroll-progress" aria-hidden="true"/><div className="header-inner">
    <Link className="brand header-brand" to="/" aria-label="Bake and Bites home"><img className="header-brand-logo" src="/images/bake-and-bites-logo.png" alt="Bake and Bites"/></Link>
    <nav className={menu?'nav open':'nav'} id="main-navigation" aria-label="Main navigation">{links.map(([to,label])=><NavLink key={to} to={to} onClick={()=>setMenu(false)}>{label}</NavLink>)}</nav>
    <div className="header-actions"><button className="icon-button search-button" aria-label="Search coffees" onClick={()=>{if(document.querySelector<HTMLInputElement>('[data-global-search]'))document.querySelector<HTMLInputElement>('[data-global-search]')?.focus();else navigate('/coffee')}}><Search size={18}/></button>
      <button className="currency" onClick={()=>setCurrency(currency==='INR'?'USD':'INR')} aria-label="Switch currency">{currency}</button>
      <button className="theme-toggle" onClick={()=>setTheme(nextTheme)} aria-label={`Switch theme. Current theme: ${theme}`} title={`Current theme: ${theme}. Click to switch`}>{themeIcon}<span>{theme==='roast'?'Roast':theme==='dark'?'Dark':'Light'}</span></button>
      <button className="icon-button" aria-label={`Cart with ${cart.length} items`} onClick={()=>setOpenCart(true)}><ShoppingBag size={18}/>{cart.length>0&&<b>{cart.length}</b>}</button>
      <Link className="button small header-quote" to="/export">Request a quote</Link><button className="icon-button menu-button" onClick={()=>setMenu(!menu)} aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} aria-controls="main-navigation">{menu?<X/>:<Menu/>}</button>
    </div>
  </div></header>
}

function Footer(){ return <footer className="footer"><div className="footer-grid"><div className="footer-brand"><Link className="brand footer-wordmark" to="/" aria-label="Bake and Bites home"><span className="footer-wordmark-text" aria-hidden="true">{Array.from('BAKE & BITES').map((letter,index)=><span className="footer-wordmark-letter" key={`${letter}-${index}`}>{letter}</span>)}</span></Link><p>Indian coffee, traced from estate to your dock.</p><Link className="footer-cta" to="/coffee">Find your next favourite <ArrowRight size={15}/></Link></div><div className="footer-links"><b>Explore</b><Link to="/coffee">Coffee</Link><Link to="/bites">Fresh from the kitchen</Link><Link to="/supply-chain">Trace a lot</Link><Link to="/shipping">Shipping</Link></div><div className="footer-links"><b>For you</b><Link to="/cafe">Visit the cafe</Link><Link to="/export">Wholesale &amp; export</Link><Link to="/inventory">Stock overview</Link><Link to="/insights">Our numbers</Link></div></div><div className="footer-base"><span>© {new Date().getFullYear()} Bake &amp; Bites</span><button className="back-to-top" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}>Back to top <ArrowUp size={14}/></button><span>Sample data throughout · ₹83 = $1</span></div></footer>}

function ScrollTopButton(){
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const update=()=>setVisible(window.scrollY>600);
    update();
    window.addEventListener('scroll',update,{passive:true});
    return ()=>window.removeEventListener('scroll',update);
  },[]);
  return <button className={visible?'scroll-top visible':'scroll-top'} onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})} aria-label="Scroll to top" tabIndex={visible?0:-1}><ArrowUp size={18}/></button>
}

function CustomCursor(){
  const cursorRef=useRef<HTMLDivElement>(null);
  const [interactive,setInteractive]=useState(false);
  useEffect(()=>{
    if(!window.matchMedia('(pointer: fine)').matches)return;
    const move=(event:PointerEvent)=>{
      if(event.pointerType!=='mouse')return;
      const cursor=cursorRef.current;
      if(!cursor)return;
      cursor.style.setProperty('--cursor-x',`${event.clientX}px`);
      cursor.style.setProperty('--cursor-y',`${event.clientY}px`);
      document.documentElement.classList.add('custom-cursor-active');
      cursor.classList.add('visible');
    };
    const over=(event:PointerEvent)=>setInteractive(event.target instanceof Element&&Boolean(event.target.closest('a,button,input,select,textarea,[role="button"]')));
    const hide=()=>{cursorRef.current?.classList.remove('visible');document.documentElement.classList.remove('custom-cursor-active');setInteractive(false)};
    const out=(event:PointerEvent)=>{if(!event.relatedTarget)hide()};
    const leave=hide;
    window.addEventListener('pointermove',move);
    window.addEventListener('pointerover',over);
    window.addEventListener('pointerout',out);
    window.addEventListener('blur',leave);
    return ()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerover',over);window.removeEventListener('pointerout',out);window.removeEventListener('blur',leave);document.documentElement.classList.remove('custom-cursor-active')};
  },[]);
  return <div ref={cursorRef} className={interactive?'custom-cursor interactive':'custom-cursor'} aria-hidden="true"><span/></div>
}

const stages=[
  ['1','Estate','Chikmagalur','12 Dec 2026','240 kg','Harvest record','Received'],
  ['2','Green intake','Processing unit','14 Dec','240 kg','Weighbridge','Passed'],
  ['3','Warehouse','Bin CKM-04','15–18 Dec','238 kg','Moisture 11.2%','Stored'],
  ['4','Roast','Batch RB-2612-14','19 Dec','198 kg','Roast loss 16.8%','Complete'],
  ['5','Cupping','Quality room','19 Dec','198 kg','Cup sheet','Passed'],
  ['6','Packing','Valve pouches','20 Dec','10 × 1 kg','Batch label','Packed'],
  ['7','Dispatch','Dubai DAP','21 Dec','100 kg','Air waybill','In transit'],
];
const heroWords=['coffee','brew','java'] as const;
function Home(){
  const [stage,setStage]=useState(0);
  const [timelineHovered,setTimelineHovered]=useState(false);
  const [timelineFocused,setTimelineFocused]=useState(false);
  const [timelineVisible,setTimelineVisible]=useState(false);
  const [reducedMotion,setReducedMotion]=useState(false);
  const [heroWordIndex,setHeroWordIndex]=useState(0);
  const [heroWordVisible,setHeroWordVisible]=useState(true);
  const timelineRef=useRef<HTMLDivElement>(null);
  const autoPlaying=timelineVisible&&!timelineHovered&&!timelineFocused&&!reducedMotion;
  const s=stages[stage];
  const routeProgressStyle={'--route-progress':stage/(stages.length-1)} as CSSProperties;
  useEffect(()=>{
    const timeline=timelineRef.current;
    if(!timeline)return;
    if(!('IntersectionObserver' in window)){setTimelineVisible(true);return}
    const observer=new IntersectionObserver(entries=>setTimelineVisible(Boolean(entries[0]?.isIntersecting)),{threshold:.1});
    observer.observe(timeline);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change',update);
    return ()=>preference.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    if(reducedMotion){setHeroWordVisible(true);return}
    let changeTimer=0;
    const timer=window.setInterval(()=>{
      setHeroWordVisible(false);
      changeTimer=window.setTimeout(()=>{
        setHeroWordIndex(index=>(index+1)%heroWords.length);
        setHeroWordVisible(true);
      },350);
    },3200);
    return ()=>{window.clearInterval(timer);window.clearTimeout(changeTimer)};
  },[reducedMotion]);
  useEffect(()=>{
    if(!autoPlaying)return;
    const timer=window.setInterval(()=>setStage(current=>(current+1)%stages.length),2000);
    return ()=>window.clearInterval(timer);
  },[autoPlaying]);
  return <>
    <section className="hero"><div className="hero-media"><img src="/images/home.png" alt="Latte art with coffee beans and spices"/></div><div className="hero-copy"><p className="eyebrow">Coffee from origin to order</p><h1 className="squiggly-heading">Indian{' '}<span className="squiggly-word"><span className="squiggly-word-measure" aria-hidden="true">coffee</span><span className={`squiggly-word-text ${heroWordVisible?'visible':'hidden'}`} aria-live="off">{heroWords[heroWordIndex]}<svg className="squiggly-underline" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path d="M1 5 C8 1 12 1 19 5 S30 9 38 5 S50 1 58 5 S70 9 78 5 S90 1 99 5"/></svg></span></span>,<br/>traced from estate to your dock.</h1><svg className="squiggly-filter" aria-hidden="true" focusable="false"><defs><filter id="coffee-squiggle" x="-10%" y="-15%" width="120%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="0.015 0.035" numOctaves="1" seed="3" result="noise"><animate attributeName="baseFrequency" values="0.015 0.035;0.03 0.045;0.015 0.035" dur="3s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="noise" scale="4"><animate attributeName="scale" values="3;6;3" dur="3s" repeatCount="indefinite"/></feDisplacementMap></filter></defs></svg><p>Export-grade lots, cafe-fresh roasts and a chain you can follow.</p><div className="actions"><Link className="button" to="/export">Request a quote</Link><Link className="text-link" to="/coffee">Shop coffee <ArrowRight size={17}/></Link></div></div></section>
    <section className="section lot-section"><div className="section-heading"><p className="eyebrow">Signature trace</p><h2>Follow a lot</h2><p><b>BB-LOT-2612-CKM</b> · Chikmagalur to a Dubai cafe</p></div>
      <div className="route-layout"><div ref={timelineRef} className={`route-line${autoPlaying?' auto-playing':''}`} role="tablist" aria-label="Lot route stages" style={routeProgressStyle} onMouseEnter={()=>setTimelineHovered(true)} onMouseLeave={()=>setTimelineHovered(false)} onFocusCapture={()=>{if(window.matchMedia('(hover:hover)').matches)setTimelineFocused(true)}} onBlurCapture={e=>{if(window.matchMedia('(hover:hover)').matches&&(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget)))setTimelineFocused(false)}}><span className="route-rail" aria-hidden="true"><span className="route-rail-progress"/></span>{stages.map((x,i)=><button id={`trace-stage-${i}`} role="tab" aria-controls="trace-stage-panel" aria-selected={stage===i} tabIndex={stage===i?0:-1} key={x[0]} className={`route-stage${i<stage?' complete':''}${stage===i?' active':''}`} onClick={()=>setStage(i)} onKeyDown={e=>{let next=i;if(e.key==='ArrowRight')next=Math.min(stages.length-1,i+1);else if(e.key==='ArrowLeft')next=Math.max(0,i-1);else if(e.key==='Home')next=0;else if(e.key==='End')next=stages.length-1;else return;e.preventDefault();setStage(next);document.getElementById(`trace-stage-${next}`)?.focus()}}><span className="stage-number">{String(i+1).padStart(2,'0')}</span><span>{x[1]}</span></button>)}</div>
      <div id="trace-stage-panel" className="stage-detail" role="tabpanel" tabIndex={0} aria-labelledby={`trace-stage-${stage}`} aria-live={autoPlaying?'off':'polite'} key={s[0]}><div className="stage-detail-heading"><span className="stage-detail-index">{String(s[0]).padStart(2,'0')}</span><div className="stage-detail-copy"><p className="eyebrow">Milestone {s[0]} of {stages.length}</p><h3>{s[1]}</h3><p className="stage-detail-location"><MapPin size={15} aria-hidden="true"/>{s[2]}</p></div><span className="trace-status"><i aria-hidden="true"/>{s[6]}</span></div><dl className="stage-facts"><div><dt><Clock size={14} aria-hidden="true"/>Date</dt><dd>{s[3]}</dd></div><div><dt><Package size={14} aria-hidden="true"/>Net weight</dt><dd>{s[4]}</dd></div><div><dt><Download size={14} aria-hidden="true"/>Record</dt><dd>{s[5]}</dd></div></dl></div></div>
    </section>
    <section className="section buyer-section"><div className="section-heading"><p className="eyebrow">Choose your route</p><h2>Built for every buyer</h2></div><div className="buyer-grid">
      <Link to="/export" className="buyer-card"><span>01</span><h3>Wholesale &amp; export</h3><p>Lot-level supply, documents and air freight.</p><ArrowRight/></Link>
      <Link to="/coffee" className="buyer-card"><span>02</span><h3>Buy beans</h3><p>Roast-fresh coffee for home and cafe use.</p><ArrowRight/></Link>
      <Link to="/cafe" className="buyer-card"><span>03</span><h3>Visit the cafe</h3><p>Meet the kitchen, menu and local delivery.</p><ArrowRight/></Link>
    </div></section>
    <OfferList/>
    <section className="section metrics"><div className="metric"><strong>34 h</strong><p>Roast to dispatch</p></div><div className="metric"><strong>0.0%</strong><p>Damage rate</p></div><div className="metric"><strong>42</strong><p>Orders in a 2-week pilot</p></div><div className="metric"><strong>Sample data</strong><p>2 of 10 sample inquiries ordered</p></div></section>
    <section className="cta"><p className="eyebrow">Compliance ready</p><h2>Ask for a complete document pack.</h2><Link className="button light" to="/export">Start an inquiry <ArrowRight size={17}/></Link></section>
  </>
}
function OfferList(){
  const offer=[lots[0],lots[1],lots[2],lots[3],lots[4]];
  return <section className="section"><div className="section-heading"><p className="eyebrow">Current offer · Sample data</p><h2>Available lots</h2></div><div className="table-wrap"><table><thead><tr><th>Lot</th><th>Origin</th><th>Process</th><th>Available kg</th><th>Lead time</th></tr></thead><tbody>{offer.map((l,i)=><tr key={l.id}><td><Link to={`/supply-chain?lot=${l.id}`}>{l.id}</Link></td><td>{l.origin}</td><td>{l.process}</td><td>{l.onHandKg}</td><td>{i===3?'7–10 days':'3–5 days'}</td></tr>)}</tbody></table></div></section>
}

const coffeeImages:Record<string,string>={
  'house-blend':'/images/coffee-outlets/coffee-outlet-01.png',
  'midnight-crema':'/images/coffee-outlets/coffee-outlet-02.png',
  'ckm-peaberry':'/images/coffee-outlets/coffee-outlet-03.png',
  'monsooned-malabar':'/images/coffee-outlets/coffee-outlet-04.png',
  'coorg-arabica':'/images/coffee-outlets/coffee-outlet-05.png',
  'araku-valley':'/images/coffee-outlets/coffee-outlet-06.png',
  'bababudangiri':'/images/coffee-outlets/coffee-outlet-07.png',
  'ethiopia-yirgacheffe':'/images/coffee-outlets/coffee-outlet-08.png',
  'colombia-huila':'/images/coffee-outlets/coffee-outlet-09.png',
  'kenya-aa':'/images/coffee-outlets/coffee-outlet-10.png',
  'brazil-santos':'/images/coffee-outlets/coffee-outlet-11.png',
  'sumatra-mandheling':'/images/cafestore.png',
};
function CoffeePage(){
  const [group,setGroup]=useState('All'); const [query,setQuery]=useState(''); const [weight,setWeight]=useState<250|500|1000>(250); const [modal,setModal]=useState<Coffee|null>(null); const {currency,add}=useShop();
  const list=(coffees as Coffee[]).filter(c=>(group==='All'||c.group===group)&&c.name.toLowerCase().includes(query.toLowerCase()));
  return <><PageIntro eyebrow="Twelve coffees" title="Coffee for every roast profile."/><section className="catalog"><div className="catalog-tools"><label className="search-field"><Search size={16}/><input data-global-search value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search coffees"/></label><div className="segmented">{['All','House Blends','Homegrown India','World Roasts'].map(x=><button className={group===x?'selected':''} onClick={()=>setGroup(x)} key={x}>{x}</button>)}</div><label className="weight-select">Weight<select value={weight} onChange={e=>setWeight(Number(e.target.value) as 250|500|1000)}><option value="250">250g</option><option value="500">500g</option><option value="1000">1kg</option></select></label></div>
  <div className="coffee-grid">{list.map(c=>{const price=weight===250?c.price250:weight===500?c.price500:c.price1000;return <article className="coffee-card" key={c.id}><button className="coffee-art" onClick={()=>setModal(c)} aria-label={`View ${c.name} profile`}><img src={coffeeImages[c.id]} alt={`${c.name} coffee outlet`} loading="lazy" style={c.id==='house-blend'?{objectPosition:'center top'}:c.id==='sumatra-mandheling'?{objectPosition:'center bottom'}:undefined}/></button><div className="coffee-meta"><span>{c.group}</span><span>{c.roast} roast</span></div><h3>{c.name}</h3><p>{c.tasting.join(' · ')}</p><div className="scales"><span>Body <Scale value={c.body}/></span><span>Acidity <Scale value={c.acidity}/></span></div><div className="card-bottom"><strong>{money(price,currency)}</strong><button className="button small" onClick={()=>add({id:c.id,name:c.name,kind:'coffee',price,weight})}>Add</button></div></article>})}</div></section>
  {modal&&<Modal title={modal.name} onClose={()=>setModal(null)}><p className="eyebrow">{modal.roast} roast · {modal.tasting.join(', ')}</p><p>Lot <b>{modal.lotId}</b></p><div className="pairs"><b>Pairs with</b><Link to="/bites?highlight=butter-croissant" onClick={()=>setModal(null)}>Butter Croissant</Link><Link to="/bites?highlight=walnut-brownie" onClick={()=>setModal(null)}>Walnut Brownie</Link></div></Modal>}</>
}
function Scale({value}:{value:number}){return <span className="scale">{[1,2,3,4,5].map(n=><i key={n} className={n<=value?'filled':''}/>)}</span>}

const biteImageOverrides:Record<string,string>={
  'chocolate-fudge-cake':'/images/menu/chocolate%20fudge%20cake.png',
  'berry-cheesecake-slice':'/images/menu/cheesecake.png',
  'raspberry-cupcake':'/images/menu/raspberry-cupcake.png',
  'chocolate-eclair':'/images/menu/pastry.png',
  'lemon-tart':'/images/menu/lemon%20tart.png',
};
function menuImage(bite:Bite){
  const slug=bite.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return biteImageOverrides[bite.id]||`/images/menu/${slug}.webp`;
}
function biteCategory(bite:Bite){
  if(['butter-croissant','almond-croissant','filter-coffee'].includes(bite.id))return 'Coffees & Croissants';
  if(bite.category==='Ice creams')return 'Sweet';
  return bite.category;
}
function BitesPage(){
  const [params]=useSearchParams(); const highlight=params.get('highlight'); const [cat,setCat]=useState('All'); const [diet,setDiet]=useState('All');
  const list=([...bites as Bite[],...cakes as Bite[]]).filter(b=>(cat==='All'||biteCategory(b)===cat)&&(diet==='All'||b.dietary.includes(diet)));
  const {currency,add}=useShop();
  useEffect(()=>{
    if(!highlight)return;
    const item=document.getElementById(highlight);
    item?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
  },[highlight]);
  const categories=['All','Sweet','Cakes & Pastries','Savory','Coffees & Croissants','Pizzas','Continental'];
  return <><PageIntro eyebrow={`The cafe menu · ${bites.length + cakes.length} fresh picks`} title="Bakes for the coffee table."/><section className="catalog bites-catalog">
    <div className="menu-introduction"><div><p className="eyebrow">From our kitchen</p><h2>Something lovely<br/>for your coffee.</h2><p>Buttery pastries, warm plates and a little treat for the walk home.</p></div><div className="menu-promise"><span>Made fresh for the cafe</span><b>Local delivery only</b><span>Within 6 km · Cafe pickup available</span></div></div>
    <div className="menu-toolbar"><div className="menu-filters" role="group" aria-label="Filter bites by category">{categories.map(x=><button className={cat===x?'selected':''} onClick={()=>setCat(x)} key={x}>{x}</button>)}</div><label className="menu-diet">Dietary<select value={diet} onChange={e=>setDiet(e.target.value)}><option>All</option><option>Veg</option><option>Eggless</option><option>Vegan</option><option>Contains nuts</option></select></label><span className="menu-count">{list.length} items</span></div>
    <p className="local-note">Cafe and local delivery only · Bites cannot ship outside our 6 km zone.</p>
    {list.length>0?<div className="bite-grid">{list.map((b,i)=><article id={b.id} className={highlight===b.id?'bite-card highlight':'bite-card'} key={b.id}>
      <figure className="bite-image"><img src={menuImage(b)} alt={b.name} loading={i<3?'eager':'lazy'} decoding="async"/><figcaption>{biteCategory(b)}</figcaption></figure>
      <div className="bite-content"><div className="bite-title-row"><h3>{b.name}</h3><strong>{money(b.price,currency)}</strong></div><p className="bite-diet">{b.dietary.filter(Boolean).join(' · ')||'Made fresh daily'}</p><button className="button small bite-add" aria-label={`Add ${b.name} to cart`} onClick={()=>add({id:b.id,name:b.name,kind:'bite',price:b.price})}>Add to cart <ArrowRight size={15}/></button></div>
    </article>)}</div>:<div className="menu-empty"><h3>No bites match those filters.</h3><button className="text-link" onClick={()=>{setCat('All');setDiet('All')}}>Clear filters <ArrowRight size={16}/></button></div>}
  </section></>
}

function Supply(){
  const [lookup,setLookup]=useState(''); const [params]=useSearchParams(); const initial=params.get('lot')||''; const code=lookup||initial;
  const lot=(lots as Lot[]).find(l=>l.id===code);
  const stagesData=[['Sourcing','Estate team','1 day','Harvest record','Farm location and harvest date'],['Green intake','Quality team','1 day','Lot manifest','Weight, moisture and defects'],['Warehousing','Store lead','1–3 days','Bin log','Humidity and lot segregation'],['Roasting','Roast team','2–4 h','Roast batch sheet','Batch and roast loss'],['Cupping','Q grader','1 h','Cup report','Taste and quality check'],['Packing','Packing team','1–2 h','Batch label','Valve pouch and label'],['Dispatch','Logistics','1–2 days','AWB or courier','Freight and tracking'],['Delivery','Carrier','Varies','Proof of delivery','Delivery and reorder']];
  return <><PageIntro eyebrow="Supply chain" title="One chain. Every record."/><section className="section lookup"><label>Lookup a lot<input value={lookup||initial} onChange={e=>setLookup(e.target.value)} placeholder="BB-LOT-2612-CKM"/></label>{lot&&<div className="lookup-result"><b>{lot.id}</b><span>{lot.origin}</span><span>{lot.process}</span><span>{lot.onHandKg} kg on hand</span></div>}</section><section className="section timeline">{stagesData.map((s,i)=><article key={s[0]}><span className="timeline-num">{String(i+1).padStart(2,'0')}</span><div><p className="eyebrow">{s[1]} · {s[2]}</p><h3>{s[0]}</h3><p>{s[5]}</p></div><b>{s[3]}</b></article>)}</section></>
}

function Inventory(){
  const [tab,setTab]=useState('Green lots'); const [query,setQuery]=useState(''); const [sort,setSort]=useState<'item'|'available'>('item');
  const rows=(inventory as InventoryItem[]).map(r=>({...r,available:r.onHand-r.reserved,status:r.status==='Expiring'?'Expiring':r.onHand-r.reserved<=r.reorder?'Low':'In stock'})).filter(r=>r.item.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==='item'?a.item.localeCompare(b.item):a.available-b.available);
  const exportCsv=()=>{const csv=['SKU,Item,Location,On hand,Reserved,Available,Reorder point,Status',...rows.map(r=>[r.sku,r.item,r.location,r.onHand,r.reserved,r.available,r.reorder,r.status].join(','))].join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='inventory.csv';a.click();URL.revokeObjectURL(url)};
  return <><PageIntro eyebrow="Demo dashboard · Sample data" title="Know what is on hand."/><section className="section"><div className="stock-summary"><div><span>Green stock</span><strong>1,124 kg</strong></div><div><span>Roasted stock</span><strong>198 kg</strong></div><div><span>Finished units</span><strong>420</strong></div><div><span>Packaging units</span><strong>1,800</strong></div><div><span>Below reorder</span><strong className="cherry">2</strong></div></div>
  <div className="inventory-tools"><div className="tabs">{['Green lots','Roasted batches','Finished goods','Packaging','Bakery (daily)'].map(t=><button className={tab===t?'active':''} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div><label className="search-field"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search inventory"/></label><select value={sort} onChange={e=>setSort(e.target.value as 'item'|'available')}><option value="item">Sort: item</option><option value="available">Sort: available</option></select><button className="button small" onClick={exportCsv}><Download size={15}/> Export</button></div>
  <div className="table-wrap"><table><thead><tr><th>SKU / lot</th><th>Item</th><th>Location</th><th>On hand</th><th>Reserved</th><th>Available</th><th>Reorder</th><th>Expiry</th><th>Status</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.sku}</td><td>{r.item}</td><td>{r.location}</td><td>{r.onHand}</td><td>{r.reserved}</td><td><b>{r.available}</b></td><td>{r.reorder}</td><td>{r.expiry}</td><td><span className={`status-${r.status.toLowerCase().replace(' ','')}`}>{r.status}</span></td></tr>)}</tbody></table></div>
  <h3 className="subhead">Stock movement log</h3><div className="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Quantity</th><th>Reference</th></tr></thead><tbody>{(movements as Movement[]).map((m,i)=><tr key={i}><td>{m.date}</td><td>{m.type}</td><td>{m.quantity}</td><td>{m.reference}</td></tr>)}</tbody></table></div></section></>
}

function Shipping(){
  const [destination,setDestination]=useState('Bengaluru'); const [weight,setWeight]=useState(1); const [order,setOrder]=useState('SHIP-DXB-1001');
  const zone=destination==='Dubai'||destination==='Singapore'||destination==='UK'||destination==='EU'?'International':destination==='Mumbai'||destination==='Delhi'||destination==='Hyderabad'?'Interstate':destination==='Mysuru'||destination==='Mangaluru'?'Karnataka':'Hyperlocal';
  const estimate=zone==='Hyperlocal'?'₹40':zone==='International'?'From $18':zone==='Karnataka'?'₹60':'₹95';
  const zones=[['Hyperlocal','Within 6 km','35–50 min','₹40, free above ₹500'],['Karnataka','Bengaluru, Mysuru, Mangaluru','1–2 days','₹60 under 1 kg'],['Interstate','Mumbai, Delhi, Hyderabad','3–5 days','₹95 under 1 kg'],['International','UAE, Singapore, UK, EU','7–12 days','From $18 up to 1 kg']];
  return <><PageIntro eyebrow="Shipping" title="The last mile, made clear."/><section className="section"><div className="table-wrap"><table><thead><tr><th>Zone</th><th>Coverage</th><th>Time</th><th>Sample rate</th></tr></thead><tbody>{zones.map(z=><tr key={z[0]}><td>{z[0]}</td><td>{z[1]}</td><td>{z[2]}</td><td>{z[3]}</td></tr>)}</tbody></table></div></section>
  <section className="section split"><div><p className="eyebrow">Rate calculator</p><h2>Check a delivery</h2><div className="form-grid"><label>Destination<select value={destination} onChange={e=>setDestination(e.target.value)}><option>Bengaluru</option><option>Mysuru</option><option>Mumbai</option><option>Delhi</option><option>Dubai</option><option>Singapore</option><option>UK</option></select></label><label>Weight (kg)<input type="number" min="0.1" step="0.1" value={weight} onChange={e=>setWeight(Number(e.target.value))}/></label></div></div><div className="rate-result"><p>{weight>1?'Ask for a quote':estimate}</p><span>{zone} · {weight>1?'Custom weight':zones.find(z=>z[0]===zone)?.[2]}</span></div></section>
  <section className="section split"><div><p className="eyebrow">Tracking</p><h2>Follow an order</h2><label>Order ID<input value={order} onChange={e=>setOrder(e.target.value)}/></label></div><div className="tracking"><b>{order}</b>{['Placed','Packed','Dispatched','In transit','Customs','Delivered'].map((s,i)=><div className={i<4?'done':''} key={s}><i/><span>{s}</span></div>)}</div></section></>
}

function Export(){
  const [submitted,setSubmitted]=useState(false);
  const submit=(e:FormEvent)=>{e.preventDefault();setSubmitted(true)};
  return <><PageIntro eyebrow="Export & wholesale" title="From sample kit to shipment."/><section className="section"><div className="tier-grid">{[['250 g','₹340'],['500 g','₹650'],['1 kg','₹1,180']].map(t=><div key={t[0]}><b>{t[0]}</b><strong>{t[1]}</strong><span>B2B sample price</span></div>)}</div></section>
  <section className="section split"><div><p className="eyebrow">Sample kit</p><h2>Three origins. One decision.</h2><p>House Blend, Chikmagalur Peaberry and Midnight Crema · 3 × 100g · ₹499. Credited against a first order of 10 kg.</p></div><div className="shipment"><Package/><b>Sample shipment</b><p>100 × 1kg to Dubai<br/>₹1,18,000 · DAP by air</p><span>Sample data</span></div></section>
  <section className="section split"><div><p className="eyebrow">Documents</p><h2>Every shipment, documented.</h2><ol className="process">{['Inquiry','Sample','Quote','Proforma','Production','Documents','Shipment','Payment reconciliation'].map((x,i)=><li key={x}><span>{i+1}</span>{x}</li>)}</ol></div><div><h3>Document pack</h3><ul className="document-list">{['Commercial invoice','Packing list','Air waybill','Shipping bill','Coffee Board permit','ICO certificate of origin','Phytosanitary certificate'].map(x=><li key={x}>{x}</li>)}</ul><p className="small-note">Confirm certificates per destination. EU orders require farm geolocation and EUDR due diligence data.</p></div></section>
  <section className="section inquiry"><p className="eyebrow">Start a conversation</p><h2>Wholesale inquiry</h2>{submitted?<div className="success">Inquiry saved locally. Our trade team can follow up when configured.<span>Sample data</span></div>:<form onSubmit={submit}><div className="form-grid"><label>Name<input required/></label><label>Company<input required/></label><label>Email<input type="email" required/></label><label>Phone<input required/></label><label>Country<select required><option value="">Select</option><option>United Arab Emirates</option><option>United Kingdom</option><option>Singapore</option><option>India</option></select></label><label>Coffee<select><option>House Blend</option><option>Chikmagalur Peaberry</option><option>Midnight Crema</option></select></label><label>Quantity (kg)<input type="number" min="10" required/></label><label>Packaging<select><option>250g retail pouch</option><option>1kg valve pouch</option><option>Green coffee sack</option></select></label><label>Incoterm<select><option>FOB</option><option>CIF</option><option>DAP</option></select></label><label>Target date<input type="date"/></label></div><label>Message<textarea required/></label><button className="button" type="submit">Send inquiry</button></form>}</section></>
}

function Compliance(){
  const rows=[['GST','Tax registration','Placeholder','GSTIN-XX-PLACEHOLDER','Verify before launch'],['FSSAI Central License','Food business approval','Placeholder','FSSAI-PLACEHOLDER','Display only after verification'],['IEC','Foreign trade registration','Placeholder','IEC-PLACEHOLDER','Required for export'],['Coffee Board RCMC','Coffee export registration','Placeholder','RCMC-PLACEHOLDER','Verify scope'],['AD Code / ICEGATE','Customs clearance','Placeholder','AD-PLACEHOLDER','Port-specific'],['EUDR readiness','EU due diligence','In preparation','EUDR-PLACEHOLDER','Farm geolocation required']];
  return <><PageIntro eyebrow="Compliance" title="Registrations and readiness."/><section className="section"><div className="table-wrap"><table><thead><tr><th>Item</th><th>Purpose</th><th>Status</th><th>Sample ID</th><th>Note</th></tr></thead><tbody>{rows.map(r=><tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td><span className="placeholder">{r[2]}</span></td><td>{r[3]}</td><td>{r[4]}</td></tr>)}</tbody></table></div></section></>
}

function Insights(){
  const {theme}=useShop();
  const chartGrid=theme==='dark'?'#35423A':theme==='roast'?'#E7D7BE':'#E8ECE7';
  const chartText=theme==='dark'?'#B8C2BA':theme==='roast'?'#7F6655':'#56615C';
  const tooltipStyle={backgroundColor:theme==='dark'?'#0B110E':theme==='roast'?'#F7F0E2':'#FAFBF9',borderColor:chartGrid,color:chartText};
  const data=[{year:'2022',revenue:42.5},{year:'2023',revenue:58.2},{year:'2024',revenue:79.4},{year:'2025',revenue:104.8},{year:'2026',revenue:132.5}];
  const mix=[{name:'Dine-in',value:58},{name:'Delivery',value:28},{name:'Takeaway',value:11},{name:'B2B',value:3}];
  return <><PageIntro eyebrow="Five-year planning · Sample data" title="Growth, measured quietly."/><section className="section"><h2>Revenue by year</h2><div className="chart" role="img" aria-label="Revenue chart"><ResponsiveContainer width="100%" height={360}><BarChart data={data}><CartesianGrid stroke={chartGrid} vertical={false}/><XAxis dataKey="year" tick={{fill:chartText}}/><YAxis tick={{fill:chartText}}/><Tooltip contentStyle={tooltipStyle} itemStyle={{color:chartText}} labelStyle={{color:chartText}}/><Bar dataKey="revenue" fill={theme==='dark'?'#A9B79B':theme==='roast'?'#654233':'#1F4D3A'}/></BarChart></ResponsiveContainer></div><div className="table-wrap"><table><thead><tr><th>Year</th><th>Orders</th><th>Cups</th><th>Bean bags</th><th>Food items</th><th>Revenue ₹</th></tr></thead><tbody>{[['2022','18,400','14,200','420','11,800','42,50,000'],['2023','24,100','19,500','980','15,600','58,20,000'],['2024','31,500','26,800','1,850','20,400','79,40,000'],['2025','39,200','34,100','3,120','25,900','1,04,80,000'],['2026','46,800','41,200','4,650','31,200','1,32,50,000']].map(r=><tr key={r[0]}>{r.map(v=><td key={v}>{v}</td>)}</tr>)}</tbody></table></div></section>
  <section className="section split"><div><h2>2026 channel mix</h2><div className="chart" role="img" aria-label="Channel mix chart"><ResponsiveContainer width="100%" height={300}><BarChart data={mix} layout="vertical"><CartesianGrid stroke={chartGrid} horizontal={false}/><XAxis type="number" tick={{fill:chartText}}/><YAxis dataKey="name" type="category" width={90} tick={{fill:chartText}}/><Tooltip contentStyle={tooltipStyle} itemStyle={{color:chartText}} labelStyle={{color:chartText}}/><Bar dataKey="value" fill={theme==='dark'?'#C6AF8B':theme==='roast'?'#CCAA76':'#A9B79B'}/></BarChart></ResponsiveContainer></div></div><div><h2>Pilot targets</h2><dl className="targets">{[['Dispatch ≤48 h','34 h'],['Damage <1.5%','0.0%'],['Combo attach ≥25%','31%'],['30-day reorder ≥20%','24% projected'],['Sample to order ≥15%','2 of 10']].map(t=><div key={t[0]}><dt>{t[0]}</dt><dd>{t[1]}</dd></div>)}</dl></div></section></>
}

function Cafe(){
  return <><PageIntro eyebrow="The cafe" title="Coffee, bakes and a seat."/><section className="section cafe-grid"><div><img src="/images/cafe.png" alt="Bake and Bites cafe interior"/></div><div><p className="eyebrow">Our place</p><h2>A working cafe behind every roast.</h2><p>Hours, address and local menu details are still to be confirmed. The cafe is the place to taste the current roast and meet the bakes.</p><dl className="cafe-details"><div><dt><Clock size={18}/>Hours</dt><dd>Placeholder</dd></div><div><dt><MapPin size={18}/>Location</dt><dd>Address to be confirmed</dd></div></dl><div className="actions"><Link className="button" to="/bites">View cafe menu</Link><button className="text-link" onClick={()=>window.alert('Local ordering: placeholder')}>Order locally <ArrowRight size={17}/></button></div></div></section></>
}

function PageIntro({eyebrow,title}:{eyebrow:string,title:string}){return <section className="page-intro"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></section>}
function Modal({title,onClose,children}:{title:string,onClose:()=>void,children:ReactNode}){return <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div role="dialog" aria-modal="true" aria-label={title} className="modal"><button className="icon-button modal-close" onClick={onClose} aria-label="Close"><X/></button><h2>{title}</h2>{children}</div></div>}
function CartDrawer(){
  const {cart,remove,openCart,setOpenCart,currency,zone}=useShop(); const navigate=useNavigate();
  const subtotal=cart.reduce((n,x)=>n+x.price*x.qty,0); const bean=cart.some(x=>x.kind==='coffee'); const bite=cart.some(x=>x.kind==='bite'); const discount=bean&&bite?cart.filter(x=>x.kind==='coffee'||x.kind==='bite').reduce((n,x)=>n+x.price*x.qty,0)*.1:0; const gst=subtotal-discount>.0?(subtotal-discount)*.05:0;
  return <>{openCart&&<div className="drawer-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpenCart(false)}}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart"><div className="drawer-head"><h2>Your cart</h2><button className="icon-button" onClick={()=>setOpenCart(false)} aria-label="Close cart"><X/></button></div>{cart.length===0?<p className="empty">Your cart is empty.</p>:<><div className="cart-lines">{cart.map(x=><div className="cart-line" key={x.id}><div><b>{x.name}</b><span>{x.qty} × {money(x.price,currency)}{x.kind==='coffee'&&` · ${x.weight}g`}</span></div><button onClick={()=>remove(x.id)} aria-label={`Remove ${x.name}`}><X size={15}/></button></div>)}</div>{bite&&zone!=='Hyperlocal'&&<p className="small-note">Bites cannot ship outside the 6 km zone.</p>}<div className="cart-totals"><div><span>Subtotal</span><b>{money(subtotal,currency)}</b></div>{discount>0&&<div className="discount"><span>Cafe Combo · 10%</span><b>−{money(discount,currency)}</b></div>}<div><span>GST 5% · verify at launch</span><b>{money(gst,currency)}</b></div><div className="total"><span>Total</span><b>{money(subtotal-discount+gst,currency)}</b></div></div><button className="button full" onClick={()=>{setOpenCart(false);navigate('/coffee');alert('Checkout complete: order summary is available locally.')}}>Checkout</button></>}</aside></div>}</>
}

export default App;
