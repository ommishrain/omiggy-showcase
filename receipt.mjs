import {CATALOG} from './receipt-catalog.mjs';
import {evaluateCoupon} from './coupon-rules.mjs';
const catalog=new Map(CATALOG.map(r=>[r.id,r]));
export const demoAddresses=['Demo Campus, Bhopal (fictional)','Demo Zone A (fictional)','Demo Apartment 101 (fictional)'];
export class ReceiptError extends Error{constructor(message){super(message);this.status=400}}
const ok=(b,message)=>{if(!b)throw new ReceiptError(message)};
export function buildReceiptSnapshot(input,claimedReferenceTotal){
 if(input===undefined||input===null)return null; // older clients and records have no item snapshot
 ok(typeof input==='object'&&!Array.isArray(input),'Invalid demo receipt snapshot.');
 let display_name=String(input.display_name??'').trim();
 ok(display_name.length<=40&&(!display_name||/^[\p{L}\p{M}][\p{L}\p{M}0-9 ._-]{0,39}$/u.test(display_name))&&!/\d{6,}/.test(display_name),'Use a short fictional display name or nickname, not contact details.');
 const demo_address=String(input.demo_address??'');ok(!demo_address||demoAddresses.includes(demo_address),'Choose a fictional demo locality from the list.');
 ok(Array.isArray(input.items)&&input.items.length>=1&&input.items.length<=50,'Invalid demo menu items.');
 let items=[],seen=new Set(),count=0;
 for(const line of input.items){
  ok(line&&typeof line.rest==='string'&&Number.isInteger(line.item)&&Number.isInteger(line.qty)&&line.qty>=1&&line.qty<=100,'Invalid demo menu item or quantity.');
  const r=catalog.get(line.rest),item=r?.items[line.item];ok(item,'Demo menu item unavailable.');
  const variant=String(line.variant??'');let extra=0;
  if(item.variants){const v=item.variants.find(v=>v[0]===variant);ok(v,'Invalid demo menu size.');extra=v[1]}else ok(variant==='Standard','Invalid demo menu size.');
  const key=line.rest+'|'+line.item+'|'+variant;ok(!seen.has(key),'Duplicate demo menu line.');seen.add(key);
  const price=item.price+extra;count+=line.qty;items.push({restaurant:r.name,name:item.name,variant,quantity:line.qty,unit_paise:price*100,line_paise:price*line.qty*100})
 }
 const subtotal=items.reduce((n,x)=>n+x.line_paise/100,0),delivery=subtotal>=499?0:39,fee=9,tax=Math.round(subtotal*.05);
 const coupon=evaluateCoupon(input.coupon,subtotal);ok(coupon.ok,coupon.reason);
 const discount=coupon.discount;const total=(subtotal+delivery+fee+tax-discount)*100;
 ok(total===claimedReferenceTotal&&total<=20000000,'Reference menu total changed. Go back and review your bag.');
 return {version:1,display_name:display_name||null,demo_address:demo_address||null,items,reference:{subtotal_paise:subtotal*100,delivery_paise:delivery*100,platform_paise:fee*100,illustrative_tax_paise:tax*100,coupon_adjustment_paise:discount*100,coupon_code:coupon.code||null,total_paise:total,count}};
}
export async function readReceipt(db,orderId){const row=await db.one('SELECT snapshot_json FROM omiggy_fee_receipts WHERE order_id=?',[orderId]);if(!row)return null;return JSON.parse(row.snapshot_json)}
