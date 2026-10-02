const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const checks = [
  { name: 'getDistance', pattern: 'function getDistance(c1, c2) {' },
  { name: 'CITY_PLATE_REGIONS', pattern: "'Подольск': '50'," },
  { name: 'sanitization', pattern: 'if (parsedSave?.player) {' },
  { name: 'REGIONAL_CLUSTERS', pattern: "desc: 'Гаражная классика и строительные универсалы Подмосковья'" },
  { name: 'initialPlayer', pattern: "boughtCities: Array.isArray(p.boughtCities) && p.boughtCities.length > 0 ? p.boughtCities : [p.currentCity || p.homeCity || 'Москва']," },
  { name: 'initialGarage', pattern: "const safeVal = Number(car.currentValue || car.askingPrice || car.govPrice || car.marketValue) || 50000;" },
  { name: 'loadingPlayer', pattern: "unlockedAchievements: sanitizedAchievements," },
  { name: 'migratedGarage', pattern: "migratedCar.plateNumber = migratedCar.mods.plateNumber;" },
  { name: 'migratedMarket', pattern: "if (p.marketCars && p.marketCars.length >= 60) {" },
  { name: 'canInspect', pattern: "const canInspectPhysicalCar = Boolean(!travelState?.inTransit && activeCar && (isGarageCar || activeCar.city === player.currentCity || activeCar.currentCity === player.currentCity));" },
  { name: 'travelToActive', pattern: "showPush('Сначала поездка', `Автомобиль находится в г. ${activeCar.city}. Выберите билет, чтобы осмотреть его на месте.`);" },
  { name: 'filteredCars', pattern: "if (marketFilter.city !== 'all' && car.city !== marketFilter.city) return false;" },
  { name: 'carCardLocal', pattern: "const isLocalCity = car.city === player.currentCity;" },
  { name: 'selectedCarGeo', pattern: "const cityDist = getDistance(player.currentCity, selectedCar.city);" },
  { name: 'selectedCarTicket', pattern: "<span>Билет в г. {selectedCar.city}</span>" },
  { name: 'activeCarBanner', pattern: "<span>Удалённый просмотр: авто находится в г. {activeCar.city}</span>" }
];

checks.forEach(c => {
  const count = content.split(c.pattern).length - 1;
  console.log(c.name + ': ' + count);
});
