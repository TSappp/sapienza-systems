// Scores settled by hand, where the pours alone mislead. Key: the drink's name in lower case.
(function (root) {
const FIX = {
  caipirinha: { bal: 1.1, sweet: 4.6, sour: 6, strong: 7, also: ['lemonlime'] }, // a whole lime is crushed in the glass, not poured
  caipiroska: { bal: 1.15, sweet: 4.8, sour: 6, strong: 7, shape: 'shaken', also: ['lemonlime'] }, dawa: { bal: 1.25, sweet: 5, sour: 6, strong: 7, shape: 'shaken', also: ['lemonlime'] }, "ti' punch": { bal: .7, sweet: 2.5, sour: 5, strong: 9, shape: 'shaken', also: ['lemonlime'] },
  'fuzzy navel': { shape: 'shaken' }, szarlotka: { shape: 'shaken' }, 'lychee martini': { shape: 'shaken' }, transfusion: { also: ['berry'] },
  'whiskey smash': { bal: 1.15, sweet: 4.8, sour: 5, strong: 7, also: ['lemonlime'] }, // four lemon slices are crushed in the shaker
  // Built on carton juice, which a bar pours sweet, and drunk long rather than slow.
  'vodka cranberry': { sweet: 4.4, sour: 4.6 }, 'bay breeze': { sweet: 5, sour: 4.6 }, madras: { sweet: 4.6, sour: 4.8 }, 'sea breeze': { sweet: 3.4, sour: 5.4 }, screwdriver: { sweet: 4.6, shape: 'shaken' }, 'harvey wallbanger': { shape: 'shaken' }, garibaldi: { shape: 'shaken' }, 'arnold palmer': { sweet: 5, sour: 4 },
  'hoji negroni': { sweet: 4.2, bitter: 6.5, also: ['orangebitter'] }, // comes ready mixed
  'tequila sunrise': { shape: 'shaken' }, 'irish coffee': { bitter: 2 }, 'bloody caesar': { sweet: 3, sour: 4.5 }, 'bahama mama': { drop: ['coffee'] }, // coffee liqueur is there for color more than taste
  'once in an orange moon': { also: ['citrus'] },
};
if (typeof module !== 'undefined') module.exports = FIX; else root.FIX = FIX;
})(typeof window !== 'undefined' ? window : globalThis);
