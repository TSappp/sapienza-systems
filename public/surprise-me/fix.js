// Scores settled by hand, where the pours alone mislead. Key: the drink's name in lower case.
(function (root) {
const FIX = {
  caipirinha: { sweet: 4.6, sour: 6, strong: 7, also: ['lemonlime'] }, // a whole lime is crushed in the glass, not poured
  // Built on carton juice, which a bar pours sweet, and drunk long rather than slow.
  'vodka cranberry': { sweet: 4.4, sour: 4.6 }, 'bay breeze': { sweet: 5, sour: 4.6 }, madras: { sweet: 4.6, sour: 4.8 }, 'sea breeze': { sweet: 3.4, sour: 5.4 }, screwdriver: { sweet: 4.6, shape: 'shaken' }, 'harvey wallbanger': { shape: 'shaken' }, garibaldi: { shape: 'shaken' }, 'arnold palmer': { sweet: 5, sour: 4 },
  'hoji negroni': { sweet: 4.2, bitter: 6.5, also: ['orangebitter'] }, // comes ready mixed
  'once in an orange moon': { also: ['citrus'] },
};
if (typeof module !== 'undefined') module.exports = FIX; else root.FIX = FIX;
})(typeof window !== 'undefined' ? window : globalThis);
