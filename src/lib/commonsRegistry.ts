export type CommonsCategory='open_data_library'|'free_inference_tier'|'free_compute_notebook'|'free_ci_worker'|'volunteer_science_grid'|'public_api'|'local_idle_device'|'funded_market'
export type Period='day'|'week'|'month'|'session'
export interface CommonsResource{
 id:string;name:string;category:CommonsCategory;access:'public_open'|'user_account_quota'|'volunteer_opt_in'|'local_device'
 licenseOrTerms:string;agentAllowed:boolean;requiresUserToken:boolean;quota:{limitPerPeriod:number,unit:string,period:Period}
 jurisdictionNotes:string[];endpointOrSource:string;butterflyTags:string[]
}
export const jurisdictions={
 global:'Global · require reviewed terms, attribution and license information',
 CN:'China · PIPL / CSL review · keep optional data processing on device',
 EU:'EU · GDPR review · no automatic external sources',
 UK:'UK · UK GDPR review · no automatic external sources',
 US:'US · review state and provider terms before connecting'
}
// Voluntary ceilings for this client, never an entitlement or a provider quota.
// Only reviewed live adapters can run. A listing is not permission to automate.
function item(id:string,name:string,category:CommonsCategory,host:string,terms:string,limit:number,unit='requests',period:Period='day',allowed=false):CommonsResource{
 const access:CommonsResource['access']=category==='local_idle_device'?'local_device':category==='volunteer_science_grid'?'volunteer_opt_in':['public_api','open_data_library'].includes(category)?'public_open':'user_account_quota'
 return {id,name,category,access,licenseOrTerms:terms,agentAllowed:allowed,requiresUserToken:access==='user_account_quota',quota:{limitPerPeriod:limit,unit,period},jurisdictionNotes:[access==='local_device'?'Device only':'Review location, account and license'],endpointOrSource:host==='local'?host:'https://'+host,
 butterflyTags:access==='local_device'?['local','embeddings','compression','energy']:access==='public_open'?['open','knowledge','attribution','rate-limit']:['opt-in','energy','license','quota']}
}
const open='open_data_library',ai='free_inference_tier',book='free_compute_notebook',ci='free_ci_worker',vol='volunteer_science_grid'
export const COMMONS_REGISTRY=[
 item('meteo','Open-Meteo','public_api','open-meteo.com','Weather and place search, attribution required',20,'requests','day',true),
 item('fx','Frankfurter','public_api','frankfurter.dev','Public reference rates',10,'requests','day',true),
 item('reference','World Bank indicators','public_api','data.worldbank.org','Indicator licenses · cite data provider',6,'requests','day',true),
 item('connector','Approved app summaries','free_ci_worker','base44.com','Administrator allowlist · one approved read',8,'requests','day',true),
 item('platform','Base44 AI','free_inference_tier','base44.com','User-enabled integration credits',15,'requests','day',true),
 item('byok','Own model · one endpoint','free_inference_tier','ollama.com','Local or self-hosted only',10,'requests','day',true),
 item('paired','Manually paired device','volunteer_science_grid','local','Signed synthetic tasks only',8,'jobs','day',true),
 item('funded','Funded compute market','funded_market','local','Requires a metered adapter and explicit spending cap',0,'jobs'),
 item('local-device','Idle device', 'local_idle_device','local','Device owner',60,'minutes','day',true),
 item('wikimedia','Wikipedia',open,'www.mediawiki.org/wiki/API:Etiquette','API terms · article attribution and share-alike',24,'requests','day',true),
 item('openalex','OpenAlex',open,'developers.openalex.org','Metadata and API terms',100),
 item('arxiv','arXiv',open,'info.arxiv.org/help/api/index.html','API and paper licenses',50),
 item('pubmed','PubMed',open,'www.ncbi.nlm.nih.gov/books/NBK25501/','NCBI usage and attribution',50),
 item('gutenberg','Project Gutenberg',open,'www.gutenberg.org/policy/robot_access.html','Title rights and approved feeds only',1,'gb'),
 item('data-gov','Data.gov','public_api','data.gov','Dataset-specific use rights',25),
 item('library','Library of Congress',open,'www.loc.gov/apis/','Per-item rights review',25),
 item('hf-inference-free','Hugging Face',ai,'huggingface.co/docs/inference-providers','Model license and account terms',2000,'tokens','session',true),
 item('google-ai-studio-free','Google AI Studio',ai,'ai.google.dev','Region and model terms',10,'requests','day',true),
 item('openrouter-free-models','OpenRouter',ai,'openrouter.ai','Per-model terms',10,'requests','day',true),
 item('colab-free','Colab',book,'colab.research.google.com','Interactive sessions only',30,'minutes'),
 item('kaggle-free-gpu','Kaggle',book,'www.kaggle.com/code','Interactive notebooks only',60,'minutes','week'),
 item('github-actions-free','GitHub Actions',ci,'docs.github.com/actions','Repository CI only',60,'minutes','month'),
 item('cloudflare-workers-free','Cloudflare Workers',ci,'developers.cloudflare.com/workers','Account plan limits',50),
 item('boinc','BOINC',vol,'boinc.berkeley.edu','Install by hand · review each project',1,'jobs','day',true),
 item('folding-home','Folding@home',vol,'foldingathome.org','Manual volunteer opt-in only',1,'jobs','day',true)
]
