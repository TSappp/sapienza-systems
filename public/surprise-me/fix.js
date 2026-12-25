// Scores settled by hand, where the pours alone mislead. Key: the drink's name in lower case.
(function (root) {
const FIX = {
  'hoji negroni': { sweet: 4.2, bitter: 6.5, also: ['orangebitter'] }, // comes ready mixed
  'once in an orange moon': { also: ['citrus'] },
};
if (typeof module !== 'undefined') module.exports = FIX; else root.FIX = FIX;
})(typeof window !== 'undefined' ? window : globalThis);
