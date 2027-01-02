/**
 * The land of the world, on a grid of 144 by 55 cells with 2.5 degrees each, from 80 degrees north to 57.5 south. One bit
 * for each cell, row by row. Made from the shapes of Natural Earth, which are in the public domain.
 */
const LAND =
  'AAAAAD/P//8AB0AAAAAAAAAAAAAAYJ8P//8AAAAAgAH4AAAAAAADgCwAP/8AAAAGAH/4AAAAAAAAfG/gP/4AAAAEG///9/gAA///1jJ4H/gAAf4A+///////4/////w+H8BAB/3/////////A/////AcHgCAD3/////////+A////8BgDgAAPn////////74AMB//+B+AAAAPj///////4CAAAAf//h/AAACFP///////gOAAAAP//7/gAAPH////////wMAAAAH////gAAD/////////wAAAAAD///84AAB/////////wAAAAAD///+AAAB//X3/////gAAAAAD///wAAAB6+Dv/////MAAAAAD///gAAAPhub3////8IAAAAAB///AAAAPAJ/3///+IIAAAAAB///AAAAA8Af/////EwAAAAAAf/+AAAAH8AP/////BAAAAAAAf/4AAAAP/uv/////gAAAAAAAH8EAAAAP///v////gAAAAAAAD4EAAAA///3x////AAAAAAAAB4AAAAA///3+H//+gAAAAAAAA4gAAAB///7/D+fgAAAAAAAAA9gQAAA///7+B8PAAAAAAAAAAHgAAAB///94B4HggAAAAAAAAA4AAAB////gAwHwAAAAAAAAAAI4AAA///+QAwFgAAAAAAAAAAF/AAAf///wAAAAIAAAAAAAAAB/gAAPv//wAACAAAAAAAAAAAB/8AAAD//gAAGGAAAAAAAAAAD/8AAAD//AAACOAAAAAAAAAAD//AAAD/+AAADOgAAAAAAAAAD//4AAD/8AAABAh8AAAAAAAAD//8AAB/8AAAAAAeAAAAAAAAD//8AAB/8AAAAAAIAAAAAAAAB//4AAB/8AAAAAAAAAAAAAAAB//wAAB/8QAAAADEAAAAAAAAAf/wAAB/8wAAAAfkAAAAAAAAAP/wAAB/wwAAAAf+AAAAAAAAAP/wAAB/xgAAAD//AAAAAAAAAP/AAAA/xgAAAH//gAAAAAAAAP+AAAA/gAAAAD//gAAAAAAAAf8AAAAfgAAAAD//gAAAAAAAAf8AAAAfAAAAAD//gAAAAAAAAf4AAAAcAAAAADg/gAAAAAAAAfgAAAAAAAAAAAAPAAAAAAAAAfAAAAAAAAAAAAAAACAAAAAAA8AAAAAAAAAAAAACAAAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAA4AAAAAAAAAAAAAAAQAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'

export const COLUMNS = 144
export const ROWS = 55
const STEP = 2.5
const NORTH = 80

/** The cell in which a place lies. */
export function cellOf(lat: number, lon: number): [column: number, row: number] {
  const inside = (n: number, most: number) => Math.max(0, Math.min(most - 1, Math.floor(n)))
  return [inside((lon + 180) / STEP, COLUMNS), inside((NORTH - lat) / STEP, ROWS)]
}

/** Every cell of land as a small square, in one path. */
export function landPath(size = 0.62): string {
  const bytes = atob(LAND)
  let path = ''
  for (let i = 0; i < COLUMNS * ROWS; i++) {
    if (!(bytes.charCodeAt(i >> 3) & (128 >> (i & 7)))) continue
    path += `M${(i % COLUMNS) + 0.19} ${Math.floor(i / COLUMNS) + 0.19}h${size}v${size}h-${size}z`
  }
  return path
}
