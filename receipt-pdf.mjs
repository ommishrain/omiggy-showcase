import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {PDFDocument,StandardFonts,rgb}=require('pdf-lib');
const C={ink:rgb(.12,.18,.16),muted:rgb(.34,.38,.35),green:rgb(.13,.39,.23),orange:rgb(.75,.27,.13),line:rgb(.89,.87,.84),light:rgb(.94,.98,.94),cream:rgb(1,.97,.93)};
const W=595,H=842,M=44;
const money=n=>'INR '+(Number(n)/100).toFixed(2);
const stamp=n=>n==null||!Number.isFinite(Number(n))?'Unavailable':new Date(Number(n)).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',year:'numeric',month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).replace(/[\u202f\u00a0]/g,' ')+' IST';
export async function makeReceiptPdf(order,receipt){
 const doc=await PDFDocument.create();doc.setTitle('Omiggy demo order receipt '+order.id);doc.setSubject('Manually verified INR 5 demo fee. No real food delivery. Not a tax invoice.');doc.setCreator('Omiggy');
 const normal=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);let page,y;
 function safe(value,font=normal){const source=String(value??'').replace(/[\u202f\u00a0]/g,' ');let out='',lost=false;for(const c of source){try{font.encodeText(c);out+=c}catch{out+='?';lost=true}}return lost?out+' (original script in printable receipt)':out}
 const width=(t,font,size)=>font.widthOfTextAtSize(t,size);
 function wrap(value,max,font=normal,size=10){const str=safe(value,font),result=[];let piece='';for(const word of str.split(/\s+/)){if(!word)continue;if(width(word,font,size)>max){if(piece){result.push(piece);piece=''}let chunk='';for(const c of word){if(width(chunk+c,font,size)>max){result.push(chunk);chunk=c}else chunk+=c}piece=chunk}else if(!piece||width(piece+' '+word,font,size)<=max)piece=piece?piece+' '+word:word;else{result.push(piece);piece=word}}if(piece)result.push(piece);return result.length?result:['']}
 function txt(text,x,top,{size=10,font=normal,color=C.ink}={}){page.drawText(safe(text,font),{x,y:H-top-size,size,font,color})}
 function line(top){page.drawLine({start:{x:M,y:H-top},end:{x:W-M,y:H-top},thickness:.85,color:C.line})}
 function footer(){line(H-43);txt('OMIGGY | DEMO receipt only - no real food or delivery',M,H-33,{size:8,color:C.muted});let n='Page '+doc.getPageCount();txt(n,W-M-width(n,normal,8),H-33,{size:8,color:C.muted})}
 function newPage(){if(page)footer();page=doc.addPage([W,H]);y=32;page.drawRectangle({x:0,y:H-7,width:W,height:7,color:C.orange});txt('OMIGGY',M,y,{size:17,font:bold,color:C.orange});txt('DEMO ORDER RECEIPT',M,y+24,{size:24,font:bold,color:C.ink});txt('Simulation only - no actual food or delivery.',M,y+57,{size:11,font:bold,color:C.green});txt('Not a GST/tax invoice or proof of real food purchase.',M,y+72,{size:10,color:C.muted});line(y+91);y+=107}
 function space(h){if(y+h>H-62)newPage()}
 function block(label,value){const lines=wrap(value,W-M*2-160,normal,10.5);space(Math.max(19,lines.length*13+7));txt(label,M,y,{font:bold,size:10,color:C.muted});let yy=y;for(const l of lines){txt(l,M+160,yy,{size:10.5});yy+=13}y+=Math.max(19,lines.length*13+7)}
 function section(label){space(32);y+=8;txt(label,M,y,{font:bold,size:13});y+=22}
 function amountRow(label,amount,{bolded=false}={}){space(18);txt(label,M,y,{size:10,font:bolded?bold:normal,color:C.muted});const s=money(amount);txt(s,W-M-width(s,bolded?bold:normal,10),y,{size:10,font:bolded?bold:normal,color:C.ink});y+=17}
 function tableHeader(){space(27);page.drawRectangle({x:M,y:H-y-23,width:W-M*2,height:23,color:C.cream});txt('Fictional menu item / size',M+6,y+6,{font:bold,size:9});txt('Qty',W-M-122,y+6,{font:bold,size:9});txt('Reference',W-M-74,y+6,{font:bold,size:9});y+=27}
 newPage();const rec=receipt||null,items=rec?.items||[],ref=rec?.reference,legacy=!rec||!items.length;
 page.drawRectangle({x:M,y:H-y-48,width:W-M*2,height:48,color:C.light,borderColor:rgb(.79,.89,.80),borderWidth:1});
 txt('ACTUAL MANUALLY VERIFIED DEMO FEE',M+12,y+9,{font:bold,size:10,color:C.green});txt('INR 5.00',W-M-119,y+7,{font:bold,size:25,color:C.green});txt('No other real charge or delivery',M+12,y+25,{size:9,color:C.muted});y+=62;
 block('Order reference',order.id);block('Demo customer name',rec?.display_name||(legacy?'Unavailable (legacy record)':'Not supplied'));block('Fictional demo locality',rec?.demo_address||(legacy?'Unavailable (legacy record)':'Not supplied'));block('Request created',stamp(order.created_at));block('Claim submitted',stamp(order.submitted_at));block('Receipt manually approved',stamp(order.reviewed_at));block('Simulated journey completed',stamp(Number(order.reviewed_at)+55000));
 section('Fictional menu reference - not payable');
 if(legacy){space(25);txt('Item details unavailable for this legacy record.',M,y,{size:10,color:C.muted});y+=22}
 else{tableHeader();for(const i of items){const names=wrap(i.name,W-M*2-150,bold,10.5),desc=wrap(i.restaurant+' - '+i.variant,W-M*2-150,normal,9),h=names.length*13+desc.length*12+11;if(y+h>H-65){newPage();section('Fictional menu reference - continued');tableHeader()}let yy=y;for(const n of names){txt(n,M+6,yy,{font:bold,size:10.5});yy+=13}for(const d of desc){txt(d,M+6,yy,{size:9,color:C.muted});yy+=12}txt(String(i.quantity),W-M-116,y,{size:10});const v=money(i.line_paise);txt(v,W-M-5-width(v,normal,10),y,{size:10});y+=h;line(y-5)}}
 if(ref){amountRow('Reference item subtotal',ref.subtotal_paise);amountRow('Illustrative delivery',ref.delivery_paise);amountRow('Illustrative platform',ref.platform_paise);amountRow('Illustrative tax (not charged)',ref.illustrative_tax_paise);amountRow('Fictional coupon adjustment'+(ref.coupon_code?' ('+ref.coupon_code+')':''),-ref.coupon_adjustment_paise)}
 amountRow('Fictional reference menu total (NOT PAID)',order.reference_total_paise,{bolded:true});space(72);line(y+3);y+=15;
 for(const t of wrap('This document acknowledges the INR 5.00 demo-order fee manually verified by staff. No real food, delivery, restaurant charge or tax was collected. Times are IST; simulated completion is a demo milestone, not a real delivery time.',W-M*2,normal,9)){txt(t,M,y,{size:9,color:C.muted});y+=12}
 footer();return Buffer.from(await doc.save());
}
