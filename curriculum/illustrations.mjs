// Original 128-unit vector masters. Rasterise before using the admin uploader.
export const artwork = {
  book: [
    "A closed green book with a gold bookmark",
    '<path fill="#fffdf3" d="M25 25H100V106H25Q14 106 14 95V36Q14 25 25 25Z"/><path fill="#16745b" d="M26 14H105V89H26Q14 89 14 101V26Q14 14 26 14Z"/><path d="M31 15V87M26 98H98" fill="none"/><path fill="#ffcc63" d="M70 89H88V115L79 107L70 115Z"/><path fill="#f3f6db" d="M48 32H89V54H48Z"/>',
  ],
  pen: [
    "A blue fountain pen with a gold nib",
    '<g transform="rotate(42 64 64)"><rect x="50" y="6" width="28" height="81" rx="10" fill="#519fce"/><path fill="#ffcc63" d="M51 80H77L79 93L64 122L49 93Z"/><path d="M50 72H78M64 100V118M70 16V40" fill="none"/><circle cx="64" cy="99" r="3" fill="#123d34"/></g>',
  ],
  paper: [
    "A sheet of lined paper with a folded corner",
    '<path fill="#fffdf3" d="M23 12H81L105 36V116H23Z"/><path fill="#a2d8ca" d="M81 12V36H105Z"/><path stroke="#539b90" d="M39 51H87M39 66H87M39 81H87M39 96H65"/>',
  ],
  schoolbag: [
    "A gold schoolbag with a green front pocket",
    '<path fill="none" stroke-width="8" d="M48 30V20Q48 9 64 9Q80 9 80 20V30"/><rect x="21" y="24" width="86" height="92" rx="24" fill="#ffcc63"/><rect x="34" y="69" width="60" height="39" rx="10" fill="#16745b"/><path fill="none" d="M35 83H92M77 84V91M38 52Q64 37 90 52"/><path d="M49 32H79V43H49Z" fill="#fffdf3"/>',
  ],
};
export function svg(body) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 128 128"><rect width="128" height="128" rx="26" fill="#eff7ed"/><g stroke="#123d34" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`,
  );
}
