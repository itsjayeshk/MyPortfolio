"use client";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
export function PageTransition({children}:{children:ReactNode}){
  const pathname=usePathname();
  const reduce=useReducedMotion();
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(".section, .content-section"));
    if (reduce || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -35px 0px" });
    elements.forEach((element) => {
      element.classList.add("reveal-on-scroll");
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [pathname, reduce]);
  return <motion.main id="main-content" tabIndex={-1} key={pathname} initial={reduce?false:{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.22,ease:"easeOut"}}>{children}</motion.main>;
}
