'use client'
import {useEffect} from 'react'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
export default function InteractiveHome({initial}:{initial:string}){
 useEffect(()=>{
 gsap.registerPlugin(ScrollTrigger)
 Object.assign(window,{gsap,ScrollTrigger})
 if(!document.querySelector('script[data-luma]')){
 const script=document.createElement('script');script.type='module';script.src='/main.js';script.dataset.luma='1';document.body.append(script)
 }
 },[])
 return <div id="app" dangerouslySetInnerHTML={{__html:initial}} />
}
