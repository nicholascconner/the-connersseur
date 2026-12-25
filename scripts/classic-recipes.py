"""Generates supabase/migrations/20241226_seed_classic_recipes.sql.

Classic = standard published specs, a starting point until Eric/Nick add theirs.
House drinks (Upper West Side, The Max) are intentionally left out.
Run: python scripts/classic-recipes.py
"""
import json
from pathlib import Path

def I(amount, unit, item, note=""):
    d = {"amount": amount, "unit": unit, "item": item}
    if note:
        d["note"] = note
    return d

def steps(kind, glass, garnish, ice):
    g = glass.lower()
    gar = f"Garnish with {garnish[0].lower() + garnish[1:]}." if garnish else None
    t = {
        "stir_up": ["Add everything to a mixing glass with ice.", "Stir 20–30 seconds until very cold.", f"Strain into a chilled {g} glass."],
        "stir_rocks": ["Add everything to a mixing glass with ice.", "Stir 20–30 seconds until very cold.", f"Strain into a {g} glass over {ice.lower()}."],
        "shake_up": ["Add everything to a shaker with ice.", "Shake hard for 10–15 seconds.", f"Double strain into a chilled {g} glass."],
        "shake_rocks": ["Add everything to a shaker with ice.", "Shake hard for 10–15 seconds.", f"Strain into a {g} glass over fresh {ice.lower()} ice." if ice.lower() in ("cubed", "crushed") else f"Strain into a {g} glass over a {ice.lower()}."],
        "dry_up": ["Add everything to a shaker without ice and shake 10 seconds (dry shake).", "Add ice and shake hard again for 10–15 seconds.", f"Double strain into a chilled {g} glass."],
        "dry_rocks": ["Add everything to a shaker without ice and shake 10 seconds (dry shake).", "Add ice and shake hard again for 10–15 seconds.", f"Strain into a {g} glass over fresh ice."],
        "build": [f"Fill a {g} glass with ice.", "Add the spirit and any juice.", "Top with the mixer and give it a gentle stir."],
    }[kind]
    return t + ([gar] if gar else [])

M = {"stir_up": "Stirred", "stir_rocks": "Stirred", "shake_up": "Shaken", "shake_rocks": "Shaken",
     "dry_up": "Dry shake", "dry_rocks": "Dry shake", "build": "Built"}

R = []
def add(name, glass, kind, ice, garnish, ings, custom_steps=None, method=None):
    R.append({
        "name": name, "glass": glass, "method": method or M.get(kind, kind), "ice": ice, "garnish": garnish,
        "ingredients": ings, "steps": custom_steps or steps(kind, glass, garnish, ice),
    })

# ---- Cocktails ----
add("Martini", "Martini", "stir_up", "Up", "Olives or a lemon twist",
    [I("2½", "oz", "Gin or vodka"), I("½", "oz", "Dry vermouth"), I("1", "dash", "Orange bitters", "optional")])
add("Espresso Martini", "Coupe", "shake_up", "Up", "Three coffee beans",
    [I("2", "oz", "Vodka"), I("1", "oz", "Fresh espresso", "cooled"), I("½", "oz", "Coffee liqueur"), I("¼", "oz", "Simple syrup")])
add("Amaretto Sour", "Rocks", "dry_rocks", "Cubed", "Lemon peel and a cherry",
    [I("1½", "oz", "Amaretto"), I("¾", "oz", "Bourbon", "cask strength if you have it"), I("1", "oz", "Fresh lemon juice"),
     I("1", "tsp", "Rich simple syrup", "2:1"), I("½", "oz", "Egg white")])
add("Gin and Tonic", "Highball", "build", "Cubed", "Lime wedge",
    [I("2", "oz", "Gin"), I("4", "oz", "Tonic water"), I("1", "", "Lime wedge", "squeezed")])
add("Vesper Martini", "Martini", "shake_up", "Up", "Long lemon twist",
    [I("3", "oz", "Gin"), I("1", "oz", "Vodka"), I("½", "oz", "Lillet Blanc")])
add("Cosmopolitan", "Martini", "shake_up", "Up", "Orange twist",
    [I("1½", "oz", "Citrus vodka"), I("½", "oz", "Cointreau"), I("½", "oz", "Fresh lime juice"), I("1", "oz", "Cranberry juice")])
add("Old Fashioned", "Rocks", "custom", "Large cube", "Orange peel and a cherry",
    [I("2", "oz", "Bourbon or rye"), I("1", "", "Sugar cube", "or ¼ oz simple syrup"), I("2–3", "dash", "Angostura bitters"), I("1", "splash", "Water")],
    ["Muddle the sugar, bitters and water in the glass until dissolved.", "Add the whiskey and a large cube.",
     "Stir 20 seconds to chill.", "Express the orange peel over the top and drop it in with the cherry."], method="Muddled & stirred")
add("Margarita", "Rocks", "shake_rocks", "Cubed", "Salt rim and a lime wheel",
    [I("2", "oz", "Blanco tequila"), I("1", "oz", "Fresh lime juice"), I("¾", "oz", "Cointreau")],
    ["Salt half the rim of the glass and fill with ice.", "Add everything to a shaker with ice.", "Shake hard for 10–15 seconds.",
     "Strain into the glass over fresh ice.", "Garnish with a lime wheel."])
add("Negroni", "Rocks", "stir_rocks", "Large cube", "Orange peel",
    [I("1", "oz", "Gin"), I("1", "oz", "Campari"), I("1", "oz", "Sweet vermouth")])
add("Mojito", "Highball", "custom", "Crushed", "Mint sprig and a lime wheel",
    [I("2", "oz", "White rum"), I("1", "oz", "Fresh lime juice"), I("¾", "oz", "Simple syrup"), I("8", "", "Mint leaves"), I("2", "oz", "Soda water")],
    ["Gently press the mint with the syrup in the glass (bruise, don't shred).", "Add the rum and lime juice.",
     "Fill with crushed ice and stir.", "Top with soda water.", "Garnish with a mint sprig and lime wheel."], method="Muddled & built")
add("Paloma", "Highball", "build", "Cubed", "Lime wedge and a salt rim",
    [I("2", "oz", "Blanco tequila"), I("½", "oz", "Fresh lime juice"), I("1", "pinch", "Salt"), I("4", "oz", "Grapefruit soda")])
add("Tom Collins", "Collins", "custom", "Cubed", "Lemon wheel and a cherry",
    [I("2", "oz", "Gin"), I("1", "oz", "Fresh lemon juice"), I("¾", "oz", "Simple syrup"), I("2", "oz", "Soda water")],
    ["Shake the gin, lemon and syrup with ice.", "Strain into an ice-filled Collins glass.", "Top with soda water.",
     "Garnish with a lemon wheel and cherry."], method="Shaken & topped")
add("Manhattan", "Coupe", "stir_up", "Up", "Brandied cherry",
    [I("2", "oz", "Rye whiskey"), I("1", "oz", "Sweet vermouth"), I("2", "dash", "Angostura bitters")])
add("Whiskey Sour", "Rocks", "dry_rocks", "Cubed", "A few drops of Angostura and a cherry",
    [I("2", "oz", "Bourbon"), I("¾", "oz", "Fresh lemon juice"), I("¾", "oz", "Simple syrup"), I("¾", "oz", "Egg white")])
add("Daiquiri", "Coupe", "shake_up", "Up", "Lime wheel",
    [I("2", "oz", "White rum"), I("1", "oz", "Fresh lime juice"), I("¾", "oz", "Simple syrup")])
add("Sidecar", "Coupe", "shake_up", "Up", "Sugar rim and an orange twist",
    [I("1½", "oz", "Cognac"), I("¾", "oz", "Cointreau"), I("¾", "oz", "Fresh lemon juice")])
add("Mai Tai", "Double rocks", "shake_rocks", "Crushed", "Mint sprig and a spent lime shell",
    [I("1", "oz", "Aged rum"), I("1", "oz", "White rum"), I("¾", "oz", "Fresh lime juice"), I("½", "oz", "Orange curaçao"), I("½", "oz", "Orgeat")])
add("Boulevardier", "Rocks", "stir_rocks", "Large cube", "Orange peel",
    [I("1½", "oz", "Bourbon"), I("1", "oz", "Campari"), I("1", "oz", "Sweet vermouth")])
add("Aperol Spritz", "Wine", "custom", "Cubed", "Orange slice",
    [I("3", "oz", "Prosecco"), I("2", "oz", "Aperol"), I("1", "oz", "Soda water")],
    ["Fill a wine glass with ice.", "Add the prosecco, then the Aperol.", "Top with a splash of soda.", "Garnish with an orange slice."], method="Built")
add("French 75", "Flute", "custom", "Up", "Lemon twist",
    [I("1", "oz", "Gin"), I("½", "oz", "Fresh lemon juice"), I("½", "oz", "Simple syrup"), I("3", "oz", "Champagne")],
    ["Shake the gin, lemon and syrup with ice.", "Strain into a flute.", "Top with champagne.", "Garnish with a lemon twist."], method="Shaken & topped")
add("Bee's Knees", "Coupe", "shake_up", "Up", "Lemon twist",
    [I("2", "oz", "Gin"), I("¾", "oz", "Fresh lemon juice"), I("¾", "oz", "Honey syrup", "1:1 honey and warm water")])
add("Aviation", "Coupe", "shake_up", "Up", "Brandied cherry",
    [I("2", "oz", "Gin"), I("½", "oz", "Maraschino liqueur"), I("¼", "oz", "Crème de violette"), I("¾", "oz", "Fresh lemon juice")])
add("Last Word", "Coupe", "shake_up", "Up", "Brandied cherry",
    [I("¾", "oz", "Gin"), I("¾", "oz", "Green Chartreuse"), I("¾", "oz", "Maraschino liqueur"), I("¾", "oz", "Fresh lime juice")])
add("Penicillin", "Rocks", "custom", "Large cube", "Candied ginger",
    [I("2", "oz", "Blended Scotch"), I("¾", "oz", "Fresh lemon juice"), I("¾", "oz", "Honey-ginger syrup"), I("¼", "oz", "Islay Scotch", "float")],
    ["Shake the blended Scotch, lemon and honey-ginger syrup with ice.", "Strain over a large cube.",
     "Gently float the Islay Scotch on top over the back of a spoon.", "Garnish with candied ginger."], method="Shaken")
add("Dark 'n' Stormy", "Highball", "custom", "Cubed", "Lime wedge",
    [I("2", "oz", "Dark rum"), I("4", "oz", "Ginger beer"), I("½", "oz", "Fresh lime juice", "optional")],
    ["Fill a highball with ice.", "Add the ginger beer (and lime, if using).", "Float the dark rum on top.", "Garnish with a lime wedge."], method="Built")
add("Moscow Mule", "Copper mug", "build", "Cubed", "Lime wedge",
    [I("2", "oz", "Vodka"), I("½", "oz", "Fresh lime juice"), I("4", "oz", "Ginger beer")])
add("Pisco Sour", "Coupe", "dry_up", "Up", "Three drops of Angostura bitters on the foam",
    [I("2", "oz", "Pisco"), I("1", "oz", "Fresh lime juice"), I("¾", "oz", "Simple syrup"), I("1", "", "Egg white")])
add("Caipirinha", "Rocks", "custom", "Crushed", "Lime",
    [I("½", "", "Lime", "cut into wedges"), I("2", "tsp", "Raw sugar"), I("2", "oz", "Cachaça")],
    ["Muddle the lime wedges and sugar in the glass.", "Fill with crushed ice.", "Add the cachaça and stir well."], method="Muddled")
add("Mint Julep", "Julep cup", "custom", "Crushed", "Big mint bouquet",
    [I("2½", "oz", "Bourbon"), I("½", "oz", "Simple syrup"), I("8", "", "Mint leaves")],
    ["Gently press the mint with the syrup in the cup.", "Add the bourbon and fill with crushed ice.",
     "Stir until the cup frosts, then mound more crushed ice on top.", "Garnish with a big mint bouquet."], method="Built")
add("Sazerac", "Rocks", "custom", "Up", "Lemon peel, expressed and discarded",
    [I("2", "oz", "Rye whiskey"), I("¼", "oz", "Simple syrup", "or 1 sugar cube"), I("3", "dash", "Peychaud's bitters"), I("1", "rinse", "Absinthe")],
    ["Rinse a chilled rocks glass with absinthe and discard the excess.", "Stir the rye, syrup and bitters with ice until very cold.",
     "Strain into the glass (no ice).", "Express the lemon peel over the top and discard it."], method="Stirred")
add("Gimlet", "Coupe", "shake_up", "Up", "Lime wheel",
    [I("2", "oz", "Gin"), I("¾", "oz", "Fresh lime juice"), I("¾", "oz", "Simple syrup")])
add("Paper Plane", "Coupe", "shake_up", "Up", "",
    [I("¾", "oz", "Bourbon"), I("¾", "oz", "Aperol"), I("¾", "oz", "Amaro Nonino"), I("¾", "oz", "Fresh lemon juice")])
add("Jungle Bird", "Rocks", "shake_rocks", "Cubed", "Pineapple wedge",
    [I("1½", "oz", "Dark rum"), I("¾", "oz", "Campari"), I("1½", "oz", "Pineapple juice"), I("½", "oz", "Fresh lime juice"), I("½", "oz", "Demerara syrup")])
add("Piña Colada", "Hurricane", "custom", "Blended", "Pineapple wedge and a cherry",
    [I("2", "oz", "White rum"), I("1½", "oz", "Cream of coconut"), I("1½", "oz", "Pineapple juice"), I("½", "oz", "Fresh lime juice"), I("1", "cup", "Ice")],
    ["Add everything to a blender.", "Blend until smooth.", "Pour into a hurricane glass.", "Garnish with a pineapple wedge and cherry."], method="Blended")
add("Tequila Sunrise", "Highball", "custom", "Cubed", "Orange slice and a cherry",
    [I("1½", "oz", "Blanco tequila"), I("3", "oz", "Orange juice"), I("½", "oz", "Grenadine")],
    ["Fill a highball with ice.", "Add the tequila and orange juice and stir.", "Slowly pour the grenadine down the side so it sinks.",
     "Garnish with an orange slice and cherry."], method="Built")
add("Long Island Iced Tea", "Collins", "custom", "Cubed", "Lemon wedge",
    [I("½", "oz", "Vodka"), I("½", "oz", "Gin"), I("½", "oz", "White rum"), I("½", "oz", "Blanco tequila"), I("½", "oz", "Triple sec"),
     I("¾", "oz", "Fresh lemon juice"), I("½", "oz", "Simple syrup"), I("1", "splash", "Cola")],
    ["Shake everything except the cola with ice.", "Strain into an ice-filled Collins glass.", "Top with a splash of cola.", "Garnish with a lemon wedge."],
    method="Shaken & topped")
add("Rum & Coke", "Highball", "build", "Cubed", "Lime wedge",
    [I("2", "oz", "Rum"), I("4", "oz", "Cola"), I("1", "", "Lime wedge", "squeezed")])
add("White Russian", "Rocks", "custom", "Cubed", "",
    [I("2", "oz", "Vodka"), I("1", "oz", "Kahlúa"), I("1", "oz", "Milk or heavy cream")],
    ["Fill a rocks glass with ice.", "Add the vodka and Kahlúa.", "Float the milk or cream on top; stir if you like."], method="Built")
add("French Martini", "Martini", "shake_up", "Up", "Lemon twist or a raspberry",
    [I("2", "oz", "Vodka"), I("½", "oz", "Chambord"), I("1½", "oz", "Pineapple juice")])
add("Lemon Drop", "Martini", "custom", "Up", "Sugar rim and a lemon wedge",
    [I("2", "oz", "Citrus vodka"), I("½", "oz", "Cointreau"), I("¾", "oz", "Fresh lemon juice"), I("½", "oz", "Simple syrup")],
    ["Sugar the rim of a chilled martini glass.", "Shake everything hard with ice.", "Double strain into the glass.", "Garnish with a lemon wedge."], method="Shaken")
add("Spicy Marg", "Rocks", "custom", "Cubed", "Tajín rim and a jalapeño slice",
    [I("2", "oz", "Mezcal"), I("¾", "oz", "Fresh lime juice"), I("½", "oz", "Cointreau"), I("¼", "oz", "Agave nectar"), I("2", "", "Jalapeño slices")],
    ["Rim the glass with Tajín and fill with ice.", "Muddle the jalapeño in the shaker.", "Add everything else with ice and shake hard.",
     "Strain into the glass over fresh ice.", "Garnish with a jalapeño slice."], method="Muddled & shaken")
add("The Godfather", "Rocks", "stir_rocks", "Large cube", "",
    [I("2", "oz", "Scotch"), I("½", "oz", "Amaretto")])
add("Pimm's Cup", "Highball", "build", "Cubed", "Cucumber, lemon wheel and mint",
    [I("2", "oz", "Pimm's No. 1"), I("½", "oz", "Fresh lemon juice", "optional"), I("4", "oz", "Lemon-lime soda")])

# ---- Non-alcoholic ----
add("Virgin Mojito", "Highball", "custom", "Crushed", "Mint sprig and a lime wheel",
    [I("8", "", "Mint leaves"), I("1", "oz", "Fresh lime juice"), I("¾", "oz", "Simple syrup"), I("4", "oz", "Soda water")],
    ["Gently press the mint with the syrup in the glass.", "Add the lime juice and fill with crushed ice.", "Top with soda water and stir.",
     "Garnish with a mint sprig and lime wheel."], method="Muddled & built")
add("Shirley Temple", "Highball", "build", "Cubed", "Cherry and an orange slice",
    [I("6", "oz", "Ginger ale"), I("½", "oz", "Grenadine")])
add("Arnold Palmer", "Highball", "build", "Cubed", "Lemon wheel",
    [I("4", "oz", "Iced tea"), I("4", "oz", "Lemonade")])
add("Virgin Piña Colada", "Hurricane", "custom", "Blended", "Pineapple wedge and a cherry",
    [I("2", "oz", "Cream of coconut"), I("3", "oz", "Pineapple juice"), I("½", "oz", "Fresh lime juice"), I("1", "cup", "Ice")],
    ["Add everything to a blender.", "Blend until smooth.", "Pour into a hurricane glass.", "Garnish with a pineapple wedge and cherry."], method="Blended")
add("Fresh Lemonade", "Collins", "build", "Cubed", "Lemon wheel",
    [I("1½", "oz", "Fresh lemon juice"), I("1¼", "oz", "Simple syrup"), I("5", "oz", "Cold water")])
add("Sparkling Water", "Highball", "build", "Cubed", "Citrus wedge of choice",
    [I("8", "oz", "Sparkling water"), I("1", "", "Citrus wedge", "lemon, lime or orange")])
add("Ginger Beer", "Highball", "build", "Cubed", "Lime wedge",
    [I("8", "oz", "Ginger beer"), I("1", "", "Lime wedge", "squeezed")])
add("Club Soda & Lime", "Highball", "build", "Cubed", "Lime wedges",
    [I("8", "oz", "Club soda"), I("2", "", "Lime wedges", "squeezed")])


def q(s):
    return "'" + s.replace("'", "''") + "'"

out = ["-- Classic (standard published spec) recipes for the existing drink library.",
       "-- Generated by scripts/classic-recipes.py. Matches drinks by name; missing names are skipped.",
       "-- Never overwrites an existing classic recipe.", ""]
for r in R:
    out.append(
        "INSERT INTO recipes (menu_item_id, author, glass, method, ice, garnish, ingredients, steps, notes)\n"
        f"SELECT id, 'classic', {q(r['glass'])}, {q(r['method'])}, {q(r['ice'])}, {q(r['garnish']) if r['garnish'] else 'NULL'},\n"
        f"  {q(json.dumps(r['ingredients'], ensure_ascii=False))}::jsonb,\n"
        f"  {q(json.dumps(r['steps'], ensure_ascii=False))}::jsonb,\n"
        "  'Standard published spec. A starting point until Eric or Nick add theirs.'\n"
        f"FROM menu_items WHERE LOWER(REPLACE(name, '''', '')) = LOWER(REPLACE({q(r['name'])}, '''', ''))\n"
        "ON CONFLICT (menu_item_id, author) DO NOTHING;\n")

dest = Path(__file__).resolve().parent.parent / "supabase" / "migrations" / "20241226_seed_classic_recipes.sql"
dest.write_text("\n".join(out), encoding="utf-8")
print(f"Wrote {len(R)} classic recipes to {dest}")
