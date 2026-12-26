// Drinks from outside the bar's own lists: published classics, modern classics and competition winners.
// Every recipe comes from the source named on its line. Metric recipes use 30 ml to the ounce, rounded to the nearest quarter ounce.
// name | glass | ice | method | garnish | source | pours
(function (root) {
const SRC = {
  iba: ['IBA official list', 'https://iba-world.com/cocktails/all-cocktails/'], gus: ["Old Gus' Roadmug Recipes", 'https://callmepartario.github.io/og-rr/'],
  punch: ['Punch', 'https://punchdrink.com/recipes/'], diff: ["Difford's Guide", 'https://www.diffordsguide.com/cocktails/'], manual: ['The Manual', 'https://www.themanual.com/food-and-drink/revolver-cocktail-recipe/'], whisky: ['Whisky Advocate', 'https://whiskyadvocate.com/Punt-e-Mes-and-Whisky-Cocktail-Recipes'], void: ['Voidstar cocktails', 'https://voidstar.com/cocktails'],
  kin: ['Kindred Cocktails', 'https://kindredcocktails.com/cocktail/conference'], coffee: ['The Manual', 'https://themanual.com/food-and-drink/best-coffee-cocktails'],
  kos: ['Kevin Kos', 'https://www.kevinkos.com/post/ten-modern-classic-cocktails'],
};
// A source with its own page: "liquor:gin-and-tonic" opens that recipe.
const PAGE = { sb: ["Straub's Manual of Mixed Drinks, 1913", 'https://archive.org/details/corrected-ocr-1913-'], en: ['Recipes for Mixed Drinks by Hugo Ensslin, 1917', 'https://archive.org/details/corrected-ocr-1917-'], ar: ['The Savoy Cocktail Book, 1930', 'https://archive.org/details/'], az: ['Haus Alpenz', 'https://alpenz.com/'], lc: ["Laird's", 'https://www.lairdandcompany.com/'], sg: ['St-Germain', 'https://www.stgermainliqueur.com/'], ir: ['Drinks Ireland', 'https://www.ibec.ie/'], ac: ['enRoute', 'https://enroute.aircanada.com/'], mr: ['Mr Black', 'https://www.mrblack.co/'], ba: ["Bar Assistant open recipes", 'https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/'], wa: ["Whisky Advocate", 'https://whiskyadvocate.com/'], ch: ["Chowhound", 'https://www.chowhound.com/'], sv: ["Saveur", 'https://www.saveur.com/'], ly: ["Lyre's", 'https://lyres.com/products/'], su: ["Sunset", 'https://sunset.com/'], gm: ["Good Morning America", 'https://www.goodmorningamerica.com/'], dm: ["Dan Murphy's", 'https://www.danmurphys.com.au/'], fr: ["Food Republic", 'https://www.foodrepublic.com/'], tw: ["Twist Travel", 'https://twisttravelmag.com/'], sl: ["Sur La Table", 'https://www.surlatable.com/'], er: ["Edible Rhody", 'https://ediblerhody.ediblecommunities.com/'], bv: ["BevMo", 'https://bevmo.com/'], mm: ["Make Me a Cocktail", 'https://makemeacocktail.com/'], mx: ["The Mixer", 'https://www.themixer.com/'], yh: ["Yahoo Food", 'https://www.yahoo.com/'], dg: ["Difford's Guide", 'https://www.diffordsguide.com/'], to: ['Time Out', 'https://www.timeout.com/'], kp: ['Kanpai Navi', 'https://kanpai-navi.com/'], mj: ["Men's Journal", 'https://www.mensjournal.com/'], oc: ['Occasional Cocktails', 'https://occasionalcocktails.com/'], qb: ['Queen Bee Mixology', 'https://www.queenbeemixology.com/'], bs: ['Barsol Pisco', 'https://www.barsolpisco.com/'], pt: ['Patrón', 'https://www.patrontequila.com/'], cp: ['Copal', 'https://drinkcopal.com/'], mb: ['My Bartender', 'https://mybartender.com/'], bm: ['Bar Magazine', 'https://barmagazine.co.uk/'], ab: ['Australian Bartender', 'https://australianbartender.com.au/'], liquor: ['Liquor.com', 'https://www.liquor.com/recipes/'], liq2: ['Liquor.com', 'https://www.liquor.com/'], spruce: ['The Spruce Eats', 'https://www.thespruceeats.com/'], iba: ['IBA official list', 'https://iba-world.com/iba-cocktail/'], aod: ['Art of Drink', 'https://www.artofdrink.com/recipe/'], patron: ['Patrón', 'https://www.patrontequila.com/cocktails/patron-silver/'], recipes: ['Allrecipes', 'https://www.allrecipes.com/recipe/'], mess: ['A Beautiful Mess', 'https://abeautifulmess.com/'] };
const HOW = { s: 'Shake and strain', d: 'Shake and double strain', t: 'Stir and strain', m: 'Muddle, shake and double strain', b: 'Build in the glass', z: 'Blend with ice' }, ICE = { n: 'None', c: 'Cubes', r: 'Big rock', x: 'Crushed' };
const LIST = `
Gin and Tonic|Collins|c|b|Lime wheel|liquor:gin-and-tonic|2 oz Gin; 4 oz Tonic Water
Vodka Soda|Collins|c|b|Lemon wedge|liquor:vodka-soda|2 oz Vodka; top Soda Water
Vodka Cranberry|Collins|c|b||liquor:cape-codder|1.5 oz Vodka; top Cranberry Juice
Greyhound|Rocks|c|b||liquor:greyhound|1.5 oz Vodka; top Grapefruit Juice
Salty Dog|Rocks|c|b|Grapefruit slice|liquor:salty-dog|1.5 oz Gin; 3 oz Grapefruit Juice; rim Salt
Screwdriver|Collins|c|b||liquor:screwdriver|1.5 oz Vodka; top Orange Juice
Whiskey Ginger|Collins|c|b||liquor:ginger-ale-highball|1.5 oz Rye; top Ginger Ale
Whiskey and Coke|Rocks|c|b||aod:jack-and-coke|1.5 oz Bourbon; 4 oz Cola
Whiskey Highball|Collins|c|b||liq2:whiskey-highball-cocktail-recipe-5085252|2 oz Bourbon; 4 oz Soda Water
Kentucky Mule|Mug|c|b|Mint sprig|liquor:kentucky-mule|2 oz Bourbon; 0.5 oz Lime Juice; top Ginger Beer
Mexican Mule|Mug|c|b|Lime wedge|patron:jalisco-mule.html|2 oz Tequila; 0.5 oz Lime Juice; 3 oz Ginger Beer
Tequila Soda|Collins|c|b|Lime wheel|spruce:tequila-soda-recipe-5075193|2 oz Tequila; 0.5 oz Lime Juice; top Soda Water
Ranch Water|Collins|c|b|Lime wedge|liq2:ranch-water-cocktail-recipe-5496343|1.5 oz Blanco Tequila; 0.5 oz Lime Juice; top Soda Water
White Russian|Rocks|c|b||liquor:white-russian|2 oz Vodka; 1 oz Coffee Liqueur; 1 oz Heavy Cream
Mudslide|Rocks|n|s||liquor:mudslide|1 oz Vodka; 1 oz Coffee Liqueur; 1 oz Irish Cream; 1.5 oz Heavy Cream
Dirty Martini|Martini|n|t|Olive|liquor:dirty-martini|2.5 oz Gin; 0.5 oz Dry Vermouth; 0.5 oz Olive Brine
Vodka Martini|Martini|n|t|Lemon twist|liq2:vodka-martini-cocktail-recipe-5076791|2.5 oz Vodka; 0.5 oz Dry Vermouth; 1 dash Orange Bitters
Caipirinha|Rocks|x|b||iba:caipirinha|2 oz Cachaça; add Lime Wedges; 4 barspoons Sugar
Long Island Iced Tea|Collins|c|b|Lemon slice|iba:long-island-iced-tea|0.5 oz Vodka; 0.5 oz Tequila; 0.5 oz White Rum; 0.5 oz Gin; 0.5 oz Cointreau; 0.75 oz Lemon Juice; 1 oz Simple Syrup; top Cola
Sex on the Beach|Collins|c|b|Orange slice|iba:sex-on-the-beach|1.25 oz Vodka; 0.75 oz Peach Schnapps; 1.25 oz Orange Juice; 1.25 oz Cranberry Juice
Bay Breeze|Collins|c|b|Lime wheel|liq2:bay-breeze-cocktail-recipe-5181821|1.5 oz Vodka; 3 oz Cranberry Juice; 1.5 oz Pineapple Juice
Madras|Collins|c|b||spruce:madras-cocktail-recipe-759318|1.5 oz Vodka; 3 oz Cranberry Juice; 1 oz Orange Juice
Harvey Wallbanger|Collins|c|b|Orange slice|liquor:harvey-wallbanger|1.25 oz Vodka; 0.5 oz Galliano; 3 oz Orange Juice
Hugo Spritz|Wine|c|b|Mint sprig|liq2:hugo-spritz-cocktail-recipe-5194222|1.5 oz Elderflower Liqueur; 2 oz Sparkling Wine; 2 oz Soda Water
Kir Royale|Flute|n|b|Lemon twist|liquor:how-to-make-a-kir-royale|0.5 oz Crème de Cassis; top Champagne
Apple Martini|Martini|n|s||spruce:apple-martini-recipe-759579|1.5 oz Vodka; 0.5 oz Apple Schnapps; 0.25 oz Lemon Juice
Shirley Temple (zero proof)|Collins|c|b|Cherry|liquor:shirley-temple|0.5 oz Grenadine; 0.25 oz Lime Juice; 5 oz Ginger Ale
Arnold Palmer (zero proof)|Collins|c|b||recipes:221303/the-arnold-palmer/|5 oz Lemonade; 5 oz Iced Tea
Virgin Mojito (zero proof)|Collins|c|b||mess:virgin-mojito/|1 oz Lime Juice; 1 oz Simple Syrup; 10 leaves Mint; top Soda Water
Roy Rogers (zero proof)|Collins|c|b|Cherry|spruce:easy-roy-rogers-recipe-759797|0.5 oz Grenadine; 6 oz Cola
Virgin Mary (zero proof)|Collins|c|b||spruce:virgin-mary-mocktail-recipe-760925|3 oz Tomato Juice; 0.5 oz Lemon Juice; 1 dash Worcestershire; 2 dashes Hot Sauce
Alexander|Coupe|n|s||iba|1 oz Cognac; 1 oz Crème de Cacao; 1 oz Heavy Cream
Americano|Rocks|c|b|Orange slice|iba|1 oz Campari; 1 oz Sweet Vermouth; top Soda Water
Angel Face|Coupe|n|s||iba|1 oz Gin; 1 oz Apricot Liqueur; 1 oz Apple Brandy
Bee's Knees|Coupe|n|s|Lemon twist|iba|1.75 oz Gin; 2 barspoons Honey Syrup; 0.75 oz Lemon Juice; 0.75 oz Orange Juice
Bellini|Flute|n|b||iba|1.75 oz Peach Purée; 3.25 oz Prosecco
Between the Sheets|Coupe|n|s||iba|1 oz White Rum; 1 oz Cognac; 1 oz Triple Sec; 0.75 oz Lemon Juice
Black Russian|Rocks|c|t||iba|1.75 oz Vodka; 0.75 oz Coffee Liqueur
Bloody Mary|Collins|c|t|Lemon wedge|iba|1.5 oz Vodka; 3 oz Tomato Juice; 0.5 oz Lemon Juice; 2 dashes Worcestershire; add Hot Sauce
Brandy Crusta|Coupe|n|t|Lemon twist|iba|1.75 oz Cognac; 0.25 oz Maraschino Liqueur; 1 barspoon Dry Curaçao; 0.5 oz Lemon Juice; 1 barspoon Simple Syrup; 2 dashes Angostura Bitters
Cardinale|Martini|n|t|Lemon twist|iba|1.25 oz Gin; 0.75 oz Dry Vermouth; 0.25 oz Campari
Champagne Cocktail|Flute|n|b|Orange twist|iba|3 oz Champagne; 0.25 oz Cognac; 2 dashes Angostura Bitters; 1 barspoon Sugar
Chartreuse Swizzle|Collins|x|b|Mint, Pineapple|iba|1.5 oz Green Chartreuse; 1 oz Pineapple Juice; 0.75 oz Lime Juice; 0.5 oz Falernum
Clover Club|Coupe|n|d|Raspberries|iba|1.5 oz Gin; 0.5 oz Raspberry Syrup; 0.5 oz Lemon Juice; add Egg White
Corpse Reviver No. 2|Coupe|n|s|Orange twist|iba|1 oz Gin; 1 oz Cointreau; 1 oz Lillet Blanc; 1 oz Lemon Juice; 1 dash Absinthe
Cuba Libre|Collins|c|b|Lime wedge|iba|1.75 oz White Rum; 4 oz Cola; 0.25 oz Lime Juice
Don's Special Daiquiri|Coupe|x|s||iba|1 oz Aged Rum; 0.5 oz White Rum; 0.5 oz Passion Fruit Syrup; 0.5 oz Lime Juice; 0.5 oz Honey Syrup
French Connection|Rocks|c|b||iba|1.25 oz Cognac; 1.25 oz Amaretto
French Martini|Martini|n|s|Lemon twist|iba|1.5 oz Vodka; 0.5 oz Raspberry Liqueur; 0.5 oz Pineapple Juice
Garibaldi|Collins|c|b|Orange wedge|iba|1.5 oz Campari; 4 oz Orange Juice
Gin Basil Smash|Rocks|c|m|Basil|iba|2 oz Gin; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup; 10 leaves Basil
Gin Fizz|Collins|n|s|Lemon wheel|iba|1.5 oz Gin; 1 oz Lemon Juice; 0.25 oz Simple Syrup; top Soda Water
Grasshopper|Coupe|n|s|Mint|iba|0.75 oz Crème de Cacao; 0.75 oz Crème de Menthe; 0.75 oz Heavy Cream
Hanky Panky|Coupe|n|t|Orange twist|iba|1.5 oz Gin; 1.5 oz Sweet Vermouth; 0.25 oz Fernet-Branca
Hemingway Special|Coupe|n|s|Lime wheel|iba|2 oz White Rum; 1.25 oz Grapefruit Juice; 0.5 oz Maraschino Liqueur; 0.5 oz Lime Juice
Horse's Neck|Collins|c|b|Lemon twist|iba|1.25 oz Cognac; 4 oz Ginger Ale; 1 dash Angostura Bitters
Illegal|Rocks|c|s||iba|1 oz Mezcal; 0.5 oz White Rum; 0.5 oz Falernum; 1 barspoon Maraschino Liqueur; 0.75 oz Lime Juice; 0.5 oz Simple Syrup; add Egg White
Irish Coffee|Mug|n|b||iba|1.75 oz Irish Whiskey; 4 oz Coffee; 1.75 oz Heavy Cream; 1 barspoon Sugar
Jungle Bird|Rocks|c|s|Pineapple|iba|1.5 oz Cruzan Black Strap Rum; 0.75 oz Campari; 1.5 oz Pineapple Juice; 0.5 oz Lime Juice; 0.5 oz Demerara Syrup
Kir|Wine|n|b||iba|3 oz White Wine; 0.25 oz Crème de Cassis
Lemon Drop Martini|Martini|n|s|Lemon twist|iba|1 oz Vodka; 0.75 oz Triple Sec; 0.5 oz Lemon Juice
Martinez|Coupe|n|t|Lemon twist|iba|1.5 oz Gin; 1.5 oz Sweet Vermouth; 1 barspoon Maraschino Liqueur; 2 dashes Orange Bitters
Mary Pickford|Coupe|n|s||iba|1.5 oz White Rum; 1.5 oz Pineapple Juice; 0.25 oz Maraschino Liqueur; 1 barspoon Grenadine
Mimosa|Flute|n|b|Orange twist|iba|2.5 oz Orange Juice; 2.5 oz Prosecco
Mint Julep|Rocks|x|b|Mint|iba|2 oz Bourbon; 1 barspoon Sugar; 8 leaves Mint
Monkey Gland|Coupe|n|s||iba|1.5 oz Gin; 1.5 oz Orange Juice; 0.5 oz Absinthe; 0.5 oz Grenadine
Naked and Famous|Coupe|n|s||iba|0.75 oz Mezcal; 0.75 oz Yellow Chartreuse; 0.75 oz Aperol; 0.75 oz Lime Juice
New York Sour|Rocks|c|s|Lemon twist|iba|2 oz Bourbon; 0.75 oz Simple Syrup; 1 oz Lemon Juice; 0.5 oz Red Wine; add Egg White
Old Cuban|Coupe|n|m|Mint|punch|1.5 oz Aged Rum; 0.75 oz Lime Juice; 1 oz Simple Syrup; 6 leaves Mint; 2 dashes Angostura Bitters; 2 oz Champagne
Paradise|Coupe|n|s||iba|1 oz Gin; 0.75 oz Apricot Liqueur; 0.5 oz Orange Juice
Penicillin|Rocks|r|s|Candied ginger|punch|2 oz Scotch; 0.75 oz Honey Ginger Syrup; 0.75 oz Lemon Juice; 0.25 oz Laphroaig
Piña Colada|Wine|x|s|Pineapple|iba|1.75 oz White Rum; 1 oz Coconut Cream; 1.75 oz Pineapple Juice
Pisco Punch|Wine|c|d||iba|2 oz Pisco; 0.75 oz Pineapple Juice; 0.5 oz Simple Syrup; 0.5 oz Lemon Juice; 1 oz White Wine; add Clove
Pisco Sour|Coupe|n|s||iba|2 oz Pisco; 1 oz Lemon Juice; 0.75 oz Simple Syrup; add Egg White
Porn Star Martini|Coupe|n|d|Passion fruit|punch|1.5 oz Vanilla Vodka; 0.5 oz Passion Fruit Liqueur; 2 oz Passion Fruit Purée; 2 barspoons Vanilla Sugar
Porto Flip|Coupe|n|s|Nutmeg|iba|0.5 oz Cognac; 1.5 oz Tawny Port; add Egg Yolk
Rabo de Galo|Rocks|c|b|Orange twist|iba|2 oz Cachaça; 0.75 oz Sweet Vermouth; 0.5 oz Cynar
Remember the Maine|Coupe|n|t|Lemon twist|iba|2 oz Rye; 0.75 oz Sweet Vermouth; 0.5 oz Cherry Liqueur; rinse Absinthe
Russian Spring Punch|Collins|c|s|Blackberries|iba|0.75 oz Vodka; 0.75 oz Lemon Juice; 0.5 oz Crème de Cassis; 0.25 oz Simple Syrup; top Sparkling Wine
Rusty Nail|Rocks|r|b|Lemon twist|iba|1.5 oz Scotch; 0.75 oz Drambuie
Sea Breeze|Collins|c|b|Orange twist|iba|1.25 oz Vodka; 4 oz Cranberry Juice; 1 oz Grapefruit Juice
Singapore Sling|Collins|c|s|Pineapple, Cherry|iba|1 oz Gin; 0.5 oz Cherry Liqueur; 0.25 oz Cointreau; 0.25 oz Benedictine; 4 oz Pineapple Juice; 0.5 oz Lime Juice; 0.25 oz Grenadine; 1 dash Angostura Bitters
South Side|Coupe|n|d|Mint|iba|2 oz Gin; 1 oz Lemon Juice; 0.5 oz Simple Syrup; 6 leaves Mint
Spicy Fifty|Coupe|n|d||iba|1.75 oz Vanilla Vodka; 0.5 oz Elderflower Cordial; 0.5 oz Lime Juice; 0.25 oz Honey Syrup; 2 slices Red Chili
Stinger|Martini|n|t|Mint|iba|1.75 oz Cognac; 0.75 oz Crème de Menthe
Suffering Bastard|Collins|c|s|Mint|iba|1 oz Cognac; 1 oz Gin; 0.5 oz Lime Juice; 2 dashes Angostura Bitters; top Ginger Beer
Tequila Sunrise|Collins|c|b|Orange slice|iba|1.5 oz Tequila; 3 oz Orange Juice; 0.5 oz Grenadine
Tipperary|Martini|n|t|Orange slice|iba|1.75 oz Irish Whiskey; 0.75 oz Sweet Vermouth; 0.5 oz Green Chartreuse; 2 dashes Angostura Bitters
Tommy's Margarita|Rocks|c|s|Lime wheel|iba|2 oz Tequila; 1 oz Lime Juice; 1 oz Agave Syrup
Trinidad Sour|Coupe|n|s||iba|1.5 oz Angostura Bitters; 1 oz Orgeat; 0.75 oz Lemon Juice; 0.5 oz Rye
Vesper|Martini|n|s|Lemon twist|iba|1.5 oz Gin; 0.5 oz Vodka; 0.25 oz Lillet Blanc
Vieux Carré|Rocks|r|t|Orange twist|iba|1 oz Rye; 1 oz Cognac; 1 oz Sweet Vermouth; 1 barspoon Benedictine; 2 dashes Peychaud's Bitters
White Lady|Coupe|n|s||iba|1.25 oz Gin; 1 oz Triple Sec; 0.75 oz Lemon Juice
Blood and Sand|Coupe|n|s|Orange twist|diff|0.75 oz Scotch; 0.75 oz Cherry Liqueur; 0.75 oz Sweet Vermouth; 0.75 oz Orange Juice
Bronx|Coupe|n|s|Orange twist|diff|1.5 oz Gin; 0.75 oz Sweet Vermouth; 0.5 oz Dry Vermouth; 1 oz Orange Juice; 1 dash Orange Bitters
Ward Eight|Coupe|n|s|Cherry|diff|2 oz Rye; 0.75 oz Lemon Juice; 0.75 oz Orange Juice; 0.25 oz Simple Syrup; 1 barspoon Grenadine
Gold Rush|Rocks|r|s||punch|2 oz Bourbon; 0.75 oz Lemon Juice; 0.75 oz Honey Syrup
Kingston Negroni|Rocks|r|t|Orange twist|punch|1 oz Aged Rum; 1 oz Campari; 1 oz Sweet Vermouth
Oaxaca Old Fashioned|Rocks|r|t|Orange twist|kos|1.5 oz Reposado Tequila; 0.5 oz Mezcal; 2 barspoons Agave Syrup; 2 dashes Angostura Bitters; 2 drops Saline
Whiskey Smash|Rocks|x|m|Mint, Lemon wheel|diff|2 oz Bourbon; 0.75 oz Lemon Juice; 0.5 oz Simple Syrup; 8 leaves Mint
Black Manhattan|Coupe|n|t|Cherry|gus|2 oz Rye; 1 oz Averna; 2 dashes Angostura Bitters; 2 dashes Orange Bitters
Bobby Burns|Coupe|n|t|Lemon twist|gus|2 oz Scotch; 1 oz Sweet Vermouth; 0.5 oz Drambuie
Godfather|Rocks|r|t||gus|2 oz Scotch; 0.25 oz Amaretto
Night Tripper|Rocks|r|t|Orange twist|gus|1.75 oz Bourbon; 0.75 oz Averna; 0.5 oz Strega; 2 dashes Peychaud's Bitters
Re-Animator|Rocks|r|t||gus|1.5 oz Rye; 1.5 oz Amaro Nonino
Rob Roy|Coupe|n|t|Cherry|gus|2 oz Scotch; 1 oz Sweet Vermouth; 2 dashes Angostura Bitters
Sentimental Gentleman|Rocks|r|t||gus|2 oz Scotch; 0.5 oz Benedictine; 0.5 oz Walnut Liqueur
Toronto|Rocks|r|t|Orange twist|gus|2 oz Rye; 0.5 oz Fernet-Branca; 0.25 oz Maple Syrup; 2 dashes Angostura Bitters
Bijou|Coupe|n|t|Cherry|gus|1.25 oz Gin; 0.75 oz Sweet Vermouth; 0.25 oz Green Chartreuse; 1 dash Orange Bitters
Deep Blue Sea|Coupe|n|t|Lemon twist|gus|2 oz Gin; 0.75 oz Bianco Vermouth; 0.25 oz Crème de Violette; 1 dash Orange Bitters
Misty Roses|Coupe|n|t|Lemon twist|gus|2 oz Mezcal; 1 oz Dry Vermouth; 2 dashes Peychaud's Bitters; rinse Absinthe; add Salt
El Presidente|Coupe|n|t|Orange twist|gus|1.5 oz White Rum; 0.75 oz Bianco Vermouth; 0.25 oz Dry Curaçao; 1 barspoon Grenadine
Averna Sour|Rocks|c|s||gus|1.5 oz Averna; 0.75 oz Bourbon; 0.75 oz Lemon Juice; 0.25 oz Simple Syrup; 0.5 oz Egg White
Japanese Cocktail|Coupe|n|s||gus|1.5 oz Cognac; 0.75 oz Orgeat; 0.75 oz Lemon Juice; 2 dashes Peychaud's Bitters
Kentucky Maid|Rocks|c|s||gus|2 oz Bourbon; 0.5 oz Elderflower Liqueur; 0.75 oz Lemon Juice; 0.75 oz Simple Syrup
Oaxacanite|Coupe|n|s||gus|1 oz Mezcal; 1 oz Tequila; 0.75 oz Honey Syrup; 0.75 oz Lime Juice; 2 dashes Angostura Bitters
Scofflaw|Coupe|n|s||gus|1.5 oz Rye; 1 oz Dry Vermouth; 0.5 oz Lemon Juice; 0.25 oz Grenadine; 2 dashes Orange Bitters
See No Evil|Rocks|c|s||gus|1.5 oz Mezcal; 0.75 oz Orgeat; 0.75 oz Lime Juice; 3 dashes Hot Sauce
Clara Bow|Coupe|n|m||gus|1.5 oz Bourbon; 0.75 oz Lemon Juice; 0.5 oz Grenadine; 0.5 oz Elderflower Liqueur; 6 leaves Mint
Haystack|Coupe|n|s||gus|1 oz Bourbon; 0.75 oz Suze; 0.75 oz Apricot Liqueur; 0.5 oz Lemon Juice
Brandy Alexander|Coupe|n|s|Nutmeg|gus|2 oz Cognac; 1 oz Crème de Cacao; 1 oz Heavy Cream
White Negroni|Rocks|r|t|Lemon twist|punch|1.5 oz Gin; 0.75 oz Suze; 1 oz Lillet Blanc
Amen Corner|Coupe|n|m|Cherry|punch|2 oz Bourbon; 1 oz Aperol; 0.75 oz Amaro Nonino; 5 leaves Mint
Venceremos|Rocks|c|s||diff|1.5 oz Bacardi Rum; 0.5 oz Coconut Liqueur; 0.75 oz Pineapple Juice; 0.5 oz Cucumber Juice; 1 barspoon Lime Juice; 1 dash Sesame Oil
Clarita|Coupe|n|t||diff|2 oz Aged Rum; 0.25 oz Amontillado Sherry; 1 barspoon Crème de Cacao; 2 dashes Absinthe; 1 dash Saline
Mariel|Coupe|n|s|Cinnamon|diff|1.25 oz Aged Rum; 0.75 oz Orange Juice; 0.5 oz Coconut Water; 0.25 oz Honey Syrup; 2 dashes Absinthe
Anything Else|Rocks|r|s|Grapefruit twist|diff|1.75 oz Bacardi Rum; 0.25 oz Campari; 0.5 oz Lemon Juice; 0.5 oz Honey Syrup; 1 oz IPA Beer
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
Guillotine|Coupe|n|t||punch|1.5 oz Mezcal; 1 oz Cynar; 0.5 oz Dry Vermouth
Carroll Gardens|Coupe|n|t|Lemon twist|punch|2 oz Rye; 0.5 oz Punt e Mes; 0.5 oz Amaro Nardini; 1 barspoon Maraschino Liqueur
Red Hook|Coupe|n|t||punch|2 oz Rye; 0.5 oz Punt e Mes; 0.25 oz Maraschino Liqueur
Greenpoint|Coupe|n|t|Lemon twist|diff|2 oz Rye; 0.5 oz Yellow Chartreuse; 0.5 oz Sweet Vermouth; 2 dashes Angostura Bitters; 1 dash Orange Bitters
Division Bell|Coupe|n|s|Grapefruit twist|diff|1 oz Mezcal; 0.75 oz Aperol; 0.5 oz Maraschino Liqueur; 0.75 oz Lime Juice
Revolver|Coupe|n|t|Orange twist|manual|2 oz Bourbon; 0.5 oz Coffee Liqueur; 2 dashes Orange Bitters
Namesake|Rocks|r|t|Orange twist|whisky|1.5 oz Bowmore Scotch; 0.5 oz Punt e Mes; 0.5 oz Cynar; 0.5 oz Cherry Liqueur; 1 dash Orange Bitters
Fall Manhattan|Coupe|n|t|Orange twist|whisky|1.5 oz Irish Whiskey; 0.5 oz Punt e Mes; 0.5 oz Applejack; 1 barspoon Honey Syrup
Sicilian Boulevardier|Rocks|r|t|Cherry, Orange slice|void|1.75 oz Bourbon; 0.75 oz Averna; 0.75 oz Campari
Apóstol|Rocks|n|t|Orange twist, Cinnamon|diff|1.25 oz Aged Rum; 0.5 oz Rye; 0.5 oz Pedro Ximénez Sherry; 0.25 oz Crème de Cacao
The Slope|Coupe|n|t||punch|2.5 oz Rye; 0.75 oz Punt e Mes; 0.25 oz Apricot Liqueur; 1 dash Angostura Bitters
Newark|Coupe|n|t||punch|2 oz Apple Brandy; 1 oz Sweet Vermouth; 0.25 oz Fernet-Branca; 0.25 oz Maraschino Liqueur
Diamondback|Coupe|n|t||punch|1.5 oz Rye; 0.75 oz Applejack; 0.75 oz Yellow Chartreuse
Caribbean Queen|Rocks|r|t|Dried pineapple|punch|1 oz Amontillado Sherry; 1 oz Japanese Whisky; 0.5 oz Banana Liqueur; 1 barspoon Aged Rum; 0.5 barspoon Pineapple Liqueur; 2 dashes Angostura Bitters
Away Colors|Rocks|c|t|Orange twist|punch|2 oz Aged Rum; 0.5 oz Fernet-Branca; 0.5 oz Banana Liqueur
Day-O' Fashioned|Rocks|c|t|Orange slice, Cherry|punch|0.75 oz Rye; 0.75 oz Dark Rum; 0.25 oz Banana Liqueur; 1 barspoon Cold Brew Coffee; 2 dashes Angostura Bitters
Bushwick|Coupe|n|t||punch|2 oz Rye; 0.75 oz Sweet Vermouth; 0.25 oz Maraschino Liqueur; 0.25 oz Amer Picon
Bensonhurst|Nick & Nora|n|t||punch|2 oz Rye; 1 oz Dry Vermouth; 2 barspoons Maraschino Liqueur; 1 barspoon Cynar
Perfect BQE|Nick & Nora|n|t|Cherry|punch|2 oz Rye; 0.5 oz Sweet Vermouth; 0.5 oz Dry Vermouth; 0.25 oz Green Chartreuse; 1 barspoon Maraschino Liqueur
Adonis|Coupe|n|t|Orange twist|punch|2 oz Dry Sherry; 1 oz Sweet Vermouth; 2 dashes Orange Bitters
Widow's Kiss|Nick & Nora|n|t|Cherry|diff|1.5 oz Apple Brandy; 0.5 oz Benedictine; 0.5 oz Yellow Chartreuse; 2 dashes Angostura Bitters
Conference|Rocks|c|t|Orange twist, Lemon twist|kin|0.5 oz Rye; 0.5 oz Bourbon; 0.5 oz Cognac; 0.5 oz Apple Brandy; 1 barspoon Demerara Syrup; 2 dashes Angostura Bitters; 1 dash Chocolate Bitters
Elder Fashion|Rocks|c|t|Grapefruit twist|diff|2 oz Gin; 0.75 oz Elderflower Liqueur; 2 dashes Orange Bitters
Elderflower Manhattan|Coupe|n|t|Cherry|diff|2 oz Bourbon; 1 oz Elderflower Liqueur; 0.5 oz Dry Vermouth; 2 dashes Angostura Bitters
Three-Card Monte|Coupe|n|t|Orange twist|coffee|1 oz Coffee Liqueur; 1 oz Brandy; 1 oz Montenegro; rinse Green Chartreuse
Turbo Prop|Coupe|n|s|Lemon twist|coffee|1 oz Coffee Liqueur; 1 oz Bourbon; 1 oz Aperol; 1 oz Lemon Juice; 1 dash Rose Water
Casino|Rocks|c|s|Lemon twist and a cherry|iba:casino/|1.25 oz Gin; 0.25 oz Maraschino Liqueur; 0.25 oz Lemon Juice; 2 dashes Orange Bitters
Tuxedo|Coupe|n|t|Lemon twist and a cherry|iba:tuxedo/|1 oz Gin; 1 oz Dry Vermouth; 0.5 barspoon Maraschino Liqueur; 0.25 barspoon Absinthe; 3 dashes Orange Bitters
`;
const NOTE = { 'Vodka Cranberry': 'Also called a Cape Codder', 'Mexican Mule': 'Published as the Jalisco Mule', 'Whiskey Ginger': 'Published as the Ginger Ale Highball', 'The Slope': 'Julie Reiner, Clover Club, Brooklyn', Newark: 'John Deragon and Jim Meehan, PDT, New York', 'Caribbean Queen': 'Natasha Bermudez, Llama San, New York', 'Away Colors': 'Zack Gelnaw-Rubin, Lion Lion', "Day-O' Fashioned": 'Robin Berwick, Bird of Paradise, Houston', Bushwick: 'Phil Ward, Death & Co, New York', Bensonhurst: 'Chad Solomon, Pegu Club, New York', 'Perfect BQE': 'Ivy Mix, Clover Club, Brooklyn', "Widow's Kiss": 'George Kappeler, New York, 1895', Conference: 'Brian Miller, Death & Co, New York', 'Elder Fashion': 'Phil Ward, Death & Co, New York', 'Elderflower Manhattan': 'Simon Difford', 'Venceremos': 'Won the 2016 Bacardí Legacy global final. Gn Chan, Angel\'s Share, New York', 'Clarita': 'Won the 2017 Bacardí Legacy global final. Ran Van Ongevalle, The Pharmacy, Belgium', 'Mariel': 'Runner-up, 2017 Bacardí Legacy global final. Kentaro Satoh, Yokohama', 'Anything Else': 'Runner-up, 2016 Bacardí Legacy global final. Lizaveta Molyavka, Minsk', 'Penicillin': 'Sam Ross, Milk & Honey, New York', 'Old Cuban': 'Audrey Saunders, New York', 'Naked and Famous': 'Joaquín Simó, Death & Co, New York', 'Oaxaca Old Fashioned': 'Phil Ward, Death & Co, New York', 'White Negroni': 'Wayne Collins', 'Amen Corner': 'Nick Brown, New York', 'Apóstol': 'Runner-up, 2017 Bacardí Legacy global final. Grace Tsai, Tainan', 'Greenpoint': 'Michael McIlroy, Milk & Honey, New York', 'Red Hook': 'Enzo Errico, Milk & Honey, New York', 'Carroll Gardens': 'Joaquín Simó', 'Guillotine': 'Yanni Kehagiaras, San Francisco', 'Revolver': 'Jon Santer, San Francisco', 'Division Bell': 'Phil Ward, Mayahuel, New York', 'Namesake': 'Tommy Klus, Portland, Oregon', 'Fall Manhattan': 'Chris Goggins, Chicago', 'Porn Star Martini': 'Douglas Ankrah, London' };
// The researched drinks live in bars.js, made by src/build.js; an eighth part says who made the drink and what it won.
const BARS = typeof module !== 'undefined' ? (process.env.NOBARS ? null : require('./bars.js')) : root.BARS;
const drinks = (LIST.trim() + (BARS ? '\n' + BARS.text.trim() : '')).split('\n').map(r => r.split('|')).filter(r => r[6] !== 'x'), from = {};
const text = drinks.map(([name, glass, ice, how, garnish, src, pours, who]) => { const [p, page] = src.split(/:(.*)/), S = page ? PAGE[p] : SRC[p]; from[name.replace(' (zero proof)', '')] = { by: who || NOTE[name] || '', name: S[0], url: S[1] + (page || '') }; return [`# ${name}`, 'Glass: ' + glass, 'Ice: ' + ICE[ice], 'Method: ' + HOW[how], ...pours.split('; '), garnish && 'Garnish: ' + garnish].filter(Boolean).join('\n'); }).join('\n\n');
// The reader files these by guesswork, so say where they stand.
const SHELF = { 'Irish Cream': 'liqueurs', 'Olive Brine': 'extras', 'Peach Schnapps': 'liqueurs', 'Apple Schnapps': 'liqueurs', Galliano: 'liqueurs', 'Iced Tea': 'extras', Lemonade: 'extras', 'Lime Wedges': 'extras', 'Tonic Water': 'bubbles', 'Ginger Ale': 'bubbles', Cola: 'bubbles', 'Sparkling Wine': 'bubbles', 'Fernet-Branca': 'liqueurs', Averna: 'liqueurs', Strega: 'liqueurs', 'Pineapple Liqueur': 'liqueurs', 'Cold Brew Coffee': 'extras', 'Rose Water': 'bitters', 'Dry Sherry': 'wine', 'Japanese Whisky': 'spirits', Montenegro: 'liqueurs', 'Yellow Chartreuse': 'liqueurs', 'Amer Picon': 'liqueurs', 'Amaro Nardini': 'liqueurs', 'Punt e Mes': 'wine', 'Bowmore Scotch': 'spirits', Applejack: 'spirits', 'Pedro Ximénez Sherry': 'wine', 'Grand Marnier': 'liqueurs', 'Ginger Syrup': 'syrups', Worcestershire: 'bitters', 'Hot Sauce': 'bitters', 'Sesame Oil': 'bitters', 'White Wine': 'wine', 'Red Chili': 'extras', 'Vanilla Sugar': 'extras', 'Egg Yolk': 'extras', 'Aged Rum': 'spirits', 'IPA Beer': 'bubbles', 'Coconut Water': 'juices', 'Cucumber Juice': 'juices', 'Clove': 'extras' };
if (BARS) for (const n in BARS.shelf) SHELF[n] = SHELF[n] || BARS.shelf[n];
const api = { text, from, SHELF, drinks: E => E.parseMenu(text).drinks.map(d => ({ ...d, lines: d.lines.map(l => SHELF[l.name] ? { ...l, shelf: SHELF[l.name] } : l) })) };
if (typeof module !== 'undefined') module.exports = api; else root.WORLD = api;
})(typeof window !== 'undefined' ? window : globalThis);
