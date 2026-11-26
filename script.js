
const STORAGE_KEY = "dragonkeep_save_v1";

const NORMAL_GROWTH_TIME = 14 * 24 * 60 * 60;
const FAST_GROWTH_TIME = 120;

function createDragon() {
    const now = Date.now();

    return {
        plantedAt: now,
        lastUpdateAt: now,
        fastMode: false,
        xp: 0,
        name: "Ember"
    };
}

function loadDragon() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (
            saved &&
            Number.isFinite(saved.plantedAt) &&
            Number.isFinite(saved.lastUpdateAt)
        ) {
            return saved;
        }
    } catch (error) {
        console.error("Save error:", error);
    }

    const dragon = createDragon();

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(dragon)
    );

    return dragon;
}

let dragon = loadDragon();

function getDragonAge() {
    return Math.max(
        0,
        (Date.now() - dragon.plantedAt) / 1000
    );
}

function getGrowth() {
    const duration = dragon.fastMode
        ? FAST_GROWTH_TIME
        : NORMAL_GROWTH_TIME;

    return Math.min(getDragonAge() / duration, 1);
}

function saveDragon() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(dragon)
    );
}

function getCurrentStage() {
    const growth = getGrowth();

    if (growth >= 0.75) return "Ancient";
    if (growth >= 0.48) return "Adult";
    if (growth >= 0.22) return "Young";
    if (growth >= 0.08) return "Baby";

    return "Egg";
}

function toggleFastMode() {
    dragon.fastMode = !dragon.fastMode;
    saveDragon();
}

setInterval(() => {
    saveDragon();

    console.log({
        age: getDragonAge(),
        growth: getGrowth(),
        stage: getCurrentStage()
    });
}, 1000);
