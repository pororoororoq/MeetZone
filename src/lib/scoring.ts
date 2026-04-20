import type { City, CityRanking, ScoringMethod } from './types';

// travelTimes[personIndex][cityIndex] = seconds
export function rankCities(
  cities: City[],
  travelTimes: number[][],
  method: ScoringMethod
): CityRanking[] {
  const numPeople = travelTimes.length;
  if (numPeople === 0) return [];

  const rankings: CityRanking[] = cities.map((city, cityIdx) => {
    const times = travelTimes.map((row) => row[cityIdx]);
    const maxTime = Math.max(...times);
    const sumTime = times.reduce((a, b) => a + b, 0);
    const mean = sumTime / numPeople;
    const variance =
      times.reduce((acc, t) => acc + (t - mean) ** 2, 0) / numPeople;

    let score: number;
    switch (method) {
      case 'min-max':
        score = maxTime;
        break;
      case 'min-sum':
        score = sumTime;
        break;
      case 'min-variance':
        // Combine variance with mean so a city that's uniformly far
        // isn't ranked above one that's uniformly close.
        score = mean + Math.sqrt(variance);
        break;
    }

    return { city, travelTimes: times, maxTime, sumTime, variance, score };
  });

  rankings.sort((a, b) => a.score - b.score);
  return rankings;
}
