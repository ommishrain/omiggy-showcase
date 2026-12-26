// Fictional reference-only coupon metadata. Actual demo fee remains fixed ₹5.
export const COUPONS=Object.freeze({
 DEMO20:Object.freeze({minimum:200,percent:20,cap:null}),
 DEMO30:Object.freeze({minimum:300,percent:30,cap:null}),
 DEMO40:Object.freeze({minimum:500,percent:40,cap:null}),
 OMIGGY20:Object.freeze({minimum:0,percent:20,cap:100})
});
export function evaluateCoupon(input,subtotal){
 const code=String(input??'').trim().toUpperCase(),rule=Object.hasOwn(COUPONS,code)?COUPONS[code]:null;
 if(!code)return {ok:true,code:'',discount:0,reason:''};
 if(!rule)return {ok:false,code,discount:0,reason:'Unknown demo code. Try DEMO20, DEMO30, DEMO40 or OMIGGY20.'};
 if(!Number.isFinite(subtotal)||subtotal<=0)return {ok:false,code,discount:0,reason:'Add items before applying a demo code.'};
 if(subtotal<rule.minimum)return {ok:false,code,discount:0,reason:code+' requires at least ₹'+rule.minimum+' in fictional item subtotal.'};
 return {ok:true,code,discount:Math.min(rule.cap??Infinity,Math.floor(subtotal*rule.percent/100)),reason:''};
}
