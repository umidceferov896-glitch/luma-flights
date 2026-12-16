// Keep provider registration and the login page in sync. Never expose credentials to the client.
export function googleConfig(env: NodeJS.ProcessEnv) {
 const clientId=env.GOOGLE_CLIENT_ID?.trim()
 const clientSecret=env.GOOGLE_CLIENT_SECRET?.trim()
 if(!clientId?.endsWith('.apps.googleusercontent.com')||!clientSecret||
    !env.NEXTAUTH_SECRET?.trim()||!env.DATABASE_URL?.trim()||!env.NEXTAUTH_URL)return null
 try {
  const url=new URL(env.NEXTAUTH_URL)
  const local=url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)
  if((!local&&url.protocol!=='https:')||url.username||url.password||url.pathname!=='/'||url.search||url.hash)return null
 } catch {return null}
 return {clientId,clientSecret}
}

export function verifiedGoogle(provider:unknown,profile:unknown) {
 const p=profile as {email_verified?:unknown,email?:unknown,sub?:unknown}|null
 return provider==='google'&&p?.email_verified===true&&typeof p.sub==='string'&&!!p.sub&&
  typeof p.email==='string'&&p.email.length<=200&&/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(p.email)
}
