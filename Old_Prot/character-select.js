// List of player types (expand as needed)
const playerTypes = [
    { name: "Clerk", description: "Administrative expert, manages records and logistics." },
    { name: "Beautiful Sorceress", description: "Enchanting master of arcane arts, wields beauty and magic with grace." },
    { name: "Warrior", description: "Strong melee fighter with high defense." },
    { name: "Mage", description: "Master of elemental magic and ranged attacks." },
    { name: "Rogue", description: "Stealthy and agile, excels at critical hits." },
    { name: "Paladin", description: "Holy knight with healing and protection skills." },
    { name: "Ranger", description: "Expert archer with animal companions." },
    { name: "Necromancer", description: "Commands undead and dark magic." },
    { name: "Berserker", description: "Unleashes fury for massive damage." },
    { name: "Monk", description: "Martial artist with spiritual powers." },
    { name: "Druid", description: "Nature guardian, shapeshifter, healer." },
    { name: "Engineer", description: "Inventor with gadgets and traps." }
    // Add more types as desired
];

const characterList = document.getElementById('characterList');
const selectBtn = document.getElementById('selectBtn');
let selectedIndex = null;

function renderCharacters() {
    characterList.innerHTML = '';
    playerTypes.forEach((type, idx) => {
        const card = document.createElement('div');
        card.className = 'character-card' + (selectedIndex === idx ? ' selected' : '');
        card.innerHTML = `<h3>${type.name}</h3><p>${type.description}</p>`;
        card.onclick = () => {
            selectedIndex = idx;
            renderCharacters();
            selectBtn.disabled = false;
        };
        characterList.appendChild(card);
    });
}

selectBtn.onclick = () => {
    if (selectedIndex !== null) {
        const chosenType = playerTypes[selectedIndex].name;
        localStorage.setItem('selectedCharacterType', chosenType);
        selectBtn.textContent = `Selected: ${chosenType}`;
        selectBtn.disabled = true;
        // Optionally redirect or trigger game start here
        // window.location.href = 'game.html';
    }
};

renderCharacters();
