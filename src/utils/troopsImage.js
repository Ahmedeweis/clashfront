// src/utils/troopsImage.js

export const getTroopImageUrl = (troopName) => {
    const imageMap = {
        // 🟥 Home Village Troops — Elixir
        "Barbarian": "/Clans/troops/barbarian.png",
        "Archer": "/Clans/troops/archer.png",
        "Giant": "/Clans/troops/giant.png",
        "Goblin": "/Clans/troops/goblin.png",
        "Wall Breaker": "/Clans/troops/wall-breaker.png",
        "Balloon": "/Clans/troops/balloon.png",
        "Wizard": "/Clans/troops/wizard.png",
        "Healer": "/Clans/troops/healer.png",
        "Dragon": "/Clans/troops/dragon.png",
        "P.E.K.K.A": "/Clans/troops/pekka.png",
        "Baby Dragon": "/Clans/troops/babydragon.png",
        "Miner": "/Clans/troops/miner.png",
        "Electro Dragon": "/Clans/troops/electro-dragon.png",
        "Yeti": "/Clans/troops/Yeti.png",

        // 🟪 Dark Elixir Troops
        "Minion": "/Clans/troops/gargoyle.png",
        "Hog Rider": "/Clans/troops/boar-rider.png",
        "Valkyrie": "/Clans/troops/warrior-girl.png",
        "Golem": "/Clans/troops/golem.png",
        "Witch": "/Clans/troops/warlock.png",
        "Lava Hound": "/Clans/troops/airdefenceseeker.png",
        "Bowler": "/Clans/troops/bowler.png",

        // ⭐ Super Troops
        "Super Barbarian": "/Clans/super-troops/elitebarbarian.png",
        "Super Archer": "/Clans/super-troops/elitearcher.png",
        "Super Giant": "/Clans/super-troops/elitegiant.png",
        "Sneaky Goblin": "/Clans/super-troops/elitegoblin.png",
        "Super Wall Breaker": "/Clans/super-troops/elitewallbreaker.png",
        "Rocket Balloon": "/Clans/super-troops/hastyballoon.png",
        "Super Wizard": "/Clans/super-troops/super-wizard.png",
        "Super Dragon": "/Clans/super-troops/super-dragon.png",
        "Super Minion": "/Clans/super-troops/super-minion.png",
        "Inferno Dragon": "/Clans/super-troops/infernodragon.png",
        "Ice Golem": "/Clans/troops/ice-golem.png",
        "Super Valkyrie": "/Clans/super-troops/elitevalkyrie.png",
        "Dragon Rider": "/Clans/troops/dragon-rider.png",
        "Electro Titan": "/Clans/troops/electro-titan.png",
        "Root Rider": "/Clans/troops/root-rider.png",
        "Headhunter": "/Clans/troops/headhunter.png",
        "Apprentice Warden": "/Clans/troops/apprentice-warden.png",
        "Super Bowler": "/Clans/super-troops/super-bowler.png",
        "Super Witch": "/Clans/super-troops/head-witch.png",
        "Ice Hound": "/Clans/super-troops/ice-hound.png",
        "Super Miner": "/Clans/super-troops/super-miner.png",
        "Super Hog Rider": "/Clans/super-troops/super-hog-rider.png",
        "Druid": "/Clans/troops/druid_healer.png",
        "Thrower": "/Clans/troops/thrower.png",
        "Ruin Witch": "/Clans/troops/Ruin_Witch_info.png",

        // ⛏️ Siege Machines
        "Wall Wrecker": "/Clans/siege-machines/siege-machine-ram.png",
        "Battle Blimp": "/Clans/siege-machines/siege-machine-flyer.png",
        "Stone Slammer": "/Clans/siege-machines/siege-bowler-balloon.png",
        "Siege Barracks": "/Clans/siege-machines/siege-machine-carrier.png",
        "Log Launcher": "/Clans/siege-machines/siege-log-launcher.png",
        "Flame Flinger": "/Clans/siege-machines/siege-catapult.png",
        "Battle Drill": "/Clans/siege-machines/battle-drill.png",
        "Troop Launcher": "/Clans/siege-machines/Troop Launcher.png",

        // 🟦 Builder Base (Night Troops)
        "Raged Barbarian": "/Clans/Night Trops/barbarian2.png",
        "Sneaky Archer": "/Clans/Night Trops/archer2.png",
        "Boxer Giant": "/Clans/Night Trops/giant2.png",
        "Beta Minion": "/Clans/Night Trops/gargoyle2.png",
        "Bomber": "/Clans/Night Trops/bomber2.png",
        "Cannon Cart": "/Clans/Night Trops/moving-cannon.png",
        "Night Witch": "/Clans/Night Trops/dark-witch.png",
        "Drop Ship": "/Clans/Night Trops/balloon2.png",
        "Power P.E.K.K.A": "/Clans/Night Trops/pekka2.png",
        "Hog Glider": "/Clans/Night Trops/hog-glider.png",
        "Electrofire Wizard": "/Clans/Night Trops/electrofire-wizard.png",
        "Baby Dragon": "/Clans/Night Trops/babydragon.png", // Builder Base Baby Dragon

        // 🐾 Hero Pets
        "L.A.S.S.I": "/Clans/pets/barky.png",
        "Mighty Yak": "/Clans/pets/bulldozer.png",
        "Electro Owl": "/Clans/pets/electrowl.png",
        "Unicorn": "/Clans/pets/unipony.png",
        "Phoenix": "/Clans/pets/phoenix.png",
        "Poison Lizard": "/Clans/pets/poison-lizard.png",
        "Diggy": "/Clans/pets/diggy.png",
        "Frosty": "/Clans/pets/frosty.png",
        "Spirit Fox": "/Clans/pets/phase-fennec.png",
        "Angry Jelly": "/Clans/pets/angry-jelly.png",
        "Sneezy": "/Clans/pets/Sneezy.png",
        "Greedy Raven": "/Clans/pets/Greedy_Raven.png",
        "Meteor Golem": "/Clans/troops/Meteor Golem.png",
        "Furnace": "/Clans/troops/Furnace_info.png",
        "Super Yeti": "/Clans/super-troops/Super_Yeti_info.png",
        "Sky Wagon": "/Clans/siege-machines/Sky_Wagon_info.png",
    }

    return imageMap[troopName] || null
}

