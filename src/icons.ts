const shapes:Record<string,string>={
 layers:'M12 2 1 7l11 5 11-5zM1 12l11 5 11-5M1 17l11 5 11-5',
 tune:'M2 5h5m4 0h11M2 12h12m4 0h4M2 19h3m4 0h13M7 3h4v4H7zM14 10h4v4h-4zM5 17h4v4H5z',
 user:'M12 3c-5 0-4 9 0 9s5-9 0-9M8 12l-5 2-1 7m14-9 5 2 1 7M6 21v-4m12 4v-4',
 cube:'M12 1 2 7v11l10 5 10-5V7zM2 7l10 5.6L22 7M12 12.6V23',
 bone:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0m16 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 6 5 18m8-12 6 12M8 12h8M7 14l5-4 5 4',
 pulse:'M2 3v18h20M5 13l4-5 4 5 3-3h6M10 8a1 1 0 1 0-2 0 1 1 0 1 0 2 0M14 13a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
 down:'M6 9l6 6 6-6', close:'m5 5 14 14M5 19 19 5',
 reset:'M21 10a9.3 9.3 0 1 0-2 8M21 4v6h-6',
 repeat:'m16 2 4 4-4 4M20 6H7a5 5 0 0 0-5 5v1M8 22l-4-4 4-4m-4 4h13a5 5 0 0 0 5-5v-1',
 help:'M23 12a11 11 0 1 1-22 0 11 11 0 0 1 22 0M9 9a3 3 0 1 1 5.3 2L12 13v1m0 3v.5',
 full:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5',
 exit:'M8 3v5H3m18 0h-5V3m0 18v-5h5M3 16h5v5',
 fit:'M9 3H4v5m11-5h5v5M4 16v5h5m11-5v5h-5',
 camera:'M1.5 7.5h5l2-3.5h7l2 3.5h5V21h-21zM16.4 14a4.4 4.4 0 1 1-8.8 0 4.4 4.4 0 1 1 8.8 0',
 minus:'M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0M7 12h10',
 plus:'M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0M7 12h10M12 7v10',
 export:'M12 16V2M7 7l5-5 5 5M3 11v10h18V11',
 prev:'M3 3h3v18H3zM21 3 7 12l14 9z',next:'M21 3h-3v18h3zM3 3l14 9-14 9z',
 pause:'M5 3h5v18H5zM14 3h5v18h-5z',play:'M6 2 21 12 6 22Z'
}
export function icon(key:string){
 const fill=['next','prev','pause','play'].includes(key)
 return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" '+(fill?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="1.65"')+'><path d="'+shapes[key]+'"/></svg>'
}