'use client';import{Printer}from'lucide-react';export function PrintReport(){return <button className="btn btn-primary print-hide" onClick={()=>window.print()}><Printer size={15}/> Export PDF</button>}

