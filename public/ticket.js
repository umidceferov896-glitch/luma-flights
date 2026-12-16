import {t} from './ui.js'
export async function ticket(b,{city,L,arrival}){
 if(!b||b.cancelled)return
 await document.fonts.ready
 const objects=['','<< /Type /Catalog /Pages 2 0 R >>',''],pages=[]
 for(const f of b.flights)for(let j=0;j<b.passengers.length;j++){
 const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=850
 const ctx=canvas.getContext('2d')
 const block=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const text=(v,x,y,size=32,color='#132f3d',weight=500,w=1300)=>{ctx.font=weight+' '+size+'px "Segoe UI",sans-serif';ctx.fillStyle=color;ctx.fillText(v,x,y,w)}
 block(0,0,1500,850,'white');block(0,0,1500,155,'#006874')
 text('Luma',74,104,76,'white',700)
 text('DEMO  /  '+L('pdf'),880,95,36,'white',600,550)
 text(f.from+'    →    '+f.to,74,312,108,'#006874',700)
 text(city(f.from).replace(/&#\d+;/g,'')+'   →   '+city(f.to).replace(/&#\d+;/g,''),78,381,38,'#173a48',550,850)
 text(f.date,1030,277,48);text(f.time+'   →   '+arrival(f),1030,361,44)
 block(74,432,1350,2,'#aac2ce')
 const col=(label,val,x,w)=>{text(label,x,524,28,'#476775',500,w);text(val,x,592,42,'#132f3d',650,w)}
 col(L('pass'),b.passengers[j],74,500);col(t('Reys','Flight','Рейс'),f.number,620,210);col(L('seat'),f.seats[j],865,170);col(t('Bron','Booking','Бронь'),b.id,1060,370)
 block(0,686,1500,164,'#ecf6f7')
 text(t('Nümunə e-bilet. Uçuş üçün etibarlı deyil.','Sample e-ticket. Not valid for travel.','Демонстрационный билет. Недействителен для полёта.'),74,783,35,'#006874',600)
 const jpg=atob(canvas.toDataURL('image/jpeg',.95).split(',')[1])
 const i=objects.length,stream='q 750 0 0 425 0 0 cm /Photo Do Q'
 objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 750 425] /Resources << /XObject << /Photo '+(i+1)+' 0 R >> >> /Contents '+(i+2)+' 0 R >>',
 '<< /Type /XObject /Subtype /Image /Width 1500 /Height 850 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n'+jpg+'\nendstream',
 '<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream')
 pages.push(i+' 0 R')
 }
 objects[2]='<< /Type /Pages /Kids ['+pages.join(' ')+'] /Count '+pages.length+' >>'
 let pdf='%PDF-1.4\n%ÿÿÿÿ\n',xref='0000000000 65535 f \n'
 for(let i=1;i<objects.length;i++){xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n'}
 const offset=pdf.length
 pdf+='xref\n0 '+objects.length+'\n'+xref+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF\n'
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'}));a.download='Luma-'+b.id+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
