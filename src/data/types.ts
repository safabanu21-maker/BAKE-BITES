export type Coffee = { id: string; name: string; group: 'House Blends'|'Homegrown India'|'World Roasts'; roast: string; body: number; acidity: number; tasting: string[]; price250: number; price500: number; price1000: number; stock: number; lotId: string };
export type Bite = { id: string; name: string; category: 'Sweet'|'Savory'|'Ice creams'|'Cakes & Pastries'|'Pizzas'|'Continental'; dietary: string[]; price: number };
export type Lot = { id: string; origin: string; process: string; onHandKg: number; status: string };
export type InventoryItem = { id:string; sku:string; item:string; location:string; onHand:number; reserved:number; reorder:number; expiry:string; status:string };
export type Movement = { date:string; type:string; quantity:number; reference:string };
