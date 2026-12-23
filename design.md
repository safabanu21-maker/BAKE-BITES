# Bake & Bites: design.md

## 1. Product
An export-first coffee company with a working cafe behind it. A five-year-old specialty cafe and bakery now sells roasted beans across India and abroad.

- Primary audience: overseas and interstate wholesale buyers
- Secondary: Indian D2C coffee buyers
- Tertiary: local cafe customers
- The site must prove one thing: we know where every lot is, how much we hold, and how it reaches you.
- All figures and IDs are **sample data**. Show a "Sample data" badge wherever they appear and a note in the footer.

## 2. Reference direction
Borrow patterns from ofi, Louis Dreyfus, Neumann Kaffee Gruppe, Sucafina and ECOM: origin-led storytelling, a clear farm-to-buyer chain, traceability by lot, an offer list for buyers, and quality and compliance pages. Do not copy their text, logos, images, layouts or figures.

## 3. Design system

### Colour
| Token | Hex | Use |
|---|---|---|
| paper | #FAFBF9 | page background |
| ink | #14201B | text |
| estate | #1F4D3A | primary buttons, links, route line |
| parchment-bean | #A9B79B | secondary fills, chart series |
| cherry | #A6322C | alerts, low stock, current shipment position |
| mist | #E8ECE7 | dividers, table stripes |

### Type
- Display: **Instrument Serif** 400, for headings and large figures
- Body and UI: **Instrument Sans** 400/500/600
- Tables: Instrument Sans with `font-variant-numeric: tabular-nums`
- Scale (px): 14, 16, 18, 24, 32, 48, 72, 104. Hero uses `clamp(48px, 8vw, 104px)`
- Body line height 1.6, max width 65ch. Headings 1.05, sentence case
- No all-caps labels and no italic accent word in headlines

### Space and layout
- 12-column grid, max width 1200px, side padding `clamp(20px, 5vw, 64px)`
- Section padding: 160px desktop, 80px mobile
- Spacing steps: 8, 16, 24, 40, 64, 96, 160
- Left aligned. Headings in columns 1–5, content in 6–12
- One idea per screen. Use rules and space, not boxed cards or shadows
- Radius: 4px on controls, 0 on tables and images

### Signature element: Follow a lot
A route line tracing lot `BB-LOT-2612-CKM` from Chikmagalur to a Dubai cafe. Selecting a stage shows date, location, weight, documents and status. Horizontal on desktop, vertical on mobile. This is the one bold element; keep everything else quiet.

### Motion
Only in response to the user (drawer, modal, route stage, highlight). Respect `prefers-reduced-motion`.

### Images
Real photos of the cafe, roastery, sacks and packing. Until available, use flat mist blocks with a caption naming the photo needed.

## 4. Site map
| Route | Purpose |
|---|---|
| `/` | Home |
| `/coffee` | 12 coffees |
| `/bites` | 26 small bites |
| `/supply-chain` | Farm to buyer |
| `/inventory` | Stock dashboard |
| `/shipping` | Zones, calculator, tracking |
| `/export` | Wholesale, documents, inquiry |
| `/compliance` | Registrations and checklist |
| `/insights` | 5-year planning data |
| `/cafe` | Visit and order locally |

Header: logo, Coffee, Supply chain, Inventory, Shipping, Export, Cafe, search, INR/USD switch, cart, "Request a quote".

## 5. Pages

### Home
1. Hero: "Indian coffee, traced from estate to your dock." Buttons: Request a quote, Shop coffee
2. Follow a lot
3. Three buyer paths: wholesale and export, buy beans, visit the cafe
4. Current offer list (5 rows: lot, origin, process, available kg, lead time)
5. Roast-to-dispatch, damage rate and shipped orders (34 h, 0.0%, 42 orders in a 2-week sample pilot)
6. Compliance summary and inquiry call to action

### Coffee
- Groups: House Blends (2), Homegrown India (5), World Roasts (5)
- Filters and live search
- Each item: roast, body, acidity (1–5 scales), weight (250g, 500g, 1kg), grind (whole, espresso, filter, French press), price, stock status
- Roast profile modal with tasting notes, lot code and "Pairs with" links to `/bites?highlight=<id>`

House: House Blend, Midnight Crema Espresso.
India: Chikmagalur Peaberry, Monsooned Malabar AA, Coorg Arabica, Araku Valley, Bababudangiri.
World: Ethiopia Yirgacheffe, Colombia Huila, Kenya AA, Brazil Santos, Sumatra Mandheling.

### Bites (26)
Filters: category; Veg, Eggless, Vegan, Contains nuts. Linked items scroll into view and highlight. Label all bites "Local delivery and cafe only".

- Sweet (7): Butter Croissant, Almond Croissant, Coffee Almond Biscotti, Walnut Brownie, Banana Bread, Cinnamon Roll, Basque Cheesecake
- Savory (6): Smoked Chicken Sandwich, Paneer Tikka Sandwich, Veg Puff, Chicken Puff, Cheese Garlic Bread, Mushroom Quiche
- Ice creams (4): Vanilla Bean, Filter Coffee, Dark Chocolate, Coconut (vegan)
- Pizzas (4): Margherita, Farmhouse, Paneer Peri Peri, BBQ Chicken
- Continental (5): Alfredo Pasta, Arrabbiata Pasta, Grilled Chicken, Herb Omelette, Caesar Salad

### Supply chain
A numbered sequence, each stage with owner, duration, checks, records and documents:
1. Sourcing from estate (farm location, harvest date)
2. Green coffee intake (weight, moisture, defects, lot code)
3. Warehousing (bin, humidity)
4. Roasting (batch, roast loss: about 300g green gives 250g roasted)
5. Cupping and quality check
6. Degassing and packing (valve pouch, batch label)
7. Dispatch (courier or air freight)
8. Customs (export only)
9. Delivery and reorder

Include a lot lookup by code.

### Inventory
Label: "Demo dashboard".
- Summary: green stock (kg), roasted stock (kg), finished units, packaging units, items below reorder point
- Tabs: Green lots, Roasted batches, Finished goods, Packaging, Bakery (daily)
- Columns: SKU/lot, item, location, on hand, reserved, available, reorder point, roast or expiry date, status
- Status: In stock, Low, Out, Expiring. Always text plus colour
- Search, filter, sort, CSV export
- Stock movement log: date, type (receive, roast, pack, ship, adjust), quantity, reference
- Logic: available = on hand − reserved. Low if available ≤ reorder point. Oldest batch ships first.
- On small screens tables scroll inside their own container.

### Shipping
| Zone | Coverage | Time | Sample rate |
|---|---|---|---|
| Hyperlocal | within 6 km | 35–50 min | ₹40, free above ₹500 |
| Karnataka | Bengaluru, Mysuru, Mangaluru | 1–2 days | ₹60 under 1 kg |
| Interstate | Mumbai, Delhi, Hyderabad | 3–5 days | ₹95 under 1 kg |
| International | UAE, Singapore, UK, EU | 7–12 days | from $18 up to 1 kg |

- Calculator: destination and weight give zone, estimate, rate. Above the listed weight show "Ask for a quote"
- Tracking: order ID gives a status timeline (placed, packed, dispatched, in transit, customs, delivered)
- Packaging spec: 10 × 1kg per master carton, 10.6 kg gross

### Export and wholesale
- Tiers: 250g ₹340, 500g ₹650, 1kg ₹1,180 (B2B sample prices)
- Sample kit: 3 × 100g (House Blend, Chikmagalur Peaberry, Midnight Crema), ₹499, credited against a first order of 10 kg
- Process: inquiry, sample, quote, proforma, production, documents, shipment, payment reconciliation
- Sample shipment: 100 × 1kg to Dubai, ₹1,18,000, DAP by air
- Document pack: commercial invoice, packing list, air waybill, shipping bill, Coffee Board permit, ICO certificate of origin, phytosanitary certificate (confirm per destination)
- EU orders: farm geolocation and EUDR due diligence data
- Inquiry form: name, company, email, phone, country, coffee, quantity (kg), packaging, Incoterm, target date, message

### Compliance
Table: GST, FSSAI Central License, IEC, Coffee Board RCMC, AD Code/ICEGATE, EUDR readiness (EU). Columns: item, purpose, status, sample ID, note. Every ID carries a "Placeholder" badge.

### Insights
| Year | Orders | Cups | Bean bags | Food items | Revenue ₹ |
|---|---|---|---|---|---|
| 2022 | 18,400 | 14,200 | 420 | 11,800 | 42,50,000 |
| 2023 | 24,100 | 19,500 | 980 | 15,600 | 58,20,000 |
| 2024 | 31,500 | 26,800 | 1,850 | 20,400 | 79,40,000 |
| 2025 | 39,200 | 34,100 | 3,120 | 25,900 | 1,04,80,000 |
| 2026 | 46,800 | 41,200 | 4,650 | 31,200 | 1,32,50,000 |

Charts: revenue by year (bar); 2026 channel mix (bar): dine-in 58, delivery 28, takeaway and bags 11, B2B 3.
Pilot targets and results: dispatch ≤48 h (34 h); damage <1.5% (0.0%); combo attach ≥25% (31%); 30-day reorder ≥20% (24%, projected); sample-to-order ≥15% (2 of 10).

### Cafe
Story, hours, location, menu link, local order. Use placeholders for unknown details.

## 6. Commerce rules
- Cart is a slide-over drawer
- 10% Cafe Combo when the cart has at least one bean bag and one bite; applies to those lines, not shipping or B2B
- Retail: House Blend 250g ₹450, Peaberry 500g ₹850, Midnight Crema 1kg ₹1,550, Croissant ₹180, Chicken Sandwich ₹280, Biscotti ₹260
- Other prices are placeholders in data files
- Bites cannot ship outside the 6 km zone; explain this in the cart
- USD uses one configurable rate, shown with its date
- GST 5% shown separately for India (verify rates before launch)
- No real payments; checkout ends in an order summary

## 7. Data model
`coffees`, `bites`, `lots`, `batches`, `inventory`, `movements`, `shipments`, `zones`, `compliance`, `history`. Each in `src/data/*.json` with TypeScript types. Stock, lots and shipments must reference each other by ID. Never put cost or margin figures in the site: anything shipped to the browser is public.

POS import columns: `Order_Date, Invoice_No, Channel, SKU_Code, Item_Name, Category, Qty, Unit_Price_INR, GST_Percent, Total_Amount_INR, Customer_State`

## 8. Tech
React, Vite, TypeScript, Tailwind CSS, React Router, Recharts, lucide-react. State with Context. No backend; forms validate and save locally.

## 9. Quality bar
- Responsive from 360px
- WCAG AA contrast, visible focus, keyboard support for drawer and modals
- Semantic HTML, alt text, page titles
- Empty, loading and error states
- Lighthouse 90+
