// A callback failure should never forward an arbitrary URL or provider error to the UI.
export function GET(){
 return new Response(null,{status:303,headers:{Location:'/?signin=failed#login','Cache-Control':'no-store'}})
}
