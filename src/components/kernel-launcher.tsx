"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { KernelChat } from "@/components/kernel-chat";
import { Sparkles, X, ArrowUpRight } from "@/components/icons";
export function KernelLauncher(){
  const [open,setOpen]=useState(false);
  useEffect(()=>{const handler=(event:KeyboardEvent)=>{if(event.shiftKey&&event.key.toLowerCase()==="k"&&!event.ctrlKey&&!event.metaKey){event.preventDefault();setOpen(value=>!value)}if(event.key==="Escape")setOpen(false)};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler)},[]);
  return <><button className="kernel-fab" onClick={()=>setOpen(value=>!value)} aria-label={open?"Close KERNEL assistant":"Open KERNEL assistant"} data-umami-event="KERNEL Launcher">{open?<X size={19}/>:<Sparkles size={19}/>}<span>KERNEL</span></button>{open&&<div className="kernel-popover"><div className="kernel-popover-head"><span className="eyebrow">PERSONAL KNOWLEDGE INTERFACE</span><Link href="/ask" onClick={()=>setOpen(false)}>FULL SCREEN <ArrowUpRight size={13}/></Link></div><KernelChat compact/></div>}</>;
}
