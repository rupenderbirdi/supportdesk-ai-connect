// All records are synthetic. No production customer data or write operations.
export const orders = Object.freeze([
  { id: 'SD-1042', item: 'Trail backpack', status: 'In transit', eta: '2027-01-03', carrier: 'Demo Parcel', tracking: 'DEMO1042', paid: 79, currency: 'USD' },
  { id: 'SD-1043', item: 'Insulated bottle', status: 'Delivered', delivered: '2026-12-23', paid: 32, currency: 'USD' },
  { id: 'SD-1044', item: 'Travel organizer', status: 'Processing', paid: 24, currency: 'USD' },
  { id: 'SD-1045', item: 'Desk lamp', status: 'Returned', paid: 59, currency: 'USD', refund: 'Pending, not yet approved' },
]);
export const articles = Object.freeze([
  { id: 'KB-01', title: 'Shipping and tracking', keywords: 'delivery late shipment tracking order parcel carrier', text: 'Standard shipping takes 3–7 business days after dispatch. An estimated date is not guaranteed. Check order status first. Escalate if tracking has not updated for 5 business days.' },
  { id: 'KB-02', title: 'Returns and refunds', keywords: 'refund return damaged broken wrong item money payment', text: 'Unused products may be returned within 30 days of delivery. Damaged or incorrect items need human review. Refunds usually arrive 5–10 business days after approval. Never promise approval before review.' },
  { id: 'KB-03', title: 'Order changes and cancellations', keywords: 'change cancel address shipping edit processing', text: 'An order still processing can be referred to a human for changes. Dispatched orders cannot be edited or cancelled through this demo. Never claim cancellation has been completed.' },
  { id: 'KB-04', title: 'Membership and billing', keywords: 'subscription membership renewal charge annual billing', text: 'The fictional Plus plan renews annually at USD 25. Cancellation stops future renewals. A renewal refund request within 14 days can be reviewed by a human agent. Never claim a subscription was cancelled or a refund was issued.' },
  { id: 'KB-05', title: 'When to escalate', keywords: 'escalate human agent fraud dispute missing delivered complaint sensitive', text: 'Escalate billing disputes, missing delivered packages, damaged products, account access issues and exceptions to policy. Gather the minimum information needed; never ask for passwords or full payment-card numbers.' },
]);
const tokenise = s => String(s ?? '').toLowerCase().match(/[a-z0-9]+/g) ?? [];
const stopwords = new Set(['a','an','the','i','my','what','is','can','how','do','to','for','of','and','it','on','you','me','with']);
export function searchKnowledge(query) {
  const terms = [...new Set(tokenise(query).filter(t => !stopwords.has(t)))];
  if (!terms.length) return [];
  return articles.map(a => ({a, score: terms.filter(t => tokenise(a.title+' '+a.keywords+' '+a.text).some(w => w === t || (t.length>3 && w.startsWith(t)))).length}))
    .filter(x => x.score > 0).sort((a,b)=>b.score-a.score).slice(0,3).map(({a})=>({id:a.id,title:a.title,text:a.text}));
}
export function lookupOrder(id) {
  const order = orders.find(o => o.id === String(id ?? '').trim().toUpperCase());
  return order ? {...order} : null;
}
const schema = properties => ({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
const string = description => ({type:'string',description});
export const definitions = [
  {name:'search_knowledge',description:'Search the fictional support policies using a short keyword query. Use this before answering policy questions.',inputSchema:schema({query:string('Keywords, e.g. refund damaged item')})},
  {name:'lookup_order',description:'Read a fictional order by exact demo order ID. Never infer a missing order.',inputSchema:schema({order_id:string('Demo order reference, e.g. SD-1042')})},
  {name:'prepare_escalation',description:'Create a draft handoff note only. Does not submit a ticket or make any account change.',inputSchema:schema({reason:string('Short reason for human review'),summary:string('Brief, non-sensitive summary of facts')})},
];
export function createTools(onCall = ()=>{}) {
  return {
    async listTools(){return definitions;},
    async callTool(name,args){
      if(!args || typeof args!=='object' || Array.isArray(args)) throw new Error('Invalid arguments');
      const d=definitions.find(d=>d.name===name);
      if(!d) throw new Error('Unknown tool: '+name);
      const required=d.inputSchema.required;
      if(Object.keys(args).some(k=>!required.includes(k)) || required.some(k=>typeof args[k]!=='string'||!args[k].trim()||args[k].length>500)) throw new Error('Invalid tool arguments');
      let result;
      if(name==='search_knowledge') result={articles:searchKnowledge(args.query)};
      else if(name==='lookup_order') result={order:lookupOrder(args.order_id)};
      else result={status:'draft_only',reason:args.reason,summary:args.summary,next_step:'A human must review and send this handoff. No ticket was created.'};
      onCall(name,result);
      return JSON.stringify(result);
    }
  };
}
