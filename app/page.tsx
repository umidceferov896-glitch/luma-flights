import InteractiveHome from './interactive-home'
import {airports,day} from '../server/schedule'
import {landing} from '../public/landing.js'

// Render the same public view before the browser loads session and inventory.
// Only static airport data and server dates are used in this initial markup.
export const revalidate=3600
export default function Home(){
 const {header,home}=landing({airports,today:day(),last:day(89),me:null},
  {from:'GYD',to:'IST',count:1,round:true,date:day(7),return:day(14)})
 const initial='<div inert aria-busy="true">'+header()+home()+'</div>'
 return <InteractiveHome initial={initial} />
}
