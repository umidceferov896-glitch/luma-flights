import type {NextAuthOptions} from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import {googleConfig,verifiedGoogle} from './google'
const google=googleConfig(process.env)
export const authOptions:NextAuthOptions={
 providers:google?[GoogleProvider({...google,authorization:{params:{scope:'openid email profile',prompt:'select_account'}}})]:[],
 pages:{signIn:'/login-return',error:'/login-return'},
 session:{strategy:'jwt',maxAge:604800},
 callbacks:{async signIn({account,profile}){return verifiedGoogle(account?.provider,profile)}}
}
