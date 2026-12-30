// Drinks from outside the bar's own lists: published classics, modern classics and competition winners.
// Every recipe comes from the source named on its line. Metric recipes use 30 ml to the ounce, rounded to the nearest quarter ounce.
// name | glass | ice | method | garnish | source | pours
(function (root) {
const SRC = {
  std: ['std', ''], // our own house recipes (HOUSE below) for drinks nobody owns, checked with src/balance.js
  iba: ['IBA official list', 'https://iba-world.com/cocktails/all-cocktails/'], gus: ["Old Gus' Roadmug Recipes", 'https://callmepartario.github.io/og-rr/'],
  void: ['Voidstar cocktails', 'https://voidstar.com/cocktails'],
  kos: ['Kevin Kos', 'https://www.kevinkos.com/post/ten-modern-classic-cocktails'],
};
// A source with its own page: "liquor:gin-and-tonic" opens that recipe.
const PAGE = { sb: ["Straub's Manual of Mixed Drinks, 1913", 'https://archive.org/details/corrected-ocr-1913-'], en: ['Recipes for Mixed Drinks by Hugo Ensslin, 1917', 'https://archive.org/details/corrected-ocr-1917-'], ar: ['The Savoy Cocktail Book, 1930', 'https://archive.org/details/'], az: ['Haus Alpenz', 'https://alpenz.com/'], lc: ["Laird's", 'https://www.lairdandcompany.com/'], sg: ['St-Germain', 'https://www.stgermainliqueur.com/'], ir: ['Drinks Ireland', 'https://www.ibec.ie/'], ac: ['enRoute', 'https://enroute.aircanada.com/'], mr: ['Mr Black', 'https://www.mrblack.co/'], op: ['', ''], ba: ["Bar Assistant open recipes", 'https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/'], wa: ["Whisky Advocate", 'https://whiskyadvocate.com/'], ch: ["Chowhound", 'https://www.chowhound.com/'], sv: ["Saveur", 'https://www.saveur.com/'], ly: ["Lyre's", 'https://lyres.com/products/'], su: ["Sunset", 'https://sunset.com/'], gm: ["Good Morning America", 'https://www.goodmorningamerica.com/'], dm: ["Dan Murphy's", 'https://www.danmurphys.com.au/'], fr: ["Food Republic", 'https://www.foodrepublic.com/'], tw: ["Twist Travel", 'https://twisttravelmag.com/'], sl: ["Sur La Table", 'https://www.surlatable.com/'], er: ["Edible Rhody", 'https://ediblerhody.ediblecommunities.com/'], bv: ["BevMo", 'https://bevmo.com/'], mm: ["Make Me a Cocktail", 'https://makemeacocktail.com/'], mx: ["The Mixer", 'https://www.themixer.com/'], yh: ["Yahoo Food", 'https://www.yahoo.com/'], dg: ["Difford's Guide", 'https://www.diffordsguide.com/'], to: ['Time Out', 'https://www.timeout.com/'], kp: ['Kanpai Navi', 'https://kanpai-navi.com/'], mj: ["Men's Journal", 'https://www.mensjournal.com/'], oc: ['Occasional Cocktails', 'https://occasionalcocktails.com/'], qb: ['Queen Bee Mixology', 'https://www.queenbeemixology.com/'], bs: ['Barsol Pisco', 'https://www.barsolpisco.com/'], pt: ['Patrón', 'https://www.patrontequila.com/'], cp: ['Copal', 'https://drinkcopal.com/'], mb: ['My Bartender', 'https://mybartender.com/'], bm: ['Bar Magazine', 'https://barmagazine.co.uk/'], ab: ['Australian Bartender', 'https://australianbartender.com.au/'], liquor: ['Liquor.com', 'https://www.liquor.com/recipes/'], liq2: ['Liquor.com', 'https://www.liquor.com/'], spruce: ['The Spruce Eats', 'https://www.thespruceeats.com/'], iba: ['IBA official list', 'https://iba-world.com/iba-cocktail/'], aod: ['Art of Drink', 'https://www.artofdrink.com/recipe/'], patron: ['Patrón', 'https://www.patrontequila.com/cocktails/patron-silver/'], recipes: ['Allrecipes', 'https://www.allrecipes.com/recipe/'], mess: ['A Beautiful Mess', 'https://abeautifulmess.com/'] };
const HOW = { s: 'Shake and strain', d: 'Shake and double strain', t: 'Stir and strain', m: 'Muddle, shake and double strain', b: 'Build in the glass', z: 'Blend with ice' }, ICE = { n: 'None', c: 'Cubes', r: 'Big rock', x: 'Crushed' };
const LIST = `
Gin and Tonic|Collins|c|b|Lime wheel|std|2 oz Gin; top Tonic Water
Vodka Soda|Collins|c|b|Lemon wedge|std|2 oz Vodka; top Soda Water
Salty Dog|Rocks|c|b|Grapefruit slice|std|2 oz Gin; top Grapefruit Juice; rim Salt
Whiskey Highball|Collins|r|b||sb:straub-manual-of-mixed-drinks|2 oz Bourbon; top Soda Water|Printed as the Bourbon High Ball
Kentucky Mule|Mug|c|b|Mint sprig|std|2 oz Bourbon; 0.5 oz Lime Juice; top Ginger Beer
Mexican Mule|Mug|c|b|Lime wedge|std|2 oz Blanco Tequila; 0.5 oz Lime Juice; top Ginger Beer
Tequila Soda|Collins|c|b|Lime wheel|std|2 oz Blanco Tequila; top Soda Water
Ranch Water|Collins|c|b|Lime wedge|std|2 oz Blanco Tequila; 0.75 oz Lime Juice; top Soda Water
White Russian|Rocks|c|b||std|2 oz Vodka; 1 oz Coffee Liqueur; 1 oz Heavy Cream
Dirty Martini|Martini|n|t|Olive|std|2.5 oz Gin; 0.5 oz Dry Vermouth; 0.5 oz Olive Brine
Vodka Martini|Martini|n|t|Lemon twist|std|2.5 oz Vodka; 0.5 oz Dry Vermouth
Caipirinha|Rocks|x|b||iba:caipirinha|2 oz Cachaça; add Lime Wedges, 8; 4 barspoons Sugar
Long Island Iced Tea|Collins|c|b|Lemon slice|iba:long-island-iced-tea|0.5 oz Vodka; 0.5 oz Tequila; 0.5 oz White Rum; 0.5 oz Gin; 0.5 oz Cointreau; 0.75 oz Lemon Juice; 1 oz Simple Syrup; top Cola
Sex on the Beach|Collins|c|b|Orange slice|iba:sex-on-the-beach|1.25 oz Vodka; 0.75 oz Peach Schnapps; 1.25 oz Orange Juice; 1.25 oz Cranberry Juice
Bay Breeze|Collins|c|b|Lime wheel|std|2 oz Vodka; 3 oz Cranberry Juice; 1 oz Pineapple Juice
Harvey Wallbanger|Collins|c|b|Orange twist|ba:harvey-wallbanger|1.5 oz Vodka; 0.5 oz Galliano; 3 oz Orange Juice
Kir Royale|Flute|n|b||iba:kir|0.25 oz Crème de Cassis; 3 oz Champagne
Roy Rogers (zero proof)|Collins|c|b|Cherry|std|0.5 oz Grenadine; top Cola
Alexander|Coupe|n|s|Nutmeg|iba|1 oz Cognac; 1 oz Crème de Cacao; 1 oz Heavy Cream
Americano|Rocks|c|b|Orange slice|iba|1 oz Campari; 1 oz Sweet Vermouth; top Soda Water
Angel Face|Coupe|n|s||iba|1 oz Gin; 1 oz Apricot Liqueur; 1 oz Apple Brandy
Bellini|Flute|n|b||iba|1.75 oz Peach Purée; 3.25 oz Prosecco
Between the Sheets|Coupe|n|s||iba|1 oz White Rum; 1 oz Cognac; 1 oz Triple Sec; 0.75 oz Lemon Juice
Black Russian|Rocks|c|t||iba|1.75 oz Vodka; 0.75 oz Coffee Liqueur
Bloody Mary|Collins|c|t|Lemon wedge|std|2 oz Vodka; 4 oz Tomato Juice; 0.5 oz Lemon Juice; 3 dashes Worcestershire; 3 dashes Hot Sauce
Brandy Crusta|Coupe|n|t|Lemon twist|iba|1.75 oz Cognac; 0.25 oz Maraschino Liqueur; 1 barspoon Dry Curaçao; 0.5 oz Lemon Juice; 1 barspoon Simple Syrup; 2 dashes Angostura Bitters; rim Sugar
Cardinale|Martini|n|t|Lemon twist|iba|1.25 oz Gin; 0.75 oz Dry Vermouth; 0.25 oz Campari
Champagne Cocktail|Flute|n|b|Orange twist|iba|3 oz Champagne; 0.25 oz Cognac; 2 dashes Angostura Bitters; 1 barspoon Sugar
Chartreuse Swizzle|Collins|x|b|Mint, Pineapple|iba|1.5 oz Green Chartreuse; 1 oz Pineapple Juice; 0.75 oz Lime Juice; 0.5 oz Falernum
Clover Club|Coupe|n|d|Raspberries|std|1.5 oz Gin; 0.5 oz Dry Vermouth; 0.5 oz Lemon Juice; 0.5 oz Raspberry Syrup; add Egg White
Corpse Reviver No. 2|Coupe|n|s|Orange twist|iba|1 oz Gin; 1 oz Cointreau; 1 oz Lillet Blanc; 1 oz Lemon Juice; 1 dash Absinthe
Cuba Libre|Collins|c|b|Lime wedge|iba|1.75 oz White Rum; 4 oz Cola; 0.25 oz Lime Juice
Don's Special Daiquiri|Coupe|x|s||iba|1 oz Aged Rum; 0.5 oz White Rum; 0.5 oz Passion Fruit Syrup; 0.5 oz Lime Juice; 0.5 oz Honey Syrup
French Connection|Rocks|c|b||iba|1.25 oz Cognac; 1.25 oz Amaretto
French Martini|Martini|n|s|Lemon twist|std|1.5 oz Vodka; 0.5 oz Raspberry Liqueur; 2 oz Pineapple Juice
Garibaldi|Collins|c|b|Orange wedge|iba|1.5 oz Campari; 4 oz Orange Juice
Gin Basil Smash|Rocks|c|m|Basil|iba|2 oz Gin; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; 10 leaves Basil
Grasshopper|Coupe|n|s|Mint|iba|0.75 oz Crème de Cacao; 0.75 oz Crème de Menthe; 0.75 oz Heavy Cream
Hanky Panky|Coupe|n|t|Orange twist|iba|1.5 oz Gin; 1.5 oz Sweet Vermouth; 0.25 oz Fernet-Branca
Hemingway Special|Coupe|n|s|Lime wheel|std|2 oz White Rum; 0.75 oz Lime Juice; 0.5 oz Grapefruit Juice; 0.5 oz Maraschino Liqueur
Horse's Neck|Collins|c|b|Lemon twist|iba|1.25 oz Cognac; 4 oz Ginger Ale; 1 dash Angostura Bitters
Illegal|Rocks|c|s||iba|1 oz Mezcal; 0.5 oz White Rum; 0.5 oz Falernum; 1 barspoon Maraschino Liqueur; 0.75 oz Lime Juice; 0.5 oz Simple Syrup; add Egg White
Irish Coffee|Mug|n|b||iba|1.75 oz Irish Whiskey; 4 oz Coffee; 1.75 oz Heavy Cream; 1 barspoon Sugar
Jungle Bird|Rocks|c|s|Pineapple|iba|1.5 oz Cruzan Black Strap Rum; 0.75 oz Campari; 1.5 oz Pineapple Juice; 0.5 oz Lime Juice; 0.5 oz Demerara Syrup
Kir|Wine|n|b||iba|3 oz White Wine; 0.25 oz Crème de Cassis
Martinez|Coupe|n|t|Lemon twist|iba|1.5 oz Gin; 1.5 oz Sweet Vermouth; 1 barspoon Maraschino Liqueur; 2 dashes Orange Bitters
Mary Pickford|Coupe|n|s||iba|1.5 oz White Rum; 1.5 oz Pineapple Juice; 0.25 oz Maraschino Liqueur; 1 barspoon Grenadine
Mimosa|Flute|n|b|Orange twist|iba|2.5 oz Orange Juice; 2.5 oz Prosecco
Mint Julep|Rocks|x|b|Mint|iba|2 oz Bourbon; 1 barspoon Sugar; 8 leaves Mint
Naked and Famous|Coupe|n|s||iba|0.75 oz Mezcal; 0.75 oz Yellow Chartreuse; 0.75 oz Aperol; 0.75 oz Lime Juice
New York Sour|Rocks|c|s|Lemon twist|iba|2 oz Bourbon; 0.75 oz Simple Syrup; 1 oz Lemon Juice; 0.5 oz Red Wine; add Egg White
Old Cuban|Coupe|n|m|Mint|iba:old-cuban|1.5 oz Aged Rum; 0.75 oz Lime Juice; 1 oz Simple Syrup; 6 leaves Mint; 2 dashes Angostura Bitters; 2 oz Champagne
Paradise|Coupe|n|s||iba|1 oz Gin; 0.75 oz Apricot Liqueur; 0.5 oz Orange Juice
Penicillin|Rocks|r|m|Candied ginger|iba:penicillin|2 oz Scotch; 0.75 oz Lemon Juice; 0.75 oz Honey Syrup; 0.25 oz Islay Scotch; 3 slices Ginger
Pisco Punch|Wine|c|d||iba|2 oz Pisco; 0.75 oz Pineapple Juice; 0.5 oz Simple Syrup; 0.5 oz Lemon Juice; 1 oz White Wine; add Clove
Pisco Sour|Coupe|n|s||iba|2 oz Pisco; 1 oz Lemon Juice; 0.75 oz Simple Syrup; add Egg White
Porn Star Martini|Coupe|n|d|Passion fruit|std|1.5 oz Vanilla Vodka; 0.5 oz Passion Fruit Liqueur; 1 oz Passion Fruit Purée; 0.5 oz Lime Juice; 0.5 oz Vanilla Syrup; 2 oz Champagne
Porto Flip|Coupe|n|s|Nutmeg|iba|0.5 oz Cognac; 1.5 oz Tawny Port; add Egg Yolk
Rabo de Galo|Rocks|c|b|Orange twist|iba|2 oz Cachaça; 0.75 oz Sweet Vermouth; 0.5 oz Cynar
Remember the Maine|Coupe|n|t|Lemon twist|iba|2 oz Rye; 0.75 oz Sweet Vermouth; 0.5 oz Cherry Liqueur; rinse Absinthe
Russian Spring Punch|Collins|c|s|Blackberries|iba|0.75 oz Vodka; 0.75 oz Lemon Juice; 0.5 oz Crème de Cassis; 0.25 oz Simple Syrup; top Sparkling Wine
Rusty Nail|Rocks|r|b|Lemon twist|iba|1.5 oz Scotch; 0.75 oz Drambuie
Sea Breeze|Collins|c|b|Orange twist|std|1.5 oz Vodka; 3 oz Cranberry Juice; 1.5 oz Grapefruit Juice
Singapore Sling|Collins|c|s|Pineapple, Cherry|iba|1 oz Gin; 0.5 oz Cherry Liqueur; 0.25 oz Cointreau; 0.25 oz Benedictine; 4 oz Pineapple Juice; 0.5 oz Lime Juice; 0.25 oz Grenadine; 1 dash Angostura Bitters
South Side|Coupe|n|d|Mint|std|2 oz Gin; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 6 leaves Mint
Spicy Fifty|Coupe|n|d||iba|1.75 oz Vanilla Vodka; 0.5 oz Elderflower Cordial; 0.5 oz Lime Juice; 0.25 oz Honey Syrup; 2 slices Red Chili
Stinger|Martini|n|t|Mint|iba|1.75 oz Cognac; 0.75 oz Crème de Menthe
Suffering Bastard|Collins|c|s|Mint|iba|1 oz Cognac; 1 oz Gin; 0.5 oz Lime Juice; 2 dashes Angostura Bitters; top Ginger Beer
Tequila Sunrise|Collins|c|b|Orange slice|iba|1.5 oz Tequila; 3 oz Orange Juice; 0.5 oz Grenadine
Tipperary|Martini|n|t|Orange slice|iba|1.75 oz Irish Whiskey; 0.75 oz Sweet Vermouth; 0.5 oz Green Chartreuse; 2 dashes Angostura Bitters
Trinidad Sour|Coupe|n|s||iba|1.5 oz Angostura Bitters; 1 oz Orgeat; 0.75 oz Lemon Juice; 0.5 oz Rye
Vesper|Martini|n|s|Lemon twist|iba|1.5 oz Gin; 0.5 oz Vodka; 0.25 oz Lillet Blanc
Vieux Carré|Rocks|r|t|Orange twist|iba|1 oz Rye; 1 oz Cognac; 1 oz Sweet Vermouth; 1 barspoon Benedictine; 2 dashes Peychaud's Bitters
White Lady|Coupe|n|s||std|2 oz Gin; 0.75 oz Triple Sec; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup
Gold Rush|Rocks|r|d|Orange twist|gus|2 oz Bourbon; 0.75 oz Lemon Juice; 0.75 oz Honey Syrup
Kingston Negroni|Rocks|r|t|Orange twist|void|0.75 oz Jamaican Rum; 0.75 oz Campari; 0.75 oz Sweet Vermouth
Oaxaca Old Fashioned|Rocks|r|t|Orange twist|kos|1.5 oz Reposado Tequila; 0.5 oz Mezcal; 2 barspoons Agave Syrup; 2 dashes Angostura Bitters; 2 drops Saline
Whiskey Smash|Rocks|c|m|Mint, Lemon wheel|std|2 oz Bourbon; 0.75 oz Simple Syrup; 4 slices Lemon Wheels; 6 leaves Mint
Black Manhattan|Coupe|n|t|Cherry|gus|2 oz Rye; 1 oz Averna; 2 dashes Angostura Bitters; 2 dashes Orange Bitters
Bobby Burns|Coupe|n|t|Lemon twist|gus|2 oz Scotch; 1 oz Sweet Vermouth; 0.5 oz Drambuie
Godfather|Rocks|r|t|Lemon twist|gus|2 oz Scotch; 0.25 oz Amaretto
Night Tripper|Rocks|r|t|Orange twist|gus|1.75 oz Bourbon; 0.75 oz Averna; 0.5 oz Strega; 2 dashes Peychaud's Bitters
Re-Animator|Rocks|r|t|Lemon twist|gus|1.5 oz Rye; 1.5 oz Amaro Nonino
Rob Roy|Coupe|n|t|Cherry|gus|2 oz Scotch; 1 oz Sweet Vermouth; 2 dashes Angostura Bitters
Sentimental Gentleman|Rocks|r|t|Lemon twist|gus|2 oz Scotch; 0.5 oz Benedictine; 0.5 oz Walnut Liqueur
Toronto|Rocks|r|t|Orange twist|gus|2 oz Rye; 0.5 oz Fernet-Branca; 0.25 oz Maple Syrup; 2 dashes Angostura Bitters
Bijou|Coupe|n|t|Cherry|std|1.5 oz Gin; 1 oz Sweet Vermouth; 0.75 oz Green Chartreuse; 1 dash Orange Bitters
Deep Blue Sea|Coupe|n|t|Lemon twist|gus|2 oz Gin; 0.75 oz Bianco Vermouth; 0.25 oz Crème de Violette; 1 dash Orange Bitters
Misty Roses|Coupe|n|t|Lemon twist|gus|2 oz Mezcal; 1 oz Dry Vermouth; 2 dashes Peychaud's Bitters; rinse Absinthe; add Salt
El Presidente|Coupe|n|t|Orange twist|gus|1.5 oz White Rum; 0.75 oz Bianco Vermouth; 0.25 oz Dry Curaçao; 1 barspoon Grenadine
Averna Sour|Rocks|c|s||gus|1.5 oz Averna; 0.75 oz Bourbon; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup; 0.5 oz Egg White
Japanese Cocktail|Coupe|n|s||gus|1.5 oz Cognac; 0.75 oz Orgeat; 0.75 oz Lemon Juice; 2 dashes Peychaud's Bitters
Kentucky Maid|Rocks|c|s|Cucumber slice|gus|2 oz Bourbon; 0.5 oz Elderflower Liqueur; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup
Oaxacanite|Coupe|n|s||gus|1 oz Mezcal; 1 oz Tequila; 0.75 oz Honey Syrup; 0.75 oz Lime Juice; 2 dashes Angostura Bitters
Scofflaw|Coupe|n|s||gus|1.5 oz Rye; 1 oz Dry Vermouth; 0.5 oz Lemon Juice; 0.25 oz Grenadine; 2 dashes Orange Bitters
See No Evil|Rocks|c|s||gus|1.5 oz Mezcal; 0.75 oz Orgeat; 0.75 oz Lime Juice; 3 dashes Hot Sauce
Clara Bow|Coupe|n|m||gus|1.5 oz Bourbon; 0.75 oz Lemon Juice; 0.5 oz Grenadine; 0.5 oz Elderflower Liqueur; 6 leaves Mint
Haystack|Rocks|c|s|Lemon twist|gus|1 oz Bourbon; 0.75 oz Suze; 0.75 oz Apricot Liqueur; 0.5 oz Lemon Juice
Brandy Alexander|Coupe|n|s|Nutmeg|gus|2 oz Cognac; 1 oz Crème de Cacao; 1 oz Heavy Cream
White Negroni|Rocks|r|t|Lemon twist|std|1.5 oz Gin; 1 oz Lillet Blanc; 0.5 oz Suze
Brooklyn|Coupe|n|t|Lemon twist, Cherry|gus|2 oz Rye; 1 oz Dry Vermouth; 1 barspoon Maraschino Liqueur; 1 barspoon Amer Picon
Boyfriend to the Couple|Rocks|r|t|Lemon twist|gus|2 oz Bourbon; 0.5 oz Averna; 4 dashes Angostura Bitters; 1 dash Orange Bitters
King Cohen|Rocks|r|t|Lime wedge|gus|2 oz Scotch; 1 barspoon Fernet-Branca; 0.5 barspoon Simple Syrup
Old '97|Rocks|r|t|Cherry|gus|1.5 oz Bourbon; 0.75 oz Simple Syrup; 0.75 oz Maraschino Liqueur; 2 dashes Angostura Bitters
Midnight Stinger|Rocks|x|s|Mint|gus|1 oz Bourbon; 1 oz Fernet-Branca; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup
Queen's Park Hotel Super Cocktail|Coupe|n|s||gus|1.5 oz Aged Rum; 0.5 oz Sweet Vermouth; 0.5 oz Grenadine; 0.5 oz Lime Juice; 2 dashes Angostura Bitters
Whiskey Daisy|Coupe|n|s||gus|1 oz Bourbon; 1 oz Rye; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup; 0.5 oz Orgeat
Kentucky Flyer|Coupe|n|s|Mint, Cherry|gus|2 oz Rye; 0.75 oz Maraschino Liqueur; 0.5 oz Lemon Juice
Nedry|Coupe|n|s||gus|1.5 oz Scotch; 0.75 oz Amaretto; 0.5 oz Lemon Juice; 0.25 oz Lime Juice
Satan's Whiskers|Coupe|n|s|Orange twist|gus|0.75 oz Gin; 0.75 oz Dry Vermouth; 0.75 oz Sweet Vermouth; 0.5 oz Grand Marnier; 0.5 oz Orange Juice; 1 dash Orange Bitters
Margarita de Pomelo|Rocks|c|s|Candied ginger, Lime wheel|gus|2 oz Reposado Tequila; 0.75 oz Triple Sec; 0.75 oz Lime Juice; 0.75 oz Grapefruit Juice; 0.25 oz Ginger Syrup
Cheerwine|Rocks|c|b|Cherry|gus|1.5 oz Aged Rum; 1 oz Amaretto; 4 oz Cola; 0.25 oz Grenadine
Carroll Gardens|Coupe|n|t|Lemon twist|void|2 oz Rye; 0.5 oz Amaro Nardini; 0.5 oz Sweet Vermouth; 0.5 barspoon Maraschino Liqueur
Red Hook|Coupe|n|t|Cherry|void|2 oz Rye; 0.5 oz Punt e Mes; 0.5 oz Maraschino Liqueur
Greenpoint|Coupe|n|t|Lemon twist|void|2 oz Rye; 0.5 oz Yellow Chartreuse; 0.5 oz Sweet Vermouth; 1 dash Orange Bitters; 1 dash Angostura Bitters
Sicilian Boulevardier|Rocks|r|t|Cherry, Orange slice|void|1.75 oz Bourbon; 0.75 oz Averna; 0.75 oz Campari
The Slope|Coupe|n|t|Cherry|void|2 oz Rye; 0.75 oz Sweet Vermouth; 0.25 oz Apricot Liqueur; 1 dash Angostura Bitters
Newark|Coupe|n|t||void|1.75 oz Applejack; 0.75 oz Sweet Vermouth; 0.25 oz Fernet-Branca; 0.25 oz Maraschino Liqueur
Diamondback|Coupe|n|t|Cherry|void|1.75 oz Rye; 0.75 oz Applejack; 0.75 oz Green Chartreuse
Bushwick|Coupe|n|t||void|2 oz Rye; 0.5 oz Sweet Vermouth; 0.25 oz Maraschino Liqueur; 0.25 oz Amer Picon
Bensonhurst|Coupe|n|t||void|2 oz Rye; 0.75 oz Dry Vermouth; 1 barspoon Maraschino Liqueur; 0.5 barspoon Cynar
Widow's Kiss|Coupe|n|t|Cherry|void|2 oz Applejack; 0.5 oz Benedictine; 0.5 oz Green Chartreuse; 1 dash Angostura Bitters
Bronx|Coupe|n|s||en:ensslin-recipes-for-mixed-drinks|1.5 oz Gin; 0.75 oz Dry Vermouth; 0.75 oz Sweet Vermouth; 0.5 oz Orange Juice
Blood and Sand|Coupe|n|s|Orange twist|void|0.75 oz Scotch; 0.75 oz Orange Juice; 0.75 oz Sweet Vermouth; 0.75 oz Cherry Liqueur; 1 dash Lemon Juice
Coffee House|Rocks|r|t||void|1.75 oz Rye; 0.5 oz Coffee Liqueur; 1 dash Orange Bitters
Black Watch|Rocks|r|t|Lemon twist|void|1.75 oz Scotch; 0.75 oz Coffee Liqueur
Mexican Monk|Coupe|n|t||void|2 oz Reposado Tequila; 0.25 oz Coffee Liqueur; 0.25 oz Benedictine; 0.5 oz Amontillado Sherry
Banana Boulevardier|Rocks|r|t|Cherry|void|1 oz Bourbon; 1 oz Sweet Vermouth; 0.5 oz Campari; 0.5 oz Banana Liqueur
Lost Lake|Rocks|x|s||void|2 oz Jamaican Rum; 0.25 oz Maraschino Liqueur; 0.25 oz Campari; 0.5 oz Lime Juice; 0.5 oz Passion Fruit Syrup; 0.5 oz Pineapple Juice
Saint Negroni|Rocks|r|t||void|0.75 oz Gin; 0.75 oz Campari; 0.75 oz Sweet Vermouth; 0.75 oz Elderflower Liqueur; 0.75 oz Soda Water
High Society Rose|Coupe|n|s|Lemon twist|void|2 oz Gin; 1 oz Campari; 0.75 oz Lemon Juice; 0.5 oz Elderflower Liqueur; 0.5 oz Crème de Violette; 0.5 oz Dry Curaçao
Casino|Rocks|c|s|Lemon twist and a cherry|iba:casino/|1.25 oz Gin; 0.25 oz Maraschino Liqueur; 0.25 oz Lemon Juice; 2 dashes Orange Bitters
Tuxedo|Coupe|n|t|Lemon twist and a cherry|iba:tuxedo/|1 oz Gin; 1 oz Dry Vermouth; 0.5 barspoon Maraschino Liqueur; 0.25 barspoon Absinthe; 3 dashes Orange Bitters
`;
// Our house recipes for drinks nobody owns: measures are ours, set after comparing published versions and working out strength, sugar and acid after dilution (node src/balance.js).
const HOUSE = `
Vodka Cranberry|Collins|c|b|Lime wedge|std|2 oz Vodka; 0.25 oz Lime Juice; top Cranberry Juice
Greyhound|Rocks|c|b|Grapefruit slice|std|2 oz Vodka; top Grapefruit Juice
Screwdriver|Collins|c|b|Orange slice|std|2 oz Vodka; top Orange Juice
Whiskey Ginger|Collins|c|b|Lime wedge|std|2 oz Bourbon; top Ginger Ale
Whiskey and Coke|Collins|c|b|Lime wedge|std|2 oz Bourbon; top Cola
Mudslide|Rocks|c|s|Grated chocolate|std|1 oz Vodka; 1 oz Coffee Liqueur; 1 oz Irish Cream; 1 oz Heavy Cream
Madras|Collins|c|b|Orange slice|std|2 oz Vodka; 3 oz Cranberry Juice; 1 oz Orange Juice
Apple Martini|Martini|n|s|Apple slice|std|2 oz Vodka; 1 oz Apple Schnapps; 0.5 oz Lemon Juice
Arnold Palmer (zero proof)|Collins|c|b|Lemon wheel|std|3 oz Lemonade; 3 oz Iced Tea
Virgin Mojito (zero proof)|Collins|c|b|Mint sprig, Lime wheel|std|1 oz Lime Juice; 1 oz Simple Syrup; 8 leaves Mint; top Soda Water
Virgin Mary (zero proof)|Collins|c|b|Celery stalk, Lemon wedge|std|4 oz Tomato Juice; 0.5 oz Lemon Juice; 2 dashes Worcestershire; 2 dashes Hot Sauce
Shirley Temple (zero proof)|Collins|c|b|Cherry|std|0.5 oz Grenadine; 0.5 oz Lime Juice; top Ginger Ale
Bee's Knees|Coupe|n|s|Lemon twist|std|2 oz Gin; 0.75 oz Lemon Juice; 0.75 oz Honey Syrup
Gin Fizz|Collins|n|s|Lemon wheel|std|2 oz Gin; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; top Soda Water
Lemon Drop Martini|Martini|n|s|Lemon twist|std|2 oz Vodka; 0.5 oz Triple Sec; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup; rim Sugar|Created in San Francisco, 1970s
Gibson|Martini|n|t|Cocktail onion|std|2.5 oz Gin; 0.5 oz Dry Vermouth
Hugo Spritz|Wine|c|b|Mint sprig, Lime wheel|std|1 oz Elderflower Liqueur; 0.25 oz Lime Juice; 3 oz Prosecco; 1 oz Soda Water|From South Tyrol, Italy
Tommy's Margarita|Rocks|c|s|Lime wheel|std|2 oz Reposado Tequila; 1 oz Lime Juice; 0.5 oz Agave Syrup|Made famous by Julio Bermejo, Tommy's, San Francisco
Pegu Club|Coupe|n|s|Lime wheel|std|2 oz Gin; 0.75 oz Dry Curaçao; 0.75 oz Lime Juice; 0.25 oz Simple Syrup; 1 dash Angostura Bitters; 1 dash Orange Bitters|Named for a club in Rangoon, 1920s
Pink Lady|Coupe|n|s|Cherry|std|1.5 oz Gin; 0.5 oz Applejack; 0.75 oz Lemon Juice; 0.5 oz Grenadine; add Egg White
Planter's Punch|Collins|x|s|Mint sprig, Orange slice|std|2 oz Jamaican Rum; 0.75 oz Lime Juice; 0.75 oz Demerara Syrup; 2 dashes Angostura Bitters; top Soda Water|From Jamaica
Monkey Gland|Coupe|n|s|Orange twist|std|2 oz Gin; 1 oz Orange Juice; 0.5 oz Lemon Juice; 0.5 oz Grenadine; 1 dash Absinthe|Harry MacElhone, Paris, 1920s
Piña Colada|Wine|x|z|Pineapple, Cherry|std|2 oz White Rum; 1.5 oz Coconut Cream; 2 oz Pineapple Juice; 0.5 oz Lime Juice|From San Juan, Puerto Rico
Spicy Margarita|Rocks|c|m|Jalapeño slice, Lime wheel|std|2 oz Blanco Tequila; 0.75 oz Lime Juice; 0.5 oz Cointreau; 0.5 oz Agave Syrup; 3 slices Jalapeño; rim Salt
Mezcal Margarita|Rocks|c|s|Lime wheel|std|2 oz Mezcal; 0.75 oz Lime Juice; 0.75 oz Cointreau; 1 barspoon Agave Syrup; rim Salt
Frozen Margarita|Coupe|x|z|Lime wheel|std|2 oz Blanco Tequila; 1 oz Lime Juice; 1 oz Triple Sec; 0.5 oz Simple Syrup; rim Salt
Strawberry Margarita|Rocks|c|s|Strawberry|std|2 oz Blanco Tequila; 0.75 oz Lime Juice; 0.5 oz Triple Sec; 1 oz Strawberry Purée; 0.25 oz Agave Syrup; rim Salt
Cadillac Margarita|Rocks|c|s|Lime wheel|std|2 oz Reposado Tequila; 0.75 oz Lime Juice; 0.75 oz Grand Marnier; 0.25 oz Agave Syrup; rim Salt
Skinny Margarita|Rocks|c|s|Lime wheel|std|2 oz Blanco Tequila; 0.75 oz Lime Juice; 0.5 oz Orange Juice; 0.25 oz Agave Syrup; 1 oz Soda Water; rim Salt
Rum and Coke|Collins|c|b|Lime wedge|std|2 oz White Rum; top Cola
Rum Punch|Collins|x|s|Orange slice, Nutmeg|std|2 oz Aged Rum; 0.75 oz Lime Juice; 0.5 oz Grenadine; 1.5 oz Orange Juice; 1.5 oz Pineapple Juice; 2 dashes Angostura Bitters|Poured all over the Caribbean
Seven and Seven|Collins|c|b|Lemon wedge|std|2 oz Canadian Whisky; top Lemon-Lime Soda
Scotch and Soda|Collins|c|b|Lemon twist|std|2 oz Scotch; top Soda Water
Japanese Whisky Highball|Collins|c|b|Lemon twist|std|1.5 oz Japanese Whisky; top Soda Water|How whisky is poured across Japan
Gin and Soda|Collins|c|b|Lime wedge|std|2 oz Gin; top Soda Water
Vodka Tonic|Collins|c|b|Lime wedge|std|2 oz Vodka; top Tonic Water
Vodka Collins|Collins|c|s|Lemon wheel, Cherry|std|2 oz Vodka; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; top Soda Water
Vodka Gimlet|Coupe|n|s|Lime wheel|std|2 oz Vodka; 0.75 oz Lime Juice; 0.75 oz Simple Syrup
Vodka Sour|Rocks|c|s|Lemon wheel|std|2 oz Vodka; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; add Egg White
Vodka Lemonade|Collins|c|b|Lemon wheel|std|2 oz Vodka; top Lemonade
Tequila Sour|Rocks|c|s|Lime wheel|std|2 oz Blanco Tequila; 0.75 oz Lime Juice; 0.5 oz Agave Syrup; add Egg White; 2 dashes Angostura Bitters
Scotch Sour|Rocks|c|s|Lemon twist, Cherry|std|2 oz Scotch; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; add Egg White
Gin Sour|Coupe|n|s|Lemon twist|std|2 oz Gin; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; add Egg White
Rum Old Fashioned|Rocks|r|t|Orange twist|std|2 oz Aged Rum; 0.25 oz Demerara Syrup; 2 dashes Angostura Bitters; 1 dash Orange Bitters
Tequila Old Fashioned|Rocks|r|t|Grapefruit twist|std|2 oz Reposado Tequila; 1 barspoon Agave Syrup; 2 dashes Angostura Bitters; 1 dash Orange Bitters
Wisconsin Brandy Old Fashioned|Rocks|c|m|Orange slice, Cherry|std|2 oz Brandy; 0.25 oz Simple Syrup; add Orange Slices; 3 dashes Angostura Bitters; top Lemon-Lime Soda|The usual in Wisconsin, where brandy beats whiskey
Dirty Vodka Martini|Martini|n|t|Olive|std|2.5 oz Vodka; 0.5 oz Dry Vermouth; 0.5 oz Olive Brine
Cucumber Gimlet|Coupe|n|m|Cucumber slice|std|2 oz Gin; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 4 slices Cucumber
Basil Gimlet|Coupe|n|m|Basil leaf|std|2 oz Gin; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 6 leaves Basil
Cucumber Collins|Collins|c|m|Cucumber slice|std|2 oz Gin; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; 4 slices Cucumber; top Soda Water
Gin Rickey|Collins|c|b|Lime wedge|std|2 oz Gin; 0.75 oz Lime Juice; top Soda Water|From Washington, D.C., 1880s
Gin Buck|Collins|c|b|Lime wedge|std|2 oz Gin; 0.5 oz Lime Juice; top Ginger Ale
Gin Mule|Mug|c|b|Lime wheel, Mint sprig|std|2 oz Gin; 0.5 oz Lime Juice; top Ginger Beer
Irish Mule|Mug|c|b|Lime wheel|std|2 oz Irish Whiskey; 0.5 oz Lime Juice; top Ginger Beer
Pink Gin|Coupe|n|t|Lemon twist|std|2.5 oz Gin; 4 dashes Angostura Bitters|From the British Royal Navy
Gin and It|Coupe|n|t|Cherry|std|1.5 oz Gin; 1.5 oz Sweet Vermouth; 1 dash Orange Bitters
Southside Fizz|Collins|c|s|Mint sprig|std|2 oz Gin; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 6 leaves Mint; top Soda Water
Raspberry Gin Fizz|Collins|c|s|Raspberries|std|1.5 oz Gin; 0.5 oz Raspberry Liqueur; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup; top Soda Water
Sloe Gin Fizz|Collins|c|s|Orange slice, Cherry|std|1.5 oz Sloe Gin; 0.5 oz Gin; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup; top Soda Water
Army and Navy|Coupe|n|s|Lemon twist|std|2 oz Gin; 0.75 oz Lemon Juice; 0.75 oz Orgeat; 1 dash Angostura Bitters
Bloody Maria|Collins|c|b|Lime wedge, Celery stalk|std|2 oz Blanco Tequila; 4 oz Tomato Juice; 0.5 oz Lime Juice; 3 dashes Worcestershire; 3 dashes Hot Sauce; rim Salt
Bloody Caesar|Collins|c|b|Celery stalk, Lime wedge|std|1.5 oz Vodka; 4 oz Clamato Juice; 0.25 oz Lime Juice; 2 dashes Worcestershire; 2 dashes Hot Sauce; rim Celery Salt|Walter Chell, Calgary, 1969
Red Snapper|Collins|c|b|Celery stalk, Lemon wedge|std|2 oz Gin; 4 oz Tomato Juice; 0.5 oz Lemon Juice; 3 dashes Worcestershire; 3 dashes Hot Sauce
Michelada|Collins|c|b|Lime wedge|std|1 oz Lime Juice; 2 dashes Worcestershire; 2 dashes Hot Sauce; 1 oz Tomato Juice; top Lager; rim Salt|From Mexico
Strawberry Daiquiri|Coupe|x|z|Strawberry|std|2 oz White Rum; 1.5 oz Strawberry Purée; 0.75 oz Lime Juice; 0.5 oz Simple Syrup
Frozen Daiquiri|Coupe|x|z|Lime wheel|std|2 oz White Rum; 1 oz Lime Juice; 1.25 oz Simple Syrup
Banana Daiquiri|Coupe|n|s|Banana slice|std|1.5 oz Aged Rum; 0.75 oz Banana Liqueur; 0.75 oz Lime Juice; 0.25 oz Simple Syrup
Blue Hawaii|Collins|x|s|Pineapple, Cherry|std|0.75 oz White Rum; 0.75 oz Vodka; 0.5 oz Blue Curaçao; 2 oz Pineapple Juice; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup|Harry Yee, Waikiki, 1957
Blue Hawaiian|Collins|x|z|Pineapple, Cherry|std|1.5 oz White Rum; 0.75 oz Blue Curaçao; 2 oz Pineapple Juice; 1 oz Coconut Cream; 0.5 oz Lime Juice
Blue Lagoon|Collins|c|b|Lemon wheel, Cherry|std|1.5 oz Vodka; 0.75 oz Blue Curaçao; top Lemonade|From Harry's New York Bar, Paris
Hurricane|Collins|x|s|Orange slice, Cherry|std|1 oz White Rum; 1 oz Dark Rum; 1 oz Passion Fruit Purée; 1 oz Orange Juice; 0.5 oz Lime Juice; 0.5 oz Simple Syrup; 0.25 oz Grenadine|From New Orleans, 1940s
Bahama Mama|Collins|x|s|Pineapple, Cherry|std|1 oz Aged Rum; 0.75 oz Coconut Rum; 0.5 oz Coffee Liqueur; 2 oz Pineapple Juice; 0.5 oz Lemon Juice
Malibu Bay Breeze|Collins|c|b|Lime wedge|std|2 oz Coconut Rum; 2 oz Cranberry Juice; 2 oz Pineapple Juice; 0.25 oz Lime Juice
Rum Swizzle|Collins|x|b|Orange slice, Cherry|std|2 oz Aged Rum; 1 oz Pineapple Juice; 1 oz Orange Juice; 0.75 oz Lime Juice; 0.5 oz Falernum; 2 dashes Angostura Bitters|From Bermuda
Queen's Park Swizzle|Collins|x|b|Mint sprig|std|2 oz Aged Rum; 0.75 oz Lime Juice; 0.75 oz Demerara Syrup; 8 leaves Mint; 4 dashes Angostura Bitters|From Trinidad, 1920s
Ti' Punch|Rocks|n|b|Lime wedge|std|2 oz Rhum Agricole; 1 barspoon Simple Syrup; add Lime Wedges, 1|From Martinique
Coquito|Rocks|n|s|Cinnamon stick, Nutmeg|std|1.5 oz White Rum; 1 oz Coconut Cream; 1.5 oz Milk; 1 barspoon Cinnamon Syrup|Puerto Rico's Christmas drink
Navy Grog|Rocks|x|s|Mint sprig|std|1 oz White Rum; 1 oz Dark Rum; 0.75 oz Lime Juice; 0.75 oz Grapefruit Juice; 0.75 oz Honey Syrup; 1 oz Soda Water|After Don the Beachcomber's 1940s drink
Washington Apple|Rocks|c|s|Apple slice|std|1.5 oz Canadian Whisky; 1 oz Apple Schnapps; 1.5 oz Cranberry Juice; 0.5 oz Lemon Juice
Midori Sour|Collins|c|s|Lemon wheel, Cherry|std|1.5 oz Melon Liqueur; 1 oz Vodka; 0.5 oz Lemon Juice; 0.5 oz Lime Juice; top Soda Water
Japanese Slipper|Coupe|n|s|Cherry|std|1 oz Melon Liqueur; 1 oz Cointreau; 0.75 oz Lemon Juice|Jean-Paul Bourguignon, Melbourne, 1984
Hot Toddy|Mug|n|b|Lemon wheel, Cinnamon stick|std|1.5 oz Bourbon; 0.5 oz Lemon Juice; 0.75 oz Honey Syrup; 4 oz Hot Water
Mulled Wine|Mug|n|b|Orange slice, Cinnamon stick|std|5 oz Red Wine; 0.5 oz Brandy; 0.75 oz Cinnamon Syrup; 0.5 oz Orange Juice|Warm it gently; never let it boil
Hot Buttered Rum|Mug|n|b|Nutmeg|std|2 oz Aged Rum; 0.75 oz Maple Syrup; 1 barspoon Butter; 4 oz Hot Water
Eggnog|Rocks|n|s|Nutmeg|std|1 oz Cognac; 1 oz Aged Rum; 0.75 oz Simple Syrup; 1.5 oz Milk; 0.5 oz Heavy Cream; add Whole Egg
Red Sangria|Wine|c|b|Orange slice|std|4 oz Red Wine; 0.75 oz Brandy; 0.5 oz Triple Sec; 1 oz Orange Juice; 0.25 oz Simple Syrup; 1 oz Soda Water|From Spain, made here by the glass
White Sangria|Wine|c|b|Peach slice, Mint sprig|std|4 oz White Wine; 0.75 oz Peach Liqueur; 0.5 oz Brandy; 0.5 oz Lemon Juice; 1 oz Soda Water|From Spain, made here by the glass
Tinto de Verano|Wine|c|b|Lemon slice|std|4 oz Red Wine; 3 oz Lemon-Lime Soda|Spain's summer drink
Kalimotxo|Collins|c|b|Lemon wedge|std|4 oz Red Wine; 4 oz Cola|From the Basque Country
Rebujito|Collins|c|b|Mint sprig|std|3 oz Fino Sherry; 0.25 oz Lemon Juice; top Lemon-Lime Soda|From Andalusia, Spain
Agua de Valencia|Wine|c|b|Orange slice|std|2 oz Orange Juice; 0.5 oz Vodka; 0.5 oz Gin; top Sparkling Wine|From Valencia, Spain, 1959
Marianito|Rocks|c|t|Olive, Orange slice|std|2 oz Sweet Vermouth; 0.5 oz Gin; 0.25 oz Dry Curaçao; 1 dash Angostura Bitters|From the Basque Country
Negroni Sbagliato|Rocks|c|b|Orange slice|std|1 oz Campari; 1 oz Sweet Vermouth; 2 oz Prosecco|Bar Basso, Milan, 1970s
Milano-Torino|Rocks|r|b|Orange slice|std|1.5 oz Campari; 1.5 oz Sweet Vermouth|From Italy, 1860s
Limoncello Spritz|Wine|c|b|Lemon wheel, Mint sprig|std|1.5 oz Limoncello; 3 oz Prosecco; 1 oz Soda Water; 0.25 oz Lemon Juice
Cynar Spritz|Wine|c|b|Orange slice, Olive|std|2 oz Cynar; 3 oz Prosecco; 1 oz Soda Water
Rossini|Flute|n|b|Strawberry|std|1.5 oz Strawberry Purée; 3.5 oz Prosecco|From Italy
Puccini|Flute|n|b||std|1.5 oz Mandarin Juice; 3.5 oz Prosecco|From Cortina, Italy
Bombardino|Mug|n|b|Cinnamon|std|2 oz Advocaat; 1 oz Brandy; add Whipped Cream|From the ski slopes of Italy, served hot
Lillet Spritz|Wine|c|b|Cucumber slice, Strawberry|std|2 oz Lillet Blanc; top Tonic Water|From France
Lillet Wild Berry|Wine|c|b|Strawberry, Mint sprig|std|1.75 oz Lillet Blanc; top Berry Soda|A summer favorite in Germany
Kir Imperial|Flute|n|b|Raspberry|std|0.5 oz Raspberry Liqueur; 4.5 oz Champagne|From France
Monaco|Collins|n|b|Lemon slice|std|0.5 oz Grenadine; 3 oz Lemon-Lime Soda; 6 oz Lager|From France
Shandy|Collins|n|b|Lemon slice|std|6 oz Lager; 4 oz Lemonade|Radler in Germany, panaché in France
Black Velvet|Flute|n|b||std|3 oz Stout; 3 oz Champagne|Brooks's Club, London, 1861
Snakebite|Collins|n|b||std|6 oz Lager; 6 oz Hard Cider|From Britain
Pimm's Cup|Collins|c|b|Cucumber slice, Strawberry, Mint sprig|std|2 oz Pimm's No. 1; 0.25 oz Lemon Juice; top Lemon-Lime Soda|England's summer drink
Porto Tónico|Wine|c|b|Orange slice, Mint sprig|std|2 oz White Port; 4 oz Tonic Water|From Porto, Portugal
Poncha|Rocks|n|s|Lemon twist|std|2 oz White Rum; 1 oz Lemon Juice; 1 oz Orange Juice; 0.75 oz Honey Syrup|From Madeira, where it is made with cane rum
Beton|Collins|c|b|Lemon slice|std|1.5 oz Becherovka; 0.25 oz Lemon Juice; top Tonic Water|From the Czech Republic
Szarlotka|Collins|c|b|Cinnamon stick|std|1.5 oz Bison Grass Vodka; 4 oz Apple Juice|From Poland; the name means apple pie
Finnish Long Drink|Collins|c|b|Grapefruit slice|std|1.5 oz Gin; top Grapefruit Soda|Lonkero, first served at the 1952 Helsinki Olympics
Ouzo Lemonade|Collins|c|b|Mint sprig|std|1.5 oz Ouzo; top Lemonade|From Greece
Arak and Grapefruit|Collins|c|b|Mint sprig|std|1.5 oz Arak; 0.25 oz Simple Syrup; top Grapefruit Juice|From Israel and Lebanon
Carajillo|Rocks|r|s||std|1.5 oz Licor 43; 1.5 oz Espresso|From Spain, and now Mexico's after-dinner drink
Cantarito|Collins|c|b|Lime wedge, Orange slice|std|2 oz Reposado Tequila; 0.5 oz Lime Juice; 1 oz Orange Juice; 1 oz Grapefruit Juice; top Grapefruit Soda; rim Salt|From Jalisco, Mexico
Batanga|Collins|c|b|Lime wedge|std|2 oz Blanco Tequila; 0.5 oz Lime Juice; top Cola; rim Salt|La Capilla, the town of Tequila, Mexico
Vampiro|Collins|c|b|Lime wedge|std|2 oz Blanco Tequila; 1 oz Tomato Juice; 1 oz Orange Juice; 0.5 oz Lime Juice; 0.25 oz Grenadine; 3 dashes Hot Sauce; top Grapefruit Soda; rim Salt|From Mexico
Siesta Sunrise (zero proof)|Collins|c|b|Orange slice|std|3 oz Orange Juice; 0.5 oz Lime Juice; 0.5 oz Grenadine; top Soda Water
El Diablo|Collins|c|s|Lime wedge|std|1.5 oz Reposado Tequila; 0.5 oz Crème de Cassis; 0.75 oz Lime Juice; top Ginger Beer|After a 1940s Trader Vic drink
Chilcano|Collins|c|b|Lime wedge|std|2 oz Pisco; 0.5 oz Lime Juice; 2 dashes Angostura Bitters; top Ginger Ale|From Peru
Piscola|Collins|c|b|Lemon slice|std|2 oz Pisco; top Cola|From Chile
Batida de Coco|Rocks|x|s|Nutmeg|std|2 oz Cachaça; 1 oz Coconut Cream; 0.75 oz Lime Juice|From Brazil
Batida de Maracujá|Rocks|x|s||std|2 oz Cachaça; 1 oz Passion Fruit Purée; 0.5 oz Lime Juice; 0.75 oz Simple Syrup|From Brazil
Caipiroska|Rocks|x|b|Lime wedge|std|2 oz Vodka; add Lime Wedges, 8; 0.75 oz Simple Syrup|Brazil's Caipirinha, with vodka
Fernet and Coke|Collins|c|b||std|1.5 oz Fernet-Branca; top Cola|Argentina's favorite
Dawa|Rocks|x|b|Lime wedge|std|2 oz Vodka; add Lime Wedges, 8; 0.75 oz Honey Syrup|From Nairobi, Kenya; the name means medicine
Lemon Chuhai|Collins|c|b|Lemon wheel|std|1.5 oz Shochu; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup; top Soda Water|From Japan
Somaek|Collins|n|b||std|1.5 oz Soju; 8 oz Lager|From South Korea
Lychee Martini|Martini|n|s|Lychee|std|2 oz Vodka; 1 oz Lychee Liqueur; 0.25 oz Lime Juice; 0.25 oz Dry Vermouth
Kamikaze|Coupe|n|s|Lime wheel|std|1.5 oz Vodka; 1 oz Triple Sec; 0.75 oz Lime Juice; 1 barspoon Simple Syrup
Fuzzy Navel|Collins|c|b|Orange slice|std|2 oz Peach Schnapps; 4 oz Orange Juice
Woo Woo|Collins|c|b|Lime wedge|std|1.5 oz Vodka; 0.75 oz Peach Schnapps; 3 oz Cranberry Juice; 0.25 oz Lime Juice
Alabama Slammer|Collins|c|s|Orange slice, Cherry|std|1 oz Bourbon; 0.5 oz Sloe Gin; 0.5 oz Amaretto; 2 oz Orange Juice; 0.5 oz Lemon Juice
Godmother|Rocks|r|t||std|2 oz Vodka; 0.5 oz Amaretto
Toasted Almond|Rocks|c|s||std|1 oz Amaretto; 1 oz Coffee Liqueur; 1.5 oz Heavy Cream
Chocolate Martini|Martini|n|s|Grated chocolate|std|1.5 oz Vodka; 1 oz Crème de Cacao; 1 oz Irish Cream; 0.5 oz Heavy Cream
Transfusion|Collins|c|b|Lime wheel|std|2 oz Vodka; 1 oz Grape Juice; 0.25 oz Lime Juice; top Ginger Ale|The golf course drink
John Daly|Collins|c|b|Lemon wheel|std|1.5 oz Vodka; 3 oz Iced Tea; 3 oz Lemonade
Dirty Shirley|Collins|c|b|Cherry|std|2 oz Vodka; 0.5 oz Grenadine; 0.25 oz Lime Juice; top Lemon-Lime Soda
Peach Bourbon Smash|Rocks|x|m|Mint sprig, Peach slice|std|2 oz Bourbon; 0.75 oz Lemon Juice; 0.5 oz Peach Liqueur; 0.5 oz Simple Syrup; 6 leaves Mint
Blackberry Bourbon Smash|Rocks|x|m|Mint sprig, Blackberry|std|2 oz Bourbon; 0.75 oz Lemon Juice; 0.5 oz Crème de Mûre; 0.5 oz Simple Syrup; 6 leaves Mint
Maple Old Fashioned|Rocks|r|t|Orange twist|std|2 oz Rye; 0.25 oz Maple Syrup; 2 dashes Angostura Bitters; 1 dash Orange Bitters
Bamboo|Coupe|n|t|Lemon twist|std|1.5 oz Fino Sherry; 1.5 oz Dry Vermouth; 1 dash Angostura Bitters; 1 dash Orange Bitters|Louis Eppinger, Yokohama, 1890s
Jack Rose|Coupe|n|s|Lime wheel|std|2 oz Applejack; 0.75 oz Lime Juice; 0.75 oz Grenadine
Old Pal|Coupe|n|t|Lemon twist|std|1.5 oz Rye; 0.75 oz Campari; 0.75 oz Dry Vermouth|Harry MacElhone, Paris, 1920s
Harvard|Coupe|n|t|Orange twist|std|1.75 oz Cognac; 0.75 oz Sweet Vermouth; 2 dashes Angostura Bitters
Brandy Sour|Rocks|c|s|Lemon wheel|std|2 oz Brandy; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; 2 dashes Angostura Bitters
Lemon, Lime and Bitters (zero proof)|Collins|c|b|Lime wheel|std|0.25 oz Lime Juice; 5 dashes Angostura Bitters; top Lemon-Lime Soda|Australia's favorite; the bitters add a trace of alcohol
Rock Shandy (zero proof)|Collins|c|b|Lemon wheel|std|3 oz Lemonade; 3 dashes Angostura Bitters; top Soda Water|From southern Africa; the bitters add a trace of alcohol
Cinderella (zero proof)|Collins|c|s|Orange slice|std|1.5 oz Orange Juice; 1.5 oz Pineapple Juice; 0.75 oz Lemon Juice; 0.25 oz Grenadine; top Ginger Ale
Virgin Piña Colada (zero proof)|Wine|x|z|Pineapple, Cherry|std|3 oz Pineapple Juice; 1.5 oz Coconut Cream; 0.5 oz Lime Juice
Cucumber Cooler (zero proof)|Collins|c|m|Cucumber slice, Mint sprig|std|4 slices Cucumber; 6 leaves Mint; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; top Soda Water
Espresso Tonic (zero proof)|Collins|c|b|Orange twist|std|1.5 oz Espresso; top Tonic Water|From Sweden
Zombie|Collins|x|z|Mint|iba:zombie|1.5 oz Jamaican Rum; 1.5 oz Aged Rum; 1 oz Dark Rum; 0.75 oz Lime Juice; 0.5 oz Falernum; 0.25 oz Grapefruit Juice; 0.25 oz Cinnamon Syrup; 1 barspoon Grenadine; 1 dash Angostura Bitters; 1 dash Absinthe|After Don the Beachcomber, 1934
Three Dots and a Dash|Collins|x|z|Cherries, Pineapple|iba:three-dots-and-a-dash|1.5 oz Rhum Agricole; 0.5 oz Aged Rum; 0.25 oz Falernum; 0.25 oz Allspice Liqueur; 0.5 oz Lime Juice; 0.5 oz Orange Juice; 0.5 oz Honey Syrup; 2 dashes Angostura Bitters
Ramos Gin Fizz|Collins|n|s||std|2 oz Gin; 0.5 oz Lime Juice; 0.5 oz Lemon Juice; 1 oz Simple Syrup; 1 oz Heavy Cream; 1 oz Egg White; 3 dashes Orange Flower Water; top Soda Water|Henry Ramos, New Orleans, 1888
Grand Margarita|Rocks|c|s|Lime slice|iba:grand-margarita|1.5 oz Blanco Tequila; 1 oz Grand Marnier; 0.5 oz Lime Juice; rim Salt
Soda and Lime (zero proof)|Collins|c|b|Lime wedge|std|0.5 oz Lime Juice; top Soda Water
Cranberry and Soda (zero proof)|Collins|c|b|Lime wedge|std|4 oz Cranberry Juice; 0.25 oz Lime Juice; top Soda Water
Virgin Lime Rickey (zero proof)|Collins|c|b|Lime wheel|std|1 oz Lime Juice; 0.75 oz Simple Syrup; top Soda Water
Virgin Moscow Mule (zero proof)|Mug|c|b|Lime wedge|std|0.75 oz Lime Juice; top Ginger Beer
Virgin Sunrise (zero proof)|Collins|c|b|Orange slice|std|4 oz Orange Juice; 0.25 oz Lime Juice; 0.5 oz Grenadine
Virgin Paloma (zero proof)|Collins|c|b|Grapefruit slice|std|0.5 oz Lime Juice; top Grapefruit Soda; rim Salt
Virgin Strawberry Daiquiri (zero proof)|Coupe|x|z|Strawberry|std|2 oz Strawberry Purée; 1 oz Lime Juice; 0.5 oz Simple Syrup
Virgin Cosmopolitan (zero proof)|Martini|n|s|Lime wheel|std|2 oz Cranberry Juice; 1 oz Orange Juice; 0.5 oz Lime Juice; 0.25 oz Simple Syrup
Virgin White Russian (zero proof)|Rocks|c|b||std|2 oz Cold Brew Coffee; 0.75 oz Vanilla Syrup; 1.5 oz Heavy Cream
Virgin Cucumber Gimlet (zero proof)|Coupe|n|m|Cucumber slice|std|4 slices Cucumber; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 2 oz Water
White Wine Spritzer|Wine|c|b|Lemon twist|std|3 oz White Wine; 3 oz Soda Water
Campari and Soda|Collins|c|b|Orange slice|std|1.5 oz Campari; 4 oz Soda Water
Apple Lemon Soda (zero proof)|Collins|c|b|Apple slice|std|2 oz Apple Juice; 0.5 oz Lemon Juice; top Soda Water
Salted Lime Soda (zero proof)|Collins|c|b|Lime wheel|std|1 oz Lime Juice; 0.25 oz Simple Syrup; top Soda Water; rim Salt|India’s fresh lime soda
Salted Cream Cold Brew (zero proof)|Collins|c|b||std|4 oz Cold Brew Coffee; 1 oz Heavy Cream; 0.25 oz Vanilla Syrup; 2 dash Saline
Sombrero|Rocks|c|b||std|2 oz Coffee Liqueur; 1.5 oz Heavy Cream
Colorado Bulldog|Collins|c|b||std|1.5 oz Vodka; 1 oz Coffee Liqueur; 1 oz Heavy Cream; top Cola
Smith and Kearns|Collins|c|b||std|2 oz Coffee Liqueur; 1 oz Heavy Cream; top Soda Water|From North Dakota, 1950s
Brave Bull|Rocks|c|b||std|2 oz Blanco Tequila; 1 oz Coffee Liqueur
Dirty Mother|Rocks|c|b||std|2 oz Brandy; 1 oz Coffee Liqueur
Brandy Milk Punch|Rocks|c|s|Nutmeg|std|2 oz Brandy; 3 oz Milk; 0.5 oz Simple Syrup|A New Orleans brunch drink
Bourbon Milk Punch|Rocks|c|s|Nutmeg|std|2 oz Bourbon; 3 oz Milk; 0.5 oz Simple Syrup|A New Orleans brunch drink
Dreamsicle|Collins|c|s|Orange slice|std|1.5 oz Amaretto; 2 oz Orange Juice; 1.5 oz Heavy Cream
Malibu and Pineapple|Collins|c|b|Lime wedge|std|2 oz Coconut Rum; 3 oz Pineapple Juice; 0.25 oz Lime Juice
Malibu and Coke|Collins|c|b|Lime wedge|std|2 oz Coconut Rum; top Cola
Vodka Pineapple|Collins|c|b|Lime wedge|std|2 oz Vodka; 4 oz Pineapple Juice; 0.25 oz Lime Juice
Tequila Pineapple|Collins|c|b|Lime wedge|std|2 oz Blanco Tequila; 4 oz Pineapple Juice; 0.5 oz Lime Juice
Pineapple Mimosa|Flute|n|b||std|2 oz Pineapple Juice; 4 oz Sparkling Wine
Spiced Rum and Coke|Collins|c|b|Lime wedge|std|2 oz Spiced Rum; top Cola
Spiced Rum and Ginger|Collins|c|b|Lime wedge|std|2 oz Spiced Rum; top Ginger Ale
Hairy Navel|Collins|c|b|Orange slice|std|1 oz Vodka; 1 oz Peach Schnapps; 4 oz Orange Juice
Spiked Peach Tea|Collins|c|b|Lemon wheel|std|1.5 oz Vodka; 0.75 oz Peach Schnapps; 0.5 oz Lemon Juice; 4 oz Iced Tea
Bourbon Sweet Tea|Collins|c|b|Lemon wheel|std|2 oz Bourbon; 0.5 oz Simple Syrup; 0.25 oz Lemon Juice; 4 oz Iced Tea
Whiskey and Apple Juice|Collins|c|b|Lemon wedge|std|2 oz Irish Whiskey; 4 oz Apple Juice; 0.25 oz Lemon Juice
Amaretto and Coke|Collins|c|b|Lime wedge|std|2 oz Amaretto; top Cola
Amaretto Stone Sour|Rocks|c|s|Orange slice|std|1.5 oz Amaretto; 1 oz Orange Juice; 0.75 oz Lemon Juice
Aperol and Soda|Collins|c|b|Orange slice|std|2 oz Aperol; 4 oz Soda Water
Campari and Tonic|Collins|c|b|Lime wedge|std|1.5 oz Campari; top Tonic Water
Presbyterian|Collins|c|b|Lemon twist|std|2 oz Scotch; 2 oz Ginger Ale; 2 oz Soda Water
Elderflower Collins|Collins|c|s|Lemon wheel|std|1.5 oz Gin; 0.75 oz Elderflower Liqueur; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup; top Soda Water
Elderflower Spritz|Wine|c|b|Lemon wheel|std|1.5 oz Elderflower Liqueur; 3 oz Prosecco; 1 oz Soda Water
Elderflower Margarita|Rocks|c|s|Lime wheel|std|2 oz Blanco Tequila; 0.75 oz Elderflower Liqueur; 0.75 oz Lime Juice; 0.25 oz Agave Syrup
Elderflower Martini|Martini|n|t|Lemon twist|std|2.5 oz Vodka; 0.5 oz Elderflower Liqueur; 0.5 oz Dry Vermouth
Mezcal Mule|Mug|c|b|Lime wedge|std|2 oz Mezcal; 0.5 oz Lime Juice; top Ginger Beer
Mezcal Paloma|Collins|c|b|Grapefruit slice|std|2 oz Mezcal; 0.5 oz Lime Juice; top Grapefruit Soda; rim Salt
Mezcal Negroni|Rocks|r|t|Orange twist|std|1 oz Mezcal; 1 oz Campari; 1 oz Sweet Vermouth
Mezcal Old Fashioned|Rocks|r|t|Orange twist|std|2 oz Mezcal; 0.25 oz Agave Syrup; 2 dashes Angostura Bitters
Mezcal Sour|Rocks|c|s|Lime wheel|std|2 oz Mezcal; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 0.75 oz Egg White
Smoky Martini|Martini|n|t|Lemon twist|std|2.5 oz Gin; 0.25 oz Laphroaig
Pineapple Margarita|Rocks|c|s|Lime wheel|std|2 oz Blanco Tequila; 1 oz Pineapple Juice; 0.75 oz Lime Juice; 0.5 oz Triple Sec; 0.25 oz Agave Syrup
Peach Margarita|Rocks|c|s|Lime wheel|std|2 oz Blanco Tequila; 1 oz Peach Purée; 0.75 oz Lime Juice; 0.5 oz Triple Sec; 0.25 oz Agave Syrup
Cucumber Margarita|Rocks|c|m|Cucumber slice|std|2 oz Blanco Tequila; 0.75 oz Lime Juice; 0.75 oz Triple Sec; 0.25 oz Agave Syrup; 4 slices Cucumber
Peach Mule|Mug|c|b|Lime wedge|std|1.5 oz Vodka; 0.75 oz Peach Liqueur; 0.5 oz Lime Juice; top Ginger Beer
Hibiscus Margarita|Rocks|c|s|Lime wheel|std|2 oz Blanco Tequila; 0.75 oz Hibiscus Syrup; 0.75 oz Lime Juice; 0.25 oz Triple Sec
Sorrel Rum Punch|Collins|c|s|Orange slice|std|2 oz Aged Rum; 1 oz Hibiscus Syrup; 0.75 oz Lime Juice; 0.25 oz Ginger Syrup; 1 dash Angostura Bitters|A Caribbean holiday drink
Hibiscus Spritz|Wine|c|b|Lemon twist|std|0.75 oz Hibiscus Syrup; 0.25 oz Lemon Juice; 3 oz Prosecco; 1 oz Soda Water
Agua de Jamaica (zero proof)|Collins|c|b|Lime wheel|std|1 oz Hibiscus Syrup; 0.5 oz Lime Juice; 5 oz Water|Mexico’s hibiscus cooler
Fig Old Fashioned|Rocks|r|t|Orange twist|std|2 oz Bourbon; 0.5 oz Fig Syrup; 2 dashes Angostura Bitters
Fig Whiskey Sour|Rocks|c|s|Lemon wheel|std|2 oz Bourbon; 0.75 oz Lemon Juice; 0.75 oz Fig Syrup
Smoky Margarita|Rocks|c|s|Lime wheel|std|1.5 oz Blanco Tequila; 0.5 oz Mezcal; 0.75 oz Lime Juice; 0.75 oz Triple Sec; 0.25 oz Agave Syrup; rim Salt
Smoky Paloma|Collins|c|b|Grapefruit slice|std|1.5 oz Blanco Tequila; 0.5 oz Mezcal; 1 oz Grapefruit Juice; 0.5 oz Lime Juice; 0.5 oz Agave Syrup; top Soda Water; rim Salt
Tea Toddy|Mug|n|b|Lemon wheel|std|1.5 oz Bourbon; 0.75 oz Honey Syrup; 0.5 oz Lemon Juice; 5 oz Hot Tea
Rum Tea Punch|Collins|c|b|Lemon wheel|std|2 oz Aged Rum; 1.5 oz Pineapple Juice; 0.5 oz Lemon Juice; 0.5 oz Simple Syrup; 3 oz Iced Tea
Cucumber Gin Iced Tea|Collins|c|m|Cucumber slice|std|1.5 oz Gin; 0.5 oz Lemon Juice; 0.5 oz Simple Syrup; 4 slices Cucumber; 3 oz Iced Tea
London Fog Cocktail|Mug|n|b||std|1.5 oz Gin; 0.75 oz Vanilla Syrup; 4 oz Earl Grey Tea; 1.5 oz Milk
Mezcal Mary|Collins|c|b|Celery, Lime wedge|std|2 oz Mezcal; 4 oz Tomato Juice; 0.5 oz Lime Juice; 2 dashes Worcestershire; 3 dashes Hot Sauce; 1 dash Celery Salt
Whisky Yuzu Tea|Collins|c|b|Lemon wheel|std|1.5 oz Japanese Whisky; 0.5 oz Yuzu Juice; 0.75 oz Honey Syrup; 4 oz Iced Tea
Lemon Iced Tea (zero proof)|Collins|c|m|Lemon wheel|std|5 oz Iced Tea; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup
Sparkling Iced Tea (zero proof)|Collins|c|b|Lemon wheel|std|3 oz Iced Tea; 0.5 oz Lemon Juice; 0.25 oz Simple Syrup; top Soda Water
Honey Lemon Soda (zero proof)|Collins|c|b|Lemon wheel|std|0.75 oz Lemon Juice; 0.5 oz Honey Syrup; top Soda Water
Vanilla Cream Coffee (zero proof)|Rocks|c|m||std|3 oz Coffee; 1.5 oz Heavy Cream; 1.25 oz Vanilla Syrup
Mezcal Piña Colada|Wine|x|z|Pineapple, Cherry|std|2 oz Mezcal; 1.5 oz Coconut Cream; 1.5 oz Pineapple Juice; 0.5 oz Lime Juice
Mezcal Espresso Martini|Coupe|n|s|Coffee beans|std|1.5 oz Mezcal; 0.5 oz Coffee Liqueur; 1 oz Espresso; 0.25 oz Simple Syrup
Mezcal Elderflower Collins|Collins|c|s|Lemon wheel|std|1.5 oz Mezcal; 0.75 oz Elderflower Liqueur; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup; top Soda Water
Mezcal Cranberry Soda|Collins|c|b|Lime wedge|std|1.5 oz Mezcal; 1.5 oz Cranberry Juice; 0.25 oz Lime Juice; top Soda Water
Campari Paloma|Collins|c|b|Grapefruit slice|std|1.5 oz Blanco Tequila; 0.75 oz Campari; 1 oz Grapefruit Juice; 0.5 oz Lime Juice; 0.5 oz Agave Syrup; top Soda Water; rim Salt
Cranberry Ginger Fizz (zero proof)|Collins|c|b|Lime wedge|std|2 oz Cranberry Juice; top Ginger Ale
Mezcal White Russian|Rocks|c|b||std|1.5 oz Mezcal; 1 oz Coffee Liqueur; 1 oz Heavy Cream
Mezcal Pineapple Sour|Rocks|c|s|Lime wheel|std|2 oz Mezcal; 1.5 oz Pineapple Juice; 0.75 oz Lime Juice; 0.5 oz Agave Syrup
Mezcal Mojito|Collins|c|b|Mint|std|2 oz Mezcal; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 8 leaves Mint; top Soda Water
Mezcal Cucumber Gimlet|Coupe|x|m|Cucumber slice|std|2 oz Mezcal; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 4 slices Cucumber
Mezcal Julep|Rocks|r|t|Mint|std|2.25 oz Mezcal; 0.25 oz Agave Syrup; 8 leaves Mint
Mezcal Apple Sour|Rocks|c|s|Apple slice|std|1.5 oz Mezcal; 1.5 oz Apple Juice; 0.75 oz Lemon Juice; 0.5 oz Agave Syrup
Mezcal Apple Highball|Collins|c|b|Apple slice|std|1.5 oz Mezcal; 3 oz Apple Juice; 0.25 oz Lime Juice; top Ginger Ale
Smoky Apple Old Fashioned|Rocks|r|t|Orange twist|std|1 oz Mezcal; 1 oz Applejack; 0.25 oz Demerara Syrup; 2 dashes Angostura Bitters
Mezcal Bramble|Rocks|x|s|Lemon wheel|std|1.5 oz Mezcal; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup; 0.5 oz Crème de Mûre
Mezcal Elderflower Margarita|Rocks|c|s|Lime wheel|std|1.5 oz Mezcal; 0.75 oz Elderflower Liqueur; 0.75 oz Lime Juice; 0.25 oz Agave Syrup
Honey Fig Sour|Rocks|c|s|Lemon wheel|std|2 oz Bourbon; 0.75 oz Lemon Juice; 0.5 oz Fig Syrup; 0.25 oz Honey Syrup
Smoky Old Fashioned|Rocks|r|t|Orange twist|std|1.75 oz Scotch; 0.25 oz Laphroaig; 0.25 oz Demerara Syrup; 2 dashes Angostura Bitters
Smoky Scotch Sour|Rocks|c|s|Lemon wheel|std|1.5 oz Scotch; 0.5 oz Laphroaig; 0.75 oz Lemon Juice; 0.75 oz Honey Syrup
Smoky Rob Roy|Coupe|n|t|Cherry|std|1.75 oz Scotch; 0.25 oz Laphroaig; 1 oz Sweet Vermouth; 2 dashes Angostura Bitters
Smoky Scotch Highball|Collins|c|b|Lemon twist|std|1.5 oz Scotch; 0.25 oz Laphroaig; top Soda Water
Smoky Iced Tea (zero proof)|Collins|c|m|Lemon wheel|std|5 oz Lapsang Souchong Tea; 0.5 oz Lemon Juice; 0.5 oz Honey Syrup
Smoky Arnold Palmer (zero proof)|Collins|c|b|Lemon wheel|std|3 oz Lapsang Souchong Tea; 3 oz Lemonade
Smoky Tea Fizz (zero proof)|Collins|c|b|Lemon wheel|std|3 oz Lapsang Souchong Tea; 0.5 oz Lemon Juice; 0.5 oz Honey Syrup; top Soda Water
Smoky Grapefruit Cooler (zero proof)|Collins|c|b|Grapefruit slice|std|3 oz Lapsang Souchong Tea; 2 oz Grapefruit Juice; 0.5 oz Honey Syrup; top Soda Water
Coffee Old Fashioned (zero proof)|Rocks|c|t|Orange twist|std|3 oz Cold Brew Coffee; 0.25 oz Maple Syrup; 2 dashes Angostura Bitters
Tea Old Fashioned (zero proof)|Rocks|c|t|Orange twist|std|3.5 oz Black Tea; 1 barspoon Demerara Syrup; 2 dashes Angostura Bitters
Cherry Tea Manhattan (zero proof)|Coupe|n|t|Cherry|std|2.5 oz Black Tea; 1 oz Cherry Juice; 0.25 oz Honey Syrup; 2 dashes Angostura Bitters
Jasmine Orchard (zero proof)|Coupe|n|t|Apple slice|std|2.5 oz Jasmine Tea; 1.5 oz Apple Juice; 0.25 oz Honey Syrup
Egg Cream (zero proof)|Collins|n|b||std|2 oz Milk; 1.5 oz Chocolate Syrup; top Soda Water
Mango Lassi (zero proof)|Collins|c|z||std|3 oz Yogurt; 2.5 oz Mango Purée; 0.5 oz Honey Syrup
London Fog (zero proof)|Mug|n|b||std|4 oz Earl Grey Tea; 3 oz Milk; 0.5 oz Vanilla Syrup
Italian Cream Soda (zero proof)|Collins|c|b||std|1 oz Raspberry Syrup; 1 oz Heavy Cream; top Soda Water
Orgeat Iced Coffee (zero proof)|Rocks|c|s||std|3 oz Cold Brew Coffee; 0.75 oz Orgeat; 0.75 oz Heavy Cream
Grapefruit Tonic (zero proof)|Collins|c|b|Grapefruit slice|std|3 oz Grapefruit Juice; top Tonic Water
Cranberry Tonic (zero proof)|Collins|c|b|Lime wedge|std|2 oz Cranberry Juice; 0.25 oz Lime Juice; top Tonic Water
Garden Tonic (zero proof)|Collins|c|b|Cucumber slice|std|4 slices Cucumber; 6 leaves Basil; 0.5 oz Lime Juice; top Tonic Water
Pineapple Basil Smash (zero proof)|Rocks|c|s|Basil leaf|std|2.5 oz Pineapple Juice; 6 leaves Basil; 0.5 oz Lime Juice; 0.25 oz Simple Syrup
Raspberry Tea Sour (zero proof)|Coupe|n|s|Lemon twist|std|2 oz Black Tea; 0.75 oz Raspberry Syrup; 0.75 oz Lemon Juice; 0.75 oz Egg White
Pear Mule (zero proof)|Mug|c|b|Pear slice|std|2 oz Pear Juice; 0.5 oz Lime Juice; top Ginger Beer
Elderflower Fizz (zero proof)|Collins|c|b|Lemon wheel|std|0.75 oz Elderflower Syrup; 0.75 oz Lemon Juice; top Soda Water
Mezcal Hibiscus Cooler|Collins|c|b|Lime wheel|std|1.5 oz Mezcal; 0.75 oz Hibiscus Syrup; 0.75 oz Lime Juice; top Soda Water
Mezcal Hibiscus Margarita|Rocks|c|s|Lime wheel|std|1.5 oz Mezcal; 0.75 oz Hibiscus Syrup; 0.75 oz Lime Juice; 0.25 oz Triple Sec
Vodka Basil Smash|Rocks|c|m|Basil sprig|std|2 oz Vodka; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; 8 leaves Basil|A Gin Basil Smash for people who don't drink gin
Vodka Bramble|Rocks|x|s|Blackberry|std|2 oz Vodka; 1 oz Lemon Juice; 0.5 oz Simple Syrup; 0.5 oz Crème de Mûre|A Bramble with vodka in place of the gin
Cucumber Mint Cooler|Collins|c|m|Cucumber slice, Mint sprig|std|2 oz Vodka; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 4 slices Cucumber; 8 leaves Mint; top Soda Water|A Mojito that swapped rum for vodka and picked up cucumber
Grapefruit Elderflower Martini|Coupe|n|s|Grapefruit twist|std|1.5 oz Vodka; 0.75 oz Elderflower Liqueur; 1 oz Grapefruit Juice; 0.25 oz Lemon Juice|A light, floral one for a warm night
Vodka Paloma|Collins|c|b|Lime wedge|std|2 oz Vodka; 0.5 oz Lime Juice; top Grapefruit Soda; rim Salt|A Paloma for people who skip tequila
Pear Ginger Martini|Coupe|n|s|Pear slice|std|1.5 oz Vodka; 0.75 oz Pear Liqueur; 0.75 oz Lemon Juice; 0.5 oz Ginger Syrup|A fall drink that works all year
Vodka Bee's Knees|Coupe|n|s|Lemon twist|std|2 oz Vodka; 0.75 oz Lemon Juice; 0.75 oz Honey Syrup|A Bee's Knees with vodka, so the honey comes through
Aperol Vodka Sour|Rocks|c|s|Orange slice|std|1.5 oz Vodka; 0.75 oz Aperol; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup|A Whiskey Sour's summer cousin, a little bitter
Passion Fruit Mule|Mug|c|b|Lime wheel|std|1.5 oz Vodka; 0.5 oz Passion Fruit Syrup; 0.5 oz Lime Juice; top Ginger Beer|A Moscow Mule back from the tropics
Pomegranate Vodka Sour|Coupe|n|s|Lemon twist|std|2 oz Vodka; 0.75 oz Lemon Juice; 0.75 oz Grenadine|A Jack Rose with vodka: tart, red and simple
Coconut Espresso Martini|Martini|n|s|Coffee beans|std|1.5 oz Vodka; 1 oz Espresso; 0.75 oz Coffee Liqueur; 0.5 oz Coconut Cream|An Espresso Martini on vacation
Maple Espresso Martini|Martini|n|s|Coffee beans|std|1.5 oz Vodka; 1 oz Espresso; 0.5 oz Coffee Liqueur; 0.5 oz Maple Syrup|An Espresso Martini that went to Vermont
Cucumber Jalapeño Vodka Gimlet|Rocks|c|m|Cucumber slice|std|2 oz Vodka; 0.75 oz Lime Juice; 0.75 oz Simple Syrup; 3 slices Cucumber; 2 slices Jalapeño|A Gimlet that cools you down and then doesn't
Raspberry Lemon Drop|Martini|n|s|Lemon twist|std|2 oz Vodka; 0.75 oz Lemon Juice; 0.5 oz Raspberry Syrup; 0.5 oz Triple Sec; rim Sugar|A Lemon Drop with raspberry in place of some of the sugar
Limoncello Collins|Collins|c|b|Lemon wheel, Mint sprig|std|1.5 oz Vodka; 0.75 oz Limoncello; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup; top Soda Water|A lemonade for grown-ups
French 76|Flute|n|s|Lemon twist|std|1 oz Vodka; 0.5 oz Lemon Juice; 0.5 oz Simple Syrup; top Champagne|A French 75 with vodka. One up, hence the name
Balalaika|Coupe|n|s|Orange twist|std|1.5 oz Vodka; 0.75 oz Triple Sec; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup|A Sidecar with vodka, named for the Russian guitar
Flirtini|Martini|n|s|Cherry|std|1 oz Vodka; 0.5 oz Triple Sec; 1.5 oz Pineapple Juice; top Champagne|From the Cosmo years: pineapple, vodka and bubbles
Cucumber Vodka Highball|Collins|c|m|Cucumber slice|std|2 oz Vodka; 0.5 oz Lime Juice; 4 slices Cucumber; 1 dash Saline; top Soda Water|A vodka soda with something to say
Grapefruit Vodka Highball|Collins|c|b|Grapefruit twist|std|2 oz Vodka; 1 oz Grapefruit Juice; 0.25 oz Lime Juice; top Soda Water|A Greyhound stretched long and dry
Elderflower Vodka Soda|Collins|c|b|Lemon twist|std|1.5 oz Vodka; 0.5 oz Elderflower Liqueur; 0.25 oz Lemon Juice; top Soda Water|A vodka soda that smells like a garden
Basil Vodka Rickey|Collins|c|m|Basil sprig|std|2 oz Vodka; 0.75 oz Lime Juice; 6 leaves Basil; 1 barspoon Simple Syrup; top Soda Water|A Rickey is a sour with the sugar left out. This one keeps a spoonful
`;
const NOTE = { 'Vodka Cranberry': 'Also called a Cape Codder', 'Kir Royale': 'Listed under the Kir', 'The Slope': 'Julie Reiner, Clover Club, Brooklyn', Newark: 'John Deragon and Jim Meehan, PDT, New York', 'Caribbean Queen': 'Natasha Bermudez, Llama San, New York', 'Away Colors': 'Zack Gelnaw-Rubin, Lion Lion', "Day-O' Fashioned": 'Robin Berwick, Bird of Paradise, Houston', Bushwick: 'Phil Ward, Death & Co, New York', Bensonhurst: 'Chad Solomon, Pegu Club, New York', 'Perfect BQE': 'Ivy Mix, Clover Club, Brooklyn', "Widow's Kiss": 'George Kappeler, New York, 1895', Conference: 'Brian Miller, Death & Co, New York', 'Elder Fashion': 'Phil Ward, Death & Co, New York', 'Elderflower Manhattan': 'Simon Difford', 'Venceremos': 'Won the 2016 Bacardí Legacy global final. Gn Chan, Angel\'s Share, New York', 'Clarita': 'Won the 2017 Bacardí Legacy global final. Ran Van Ongevalle, The Pharmacy, Belgium', 'Mariel': 'Runner-up, 2017 Bacardí Legacy global final. Kentaro Satoh, Yokohama', 'Anything Else': 'Runner-up, 2016 Bacardí Legacy global final. Lizaveta Molyavka, Minsk', 'Penicillin': 'Sam Ross, Milk & Honey, New York', 'Old Cuban': 'Audrey Saunders, New York', 'Naked and Famous': 'Joaquín Simó, Death & Co, New York', 'Oaxaca Old Fashioned': 'Phil Ward, Death & Co, New York', 'White Negroni': 'Wayne Collins', 'Amen Corner': 'Nick Brown, New York', 'Apóstol': 'Runner-up, 2017 Bacardí Legacy global final. Grace Tsai, Tainan', 'Greenpoint': 'Michael McIlroy, Milk & Honey, New York', 'Red Hook': 'Enzo Errico, Milk & Honey, New York', 'Carroll Gardens': 'Joaquín Simó', 'Guillotine': 'Yanni Kehagiaras, San Francisco', 'Revolver': 'Jon Santer, San Francisco', 'Division Bell': 'Phil Ward, Mayahuel, New York', 'Namesake': 'Tommy Klus, Portland, Oregon', 'Fall Manhattan': 'Chris Goggins, Chicago', 'Porn Star Martini': 'Douglas Ankrah, London' };
// The researched drinks live in bars.js, made by src/build.js; an eighth part says who made the drink and what it won.
const BARS = typeof module !== 'undefined' ? (process.env.NOBARS ? null : require('./bars.js')) : root.BARS;
// Modern drinks by named bartenders, from modern.js, made by src/modern.js: each with its maker, year and a short story.
const MODERN = typeof module !== 'undefined' ? (process.env.NOBARS ? null : require('./modern.js')) : root.MODERN;
const drinks = (LIST.trim() + HOUSE.trimEnd() + (BARS ? '\n' + BARS.text.trim() : '') + (MODERN ? '\n' + MODERN.text.trim() : '')).split('\n').map(r => r.split('|')).filter(r => r[6] !== 'x'), from = {};
const HOUSED = new Set((LIST.trim() + HOUSE.trimEnd()).split('\n').map(r => r.split('|')[0])); // a story in modern.js belongs to its own drink only
const text = drinks.map(([name, glass, ice, how, garnish, src, pours, who]) => { const [p, page] = src.split(/:(.*)/), S = page ? PAGE[p] : SRC[p]; const nm = name.replace(' (zero proof)', ''), M = (p === 'op' || p === 'std' && MODERN && !HOUSED.has(name)) && MODERN.story[nm]; from[nm] = { by: who || NOTE[name] || '', name: M && M.at || S[0], url: S[1] + (page || ''), src: p, ...(M ? { modern: true, year: M.year, tale: M.tale } : {}) }; return [`# ${name}`, 'Glass: ' + glass, 'Ice: ' + ICE[ice], 'Method: ' + HOW[how], ...pours.split('; '), garnish && 'Garnish: ' + garnish].filter(Boolean).join('\n'); }).join('\n\n');
// The reader files these by guesswork, so say where they stand.
const SHELF = { 'Irish Cream': 'liqueurs', 'Olive Brine': 'extras', 'Peach Schnapps': 'liqueurs', 'Apple Schnapps': 'liqueurs', Galliano: 'liqueurs', 'Iced Tea': 'extras', Lemonade: 'extras', 'Lime Wedges': 'extras', 'Tonic Water': 'bubbles', 'Ginger Ale': 'bubbles', Cola: 'bubbles', 'Sparkling Wine': 'bubbles', 'Fernet-Branca': 'liqueurs', Averna: 'liqueurs', Strega: 'liqueurs', 'Pineapple Liqueur': 'liqueurs', 'Cold Brew Coffee': 'extras', 'Rose Water': 'bitters', 'Dry Sherry': 'wine', 'Japanese Whisky': 'spirits', Montenegro: 'liqueurs', 'Yellow Chartreuse': 'liqueurs', 'Amer Picon': 'liqueurs', 'Amaro Nardini': 'liqueurs', 'Punt e Mes': 'wine', 'Bowmore Scotch': 'spirits', Applejack: 'spirits', 'Pedro Ximénez Sherry': 'wine', 'Grand Marnier': 'liqueurs', 'Ginger Syrup': 'syrups', Worcestershire: 'bitters', 'Hot Sauce': 'bitters', 'Sesame Oil': 'bitters', 'White Wine': 'wine', 'Red Chili': 'extras', 'Vanilla Sugar': 'extras', 'Egg Yolk': 'extras', 'Aged Rum': 'spirits', 'IPA Beer': 'bubbles', 'Coconut Water': 'juices', 'Cucumber Juice': 'juices', 'Clove': 'extras', "Melon Liqueur": 'liqueurs', "Blue Curaçao": 'liqueurs', "Lychee Liqueur": 'liqueurs', "Limoncello": 'liqueurs', "Becherovka": 'liqueurs', "Advocaat": 'liqueurs', "Pimm's No. 1": 'liqueurs', "Licor 43": 'liqueurs', "Sloe Gin": 'liqueurs', "Lager": 'bubbles', "Stout": 'bubbles', "Hard Cider": 'bubbles', "Clamato Juice": 'juices', "Grape Juice": 'juices', "Apple Juice": 'juices', "Mandarin Juice": 'juices', "Berry Soda": 'bubbles', "Lemon-Lime Soda": 'bubbles', "Grapefruit Soda": 'bubbles', "White Port": 'wine', "Butter": 'extras', "Hot Water": 'extras', "Whipped Cream": 'extras', "Strawberries": 'extras', "Jalapeño": 'extras', "Celery Salt": 'extras', "Canadian Whisky": 'spirits', "Orange Slices": 'extras', "Strawberry Purée": 'syrups', "Whole Egg": 'extras' };
for (const x of [BARS, MODERN]) if (x) for (const n in x.shelf) SHELF[n] = SHELF[n] || x.shelf[n];
// Who made the drinks everybody knows, where, and the story that goes with them. In our own words; where the credit is disputed, it says so.
const TALE = `
Penicillin|Sam Ross, Milk & Honey, New York|2005|A Gold Rush with ginger, and a little smoky Scotch poured over the top so you smell it first
Oaxaca Old Fashioned|Phil Ward, Death & Co, New York|2007|Tequila and mezcal in place of the whiskey. For a lot of people it was the first mezcal drink they loved
Naked and Famous|Joaquín Simó, Death & Co, New York|2011|Simó calls it the child of a Last Word and a Paper Plane, conceived in Oaxaca
Old Cuban|Audrey Saunders, New York||A Mojito dressed up for the evening: aged rum, and Champagne where the soda was
Tommy's Margarita|Julio Bermejo, Tommy’s, San Francisco||No orange liqueur. Just tequila, lime and agave, so the tequila does the talking
Red Hook|Enzo Errico, Milk & Honey, New York||The first of a family of Manhattans named for Brooklyn neighborhoods
Bushwick|Phil Ward, Death & Co, New York||One of the Manhattans named for Brooklyn neighborhoods
The Slope|Julie Reiner, Clover Club, Brooklyn||Named for Park Slope, and one of a family of Brooklyn Manhattans
White Negroni|Wayne Collins, London||An English bartender in France, making a Negroni from French bottles
Ramos Gin Fizz|Henry Ramos, New Orleans|1888|Ramos kept a line of shakers behind the bar, because each one takes minutes of shaking
Pegu Club|||The house drink of a British officers’ club in Rangoon, Burma
Piña Colada|San Juan, Puerto Rico||Two hotels and a restaurant in San Juan each say they made it first
Queen's Park Swizzle|Queen’s Park Hotel, Trinidad||
Bamboo|Louis Eppinger, Yokohama, Japan||From the 1890s, and an easy one: sherry and vermouth, no spirits
Porn Star Martini|Douglas Ankrah, London||The Champagne comes on the side. Sip it between tastes
Old Fashioned|||By the 1880s bars were adding so much to a whiskey cocktail that people asked for one the old-fashioned way
Manhattan|New York||It was already a standard in the 1880s, and nobody can prove who made the first one
Negroni|Florence, Italy|1919|The story goes that Count Camillo Negroni wanted his Americano stronger, so gin took the place of the soda
Dry Martini|||It started sweet. Every decade since has made it drier
Daiquiri|Near Santiago de Cuba||Named for a beach and an iron mine. The engineer Jennings Cox usually gets the credit
Margarita|Mexico||At least half a dozen bartenders have claimed it. Nobody has won the argument
Sidecar|Paris or London||Both cities claim it, from just after the First World War
Cosmopolitan|Toby Cecchini, The Odeon, New York|1988|The version everybody knows started as a drink for the staff. For a paler pink, pour ½ oz of cranberry
Mojito|Havana, Cuba||
Espresso Martini|Dick Bradsell, London||From the 1980s. The bar’s coffee machine sat right beside the vodka
Boulevardier|Harry McElhone’s bar, Paris|1927|Named for a magazine run by Erskine Gwynne, an American in Paris
Sazerac|New Orleans||Louisiana named it New Orleans’ official cocktail in 2008
Gimlet|||Lime cordial went to sea with the British navy, and the gin followed
Tom Collins|||In 1874 New Yorkers sent each other looking for a loudmouth named Tom Collins, who didn’t exist
French 75|Paris||Named for a French field gun, because of the kick
Moscow Mule|Los Angeles|1941|One man couldn’t sell his vodka and another couldn’t sell his ginger beer
Dark 'n' Stormy|Bermuda||
Mai Tai|Victor Bergeron, Trader Vic’s, Oakland|1944|A guest from Tahiti took a sip and called it maita’i, meaning good
Aperol Spritz|Northern Italy||
Caipirinha|Brazil||It is Brazil’s national cocktail
Long Island Iced Tea|Robert Butt, Long Island|1972|There is no tea in it
Roy Rogers|||Named for the movie cowboy
Shirley Temple|||Named for the child star, who said they never liked it
Arnold Palmer|||The golfer ordered it so often that other people asked for one too
Americano|Italy||Italian bars are said to have named it for the Americans who kept ordering it
Bellini|Giuseppe Cipriani, Harry’s Bar, Venice||The pink reminded Cipriani of a painting by Giovanni Bellini
Black Russian|Gustave Tops, Hotel Metropole, Brussels|1949|Made for the American ambassador to Luxembourg
Bloody Mary|Fernand Petiot, Paris and New York||
Cuba Libre|Cuba||The name means free Cuba
Garibaldi|Italy||Red for Garibaldi’s shirts, orange for Sicily
Grasshopper|New Orleans||Tujague’s in New Orleans says it started there
Irish Coffee|Joe Sheridan, Foynes, Ireland||Made in the 1940s for passengers off the flying boats, cold and stuck for the night
Kir|Dijon, France||Named for Félix Kir, the mayor who served it to every visitor
Mint Julep|The American South||The drink of the Kentucky Derby
Singapore Sling|Ngiam Tong Boon, Raffles Hotel, Singapore||
Tequila Sunrise|The Trident, Sausalito||The Rolling Stones took it on their 1972 tour
Vesper|Ian Fleming, in Casino Royale|1953|James Bond orders it and names it for Vesper Lynd
Rob Roy|New York||Named for an operetta that opened on Broadway in 1894
Gibson|||A Martini, except for the onion
Paloma|Mexico||The name means dove
Ranch Water|West Texas||
White Russian|||The Big Lebowski brought it back
Last Word|Detroit Athletic Club||Forgotten for half a century until Murray Stenson put it on in Seattle in the 2000s
Paper Plane|Sam Ross, New York|2008|Made for the opening of The Violet Hour in Chicago, and named for an M.I.A. song
Bramble|Dick Bradsell, London||From the 1980s, and named for picking blackberries as a child
Aviation|Hugo Ensslin, New York|1917|The violet liqueur was so hard to find that most books left it out for decades
Brandy Crusta|Joseph Santini, New Orleans||From the 1850s. The Sidecar and the Margarita both descend from it
Clover Club|Philadelphia||Named for a men’s club that met at the Bellevue-Stratford Hotel
Corpse Reviver No. 2|Harry Craddock, The Savoy, London|1930|Craddock warned that four in swift succession would unrevive the corpse
Gin Basil Smash|Joerg Meyer, Le Lion, Hamburg|2008|
Hanky Panky|Ada Coleman, The Savoy, London||Made for the actor Charles Hawtrey, who drained it and said “by Jove, that is the real hanky-panky”
Hemingway Special|El Floridita, Havana||Hemingway wanted it with no sugar and twice the rum
Horse's Neck|||The name is for the long curl of lemon peel
Jungle Bird|Kuala Lumpur Hilton, Malaysia||From the 1970s, and one of the few tiki drinks with Campari
Martinez|||From the 1880s, and usually called the Martini’s parent
Mary Pickford|Havana, Cuba||From Prohibition, when bartenders and movie stars both went to Cuba
New York Sour|||The red wine is floated on top, so you smell it before you taste the whiskey
Pisco Punch|Duncan Nicol, Bank Exchange, San Francisco||Nicol never gave out the whole recipe
Pisco Sour|Victor Morris, Lima||An American bartender’s answer to the Whiskey Sour, from the 1920s
Remember the Maine|Charles H. Baker|1939|Baker drank it in Havana during the 1933 revolution, with gunfire outside
Russian Spring Punch|Dick Bradsell, London||From the same bartender as the Espresso Martini
Spicy Fifty|Salvatore Calabrese, London||
Suffering Bastard|Joe Scialom, Shepheard’s Hotel, Cairo|1942|Made as a hangover cure in wartime Cairo
Trinidad Sour|Giuseppe González, New York||It uses an ounce and a half of bitters where most drinks use two dashes
Vieux Carré|Walter Bergeron, Hotel Monteleone, New Orleans||The name is French for the old square, the French Quarter
White Lady|London||
Gold Rush|T.J. Siegal, Milk & Honey, New York||A Whiskey Sour with honey for sugar, and now a classic of its own
Kingston Negroni|Joaquín Simó, New York||Funky Jamaican rum where the gin would be
Black Manhattan|Todd Smith, Bourbon & Branch, San Francisco||Amaro takes the place of the vermouth
Bobby Burns|||Named for the Scottish poet
Bijou|||The name is French for jewel: gin for diamond, vermouth for ruby, Chartreuse for emerald
El Presidente|Havana, Cuba||Named for a Cuban president
Kentucky Maid|Sam Ross, Milk & Honey, New York||From the bartender who made the Penicillin
Scofflaw|Harry’s New York Bar, Paris|1924|The word was coined that year for people who ignored Prohibition
Clara Bow|||Named for the star of silent films
Blood and Sand|||Named for the 1922 film with Rudolph Valentino as a bullfighter
Tuxedo|New York||Named for the club at Tuxedo Park, which also gave the jacket its name
Bee's Knees|||A 1920s way to say the best there is
Red Snapper|New York||A Bloody Mary with gin
Three Dots and a Dash|Donn Beach||Three dots and a dash is Morse code for V, for victory
20th Century|C. A. Tuck, London|1937|Named for the express train between New York and Chicago
Brown Derby|Los Angeles||Named for a hat-shaped restaurant in Hollywood’s golden age
Pendennis Club|Louisville, Kentucky||
Hotel Nacional|Havana, Cuba||
Lion's Tail|London|1937|It first showed up in the Café Royal’s book
French Pearl|Audrey Saunders, Pegu Club, New York||
Sherry Cobbler|||In the 1800s it did more than any other drink to make the straw popular
Fernandito|Córdoba, Argentina||Fernet and cola, poured by the jug in Argentina
Rabo de Galo|Brazil||The name is Portuguese for rooster’s tail
Mezcal Negroni|||A Negroni with smoke where the gin was
Pete’s Word|||A Last Word with smoky Scotch in place of the gin
Whiskey Smash|||A Julep with lemon. Dale DeGroff brought it back in New York
Canchánchara|Trinidad, Cuba||Older than the Daiquiri, and drunk by the fighters in Cuba’s wars of independence
Egg Cream|New York||A soda fountain classic with no egg and no cream in it
Mango Lassi|Northern India||Yogurt, fruit and a little honey, thick enough to stand in for dessert
London Fog|Vancouver, Canada||An Earl Grey latte. In spite of the name, it isn’t from London
Italian Cream Soda|San Francisco||Italian syrups and American soda, with cream sinking through it
Virgin Mary|||A Bloody Mary without the vodka. The spice does the work
`.trim().split('\n').map(r => r.split('|')), tale = Object.fromEntries(TALE.map(([n, by, year, t]) => [n, { by, year: +year || 0, tale: t }]));
const api = { text, from, tale, SHELF, drinks: E => E.parseMenu(text).drinks.map(d => ({ ...d, lines: d.lines.map(l => SHELF[l.name] ? { ...l, shelf: SHELF[l.name] } : l) })) };
if (typeof module !== 'undefined') module.exports = api; else root.WORLD = api;
})(typeof window !== 'undefined' ? window : globalThis);
