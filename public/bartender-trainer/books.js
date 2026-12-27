// Published recipes, open to everyone. Made by art/books.mjs, so change that and not this file.
/* Recipes marked "From: Bar Assistant" come from github.com/bar-assistant/data, under this license:

MIT License

Copyright (c) 2026 Bar Assistant

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(function (root) {
const BOOKS = {
 "published": {
  "name": "Published recipes",
  "book": true,
  "year": 2,
  "note": "Recipes that bars, bartenders and distillers have put online, each with a link to its page.",
  "text": `
# 100 Year Old Cigar
Glass: Coupe
Ice: None
Method: Stir and strain
0.5 barspoon Absinthe
1.75 oz Aged Rum
0.5 oz Benedictine
0.5 oz Cynar
1 barspoon Peated Scotch
1 dash Angostura Bitters
From: Bar Assistant, Maksym Pazuniak | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/100-year-old-cigar

# 20th Century
Glass: Nick & Nora
Ice: None
Method: Shake and strain
1.5 oz Gin
0.75 oz Crème de Cacao
0.75 oz Lillet Blanc
0.5 oz Lemon Juice
Garnish: Lemon Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/20th-century

# A Cooler for Alain
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Suze
1 oz Génépy
4.5 oz Tonic Water
Garnish: Lemon Wedge
From: Haus Alpenz | https://alpenz.com/recipe-BFzq2Hwbp4.html

# Adelita
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Reposado Tequila
1 oz Bianco Vermouth
1 oz Cocchi Americano
1 barspoon Crème de Violette
Garnish: Lemon Wheel
From: Haus Alpenz, Carrie Cole, Boston | https://alpenz.com/recipe-JbbMBKh5m3.html

# Affaire de Famille
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Byrrh
1 oz Gin
1 oz Cocchi Americano
2 dashes Maraschino Liqueur
2 dashes Orange Bitters
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-vITFr0hDpo.html

# Airmail
Glass: Martini
Ice: None
Method: Shake and strain
1.5 oz White Rum
1 oz Champagne
0.5 oz Lime Juice
0.5 oz Honey Syrup
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/airmail

# Alpine Champs-Élysées
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Brandy
0.75 oz Génépy
0.75 oz Lemon Juice
0.5 oz Simple Syrup
2 dashes Angostura Bitters
Garnish: Lemon Twist
From: Haus Alpenz, after the Savoy Cocktail Book | https://alpenz.com/recipe-3qRMztnkYD.html

# Alpine Hug
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Crème de Cacao
1 oz Génépy
1 oz Heavy Cream
Garnish: Chocolate Shavings
From: Haus Alpenz | https://alpenz.com/recipe-iXsjsyaDoU.html

# Alpine Negroni
Glass: Rocks
Ice: Big rock
Method: Stir and strain
1 oz Gin
0.75 oz Suze
0.75 oz Cocchi Americano
0.5 oz Génépy
1 barspoon Crème de Menthe
3 dashes Lemon Bitters
Garnish: Rosemary Sprig
From: Haus Alpenz, after Naren Young, New York | https://alpenz.com/recipe-CdpwRSNltM.html

# Altstadt Collins
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Pine Liqueur
0.5 oz Falernum
0.5 oz Lime Juice
3 oz Lager
Garnish: Rosemary Sprig, Lime Wheel
From: Haus Alpenz, Adam Bernbach, Washington, DC | https://alpenz.com/recipe-Zo1RLIMWkz.html

# Amaro Manhattan
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Bourbon
0.75 oz Cardamaro
0.5 oz Amaro Sfumato
Garnish: Cherry
From: Haus Alpenz | https://alpenz.com/recipe-GqGbaQeiUb.html

# Ancient Mariner's Paloma
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Jamaican Rum
0.5 oz Allspice Dram
0.5 oz Lime Juice
0.25 oz Agave Syrup
top Grapefruit Soda
Garnish: Lime Wheel
From: Haus Alpenz, Ian Burrell | https://alpenz.com/recipe-pMNgt0H88X.html

# Apple Brandy Alexander
Glass: Martini
Ice: None
Method: Shake and strain
1.5 oz Applejack
1 oz Crème de Cacao
1 oz Heavy Cream
Garnish: Nutmeg
From: Laird & Company | https://www.lairdandcompany.com/all-cocktails/laird%27s-blended-applejack

# Apple Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.25 oz Irish Whiskey
0.25 oz Apple Brandy
0.25 oz Simple Syrup
top Soda Water
Garnish: Apple Slice
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Après Ski
Season: winter, spring
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Génépy
3 oz Tonic Water
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-TIuQmW8rYP.html

# Apricot Beer Collins
Glass: Collins
Ice: None
Method: Shake and strain
0.5 oz Old Tom Gin
0.5 oz Apricot Liqueur
0.5 oz Lemon Juice
6 oz Wheat Beer
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-A8epthBech.html

# Apricot Flip
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Cognac
0.75 oz Apricot Liqueur
0.5 oz Simple Syrup
add Whole Egg
Garnish: Nutmeg
From: Haus Alpenz, John Deragon, PDT, New York | https://alpenz.com/recipe-qZP0WfiUb8.html

# Auditing Princeton
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Old Tom Gin
1 oz Byrrh
0.25 oz Simple Syrup
2 dashes Orange Bitters
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-v7KeUc9ptv.html

# Augie March
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Reposado Tequila
0.75 oz Sweet Vermouth
0.5 oz Cynar
Garnish: Cherry
From: Bar Assistant, Phil Ward | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/augie-march

# Autoretrato
Glass: Coupe
Ice: None
Method: Shake and double strain
1 oz Pisco
1 oz Amaretto
1 oz Passion Fruit Syrup
1 oz Agave Syrup
1 oz Lemon Juice
add Egg White
Garnish: Mint Leaf, Dried Flower, Passion Fruit
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/autoretrato

# Auvergne Summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Peach Liqueur
1.5 oz Suze
1.5 oz Soda Water
Garnish: Lemon Wedge, Grapefruit Twist
From: Haus Alpenz | https://alpenz.com/recipe-Pbu2eMUian.html

# B-Side
Glass: Rocks
Ice: Crushed
Method: Shake and strain
1.5 oz Fino Sherry
0.75 oz Crème de Menthe
0.5 oz Old Tom Gin
0.5 oz Lemon Juice
top Soda Water
Garnish: Mint Sprig
From: Haus Alpenz, after Gracy Ramirez, Los Angeles | https://alpenz.com/recipe-gCfKIAWYg6.html

# Bacardi Cocktail
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz White Rum
0.5 oz Lime Juice
0.25 oz Grenadine
1 barspoon Simple Syrup
Garnish: Lime Wheel
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/bacardi-cocktail

# Barracuda
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.5 oz Aged Rum
0.5 oz Galliano
2 oz Pineapple Juice
1 dash Lime Juice
top Prosecco
Garnish: Pineapple Wedge, Cherry
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/barracuda

# Betty Carter
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Bourbon
0.75 oz Pedro Ximénez Sherry
0.5 oz Amaro Nonino
0.75 oz Lemon Juice
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/betty-carter

# Bicicletta
Glass: Wine
Ice: Cubes
Method: Build in the glass
2 oz Aperitivo
3 oz White Wine
1 oz Soda Water
Garnish: Orange Slice
From: Haus Alpenz | https://alpenz.com/recipe-qMNXxgSQxS.html

# Bitter Spritz
Glass: Rocks
Ice: Cubes
Method: Build in the glass
1 oz Cocchi Americano
1 oz Bianco Vermouth
0.5 oz Amaro
1 oz Soda Water
2 oz Sparkling Wine
Garnish: Grapefruit Wedge
From: Haus Alpenz, Dean McHong, Cincinnati | https://alpenz.com/recipe-MBirwpnmQS.html

# Black Walnut Old Fashioned
Glass: Rocks
Ice: Cubes
Method: Stir and strain
2 oz Bourbon
0.75 oz Walnut Liqueur
4 dashes Orange Bitters
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/black-walnut-old-fashioned

# Blond Negroni
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1 oz Gin
1 oz Bianco Vermouth
1 oz Suze
Garnish: Grapefruit Twist
From: Haus Alpenz | https://alpenz.com/recipe-l57Xp2ahB4.html

# Bobby Byrrhns
Glass: Martini
Ice: None
Method: Stir and strain
1.5 oz Scotch
1 oz Byrrh
0.5 oz Benedictine
1 dash Orange Bitters
1 dash Angostura Bitters
Garnish: Grapefruit Twist
From: Haus Alpenz | https://alpenz.com/recipe-GOugbUdJGS.html

# Bog Warrior
Glass: Rocks
Ice: Cubes
Method: Shake and double strain
1.25 oz Peated Scotch
0.75 oz Tawny Port
0.5 oz Lemon Juice
0.5 oz Simple Syrup
3 dashes Orange Bitters
1 dash Angostura Bitters
add Egg White
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Bosc Word
Season: fall, winter
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Gin
0.75 oz Pear Liqueur
0.75 oz Aperitivo
0.75 oz Lime Juice
From: Haus Alpenz, after Scott Holliday, Boston | https://alpenz.com/recipe-Lwb4VBHocL.html

# Bourbon Stone Sour
Glass: Collins
Ice: Cubes
Method: Shake and strain
2 oz Bourbon
1 oz Orange Juice
0.75 oz Simple Syrup
0.5 oz Lemon Juice
Garnish: Orange Slice, Mint Sprig, Cherry
From: Bar Assistant, Vincent Sardi | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/bourbon-stone-sour

# Brown Derby
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Bourbon
1 oz Grapefruit Juice
0.5 oz Honey Syrup
0.25 oz Lemon Juice
Garnish: Grapefruit Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/brown-derby

# Buckhead
Glass: Collins
Ice: None
Method: Build in the glass
1 oz Peach Liqueur
8 oz Wheat Beer
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-bQkVnoqLlE.html

# Campari Spritz
Glass: Wine
Ice: Cubes
Method: Build in the glass
2 oz Campari
3 oz Prosecco
1 oz Soda Water
Garnish: Orange Slice
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/campari-spritz

# Canchànchara
Glass: Rocks
Ice: Crushed
Method: Build in the glass
2 oz White Rum
0.5 oz Lime Juice
0.5 oz Honey Syrup
1.75 oz Water
Garnish: Lime Wedge
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/canchanchara

# Canne Collins
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Rhum Agricole
1 oz Bianco Vermouth
0.75 oz Lemon Juice
0.25 oz Simple Syrup
1 barspoon Crème de Violette
3 oz Soda Water
Garnish: Grapefruit Twist
From: Haus Alpenz | https://alpenz.com/recipe-T6cBRKNyN3.html

# Catalan Cocktail
Glass: Collins
Ice: Cubes
Method: Build in the glass
2.5 oz Byrrh
0.75 oz Gin
3 oz Tonic Water
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-DjFtmg6uX0.html

# Cedar Fever
Glass: Martini
Ice: None
Method: Stir and strain
2 oz Old Tom Gin
0.5 oz Pine Liqueur
0.5 oz Elderflower Liqueur
3 dashes Peychaud's Bitters
Garnish: Lemon Twist
From: Haus Alpenz, Bill Norris, Austin | https://alpenz.com/recipe-y8EIjQuX7p.html

# Champs-Élysées
Glass: Nick & Nora
Ice: None
Method: Shake and strain
1.5 oz Cognac
0.25 oz Green Chartreuse
0.75 oz Lemon Juice
0.5 oz Simple Syrup
1 dash Angostura Bitters
Garnish: Lemon Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/champs-elysees

# Cincuenta Cincuenta
Glass: Nick & Nora
Ice: None
Method: Stir and strain
1.5 oz Blanco Tequila
1.5 oz Strawberry Aperitif
Garnish: Lime Wheel
From: Haus Alpenz | https://alpenz.com/recipe-O37wTNEfQH.html

# Clear and Present Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Suze
1.5 oz Bianco Vermouth
3 oz Soda Water
Garnish: Grapefruit Twist
From: Haus Alpenz | https://alpenz.com/recipe-pDpEfDF0ji.html

# Coffee Negroni
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1 oz Gin
1 oz Campari
1 oz Coffee Liqueur
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/coffee-negroni

# Dead Man's Handle
Glass: Rocks
Ice: Cubes
Method: Shake and strain
1.5 oz Blanco Tequila
0.75 oz Aperol
0.5 oz Lime Juice
0.5 oz Orgeat
Garnish: Tajín
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/dead-mans-handle

# Digging in the Dirt
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Suze
1.5 oz Cardamaro
4.5 oz Tonic Water
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-FU87Ci7f3Q.html

# Drunk Uncle
Glass: Martini
Ice: None
Method: Stir and strain
1.5 oz Peated Scotch
0.75 oz Cynar
0.75 oz Bianco Vermouth
Garnish: Grapefruit Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/drunk-uncle

# Elder Statesman
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Gin
0.5 oz Pear Liqueur
1 barspoon Génépy
1 dash Orange Bitters
Garnish: Lemon Twist
From: Haus Alpenz, after Erick Castro | https://alpenz.com/recipe-KDmhla1z2n.html

# Elderfashioned
Glass: Rocks
Ice: Cubes
Method: Stir and strain
2 oz Scotch
0.75 oz Elderflower Liqueur
2 dashes Angostura Bitters
Garnish: Orange Twist
From: St-Germain | https://www.stgermainliqueur.com/us/en/cocktails/traditional-elderfashioned/

# Elderflower Gin & Tonic
Base: Gin
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Elderflower Liqueur
0.75 oz Gin
top Tonic Water
Garnish: Lime Wedge, Rosemary Sprig
From: St-Germain | https://www.stgermainliqueur.com/us/en/cocktails/st-germain-gin-and-tonic/

# Fernandito
Season: fall, summer
Glass: Rocks
Ice: Cubes
Method: Build in the glass
1.75 oz Fernet-Branca
top Cola
From: International Bartenders Association | https://iba-world.com/iba-cocktail/fernandito/

# First Test Sling
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.5 oz Blanco Tequila
1.5 oz Bianco Vermouth
0.5 oz Lemon Juice
1 barspoon Simple Syrup
3 oz Soda Water
Garnish: Lemon Twist, Strawberry
From: Haus Alpenz | https://alpenz.com/recipe-AFUjg8rQce.html

# Flowering Pear
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Dry Vermouth
1 oz Pear Liqueur
1 dash Absinthe
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-BHylbfcsUN.html

# Fourth Regiment
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Rye
1.5 oz Sweet Vermouth
2 dashes Peychaud's Bitters
2 dashes Orange Bitters
2 dashes Celery Bitters
2 drops Saline
Garnish: Lemon Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/fourth-regiment

# Franch Water
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
1 oz Strawberry Aperitif
3 oz Soda Water
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-xbP6tq2TzU.html

# French Blonde
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Gin
0.75 oz Elderflower Liqueur
0.5 oz Dry Vermouth
1.5 oz Grapefruit Juice
1 dash Lemon Bitters
Garnish: Grapefruit Twist
From: St-Germain | https://www.stgermainliqueur.com/us/en/cocktails/french-blonde/

# French Pearl
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Gin
0.75 oz Lime Juice
0.75 oz Simple Syrup
add Mint
0.25 oz Absinthe
Garnish: Lime Wheel, Mint Sprig
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/french-pearl-2

# Frenchie Negroni
Glass: Rocks
Ice: Cubes
Method: Stir and strain
0.75 oz Elderflower Liqueur
0.75 oz Campari
0.75 oz Sweet Vermouth
0.75 oz Gin
Garnish: Orange Twist
From: St-Germain | https://www.stgermainliqueur.com/us/en/cocktails/frenchie-negroni/

# Full Bore Spritz
Glass: Wine
Ice: Cubes
Method: Build in the glass
1.5 oz Aperitivo
0.5 oz Cocchi Americano
4 oz Soda Water
Garnish: Orange Twist
From: Haus Alpenz | https://alpenz.com/recipe-Xqg7dGDRx0.html

# Gaelic Gardener
Glass: Rocks
Ice: Cubes
Method: Build in the glass
2 oz Irish Whiskey
1 oz Bianco Vermouth
0.5 oz Génépy
2 dashes Celery Bitters
Garnish: Celery Stick
From: Haus Alpenz, Alex Gregg, Houston | https://alpenz.com/recipe-ieaxsnx3nV.html

# Génépy Suisse
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Génépy
0.75 oz Crème de Cacao
0.75 oz Coffee Liqueur
0.75 oz Heavy Cream
3 dashes Absinthe
Garnish: Nutmeg
From: Haus Alpenz, Ryan Maybee, Kansas City | https://alpenz.com/recipe-kYTKRpmmB2.html

# Golden Dream
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Galliano
0.75 oz Triple Sec
0.75 oz Orange Juice
0.25 oz Heavy Cream
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/golden-dream

# Good Christian Pear
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Pear Brandy
1 oz Honey Syrup
0.5 oz Lemon Juice
3 dashes Absinthe
Garnish: Lemon Wheel
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/good-christian-pear

# Grand Collins
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Grand Marnier
0.75 oz Lemon Juice
1 barspoon Simple Syrup
top Soda Water
Garnish: Orange Twist, Raspberry
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/grand-collins

# Green & Black Manhattan
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1.5 oz Rye
1.5 oz Sweet Vermouth
0.5 barspoon Pine Liqueur
Garnish: Grapefruit Twist
From: Haus Alpenz | https://alpenz.com/recipe-0MtOEjfvva.html

# Grog
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Overproof Rum
0.5 oz Lime Juice
0.5 oz Simple Syrup
1.5 oz Water
2 dashes Angostura Bitters
Garnish: Lime Wedge
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/grog

# High Altitude Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Japanese Whisky
0.5 oz Génépy
6 oz Soda Water
Garnish: Lemon Twist
From: Haus Alpenz, Ryan Fitzgerald, San Francisco | https://alpenz.com/recipe-LlkEqHXOpH.html

# Holy Roman Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
2.5 oz Sweet Vermouth
0.5 oz Mezcal
0.25 oz Lime Juice
4 oz Ginger Beer
Garnish: Lime Wedge
From: Haus Alpenz | https://alpenz.com/recipe-NZjkpBNCYQ.html

# Home on the Range
Glass: Rocks
Ice: Big rock
Method: Build in the glass
2 oz Bourbon
0.25 oz Cointreau
0.25 oz Sweet Vermouth
3 dashes Angostura Bitters
Garnish: Lemon Twist, Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/home-on-the-range

# Honey Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.25 oz Irish Whiskey
0.25 oz Honey Syrup
top Soda Water
Garnish: Mint Sprig
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Honeysuckle Daiquiri
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Aged Rum
0.75 oz Lemon Juice
0.5 oz Orange Juice
0.75 oz Honey Syrup
Garnish: Mint Leaf
From: Bar Assistant, David A. Embury | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/honeysuckle-daiquiri

# Hotel Nacional
Glass: Martini
Ice: None
Method: Shake and strain
2 oz Aged Rum
0.5 oz Apricot Liqueur
0.75 oz Pineapple Juice
0.25 oz Simple Syrup
0.25 oz Lime Juice
Garnish: Lime Wheel
From: Haus Alpenz | https://alpenz.com/recipe-44hyvSS4dh.html

# Improved Vodka Tonic
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
0.5 oz Bianco Vermouth
0.25 oz Lime Juice
3 oz Tonic Water
Garnish: Lime Wheel
From: Haus Alpenz | https://alpenz.com/recipe-RNl92CJmJ5.html

# In Vida Veritas
Glass: Martini
Ice: None
Method: Stir and strain
1.5 oz Mezcal
0.75 oz Pine Liqueur
0.75 oz Walnut Liqueur
0.5 oz Benedictine
1 dash Chocolate Bitters
Garnish: Orange Twist
From: Haus Alpenz, Misty Kalkofen, Boston | https://alpenz.com/recipe-TOT26zuDyJ.html

# Irish Lemon Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.25 oz Irish Whiskey
0.5 oz Lemon Juice
2 dashes Angostura Bitters
top Ginger Ale
Garnish: Lemon Wheel
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Irish Tiki Sour
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.75 oz Irish Whiskey
0.75 oz Pineapple Juice
0.75 oz Orange Juice
0.5 oz Lemon Juice
0.5 oz Orgeat
Garnish: Mint Sprig, Orange Slice
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Irish Whiskey Boulevardier
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1.25 oz Irish Whiskey
1.25 oz Sweet Vermouth
1.25 oz Campari
Garnish: Orange Twist
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Irish Whiskey Espresso Martini
Glass: Coupe
Ice: None
Method: Shake and strain
1.25 oz Irish Whiskey
1.25 oz Espresso
0.5 oz Coffee Liqueur
0.25 oz Demerara Syrup
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Irish Whiskey Old Fashioned
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1.75 oz Irish Whiskey
2 dashes Angostura Bitters
1 dash Orange Bitters
0.5 oz Simple Syrup
Garnish: Orange Twist
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Irish Whiskey Sidecar
Glass: Coupe
Ice: None
Method: Shake and strain
1.75 oz Irish Whiskey
0.75 oz Triple Sec
0.75 oz Lemon Juice
Garnish: Orange Twist
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Irish Whiskey Sour
Glass: Rocks
Ice: Cubes
Method: Shake and double strain
1.75 oz Irish Whiskey
0.75 oz Lemon Juice
0.5 oz Simple Syrup
add Egg White
Garnish: Bitters on the Foam
From: Drinks Ireland | https://www.ibec.ie/drinksireland/-/media/documents/drinks-ireland-new-website/irish-whiskey/irish-whiskey-cocktail-booklet.pdf

# Jewel Cocktail
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Génépy
1 oz Gin
1 oz Sweet Vermouth
2 dashes Orange Bitters
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-lfg7DcMY7x.html

# John Collins
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Gin
1 oz Lemon Juice
0.5 oz Simple Syrup
2 oz Soda Water
Garnish: Lemon Wheel, Cherry
From: International Bartenders Association | https://iba-world.com/iba-cocktail/john-collins/

# Juneau
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1.5 oz Pear Brandy
0.5 oz Génépy
0.5 oz Walnut Liqueur
0.5 barspoon Crème de Cacao
2 dashes Angostura Bitters
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-3Dx7q9YQpD.html

# Juneau Suisse
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Pear Brandy
1 oz Heavy Cream
0.5 oz Génépy
0.5 oz Walnut Liqueur
0.5 barspoon Crème de Cacao
2 dashes Angostura Bitters
From: Haus Alpenz | https://alpenz.com/recipe-Ap7acGFOsi.html

# Katinka
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Vodka
0.5 oz Apricot Liqueur
0.5 oz Lime Juice
From: Haus Alpenz, David Embury | https://alpenz.com/recipe-G2mUOQsZth.html

# Kill-Devil
Season: fall, winter
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Rhum Agricole
0.5 oz Green Chartreuse
0.25 oz Demerara Syrup
3 dashes Angostura Bitters
Garnish: Lime Twist
From: Bar Assistant, Erin Williams | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/kill-devil

# Knight Night
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Cognac
1 oz Génépy
1 oz Dry Curaçao
1 dash Angostura Bitters
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-8vqfecjbUi.html

# La Perla
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Reposado Tequila
1.5 oz Manzanilla Sherry
0.75 oz Pear Liqueur
Garnish: Lemon Twist
From: Haus Alpenz, Jacques Bezuidenhout, San Francisco | https://alpenz.com/recipe-6GbZbdNwpu.html

# Lion's Tail
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Bourbon
0.5 oz Allspice Dram
0.5 oz Lime Juice
0.75 barspoon Simple Syrup
1 dash Angostura Bitters
Garnish: Lime Wheel
From: Haus Alpenz | https://alpenz.com/recipe-GQ7koviRwi.html

# Little Valiant
Glass: Rocks
Ice: Cubes
Method: Build in the glass
2 oz Suze
2 oz Cocchi Americano
1 barspoon Lemon Juice
3 dashes Orange Bitters
Garnish: Salt
From: Haus Alpenz, Will Thompson, Boston | https://alpenz.com/recipe-Hh2fvXp59C.html

# Lower Manhattan
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Cardamaro
1 oz Sweet Vermouth
1 dash Orange Bitters
1 dash Angostura Bitters
Garnish: Orange Twist
From: Haus Alpenz | https://alpenz.com/recipe-zXcS4lWMDO.html

# Man O' War
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Bourbon
0.5 oz Dry Curaçao
0.5 oz Sweet Vermouth
0.5 oz Lemon Juice
0.5 barspoon Simple Syrup
Garnish: Cherry, Lemon Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/man-o-war

# Montenegro Spritz
Glass: Wine
Ice: Cubes
Method: Build in the glass
2 oz Montenegro
3 oz Prosecco
1 oz Soda Water
Garnish: Sage Leaf, Orange Slice, Dried Grapefruit
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/montenegro-spritz

# Mosquito Coast
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Aged Rum
0.25 oz Allspice Dram
0.75 oz Lime Juice
0.75 oz Simple Syrup
Garnish: Lime Wheel
From: Haus Alpenz, Phil Ward, New York | https://alpenz.com/recipe-e6iSRgXl79.html

# Mount Washington
Glass: Rocks
Ice: Cubes
Method: Build in the glass
1.5 oz Aperitivo
1.5 oz Bianco Vermouth
1.5 oz Apple Cider
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-34PlxoKQNV.html

# Not Far From A Tree
Glass: Rocks
Ice: Crushed
Method: Build in the glass
12 leaves Mint
1 oz Yellow Chartreuse
1 oz Apple Brandy
2 oz Pear Liqueur
0.25 oz Simple Syrup
1 oz Lime Juice
Garnish: Mint Sprig, Pear Fan
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/not-far-from-a-tree

# Old Flame
Season: fall, winter
Glass: Martini
Ice: None
Method: Shake and strain
1 oz Gin
0.5 oz Triple Sec
0.5 oz Sweet Vermouth
0.5 oz Campari
1 oz Orange Juice
Garnish: Orange Twist
From: Bar Assistant, Dale DeGroff | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/old-flame

# Olivette
Glass: Martini
Ice: None
Method: Stir and strain
0.5 oz Elderflower Liqueur
1 oz Dry Vermouth
1 oz Gin
Garnish: Green Olive
From: St-Germain | https://www.stgermainliqueur.com/us/en/cocktails/olivette/

# Palmetto No. 1
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Jamaican Rum
1 oz Sweet Vermouth
2 dashes Orange Bitters
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/palmetto-no-1

# Palmetto No. 2
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Aged Rum
1 oz Sweet Vermouth
1 dash Orange Bitters
1 dash Angostura Bitters
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/palmetto-no-2

# Pan American Clipper
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Apple Brandy
0.5 oz Lime Juice
1 barspoon Grenadine
1 barspoon Simple Syrup
2 dashes Absinthe
Garnish: Lime Wheel
From: Bar Assistant, St. John Frizell | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/pan-american-clipper

# Paring Down
Glass: Martini
Ice: None
Method: Stir and strain
1.5 oz Pear Liqueur
1.5 oz Dry Vermouth
2 dashes Orange Bitters
From: Haus Alpenz | https://alpenz.com/recipe-F2nhhkkYyF.html

# Peach Whiskey Sour
Glass: Rocks
Ice: Cubes
Method: Shake and double strain
1.5 oz Bourbon
1 oz Peach Liqueur
0.75 oz Lemon Juice
0.5 oz Simple Syrup
add Egg White
Garnish: Orange Twist
From: Haus Alpenz | https://alpenz.com/recipe-UQHZOfzaug.html

# Pear Daisy Buchanan
Glass: Flute
Ice: None
Method: Build in the glass
1 oz Calvados
0.5 oz Pear Liqueur
4 oz Sparkling Wine
Garnish: Lemon Twist
From: Haus Alpenz, Andrew Hotis, New Haven | https://alpenz.com/recipe-2KamzZmBxX.html

# Pear Falls
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Pear Liqueur
1.5 oz Dry Vermouth
3 oz Soda Water
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-hopa8fG78j.html

# Pear Brandy Martini
Glass: Martini
Ice: None
Method: Stir and strain
1 oz Pear Brandy
1 oz Dry Vermouth
2 dashes Orange Bitters
Garnish: Lemon Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/pear-martini

# Pendennis Club
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Gin
1 oz Apricot Liqueur
0.75 oz Lime Juice
3 dashes Peychaud's Bitters
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-X24htzqoEX.html

# Pete’s Word
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Peated Scotch
0.75 oz Maraschino Liqueur
0.75 oz Green Chartreuse
0.75 oz Lime Juice
Garnish: Lime Twist, Dried Lime
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/petes-word

# Petit Boulevardier
Glass: Rocks
Ice: Cubes
Method: Build in the glass
1 oz Cardamaro
1 oz Sweet Vermouth
1 oz Aperitivo
Garnish: Orange Twist
From: Haus Alpenz | https://alpenz.com/recipe-QXfXcxBit4.html

# Pickled Peach Cooler
Glass: Wine
Ice: Cubes
Method: Build in the glass
2.5 oz Dry Vermouth
0.5 oz Peach Liqueur
3 oz Soda Water
Garnish: Lemon Twist
From: Haus Alpenz | https://alpenz.com/recipe-iZZuq4ZPlS.html

# Piemonte Mule
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Vodka
1 oz Cardamaro
0.5 oz Lime Juice
4 oz Ginger Beer
Garnish: Lime Wheel
From: Haus Alpenz | https://alpenz.com/recipe-cd61HEmXnW.html

# Piña Colada (Cuban Style)
Glass: Collins
Ice: Cubes
Method: Shake and strain
2 oz Aged Rum
4 oz Pineapple Juice
0.25 oz Lime Juice
0.25 oz Simple Syrup
Garnish: Lime Wedge
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/pina-colada-cuban-style

# Piña Verde
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Blanco Tequila
1 oz Lime Juice
0.75 oz Génépy
0.75 oz Pineapple Syrup
4 dashes Orange Bitters
Garnish: Pineapple Wedge
From: Haus Alpenz, Ryan Fitzgerald, San Francisco | https://alpenz.com/recipe-rul5fzmTkS.html

# Prado
Glass: Coupe
Ice: None
Method: Shake and double strain
1.5 oz Blanco Tequila
0.75 oz Lime Juice
0.5 oz Maraschino Liqueur
add Egg White
Garnish: Lime Wheel, Cherry, Mint Sprig
From: Bar Assistant, Jesús Gomez | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/prado

# Prime Inspector
Glass: Rocks
Ice: Big rock
Method: Stir and strain
1 oz Apple Brandy
1 oz Averna
1 oz Punt e Mes
1 dash Peychaud's Bitters
Garnish: Orange Twist, Cherry
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/prime-inspector

# Room Key
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.5 oz White Rum
0.5 oz Elderflower Liqueur
0.5 oz Lemon Juice
0.75 oz Ginger Syrup
8 dashes Angostura Bitters
top Soda Water
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/room-key

# Sancti Spiritus
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Aged Rum
0.75 oz Cardamaro
0.75 oz Cocchi Americano
1 barspoon Pear Liqueur
Garnish: Lemon Twist
From: Haus Alpenz, Kellie Thorn, Atlanta | https://alpenz.com/recipe-FHbveOzEo1.html

# Shaft
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Cold Brew Coffee
1 oz Vodka
1 oz Irish Cream
0.5 oz Coffee Liqueur
From: Bar Assistant, Mark Smith | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/shaft

# Sherry Cobbler
Season: fall, summer
Glass: Mug
Ice: Crushed
Method: Shake and strain
3 oz Amontillado Sherry
1 barspoon Sugar
add Orange Slices
add Lemon Wedges
Garnish: Berries, Orange Slice, Lemon Wheel
From: International Bartenders Association | https://iba-world.com/iba-cocktail/sherry-cobbler/

# Shift Drink
Season: fall, summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
3 oz Sweet Vermouth
4 oz Ginger Beer
Garnish: Orange Twist
From: Haus Alpenz, Paul Imbesi | https://alpenz.com/recipe-sq0ZQeW8rA.html

# Sinnerman
Glass: Rocks
Ice: Cubes
Method: Stir and strain
2 oz Sweet Vermouth
0.5 oz Suze
0.5 oz Allspice Dram
Garnish: Orange Twist
From: Haus Alpenz, after Mike Fleming, Westbridge, Cambridge | https://alpenz.com/recipe-atppajJPus.html

# SmokeRoni
Season: fall, winter
Glass: Rocks
Ice: Big rock
Method: Stir and strain
0.5 oz Mezcal
0.5 oz Blanco Tequila
1 oz Sweet Vermouth
1 oz Campari
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/smokeroni

# Stork Club
Glass: Coupe
Ice: None
Method: Shake and double strain
1 oz Gin
1 oz Triple Sec
1.5 oz Orange Juice
0.5 oz Lime Juice
1 dash Angostura Bitters
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/stork-club

# Strasbourg
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Old Tom Gin
1 oz Aquavit
1 oz Dry Vermouth
1 dash Crème de Violette
Garnish: Lemon Twist
From: Haus Alpenz, Sahil Mehta, Boston | https://alpenz.com/recipe-nbgefCaJdt.html

# Strawberry Aperitif Lemonade
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Strawberry Aperitif
4.5 oz Lemonade
Garnish: Lemon Wheel
From: Haus Alpenz | https://alpenz.com/recipe-Z2vwxp6jFo.html

# Sud Sud Est
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Cognac
1 oz Byrrh
0.5 oz Simple Syrup
From: Haus Alpenz | https://alpenz.com/recipe-Og0BSKWLsY.html

# The Artist
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Gin
0.5 oz Crème de Violette
0.5 oz Bianco Vermouth
1 dash Orange Bitters
From: Haus Alpenz, Sarah Goyne | https://alpenz.com/recipe-f7y5CYXkXO.html

# The Grand Leopold
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Cognac
0.75 oz Byrrh
0.25 oz Dry Curaçao
0.25 oz Lemon Juice
1 dash Peychaud's Bitters
Garnish: Lemon Twist
From: Haus Alpenz, Alex O'Keefe, Bentonville | https://alpenz.com/recipe-lBhFF1LKZ1.html

# The Last Rainstorm
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz White Rum
1 oz Coconut Rum
1 oz Green Chartreuse
1 oz Lime Juice
1 drop Saline
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/the-last-rainstorm

# The Mean Fiddler
Glass: Nick & Nora
Ice: None
Method: Stir and strain
1 oz Irish Whiskey
0.75 oz Green Chartreuse
0.75 oz Sweet Vermouth
0.5 oz Peated Scotch
0.5 oz Campari
1 barspoon Cinnamon Syrup
2 dashes Angostura Bitters
Garnish: Dried Orange, Cherry
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/the-mean-fiddler

# The Real Deal
Season: fall, spring
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Bourbon
0.75 oz Cocchi Americano
0.5 oz Suze
0.25 oz Peach Liqueur
1 dash Grapefruit Bitters
Garnish: Grapefruit Twist
From: Haus Alpenz, after Jim Meehan, PDT, New York | https://alpenz.com/recipe-9nHOr9OPnP.html

# The Tartan Cocktail
Glass: Rocks
Ice: Big rock
Method: Stir and strain
1.5 oz Scotch
0.75 oz Sweet Vermouth
0.25 oz Drambuie
0.25 oz Ramazzotti
2 dashes Angostura Bitters
Garnish: Orange Twist, Dried Rose Bud
From: Bar Assistant, Anders Erickson | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/the-tartan-cocktail

# The Warday’s
Glass: Nick & Nora
Ice: None
Method: Stir and strain
1 oz Apple Brandy
1 oz Gin
0.75 oz Sweet Vermouth
0.25 oz Yellow Chartreuse
Garnish: Lemon Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/the-wardays

# Tidbit
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz White Rum
0.5 oz Falernum
0.5 oz Génépy
0.5 oz Lime Juice
1 dash Absinthe
From: Haus Alpenz, Kenny Belanger, Cambridge | https://alpenz.com/recipe-v2VI2vqzyC.html

# Undiscovered Country
Glass: Martini
Ice: None
Method: Shake and strain
0.75 oz Swedish Punsch
0.75 oz Cocchi Americano
0.75 oz Pisco
0.75 oz Lime Juice
Garnish: Lime Wheel
From: Haus Alpenz, Scott Diaz, Seattle | https://alpenz.com/recipe-FZTBXL8BFO.html

# Velvet Buckaneer
Glass: Collins
Ice: Crushed
Method: Shake and strain
0.75 oz Bourbon
0.75 oz Falernum
0.5 oz Allspice Dram
0.5 oz Lime Juice
2.5 oz Ginger Beer
3 dashes Angostura Bitters
Garnish: Mint Sprig
From: Haus Alpenz | https://alpenz.com/recipe-9fZjDEZzDR.html

# Vieille Place
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1 oz Bourbon
1 oz Brandy
0.75 oz Suze
0.5 oz Dry Vermouth
1 barspoon Amaretto
0.25 oz Simple Syrup
1 dash Angostura Bitters
1 dash Peychaud's Bitters
Garnish: Lemon Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/vieille-place

# Wah-Wah
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Pisco
1 oz Elderflower Liqueur
0.75 oz Aperol
0.75 oz Grapefruit Juice
1 dash Angostura Bitters
Garnish: Orange Twist
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/wah-wah

# Walnut Manhattan
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Rye
1 oz Sweet Vermouth
0.5 oz Walnut Liqueur
Garnish: Orange Twist
From: Haus Alpenz | https://alpenz.com/recipe-QIi1pkDU7f.html

# Walnut Old Fashioned
Glass: Rocks
Ice: Cubes
Method: Stir and strain
2 oz Bourbon
0.75 oz Walnut Liqueur
0.25 oz Demerara Syrup
3 dashes Orange Bitters
Garnish: Orange Twist
From: Haus Alpenz | https://alpenz.com/recipe-iHH4wUYuZv.html

# Wild Strawberry Negroni
Glass: Rocks
Ice: Cubes
Method: Stir and strain
1 oz Gin
1 oz Aperitivo
1 oz Strawberry Aperitif
Garnish: Orange Twist
From: Haus Alpenz | https://alpenz.com/recipe-WUddhVNO91.html

# Willsour
Glass: Collins
Ice: Cubes
Method: Shake and strain
2 oz Pear Brandy
0.25 oz Elderflower Liqueur
0.5 oz Simple Syrup
1 oz Lemon Juice
Remember: The recipe names a tall glass but no ice; the cubes are our choice.
From: Bar Assistant, Karlo Mikuš | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/willsour

# Yale Cocktail
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Gin
0.33 oz Crème de Violette
0.33 oz Dry Vermouth
1 dash Angostura Bitters
From: Haus Alpenz, Eric Felten | https://alpenz.com/recipe-ITi1L8PayD.html

# Yellow Bird
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz White Rum
0.5 oz Galliano
0.5 oz Triple Sec
0.5 oz Lime Juice
From: Bar Assistant | https://github.com/bar-assistant/data/tree/HEAD/data/cocktails/yellow-bird
`
 },
 "house": {
  "name": "Popular drinks",
  "book": true,
  "year": 3,
  "note": "Drinks people order everywhere, with our own measures. The sugar, acid and dilution are worked out, but nobody has tasted them yet.",
  "text": `
# Agua de Valencia
Glass: Wine
Ice: Cubes
Method: Build in the glass
2 oz Orange Juice
0.5 oz Vodka
0.5 oz Gin
top Sparkling Wine
Garnish: Orange Slice
Remember: From Valencia, Spain, 1959.
From: our own measures, not tasted yet

# Alabama Slammer
Season: fall, summer
Glass: Collins
Ice: Cubes
Method: Shake and strain
1 oz Bourbon
0.5 oz Sloe Gin
0.5 oz Amaretto
2 oz Orange Juice
0.5 oz Lemon Juice
Garnish: Orange Slice, Cherry
From: our own measures, not tasted yet

# Apple Martini
Glass: Martini
Ice: None
Method: Shake and strain
2 oz Vodka
1 oz Apple Schnapps
0.75 oz Lemon Juice
0.25 oz Simple Syrup
Garnish: Apple Slice
From: our own measures, not tasted yet

# Arak and Grapefruit
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Arak
0.25 oz Simple Syrup
top Grapefruit Juice
Garnish: Mint Sprig
Remember: From Israel and Lebanon.
From: our own measures, not tasted yet

# Army and Navy
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Gin
0.75 oz Lemon Juice
0.75 oz Orgeat
1 dash Angostura Bitters
Garnish: Lemon Twist
From: our own measures, not tasted yet

# Arnold Palmer (zero proof)
Glass: Collins
Ice: Cubes
Method: Build in the glass
3 oz Lemonade
3 oz Iced Tea
Garnish: Lemon Wheel
From: our own measures, not tasted yet

# Bahama Mama
Glass: Collins
Ice: Crushed
Method: Shake and strain
1 oz Aged Rum
0.75 oz Coconut Rum
0.5 oz Coffee Liqueur
2 oz Pineapple Juice
0.5 oz Lemon Juice
Garnish: Pineapple Wedge, Cherry
From: our own measures, not tasted yet

# Bamboo
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Fino Sherry
1.5 oz Dry Vermouth
1 dash Angostura Bitters
1 dash Orange Bitters
Garnish: Lemon Twist
Remember: Louis Eppinger, Yokohama, 1890s.
From: our own measures, not tasted yet

# Banana Daiquiri
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Aged Rum
0.75 oz Banana Liqueur
0.75 oz Lime Juice
0.25 oz Simple Syrup
Garnish: Banana Slice
From: our own measures, not tasted yet

# Basil Gimlet
Glass: Coupe
Ice: None
Method: Muddle, shake and double strain
2 oz Gin
0.75 oz Lime Juice
0.75 oz Simple Syrup
6 leaves Basil
Garnish: Basil Leaf
From: our own measures, not tasted yet

# Batanga
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Blanco Tequila
0.5 oz Lime Juice
top Cola
rim Salt
Garnish: Lime Wedge
Remember: La Capilla, the town of Tequila, Mexico.
From: our own measures, not tasted yet

# Batida de Coco
Glass: Rocks
Ice: Crushed
Method: Shake and strain
2 oz Cachaça
1 oz Coconut Cream
0.75 oz Lime Juice
Garnish: Nutmeg
Remember: From Brazil.
From: our own measures, not tasted yet

# Batida de Maracujá
Glass: Rocks
Ice: Crushed
Method: Shake and strain
2 oz Cachaça
1 oz Passion Fruit Purée
0.5 oz Lime Juice
0.75 oz Simple Syrup
Remember: From Brazil.
From: our own measures, not tasted yet

# Bee's Knees
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Gin
0.75 oz Lemon Juice
0.75 oz Honey Syrup
Garnish: Lemon Twist
From: our own measures, not tasted yet

# Beton
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Becherovka
0.25 oz Lemon Juice
top Tonic Water
Garnish: Lemon Wheel
Remember: From the Czech Republic.
From: our own measures, not tasted yet

# Black Velvet
Glass: Flute
Ice: None
Method: Build in the glass
3 oz Stout
3 oz Champagne
Remember: Brooks's Club, London, 1861.
From: our own measures, not tasted yet

# Blackberry Bourbon Smash
Glass: Rocks
Ice: Crushed
Method: Muddle, shake and double strain
2 oz Bourbon
0.75 oz Lemon Juice
0.5 oz Crème de Mûre
0.5 oz Simple Syrup
6 leaves Mint
Garnish: Mint Sprig, Blackberry
From: our own measures, not tasted yet

# Bloody Caesar
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Vodka
4 oz Clamato Juice
0.25 oz Lime Juice
2 dashes Worcestershire
2 dashes Hot Sauce
rim Celery Salt
Garnish: Celery Stick, Lime Wedge
Remember: Walter Chell, Calgary, 1969.
From: our own measures, not tasted yet

# Bloody Maria
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Blanco Tequila
4 oz Tomato Juice
0.5 oz Lime Juice
3 dashes Worcestershire
3 dashes Hot Sauce
rim Salt
Garnish: Lime Wedge, Celery Stick
From: our own measures, not tasted yet

# Blue Hawaii
Glass: Collins
Ice: Crushed
Method: Shake and strain
0.75 oz White Rum
0.75 oz Vodka
0.5 oz Blue Curaçao
2 oz Pineapple Juice
0.75 oz Lemon Juice
0.5 oz Simple Syrup
Garnish: Pineapple Wedge, Cherry
Remember: Harry Yee, Waikiki, 1957.
From: our own measures, not tasted yet

# Blue Lagoon
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Vodka
0.75 oz Blue Curaçao
top Lemonade
Garnish: Lemon Wheel, Cherry
Remember: From Harry's New York Bar, Paris.
From: our own measures, not tasted yet

# Bombardino
Glass: Mug
Ice: None
Method: Build in the glass
2 oz Advocaat
1 oz Brandy
add Whipped Cream
Garnish: Cinnamon Stick
Remember: From the ski slopes of Italy, served hot.
From: our own measures, not tasted yet

# Brandy Sour
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Brandy
0.75 oz Lemon Juice
0.75 oz Simple Syrup
2 dashes Angostura Bitters
Garnish: Lemon Wheel
From: our own measures, not tasted yet

# Cadillac Margarita
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Reposado Tequila
0.75 oz Lime Juice
0.75 oz Grand Marnier
0.25 oz Agave Syrup
rim Salt
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Caipiroska
Glass: Rocks
Ice: Crushed
Method: Build in the glass
2 oz Vodka
add Lime Wedges
0.75 oz Simple Syrup
Garnish: Lime Wedge
Remember: Brazil's Caipirinha, with vodka.
From: our own measures, not tasted yet

# Cantarito
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Reposado Tequila
0.5 oz Lime Juice
1 oz Orange Juice
1 oz Grapefruit Juice
top Grapefruit Soda
rim Salt
Garnish: Lime Wedge, Orange Slice
Remember: From Jalisco, Mexico.
From: our own measures, not tasted yet

# Carajillo
Glass: Rocks
Ice: Big rock
Method: Shake and strain
1.5 oz Licor 43
1.5 oz Espresso
Remember: From Spain, and now Mexico's after-dinner drink.
From: our own measures, not tasted yet

# Chilcano
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Pisco
0.5 oz Lime Juice
2 dashes Angostura Bitters
top Ginger Ale
Garnish: Lime Wedge
Remember: From Peru.
From: our own measures, not tasted yet

# Chocolate Martini
Glass: Martini
Ice: None
Method: Shake and strain
1.5 oz Vodka
1 oz Crème de Cacao
1 oz Irish Cream
0.5 oz Heavy Cream
Garnish: Grated Chocolate
From: our own measures, not tasted yet

# Cinderella (zero proof)
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.5 oz Orange Juice
1.5 oz Pineapple Juice
0.75 oz Lemon Juice
0.25 oz Grenadine
top Ginger Ale
Garnish: Orange Slice
From: our own measures, not tasted yet

# Coquito
Season: winter
Glass: Rocks
Ice: None
Method: Shake and strain
1.5 oz White Rum
1 oz Coconut Cream
1.5 oz Milk
1 barspoon Cinnamon Syrup
Garnish: Cinnamon Stick, Nutmeg
Remember: Puerto Rico's Christmas drink.
From: our own measures, not tasted yet

# Cucumber Collins
Glass: Collins
Ice: Cubes
Method: Muddle, shake and double strain
2 oz Gin
0.75 oz Lemon Juice
0.75 oz Simple Syrup
4 slices Cucumber
top Soda Water
Garnish: Cucumber Slice
From: our own measures, not tasted yet

# Cucumber Cooler (zero proof)
Glass: Collins
Ice: Cubes
Method: Muddle, shake and double strain
4 slices Cucumber
6 leaves Mint
0.75 oz Lime Juice
0.75 oz Simple Syrup
top Soda Water
Garnish: Cucumber Slice, Mint Sprig
From: our own measures, not tasted yet

# Cucumber Gimlet
Glass: Coupe
Ice: None
Method: Muddle, shake and double strain
2 oz Gin
0.75 oz Lime Juice
0.75 oz Simple Syrup
4 slices Cucumber
Garnish: Cucumber Slice
From: our own measures, not tasted yet

# Cynar Spritz
Season: fall, spring, summer
Glass: Wine
Ice: Cubes
Method: Build in the glass
2 oz Cynar
3 oz Prosecco
1 oz Soda Water
Garnish: Orange Slice, Olive
From: our own measures, not tasted yet

# Dawa
Glass: Rocks
Ice: Crushed
Method: Build in the glass
2 oz Vodka
add Lime Wedges
0.75 oz Honey Syrup
Garnish: Lime Wedge
Remember: From Nairobi, Kenya; the name means medicine.
From: our own measures, not tasted yet

# Dirty Shirley
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
0.5 oz Grenadine
0.25 oz Lime Juice
top Lemon-Lime Soda
Garnish: Cherry
From: our own measures, not tasted yet

# Dirty Vodka Martini
Glass: Martini
Ice: None
Method: Stir and strain
2.5 oz Vodka
0.5 oz Dry Vermouth
0.5 oz Olive Brine
Garnish: Olive
From: our own measures, not tasted yet

# Eggnog
Glass: Rocks
Ice: None
Method: Shake and strain
1 oz Cognac
1 oz Aged Rum
0.75 oz Simple Syrup
1.5 oz Milk
0.5 oz Heavy Cream
add Whole Egg
Garnish: Nutmeg
From: our own measures, not tasted yet

# El Diablo
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.5 oz Reposado Tequila
0.5 oz Crème de Cassis
0.75 oz Lime Juice
top Ginger Beer
Garnish: Lime Wedge
Remember: After a 1940s Trader Vic drink.
From: our own measures, not tasted yet

# Espresso Tonic (zero proof)
Season: spring, summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Espresso
top Tonic Water
Garnish: Orange Twist
Remember: From Sweden.
From: our own measures, not tasted yet

# Fernet and Coke
Season: fall, summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Fernet-Branca
top Cola
Remember: Argentina's favorite.
From: our own measures, not tasted yet

# Finnish Long Drink
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Gin
top Grapefruit Soda
Garnish: Grapefruit Slice
Remember: Lonkero, first served at the 1952 Helsinki Olympics.
From: our own measures, not tasted yet

# Fuzzy Navel
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Peach Schnapps
4 oz Orange Juice
Garnish: Orange Slice
From: our own measures, not tasted yet

# Gibson
Glass: Martini
Ice: None
Method: Stir and strain
2.5 oz Gin
0.5 oz Dry Vermouth
Garnish: Cocktail Onion
From: our own measures, not tasted yet

# Gin and It
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Gin
1.5 oz Sweet Vermouth
1 dash Orange Bitters
Garnish: Cherry
From: our own measures, not tasted yet

# Gin and Soda
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Gin
top Soda Water
Garnish: Lime Wedge
From: our own measures, not tasted yet

# Gin Buck
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Gin
0.5 oz Lime Juice
top Ginger Ale
Garnish: Lime Wedge
From: our own measures, not tasted yet

# Gin Fizz
Glass: Collins
Ice: None
Method: Shake and strain
2 oz Gin
0.75 oz Lemon Juice
0.75 oz Simple Syrup
top Soda Water
Garnish: Lemon Wheel
From: our own measures, not tasted yet

# Gin Mule
Glass: Mug
Ice: Cubes
Method: Build in the glass
2 oz Gin
0.5 oz Lime Juice
top Ginger Beer
Garnish: Lime Wheel, Mint Sprig
From: our own measures, not tasted yet

# Gin Rickey
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Gin
0.75 oz Lime Juice
top Soda Water
Garnish: Lime Wedge
Remember: From Washington, D.C., 1880s.
From: our own measures, not tasted yet

# Gin Sour
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Gin
0.75 oz Lemon Juice
0.75 oz Simple Syrup
add Egg White
Garnish: Lemon Twist
From: our own measures, not tasted yet

# Godmother
Glass: Rocks
Ice: Big rock
Method: Stir and strain
2 oz Vodka
0.5 oz Amaretto
From: our own measures, not tasted yet

# Greyhound
Glass: Rocks
Ice: Cubes
Method: Build in the glass
2 oz Vodka
top Grapefruit Juice
Garnish: Grapefruit Slice
From: our own measures, not tasted yet

# Harvard
Glass: Coupe
Ice: None
Method: Stir and strain
1.75 oz Cognac
0.75 oz Sweet Vermouth
2 dashes Angostura Bitters
Garnish: Orange Twist
From: our own measures, not tasted yet

# Hot Buttered Rum
Glass: Mug
Ice: None
Method: Build in the glass
2 oz Aged Rum
0.75 oz Maple Syrup
1 barspoon Butter
4 oz Hot Water
Garnish: Nutmeg
From: our own measures, not tasted yet

# Hot Toddy
Glass: Mug
Ice: None
Method: Build in the glass
1.5 oz Bourbon
0.5 oz Lemon Juice
0.75 oz Honey Syrup
4 oz Hot Water
Garnish: Lemon Wheel, Cinnamon Stick
From: our own measures, not tasted yet

# Hugo Spritz
Glass: Wine
Ice: Cubes
Method: Build in the glass
1 oz Elderflower Liqueur
0.25 oz Lime Juice
3 oz Prosecco
1 oz Soda Water
Garnish: Mint Sprig, Lime Wheel
Remember: From South Tyrol, Italy.
From: our own measures, not tasted yet

# Hurricane
Glass: Collins
Ice: Crushed
Method: Shake and strain
1 oz White Rum
1 oz Dark Rum
1 oz Passion Fruit Purée
1 oz Orange Juice
0.5 oz Lime Juice
0.5 oz Simple Syrup
0.25 oz Grenadine
Garnish: Orange Slice, Cherry
Remember: From New Orleans, 1940s.
From: our own measures, not tasted yet

# Irish Mule
Glass: Mug
Ice: Cubes
Method: Build in the glass
2 oz Irish Whiskey
0.5 oz Lime Juice
top Ginger Beer
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Jack Rose
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Applejack
0.75 oz Lime Juice
0.75 oz Grenadine
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Japanese Slipper
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Melon Liqueur
1 oz Cointreau
0.75 oz Lemon Juice
Garnish: Cherry
Remember: Jean-Paul Bourguignon, Melbourne, 1984.
From: our own measures, not tasted yet

# Japanese Whisky Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Japanese Whisky
top Soda Water
Garnish: Lemon Twist
Remember: How whisky is poured across Japan.
From: our own measures, not tasted yet

# John Daly
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Vodka
3 oz Iced Tea
3 oz Lemonade
Garnish: Lemon Wheel
From: our own measures, not tasted yet

# Kalimotxo
Glass: Collins
Ice: Cubes
Method: Build in the glass
4 oz Red Wine
4 oz Cola
Garnish: Lemon Wedge
Remember: From the Basque Country.
From: our own measures, not tasted yet

# Kamikaze
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Vodka
1 oz Triple Sec
0.75 oz Lime Juice
1 barspoon Simple Syrup
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Kir Imperial
Glass: Flute
Ice: None
Method: Build in the glass
0.5 oz Raspberry Liqueur
4.5 oz Champagne
Garnish: Raspberry
Remember: From France.
From: our own measures, not tasted yet

# Lemon Chuhai
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Shochu
0.75 oz Lemon Juice
0.5 oz Simple Syrup
top Soda Water
Garnish: Lemon Wheel
Remember: From Japan.
From: our own measures, not tasted yet

# Lemon Drop Martini
Glass: Martini
Ice: None
Method: Shake and strain
2 oz Vodka
0.5 oz Triple Sec
0.75 oz Lemon Juice
0.5 oz Simple Syrup
rim Sugar
Garnish: Lemon Twist
Remember: Created in San Francisco, 1970s.
From: our own measures, not tasted yet

# Lemon, Lime and Bitters (zero proof)
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.25 oz Lime Juice
5 dashes Angostura Bitters
top Lemon-Lime Soda
Garnish: Lime Wheel
Remember: Australia's favorite; the bitters add a trace of alcohol.
From: our own measures, not tasted yet

# Lillet Spritz
Glass: Wine
Ice: Cubes
Method: Build in the glass
2 oz Lillet Blanc
top Tonic Water
Garnish: Cucumber Slice, Strawberry
Remember: From France.
From: our own measures, not tasted yet

# Lillet Wild Berry
Glass: Wine
Ice: Cubes
Method: Build in the glass
1.75 oz Lillet Blanc
top Berry Soda
Garnish: Strawberry, Mint Sprig
Remember: A summer favorite in Germany.
From: our own measures, not tasted yet

# Limoncello Spritz
Glass: Wine
Ice: Cubes
Method: Build in the glass
1.5 oz Limoncello
3 oz Prosecco
1 oz Soda Water
0.25 oz Lemon Juice
Garnish: Lemon Wheel, Mint Sprig
From: our own measures, not tasted yet

# Lychee Martini
Glass: Martini
Ice: None
Method: Shake and strain
2 oz Vodka
1 oz Lychee Liqueur
0.25 oz Lime Juice
0.25 oz Dry Vermouth
Garnish: Lychee
From: our own measures, not tasted yet

# Madras
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
3 oz Cranberry Juice
1 oz Orange Juice
Garnish: Orange Slice
From: our own measures, not tasted yet

# Malibu Bay Breeze
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Coconut Rum
2 oz Cranberry Juice
2 oz Pineapple Juice
0.25 oz Lime Juice
Garnish: Lime Wedge
From: our own measures, not tasted yet

# Maple Old Fashioned
Glass: Rocks
Ice: Big rock
Method: Stir and strain
2 oz Rye
0.25 oz Maple Syrup
2 dashes Angostura Bitters
1 dash Orange Bitters
Garnish: Orange Twist
From: our own measures, not tasted yet

# Marianito
Glass: Rocks
Ice: Cubes
Method: Stir and strain
2 oz Sweet Vermouth
0.5 oz Gin
0.25 oz Dry Curaçao
1 dash Angostura Bitters
Garnish: Olive, Orange Slice
Remember: From the Basque Country.
From: our own measures, not tasted yet

# Mezcal Margarita
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Mezcal
0.75 oz Lime Juice
0.75 oz Cointreau
1 barspoon Agave Syrup
rim Salt
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Michelada
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Lime Juice
2 dashes Worcestershire
2 dashes Hot Sauce
1 oz Tomato Juice
top Lager
rim Salt
Garnish: Lime Wedge
Remember: From Mexico.
From: our own measures, not tasted yet

# Midori Sour
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.25 oz Melon Liqueur
0.75 oz Vodka
0.5 oz Lemon Juice
0.5 oz Lime Juice
add Egg White
top Soda Water
Garnish: Lemon Wheel, Cherry
From: our own measures, not tasted yet

# Milano-Torino
Glass: Rocks
Ice: Big rock
Method: Build in the glass
1.5 oz Campari
1.5 oz Sweet Vermouth
Garnish: Orange Slice
Remember: From Italy, 1860s.
From: our own measures, not tasted yet

# Monaco
Glass: Collins
Ice: None
Method: Build in the glass
0.5 oz Grenadine
3 oz Lemon-Lime Soda
6 oz Lager
Garnish: Lemon Wheel
Remember: From France.
From: our own measures, not tasted yet

# Monkey Gland
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Gin
1 oz Orange Juice
0.5 oz Lemon Juice
0.5 oz Grenadine
1 dash Absinthe
Garnish: Orange Twist
Remember: Harry MacElhone, Paris, 1920s.
From: our own measures, not tasted yet

# Mudslide
Glass: Rocks
Ice: Cubes
Method: Shake and strain
1 oz Vodka
1 oz Coffee Liqueur
1 oz Irish Cream
1 oz Heavy Cream
Garnish: Grated Chocolate
From: our own measures, not tasted yet

# Mulled Wine
Glass: Mug
Ice: None
Method: Build in the glass
5 oz Red Wine
0.5 oz Brandy
0.75 oz Cinnamon Syrup
0.5 oz Orange Juice
Garnish: Orange Slice, Cinnamon Stick
Remember: Warm it gently; never let it boil.
From: our own measures, not tasted yet

# Navy Grog
Glass: Rocks
Ice: Crushed
Method: Shake and strain
1 oz White Rum
1 oz Dark Rum
0.75 oz Lime Juice
0.75 oz Grapefruit Juice
0.75 oz Honey Syrup
1 oz Soda Water
Garnish: Mint Sprig
Remember: After Don the Beachcomber's 1940s drink.
From: our own measures, not tasted yet

# Negroni Sbagliato
Glass: Rocks
Ice: Cubes
Method: Build in the glass
1 oz Campari
1 oz Sweet Vermouth
2 oz Prosecco
Garnish: Orange Slice
Remember: Bar Basso, Milan, 1970s.
From: our own measures, not tasted yet

# Old Pal
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Rye
0.75 oz Campari
0.75 oz Dry Vermouth
Garnish: Lemon Twist
Remember: Harry MacElhone, Paris, 1920s.
From: our own measures, not tasted yet

# Ouzo Lemonade
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Ouzo
top Lemonade
Garnish: Mint Sprig
Remember: From Greece.
From: our own measures, not tasted yet

# Peach Bourbon Smash
Glass: Rocks
Ice: Crushed
Method: Muddle, shake and double strain
2 oz Bourbon
0.75 oz Lemon Juice
0.5 oz Peach Liqueur
0.5 oz Simple Syrup
6 leaves Mint
Garnish: Mint Sprig, Peach Slice
From: our own measures, not tasted yet

# Pegu Club
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Gin
0.75 oz Dry Curaçao
0.75 oz Lime Juice
0.25 oz Simple Syrup
1 dash Angostura Bitters
1 dash Orange Bitters
Garnish: Lime Wheel
Remember: Named for a club in Rangoon, 1920s.
From: our own measures, not tasted yet

# Pimm's Cup
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Pimm's No. 1
0.25 oz Lemon Juice
top Lemon-Lime Soda
Garnish: Cucumber Slice, Strawberry, Mint Sprig
Remember: England's summer drink.
From: our own measures, not tasted yet

# Pink Gin
Glass: Coupe
Ice: None
Method: Stir and strain
2.5 oz Gin
4 dashes Angostura Bitters
Garnish: Lemon Twist
Remember: From the British Royal Navy.
From: our own measures, not tasted yet

# Pink Lady
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Gin
0.5 oz Applejack
0.75 oz Lemon Juice
0.75 oz Grenadine
add Egg White
Garnish: Cherry
From: our own measures, not tasted yet

# Piscola
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Pisco
top Cola
Garnish: Lemon Wheel
Remember: From Chile.
From: our own measures, not tasted yet

# Planter's Punch
Glass: Collins
Ice: Crushed
Method: Shake and strain
2 oz Jamaican Rum
0.75 oz Lime Juice
0.75 oz Demerara Syrup
2 dashes Angostura Bitters
top Soda Water
Garnish: Mint Sprig, Orange Slice
Remember: From Jamaica.
From: our own measures, not tasted yet

# Poncha
Glass: Rocks
Ice: None
Method: Shake and strain
2 oz White Rum
1 oz Lemon Juice
1 oz Orange Juice
0.75 oz Honey Syrup
Garnish: Lemon Twist
Remember: From Madeira, where it is made with cane rum.
From: our own measures, not tasted yet

# Porto Tónico
Glass: Wine
Ice: Cubes
Method: Build in the glass
2 oz White Port
4 oz Tonic Water
Garnish: Orange Slice, Mint Sprig
Remember: From Porto, Portugal.
From: our own measures, not tasted yet

# Puccini
Glass: Flute
Ice: None
Method: Build in the glass
1.5 oz Mandarin Juice
3.5 oz Prosecco
Remember: From Cortina, Italy.
From: our own measures, not tasted yet

# Queen's Park Swizzle
Glass: Collins
Ice: Crushed
Method: Build in the glass
2 oz Aged Rum
0.75 oz Lime Juice
0.75 oz Demerara Syrup
8 leaves Mint
4 dashes Angostura Bitters
Garnish: Mint Sprig
Remember: From Trinidad, 1920s.
From: our own measures, not tasted yet

# Raspberry Gin Fizz
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.5 oz Gin
0.5 oz Raspberry Liqueur
0.75 oz Lemon Juice
0.5 oz Simple Syrup
top Soda Water
Garnish: Raspberry
From: our own measures, not tasted yet

# Rebujito
Glass: Collins
Ice: Cubes
Method: Build in the glass
3 oz Fino Sherry
0.25 oz Lemon Juice
top Lemon-Lime Soda
Garnish: Mint Sprig
Remember: From Andalusia, Spain.
From: our own measures, not tasted yet

# Red Sangria
Season: fall, summer
Glass: Wine
Ice: Cubes
Method: Build in the glass
4 oz Red Wine
0.75 oz Brandy
0.5 oz Triple Sec
1 oz Orange Juice
0.25 oz Simple Syrup
1 oz Soda Water
Garnish: Orange Slice
Remember: From Spain, made here by the glass.
From: our own measures, not tasted yet

# Red Snapper
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Gin
4 oz Tomato Juice
0.5 oz Lemon Juice
3 dashes Worcestershire
3 dashes Hot Sauce
Garnish: Celery Stick, Lemon Wedge
From: our own measures, not tasted yet

# Rock Shandy (zero proof)
Glass: Collins
Ice: Cubes
Method: Build in the glass
3 oz Lemonade
3 dashes Angostura Bitters
top Soda Water
Garnish: Lemon Wheel
Remember: From southern Africa; the bitters add a trace of alcohol.
From: our own measures, not tasted yet

# Rossini
Glass: Flute
Ice: None
Method: Build in the glass
1.5 oz Strawberry Purée
3.5 oz Prosecco
Garnish: Strawberry
Remember: From Italy.
From: our own measures, not tasted yet

# Rum and Coke
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz White Rum
top Cola
Garnish: Lime Wedge
From: our own measures, not tasted yet

# Rum Old Fashioned
Glass: Rocks
Ice: Big rock
Method: Stir and strain
2 oz Aged Rum
0.25 oz Demerara Syrup
2 dashes Angostura Bitters
1 dash Orange Bitters
Garnish: Orange Twist
From: our own measures, not tasted yet

# Rum Punch
Glass: Collins
Ice: Crushed
Method: Shake and strain
2 oz Aged Rum
0.75 oz Lime Juice
0.5 oz Grenadine
1.5 oz Orange Juice
1.5 oz Pineapple Juice
2 dashes Angostura Bitters
Garnish: Orange Slice, Nutmeg
Remember: Poured all over the Caribbean.
From: our own measures, not tasted yet

# Rum Swizzle
Glass: Collins
Ice: Crushed
Method: Build in the glass
2 oz Aged Rum
1 oz Pineapple Juice
1 oz Orange Juice
0.75 oz Lime Juice
0.5 oz Falernum
2 dashes Angostura Bitters
Garnish: Orange Slice, Cherry
Remember: From Bermuda.
From: our own measures, not tasted yet

# Scotch and Soda
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Scotch
top Soda Water
Garnish: Lemon Twist
From: our own measures, not tasted yet

# Scotch Sour
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Scotch
0.75 oz Lemon Juice
0.75 oz Simple Syrup
add Egg White
Garnish: Lemon Twist, Cherry
From: our own measures, not tasted yet

# Screwdriver
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
top Orange Juice
Garnish: Orange Slice
From: our own measures, not tasted yet

# Seven and Seven
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Canadian Whisky
top Lemon-Lime Soda
Garnish: Lemon Wedge
From: our own measures, not tasted yet

# Shandy
Glass: Collins
Ice: None
Method: Build in the glass
6 oz Lager
4 oz Lemonade
Garnish: Lemon Wheel
Remember: Radler in Germany, panaché in France.
From: our own measures, not tasted yet

# Shirley Temple (zero proof)
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.5 oz Grenadine
0.5 oz Lime Juice
top Ginger Ale
Garnish: Cherry
From: our own measures, not tasted yet

# Siesta Sunrise (zero proof)
Glass: Collins
Ice: Cubes
Method: Build in the glass
3 oz Orange Juice
0.5 oz Lime Juice
0.5 oz Grenadine
top Soda Water
Garnish: Orange Slice
From: our own measures, not tasted yet

# Skinny Margarita
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Blanco Tequila
0.75 oz Lime Juice
0.5 oz Orange Juice
0.25 oz Agave Syrup
1 oz Soda Water
rim Salt
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Sloe Gin Fizz
Glass: Collins
Ice: Cubes
Method: Shake and strain
1.5 oz Sloe Gin
0.5 oz Gin
0.75 oz Lemon Juice
0.25 oz Simple Syrup
top Soda Water
Garnish: Orange Slice, Cherry
From: our own measures, not tasted yet

# Snakebite
Glass: Collins
Ice: None
Method: Build in the glass
6 oz Lager
6 oz Hard Cider
Remember: From Britain.
From: our own measures, not tasted yet

# Somaek
Glass: Collins
Ice: None
Method: Build in the glass
1.5 oz Soju
8 oz Lager
Remember: From South Korea.
From: our own measures, not tasted yet

# Southside Fizz
Glass: Collins
Ice: Cubes
Method: Shake and strain
2 oz Gin
0.75 oz Lime Juice
0.75 oz Simple Syrup
6 leaves Mint
top Soda Water
Garnish: Mint Sprig
From: our own measures, not tasted yet

# Spicy Margarita
Glass: Rocks
Ice: Cubes
Method: Muddle, shake and double strain
2 oz Blanco Tequila
0.75 oz Lime Juice
0.5 oz Cointreau
0.5 oz Agave Syrup
3 slices Jalapeño
rim Salt
Garnish: Jalapeño Slice, Lime Wheel
From: our own measures, not tasted yet

# Strawberry Margarita
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Blanco Tequila
0.75 oz Lime Juice
0.5 oz Triple Sec
1 oz Strawberry Purée
0.25 oz Agave Syrup
rim Salt
Garnish: Strawberry
From: our own measures, not tasted yet

# Szarlotka
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Bison Grass Vodka
4 oz Apple Juice
Garnish: Cinnamon Stick
Remember: From Poland; the name means apple pie.
From: our own measures, not tasted yet

# Tequila Old Fashioned
Glass: Rocks
Ice: Big rock
Method: Stir and strain
2 oz Reposado Tequila
1 barspoon Agave Syrup
2 dashes Angostura Bitters
1 dash Orange Bitters
Garnish: Grapefruit Twist
From: our own measures, not tasted yet

# Tequila Sour
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Blanco Tequila
0.75 oz Lime Juice
0.5 oz Agave Syrup
add Egg White
2 dashes Angostura Bitters
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Ti' Punch
Glass: Rocks
Ice: None
Method: Build in the glass
2 oz Rhum Agricole
1 barspoon Simple Syrup
add Lime Wedges
Garnish: Lime Wedge
Remember: From Martinique.
From: our own measures, not tasted yet

# Tinto de Verano
Season: summer
Glass: Wine
Ice: Cubes
Method: Build in the glass
4 oz Red Wine
3 oz Lemon-Lime Soda
Garnish: Lemon Wheel
Remember: Spain's summer drink.
From: our own measures, not tasted yet

# Toasted Almond
Glass: Rocks
Ice: Cubes
Method: Shake and strain
1 oz Amaretto
1 oz Coffee Liqueur
1.5 oz Heavy Cream
From: our own measures, not tasted yet

# Tommy's Margarita
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Reposado Tequila
0.75 oz Lime Juice
0.5 oz Agave Syrup
Garnish: Lime Wheel
Remember: Made famous by Julio Bermejo, Tommy's, San Francisco.
From: our own measures, not tasted yet

# Transfusion
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
1 oz Grape Juice
0.25 oz Lime Juice
top Ginger Ale
Garnish: Lime Wheel
Remember: The golf course drink.
From: our own measures, not tasted yet

# Vampiro
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Blanco Tequila
1 oz Tomato Juice
1 oz Orange Juice
0.5 oz Lime Juice
0.25 oz Grenadine
3 dashes Hot Sauce
top Grapefruit Soda
rim Salt
Garnish: Lime Wedge
Remember: From Mexico.
From: our own measures, not tasted yet

# Virgin Mary (zero proof)
Glass: Collins
Ice: Cubes
Method: Build in the glass
4 oz Tomato Juice
0.5 oz Lemon Juice
2 dashes Worcestershire
2 dashes Hot Sauce
Garnish: Celery Stick, Lemon Wedge
From: our own measures, not tasted yet

# Virgin Mojito (zero proof)
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Lime Juice
1 oz Simple Syrup
8 leaves Mint
top Soda Water
Garnish: Mint Sprig, Lime Wheel
From: our own measures, not tasted yet

# Vodka Collins
Glass: Collins
Ice: Cubes
Method: Shake and strain
2 oz Vodka
0.75 oz Lemon Juice
0.75 oz Simple Syrup
top Soda Water
Garnish: Lemon Wheel, Cherry
From: our own measures, not tasted yet

# Vodka Cranberry
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
0.25 oz Lime Juice
top Cranberry Juice
Garnish: Lime Wedge
From: our own measures, not tasted yet

# Vodka Gimlet
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Vodka
0.75 oz Lime Juice
0.75 oz Simple Syrup
Garnish: Lime Wheel
From: our own measures, not tasted yet

# Vodka Lemonade
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
top Lemonade
Garnish: Lemon Wheel
From: our own measures, not tasted yet

# Vodka Sour
Glass: Rocks
Ice: Cubes
Method: Shake and strain
2 oz Vodka
0.75 oz Lemon Juice
0.75 oz Simple Syrup
add Egg White
Garnish: Lemon Wheel
From: our own measures, not tasted yet

# Vodka Tonic
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Vodka
top Tonic Water
Garnish: Lime Wedge
From: our own measures, not tasted yet

# Washington Apple
Glass: Rocks
Ice: Cubes
Method: Shake and strain
1.5 oz Canadian Whisky
1 oz Apple Schnapps
1.5 oz Cranberry Juice
0.5 oz Lemon Juice
Garnish: Apple Slice
From: our own measures, not tasted yet

# Whiskey and Coke
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Bourbon
top Cola
Garnish: Lime Wedge
From: our own measures, not tasted yet

# Whiskey Ginger
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Bourbon
top Ginger Ale
Garnish: Lime Wedge
From: our own measures, not tasted yet

# White Sangria
Glass: Wine
Ice: Cubes
Method: Build in the glass
4 oz White Wine
0.75 oz Peach Liqueur
0.5 oz Brandy
0.5 oz Lemon Juice
1 oz Soda Water
Garnish: Peach Slice, Mint Sprig
Remember: From Spain, made here by the glass.
From: our own measures, not tasted yet

# Wisconsin Brandy Old Fashioned
Glass: Rocks
Ice: Cubes
Method: Muddle, shake and double strain
2 oz Brandy
0.25 oz Simple Syrup
add Orange Slices
3 dashes Angostura Bitters
top Lemon-Lime Soda
Garnish: Orange Slice, Cherry
Remember: The usual in Wisconsin, where brandy beats whiskey.
From: our own measures, not tasted yet

# Woo Woo
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 oz Vodka
0.75 oz Peach Schnapps
3 oz Cranberry Juice
0.25 oz Lime Juice
Garnish: Lime Wedge
From: our own measures, not tasted yet
`
 },
 "savoy": {
  "name": "Old cocktail books, 1913 to 1930",
  "book": true,
  "year": 1,
  "note": "From Jacques Straub, Hugo Ensslin and Harry Craddock’s Savoy book, with their measures turned into ounces. Where a book measures in parts of a glass, a glass is 3 oz here. Most name no garnish.",
  "text": `
# Abbey
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Gin
0.75 oz Cocchi Americano
0.75 oz Orange Juice
1 dash Angostura Bitters
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Absinthe Frappé
Glass: Rocks
Ice: Crushed
Method: Shake and strain
1 oz Absinthe
1 oz Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Affinity
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Dry Vermouth
1 oz Sweet Vermouth
1 oz Scotch
2 dashes Angostura Bitters
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Alaska
Glass: Coupe
Ice: None
Method: Stir and strain
2.25 oz Gin
0.75 oz Yellow Chartreuse
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Alexander's Sister
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Gin
1 oz Heavy Cream
1 oz Crème de Menthe
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Alfonso Special
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Angostura Bitters
4 dashes Sweet Vermouth
0.75 oz Gin
0.75 oz Dry Vermouth
1.5 oz Grand Marnier
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Alice Cocktail
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Sweet Vermouth
1.5 oz Kümmel
1 dash Scotch
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# American Beauty
Glass: Coupe
Ice: None
Method: Shake and strain
1 dash Crème de Menthe
0.75 oz Orange Juice
0.75 oz Grenadine
0.75 oz Dry Vermouth
0.75 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Appetiser
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Gin
1.5 oz Dubonnet
1 oz Orange Juice
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Apple Pie
Season: fall, winter
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz White Rum
1.5 oz Sweet Vermouth
4 dashes Apricot Liqueur
2 dashes Grenadine
4 dashes Lemon Juice
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Applejack Milk Punch
Glass: Collins
Ice: None
Method: Shake and strain
3 barspoons Sugar
2 oz Applejack
top Milk
Garnish: Nutmeg
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Applejack Special
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Applejack
0.5 oz Grenadine
0.5 oz Lemon Juice
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Apricot
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
0.75 oz Orange Juice
1.5 oz Apricot Liqueur
1 dash Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Apricot Cooler
Glass: Collins
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
2 dashes Grenadine
1 oz Apricot Liqueur
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Ardsley Cooler
Glass: Collins
Ice: Big rock
Method: Build in the glass
2 oz Old Tom Gin
add Mint
top Ginger Ale
Garnish: Mint Sprig
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Artist's Special
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Bourbon
1 oz Fino Sherry
0.5 oz Lemon Juice
0.5 oz Groseille Syrup
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Atta Boy
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Dry Vermouth
2 oz Gin
4 dashes Grenadine
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Atty
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Dry Vermouth
3 dashes Absinthe
2.25 oz Gin
3 dashes Crème de Violette
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Baby's Own
Glass: Nick & Nora
Ice: None
Method: Shake and strain
2 oz Dry Curaçao
1 oz Heavy Cream
1 drop Angostura Bitters
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Balm Cocktail
Glass: Coupe
Ice: None
Method: Shake and strain
2.25 oz Fino Sherry
0.5 oz Orange Juice
0.5 oz Cointreau
1 dash Orange Bitters
1 dash Allspice Dram
Garnish: Olive
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Barbara
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Heavy Cream
0.75 oz Crème de Cacao
1.5 oz Vodka
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Bermuda Highball
Season: spring, summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.75 oz Brandy
0.75 oz Gin
0.75 oz Dry Vermouth
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Biffy
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
0.75 oz Swedish Punsch
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Black Jack
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Cold Brew Coffee
0.75 oz Brandy
0.75 oz Kirsch
Garnish: Sugar Rim
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Blackberry Flip
Season: fall, winter
Glass: Coupe
Ice: None
Method: Shake and strain
add Whole Egg
1 barspoon Sugar
2 oz Crème de Mûre
Garnish: Nutmeg
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Blackthorn (Irish)
Glass: Coupe
Ice: None
Method: Stir and strain
3 dashes Angostura Bitters
3 dashes Absinthe
1.5 oz Irish Whiskey
1.5 oz Dry Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Boomerang
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Lemon Juice
1 dash Angostura Bitters
1 oz Dry Vermouth
1 oz Rye
1 oz Swedish Punsch
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Brandy Fix
Glass: Wine
Ice: Crushed
Method: Shake and strain
1 oz Lime Juice
0.5 barspoon Sugar
1 oz Pineapple Juice
2 dashes Yellow Chartreuse
1.25 oz Brandy
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Brandy Flip
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Brandy
1 barspoon Sugar
add Whole Egg
Garnish: Nutmeg
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Brandy Pineapple Lemonade
Glass: Collins
Ice: Cubes
Method: Muddle, shake and double strain
add Pineapple Chunks
1 dash Raspberry Syrup
2 oz Brandy
1 barspoon Sugar
top Soda Water
Garnish: Pineapple Slice
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Brazil
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Angostura Bitters
1 dash Absinthe
1.5 oz Dry Vermouth
1.5 oz Fino Sherry
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Breakfast
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Grenadine
2 oz Gin
add Egg White
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Breakfast Egg Nogg
Glass: Collins
Ice: None
Method: Shake and strain
add Whole Egg
0.5 oz Dry Curaçao
1.5 oz Brandy
5 oz Milk
Garnish: Nutmeg
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Bud's Special
Glass: Coupe
Ice: None
Method: Shake and strain
1 dash Angostura Bitters
1 oz Heavy Cream
2 oz Cointreau
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Byrrh
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Dry Vermouth
1 oz Rye
1 oz Byrrh
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Café au Kirsch
Glass: Coupe
Ice: None
Method: Shake and double strain
1 oz Kirsch
1 oz Cognac
add Egg White
1 oz Cold Brew Coffee
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Café Kirsch
Glass: Coupe
Ice: None
Method: Shake and double strain
add Egg White
1 oz Kirsch
1.5 barspoons Sugar
2 oz Cold Brew Coffee
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Cameron's Kick
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Scotch
1 oz Irish Whiskey
0.5 oz Lemon Juice
0.5 oz Orgeat
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Campden
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Gin
0.75 oz Cointreau
0.75 oz Cocchi Americano
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Carrol
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Brandy
1 oz Sweet Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Caruso
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Gin
1 oz Dry Vermouth
1 oz Crème de Menthe
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Cascade Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Sweet Vermouth
1 oz Crème de Cassis
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Cherry Brandy Flip
Glass: Coupe
Ice: None
Method: Shake and strain
add Whole Egg
1 barspoon Sugar
2 oz Cherry Liqueur
Garnish: Nutmeg
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Chicago Fizz
Glass: Collins
Ice: None
Method: Shake and double strain
0.75 oz Lemon Juice
1 barspoon Sugar
1 oz Jamaican Rum
1 oz Ruby Port
add Egg White
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Chrysanthemum
Season: fall, winter
Glass: Coupe
Ice: None
Method: Stir and strain
3 dashes Absinthe
1 oz Benedictine
2 oz Dry Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Claridge
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Gin
1 oz Dry Vermouth
0.5 oz Apricot Liqueur
0.5 oz Cointreau
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Cold Deck
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Crème de Menthe
0.75 oz Sweet Vermouth
1.5 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Country Club Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Grenadine
1 oz Dry Vermouth
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Cream Puff
Glass: Collins
Ice: None
Method: Shake and strain
0.5 barspoon Sugar
2 oz Heavy Cream
2 oz Aged Rum
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Creole
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Rye
1.5 oz Sweet Vermouth
2 dashes Benedictine
2 dashes Amer Picon
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Culross
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Lemon Juice
1 oz Cocchi Americano
1 oz White Rum
1 oz Apricot Liqueur
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Darb
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Dry Vermouth
1 oz Gin
1 oz Apricot Liqueur
4 dashes Lemon Juice
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Deauville
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Brandy
0.75 oz Calvados
0.75 oz Cointreau
0.75 oz Lemon Juice
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Dempsey
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Absinthe
2 dashes Grenadine
1.5 oz Gin
1.5 oz Calvados
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Diabola
Glass: Coupe
Ice: None
Method: Stir and strain
2 oz Dubonnet
1 oz Gin
2 dashes Orgeat
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Diplomat
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Maraschino Liqueur
2 oz Dry Vermouth
1 oz Sweet Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Dolly O'Dare
Glass: Coupe
Ice: None
Method: Stir and strain
6 dashes Apricot Liqueur
1.5 oz Dry Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Dream
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Dry Curaçao
2 oz Brandy
1 dash Absinthe
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Dubonnet Cocktail
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Dubonnet
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Dubonnet Fizz
Glass: Collins
Ice: None
Method: Shake and strain
1 oz Orange Juice
0.5 oz Lemon Juice
1 barspoon Cherry Liqueur
2 oz Dubonnet
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Duke of Marlborough
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Fino Sherry
1.5 oz Sweet Vermouth
3 dashes Orange Bitters
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Dunlop
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Angostura Bitters
1 oz Fino Sherry
2 oz Aged Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Elk's Own
Glass: Coupe
Ice: None
Method: Shake and strain
add Egg White
1.5 oz Rye
1.5 oz Ruby Port
0.75 oz Lemon Juice
1 barspoon Sugar
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Elsie Ferguson Fizz
Glass: Collins
Ice: None
Method: Muddle, shake and double strain
0.75 oz Lemon Juice
add Strawberries
2 oz Gin
2 barspoons Grenadine
4 barspoons Heavy Cream
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Empire
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Apricot Liqueur
0.75 oz Calvados
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# English Rose
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Lemon Juice
4 dashes Grenadine
0.75 oz Apricot Liqueur
0.75 oz Dry Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Fair and Warmer
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Sweet Vermouth
2 oz White Rum
2 dashes Dry Curaçao
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Fairy Belle
Glass: Coupe
Ice: None
Method: Shake and strain
add Egg White
1 barspoon Grenadine
0.75 oz Apricot Liqueur
2.25 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Fernet Branca Cocktail
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Fernet-Branca
0.75 oz Sweet Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Fifth Avenue
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Crème de Cacao
1 oz Apricot Liqueur
1 oz Heavy Cream
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Fifty-Fifty
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Gin
1.5 oz Dry Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Fine and Dandy
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
0.75 oz Cointreau
1.5 oz Gin
1 dash Angostura Bitters
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Five-Fifteen
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Dry Curaçao
1 oz Dry Vermouth
1 oz Heavy Cream
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Floradora Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.5 oz Lime Juice
0.5 oz Raspberry Syrup
0.5 oz Gin
top Ginger Ale
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Floradora Imperial
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.5 oz Lime Juice
2 oz Brandy
top Ginger Ale
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Four Flush
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Grenadine
0.75 oz Dry Vermouth
0.75 oz Swedish Punsch
1.5 oz White Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Froupe
Glass: Coupe
Ice: None
Method: Stir and strain
1 barspoon Benedictine
1.5 oz Sweet Vermouth
1.5 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Full House
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Swedish Punsch
0.75 oz Dry Vermouth
1.5 oz White Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Gilroy
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Lemon Juice
0.5 oz Dry Vermouth
1 oz Cherry Liqueur
1 oz Gin
1 dash Orange Bitters
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Gloom Chaser
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
0.75 oz Grenadine
0.75 oz Grand Marnier
0.75 oz Dry Curaçao
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Golden Ermine
Glass: Coupe
Ice: None
Method: Stir and strain
0.5 oz Sweet Vermouth
1.25 oz Dry Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Gradeal Special
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Gin
0.75 oz Apricot Liqueur
1.5 oz White Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Grand Royal Fizz
Season: spring, summer
Glass: Collins
Ice: None
Method: Shake and strain
0.5 oz Lime Juice
0.75 oz Lemon Juice
3 barspoons Sugar
2 oz Gin
1 dash Maraschino Liqueur
3 dashes Orange Juice
0.5 oz Heavy Cream
top Soda Water
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Great Secret
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Angostura Bitters
1 oz Cocchi Americano
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Harvard Cooler
Glass: Collins
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
1.5 barspoons Sugar
2 oz Applejack
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Havana
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Lemon Juice
0.75 oz Gin
0.75 oz Swedish Punsch
1.5 oz Apricot Liqueur
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Highland Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 barspoon Sugar
0.75 oz Lemon Juice
2 dashes Angostura Bitters
2 oz Scotch
top Ginger Ale
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Hoffman House
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Orange Bitters
1 oz Dry Vermouth
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Honolulu
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Maraschino Liqueur
1 oz Gin
1 oz Benedictine
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Hook and Eye
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Brandy
1 oz Apricot Liqueur
1 barspoon Crème de Menthe
1 dash Absinthe
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Houla-Houla
Glass: Coupe
Ice: None
Method: Shake and strain
1 dash Dry Curaçao
1 oz Orange Juice
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Hugo Rickey
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.5 oz Lime Juice
2 oz Gin
2 dashes Grenadine
add Pineapple Chunks
top Soda Water
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Imperial
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Maraschino Liqueur
1 dash Angostura Bitters
1.5 oz Dry Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Inca
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Orgeat
1 dash Orange Bitters
0.75 oz Gin
0.75 oz Fino Sherry
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Irish Rose Highball
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Irish Whiskey
0.75 oz Grenadine
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Jimmy Blanc
Glass: Coupe
Ice: None
Method: Stir and strain
3 dashes Dubonnet
1 oz Cocchi Americano
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Journalist
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Lemon Juice
2 dashes Dry Curaçao
1 dash Angostura Bitters
0.5 oz Dry Vermouth
0.5 oz Sweet Vermouth
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Judgette
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Peach Liqueur
1 oz Gin
1 oz Dry Vermouth
1 dash Lime Juice
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# June Rose
Glass: Collins
Ice: None
Method: Shake and strain
0.5 oz Lime Juice
0.75 oz Lemon Juice
2 oz Orange Juice
1 oz Gin
1 oz Raspberry Syrup
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Khatura Cooler
Season: spring, summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.5 oz Dry Vermouth
0.5 oz Sweet Vermouth
1 oz Gin
2 dashes Angostura Bitters
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Kicker
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Sweet Vermouth
1 oz Calvados
2 oz White Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Kina
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Cocchi Americano
1.5 oz Gin
0.75 oz Sweet Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Kingston
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Jamaican Rum
0.75 oz Kümmel
0.75 oz Orange Juice
1 dash Allspice Dram
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Lawhill
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Absinthe
1 dash Maraschino Liqueur
1 dash Angostura Bitters
1 oz Dry Vermouth
2 oz Rye
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Little Devil
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Lemon Juice
0.5 oz Cointreau
1 oz White Rum
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Little Princess
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Sweet Vermouth
1.5 oz White Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Lone Tree
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Orange Bitters
1 oz Sweet Vermouth
1 oz Dry Vermouth
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Loud Speaker
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Lemon Juice
0.5 oz Cointreau
1.25 oz Gin
1.25 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Magnolia Blossom
Season: winter, spring
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
0.75 oz Heavy Cream
1.5 oz Gin
1 dash Grenadine
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Mamie Taylor
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Scotch
0.5 oz Lime Juice
top Ginger Ale
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Mamie Taylor's Sister
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Gin
1 oz Lime Juice
top Ginger Ale
Garnish: Lime Wheel
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Marny
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Grand Marnier
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# May Blossom Fizz
Glass: Collins
Ice: None
Method: Shake and strain
1 barspoon Grenadine
0.75 oz Lemon Juice
1 oz Swedish Punsch
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Mayfair
Glass: Coupe
Ice: None
Method: Shake and strain
1 dash Clove Syrup
0.75 oz Apricot Liqueur
0.75 oz Orange Juice
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Merry Widow
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Absinthe
2 dashes Angostura Bitters
2 dashes Benedictine
1.5 oz Dry Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Merry Widow Fizz
Glass: Collins
Ice: None
Method: Shake and double strain
0.75 oz Lemon Juice
1 oz Orange Juice
1 barspoon Sugar
2 oz Sloe Gin
add Egg White
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Minnehaha
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Orange Juice
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
1.5 oz Gin
1 dash Absinthe
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Mint Cooler
Season: spring, summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Scotch
3 dashes Crème de Menthe
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Monte Carlo Imperial
Glass: Coupe
Ice: None
Method: Shake and strain
1.5 oz Gin
0.75 oz Lemon Juice
0.75 oz Crème de Menthe
top Champagne
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Moraine Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
4 oz White Wine
0.75 oz Lemon Juice
0.75 oz Dry Curaçao
top Soda Water
Garnish: Lemon Twist
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Morning Star
Glass: Collins
Ice: None
Method: Shake and strain
2 oz Heavy Cream
1 oz Ruby Port
0.5 oz Scotch
add Whole Egg
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Mountain
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Lemon Juice
0.5 oz Dry Vermouth
0.5 oz Sweet Vermouth
1.5 oz Rye
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Narragansett Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Orange Juice
2 oz Bourbon
top Ginger Ale
Garnish: Orange Twist
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# New Orleans Gin Fizz
Season: spring, summer
Glass: Collins
Ice: None
Method: Shake and double strain
0.75 oz Lemon Juice
2 dashes Orange Flower Water
1 barspoon Sugar
2 oz Heavy Cream
2 oz Gin
add Egg White
1 dash Lime Juice
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Newton's Special
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Angostura Bitters
0.75 oz Cointreau
2.25 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Nick's Own
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Angostura Bitters
1 dash Absinthe
1.5 oz Sweet Vermouth
1.5 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Olympic
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Orange Juice
1 oz Dry Curaçao
1 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Opera
Glass: Coupe
Ice: None
Method: Stir and strain
0.5 oz Maraschino Liqueur
0.5 oz Dubonnet
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Orange Bloom
Season: winter, spring
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Sweet Vermouth
0.75 oz Cointreau
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Orgeat Fizz (zero proof)
Glass: Collins
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
1 oz Orgeat
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Panama
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Crème de Cacao
1 oz Heavy Cream
1 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Parisian Blonde
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Heavy Cream
1 oz Dry Curaçao
1 oz Jamaican Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Parisian Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Byrrh
1 oz Lime Juice
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Peach Blow Fizz
Glass: Collins
Ice: None
Method: Muddle, shake and double strain
0.5 oz Lime Juice
0.75 oz Lemon Juice
add Strawberries
1 barspoon Sugar
2 oz Gin
1 oz Heavy Cream
top Soda Water
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Perfect Martini
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Phoebe Snow
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Dubonnet
1.5 oz Brandy
1 dash Absinthe
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Pineapple Fizz
Glass: Collins
Ice: None
Method: Shake and strain
1 oz Pineapple Juice
1.5 barspoons Sugar
2 oz White Rum
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Pompier
Glass: Wine
Ice: Cubes
Method: Build in the glass
1 oz Crème de Cassis
2 oz Dry Vermouth
top Soda Water
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Pooh-Bah
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz White Rum
1 dash Apricot Liqueur
1 oz Swedish Punsch
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Poppy
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Crème de Cacao
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Port and Rye Fizz
Glass: Collins
Ice: None
Method: Shake and double strain
0.75 oz Lemon Juice
1 barspoon Sugar
add Egg White
1 oz Ruby Port
1 oz Rye
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Port Wine Flip
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Ruby Port
add Whole Egg
1 barspoon Sugar
Garnish: Nutmeg
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Presto
Glass: Coupe
Ice: None
Method: Shake and strain
1 dash Absinthe
0.5 oz Orange Juice
0.5 oz Sweet Vermouth
2 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Princess Mary
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Crème de Cacao
1 oz Heavy Cream
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Princess Mary's Pride
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Dry Vermouth
0.75 oz Dubonnet
1.5 oz Calvados
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Quarter Deck
Glass: Coupe
Ice: None
Method: Stir and strain
1 barspoon Lime Juice
1 oz Fino Sherry
2 oz Aged Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Quelle Vie
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Kümmel
2 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Reform
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Orange Bitters
1 oz Dry Vermouth
2 oz Fino Sherry
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Remus Fizz
Season: spring, summer
Glass: Collins
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
1 dash Grenadine
1 dash Lime Juice
1 barspoon Sugar
2 oz Gin
1 oz Heavy Cream
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Resolute
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
0.75 oz Apricot Liqueur
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Reviver Flip
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Sloe Gin
0.5 oz Dry Curaçao
add Whole Egg
Garnish: Nutmeg
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Robson
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Lemon Juice
0.5 oz Orange Juice
0.75 oz Grenadine
1.5 oz Jamaican Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Roc-a-Coe
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Fino Sherry
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Rolls Royce
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Benedictine
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Royal
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Gin
1 oz Dry Vermouth
1 oz Cherry Liqueur
1 dash Maraschino Liqueur
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Ruby Fizz
Glass: Collins
Ice: None
Method: Shake and double strain
0.75 oz Lemon Juice
1 barspoon Sugar
add Egg White
2 dashes Raspberry Syrup
2 oz Sloe Gin
top Soda Water
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Rum Flip
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Jamaican Rum
add Whole Egg
1 barspoon Sugar
Garnish: Nutmeg
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Sabath Cocktail
Glass: Coupe
Ice: None
Method: Shake and strain
1 oz Brandy
1 oz Ruby Port
add Whole Egg
0.5 oz Cold Brew Coffee
0.5 barspoon Sugar
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Salome
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Dry Vermouth
1 oz Gin
1 oz Dubonnet
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Sanctuary
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Cointreau
0.75 oz Amer Picon
1.5 oz Dubonnet
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Sand-Martin
Glass: Coupe
Ice: None
Method: Stir and strain
1 barspoon Green Chartreuse
1.5 oz Sweet Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Saucy Sue
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Apricot Liqueur
1 dash Absinthe
1.5 oz Calvados
1.5 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Scotch and Absinthe Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 dash Absinthe
0.5 oz Lime Juice
2 oz Scotch
top Ginger Ale
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Scotch Milk Punch
Glass: Collins
Ice: None
Method: Shake and strain
3 barspoons Sugar
2 oz Scotch
top Milk
Garnish: Nutmeg
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Sea Breeze Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.75 oz Lemon Juice
2 dashes Grenadine
1 oz Apricot Liqueur
1 oz Gin
top Soda Water
Garnish: Mint Sprig
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Self-Starter
Glass: Coupe
Ice: None
Method: Stir and strain
0.5 oz Apricot Liqueur
1.25 oz Cocchi Americano
1.5 oz Gin
2 dashes Absinthe
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Shady Grove Cooler
Glass: Collins
Ice: Cubes
Method: Build in the glass
1.5 barspoons Sugar
0.75 oz Lemon Juice
2 oz Gin
top Ginger Beer
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Shamrock
Season: winter, spring
Glass: Coupe
Ice: None
Method: Stir and strain
3 dashes Crème de Menthe
3 dashes Green Chartreuse
1.5 oz Dry Vermouth
1.5 oz Irish Whiskey
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Sherry Flip
Glass: Coupe
Ice: None
Method: Shake and strain
2 oz Fino Sherry
add Whole Egg
1 barspoon Sugar
Garnish: Nutmeg
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Silver Bowl Fizz
Glass: Wine
Ice: None
Method: Shake and double strain
2 oz Grapefruit Juice
1 oz Gin
1 oz White Wine
2 dashes Orange Flower Water
add Egg White
1 barspoon Sugar
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Silver Bronx
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Orange Juice
add Egg White
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Sloe Gin Cocktail
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
1.5 oz Sloe Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Snowball Cocktail
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Crème de Violette
0.5 oz Crème de Menthe
0.5 oz Anisette
0.5 oz Heavy Cream
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Snyder
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Dry Vermouth
2 oz Gin
3 dashes Dry Curaçao
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# So-So
Glass: Coupe
Ice: None
Method: Stir and strain
0.5 oz Grenadine
0.5 oz Calvados
1 oz Sweet Vermouth
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Sonora
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Lemon Juice
2 dashes Apricot Liqueur
1.5 oz Applejack
1.5 oz White Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Soother
Glass: Wine
Ice: Crushed
Method: Shake and strain
0.75 oz Lemon Juice
1 barspoon Sugar
0.5 oz Brandy
0.5 oz Applejack
0.5 oz Dry Curaçao
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Soul Kiss
Glass: Collins
Ice: None
Method: Shake and strain
0.5 barspoon Sugar
2 oz Orange Juice
1 oz Byrrh
0.5 oz Rye
0.5 oz Dry Vermouth
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Sour Kisses
Glass: Coupe
Ice: None
Method: Shake and double strain
1 oz Dry Vermouth
2 oz Gin
add Egg White
1 dash Orange Flower Water
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Stanley
Season: spring, summer
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Lemon Juice
0.5 oz Grenadine
1 oz Gin
1 oz Aged Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Stone Fence
Glass: Collins
Ice: Cubes
Method: Build in the glass
2 oz Rye
top Hard Cider
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Susie Taylor
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.5 oz Lime Juice
2 oz Jamaican Rum
top Ginger Ale
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Sweet Patootie
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Orange Juice
0.75 oz Cointreau
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Tanglefoot
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Orange Juice
0.5 oz Lemon Juice
1 oz White Rum
1 oz Swedish Punsch
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Tango
Glass: Coupe
Ice: None
Method: Shake and strain
2 dashes Dry Curaçao
0.5 oz Orange Juice
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Tempter
Glass: Coupe
Ice: None
Method: Stir and strain
1.5 oz Ruby Port
1.5 oz Apricot Liqueur
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Three Miller
Season: fall, winter
Glass: Coupe
Ice: None
Method: Stir and strain
1 barspoon Grenadine
1 dash Lemon Juice
2 oz Brandy
1 oz White Rum
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Torpedo
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Gin
1 oz Brandy
2 oz Calvados
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Trocadero
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Orange Bitters
1 dash Grenadine
1.5 oz Dry Vermouth
1.5 oz Sweet Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Twelve Miles Out
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz White Rum
1 oz Swedish Punsch
1 oz Calvados
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Ulanda
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Absinthe
1 oz Cointreau
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Up-to-Date
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Grand Marnier
2 dashes Angostura Bitters
1.5 oz Fino Sherry
1.5 oz Rye
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Van Dusen
Glass: Coupe
Ice: None
Method: Stir and strain
2 dashes Grand Marnier
1 oz Dry Vermouth
2 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Violet Fizz
Glass: Collins
Ice: None
Method: Shake and strain
0.75 oz Lemon Juice
1 barspoon Sugar
1.5 oz Gin
0.5 oz Crème de Violette
top Soda Water
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Webster
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Lime Juice
0.5 oz Apricot Liqueur
0.75 oz Dry Vermouth
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Wedding Belle
Glass: Coupe
Ice: None
Method: Shake and strain
0.5 oz Orange Juice
0.5 oz Cherry Liqueur
1 oz Gin
1 oz Dubonnet
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Western Rose
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Lemon Juice
0.75 oz Dry Vermouth
0.75 oz Apricot Liqueur
1.5 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Whip
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Absinthe
3 dashes Dry Curaçao
0.75 oz Dry Vermouth
0.75 oz Sweet Vermouth
1.5 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Whiskey Flip
Glass: Coupe
Ice: None
Method: Shake and strain
add Whole Egg
1 barspoon Sugar
2 oz Rye
Garnish: Nutmeg
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Whist
Glass: Coupe
Ice: None
Method: Stir and strain
0.75 oz White Rum
0.75 oz Sweet Vermouth
1.5 oz Calvados
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# White Horse Cooler
Season: fall, summer
Glass: Collins
Ice: Cubes
Method: Build in the glass
1 oz Orange Juice
2 dashes Angostura Bitters
2 oz Scotch
top Ginger Ale
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Whizz-Doodle
Glass: Coupe
Ice: None
Method: Shake and strain
0.75 oz Scotch
0.75 oz Heavy Cream
0.75 oz Crème de Cacao
0.75 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Widow's Dream
Glass: Coupe
Ice: None
Method: Shake and strain
1.25 oz Benedictine
add Whole Egg
2 oz Heavy Cream
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Wild-Eyed Rose
Glass: Collins
Ice: Cubes
Method: Build in the glass
0.5 oz Lime Juice
0.5 oz Grenadine
2 oz Irish Whiskey
top Soda Water
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Willie Smith
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Lemon Juice
1 oz Maraschino Liqueur
2 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Witching Eye
Glass: Nick & Nora
Ice: None
Method: Build in the glass
2 oz Crème de Cacao
1 oz Heavy Cream
1 dash Angostura Bitters
From: Hugo Ensslin’s Recipes for Mixed Drinks, 1917 | https://archive.org/details/corrected-ocr-1917-ensslin-recipes-for-mixed-drinks

# Wonder Cocktail
Glass: Coupe
Ice: None
Method: Muddle, shake and double strain
0.75 oz Sweet Vermouth
1.25 oz Gin
add Pineapple Chunks
From: Jacques Straub’s Manual of Mixed Drinks, 1913 | https://archive.org/details/corrected-ocr-1913-straub-manual-of-mixed-drinks

# Xanthia
Glass: Coupe
Ice: None
Method: Stir and strain
1 oz Cherry Liqueur
1 oz Yellow Chartreuse
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Yodel
Glass: Wine
Ice: None
Method: Build in the glass
1.5 oz Orange Juice
1.5 oz Fernet-Branca
top Soda Water
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Yokohama
Glass: Coupe
Ice: None
Method: Shake and strain
1 dash Absinthe
0.5 oz Grenadine
0.5 oz Vodka
1 oz Orange Juice
1 oz Gin
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# Yolanda
Glass: Coupe
Ice: None
Method: Stir and strain
1 dash Grenadine
1 dash Absinthe
0.75 oz Gin
1.5 oz Sweet Vermouth
0.75 oz Brandy
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book

# York Special
Glass: Coupe
Ice: None
Method: Stir and strain
4 dashes Orange Bitters
0.75 oz Maraschino Liqueur
2.25 oz Dry Vermouth
From: The Savoy Cocktail Book, 1930 | https://archive.org/details/corrected-ocr-1930-craddock-savoy-cocktail-book
`
 }
};
if (typeof module !== 'undefined') module.exports = BOOKS; else root.BOOKS = BOOKS;
})(typeof window !== 'undefined' ? window : globalThis);
