import { regions } from '../data/regions';

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface RegionData {
  region: string;
  distance: number;
}

const regionCoordinates: Record<string, Coordinates> = {
  '서울특별시 강남구': { latitude: 37.5172, longitude: 127.0473 },
  '서울특별시 강동구': { latitude: 37.5301, longitude: 127.1238 },
  '서울특별시 강북구': { latitude: 37.6396, longitude: 127.0256 },
  '서울특별시 강서구': { latitude: 37.5509, longitude: 126.8495 },
  '서울특별시 관악구': { latitude: 37.4784, longitude: 126.9516 },
  '서울특별시 광진구': { latitude: 37.5385, longitude: 127.0823 },
  '서울특별시 구로구': { latitude: 37.4954, longitude: 126.8874 },
  '서울특별시 금천구': { latitude: 37.4568, longitude: 126.8956 },
  '서울특별시 노원구': { latitude: 37.6542, longitude: 127.0568 },
  '서울특별시 도봉구': { latitude: 37.6688, longitude: 127.0471 },
  '서울특별시 동대문구': { latitude: 37.5744, longitude: 127.0396 },
  '서울특별시 동작구': { latitude: 37.5124, longitude: 126.9393 },
  '서울특별시 마포구': { latitude: 37.5663, longitude: 126.9019 },
  '서울특별시 서대문구': { latitude: 37.5791, longitude: 126.9368 },
  '서울특별시 서초구': { latitude: 37.4837, longitude: 127.0324 },
  '서울특별시 성동구': { latitude: 37.5634, longitude: 127.0371 },
  '서울특별시 성북구': { latitude: 37.5894, longitude: 127.0167 },
  '서울특별시 송파구': { latitude: 37.5145, longitude: 127.1059 },
  '서울특별시 양천구': { latitude: 37.5170, longitude: 126.8664 },
  '서울특별시 영등포구': { latitude: 37.5264, longitude: 126.8962 },
  '서울특별시 용산구': { latitude: 37.5324, longitude: 126.9900 },
  '서울특별시 은평구': { latitude: 37.6027, longitude: 126.9291 },
  '서울특별시 종로구': { latitude: 37.5735, longitude: 126.9792 },
  '서울특별시 중구': { latitude: 37.5636, longitude: 126.9977 },
  '서울특별시 중랑구': { latitude: 37.6063, longitude: 127.0925 },
  '부산광역시 강서구': { latitude: 35.2121, longitude: 128.9806 },
  '부산광역시 금정구': { latitude: 35.2429, longitude: 129.0927 },
  '부산광역시 남구': { latitude: 35.1367, longitude: 129.0845 },
  '부산광역시 동구': { latitude: 35.1295, longitude: 129.0454 },
  '부산광역시 동래구': { latitude: 35.2048, longitude: 129.0837 },
  '부산광역시 부산진구': { latitude: 35.1628, longitude: 129.0530 },
  '부산광역시 북구': { latitude: 35.1976, longitude: 128.9906 },
  '부산광역시 사상구': { latitude: 35.1528, longitude: 128.9911 },
  '부산광역시 사하구': { latitude: 35.1043, longitude: 128.9746 },
  '부산광역시 서구': { latitude: 35.0979, longitude: 129.0241 },
  '부산광역시 수영구': { latitude: 35.1453, longitude: 129.1134 },
  '부산광역시 연제구': { latitude: 35.1762, longitude: 129.0797 },
  '부산광역시 영도구': { latitude: 35.0913, longitude: 129.0679 },
  '부산광역시 중구': { latitude: 35.1066, longitude: 129.0329 },
  '부산광역시 해운대구': { latitude: 35.1631, longitude: 129.1635 },
  '부산광역시 기장군': { latitude: 35.2446, longitude: 129.2219 },
};

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function getCurrentRegion(): Promise<string | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.log('Geolocation not supported');
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log('Current position:', { latitude, longitude });

        let nearestRegion: RegionData | null = null;

        for (const [region, coords] of Object.entries(regionCoordinates)) {
          const distance = calculateDistance(
            latitude,
            longitude,
            coords.latitude,
            coords.longitude
          );

          if (!nearestRegion || distance < nearestRegion.distance) {
            nearestRegion = { region, distance };
          }
        }

        console.log('Nearest region:', nearestRegion);

        if (nearestRegion && nearestRegion.distance < 50) {
          resolve(nearestRegion.region);
        } else {
          resolve(null);
        }
      },
      (error) => {
        console.error('Geolocation error:', error.code, error.message);
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
}
