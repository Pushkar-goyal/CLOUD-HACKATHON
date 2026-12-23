import type { Metadata } from 'next';import './globals.css';import{Shell}from'@/components/shell';import{Provider}from'@/components/scenario-provider';
export const metadata:Metadata={title:'CloudWise · Cloud Cost & Scaling Advisor',description:'Plan cloud workloads, compare costs and understand scaling.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><Provider><Shell>{children}</Shell></Provider></body></html>}

