type SiteConfig = {
 NEXTAUTH_URL?:string
 VERCEL_URL?:string
 VERCEL_PROJECT_PRODUCTION_URL?:string
}

// The password reset link always uses the configured site, never a request header.
export function siteOrigin(headers:Headers,env:SiteConfig):string|null {
 const production=env.VERCEL_PROJECT_PRODUCTION_URL||env.VERCEL_URL
 const site=env.NEXTAUTH_URL||(production?'https://'+production:'')
 if(!site)return null
 let canonical:string
 try{canonical=new URL(site).origin}catch{return null}
 const origin=headers.get('origin')
 if(!origin||canonical==='null')return null
 if(origin===canonical)return canonical
 // Each Vercel build also has a distinct URL used for its screenshot.
 const deployment=env.VERCEL_URL
 if(deployment&&origin==='https://'+deployment&&headers.get('host')===deployment)return canonical
 return null
}
