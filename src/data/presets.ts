export interface CityPreset {
  id: string;
  label: string;
  place: string;
  latitude: number;
  longitude: number;
  altitude: number;
  timezone: string;
}

export const CITY_PRESETS: CityPreset[] = [
  {
    id: 'new-delhi',
    label: 'New Delhi, India',
    place: 'New Delhi, India',
    latitude: 28.6139,
    longitude: 77.209,
    altitude: 216,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'mumbai',
    label: 'Mumbai, India',
    place: 'Mumbai, India',
    latitude: 19.076,
    longitude: 72.8777,
    altitude: 14,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'varanasi',
    label: 'Varanasi, India',
    place: 'Varanasi, India',
    latitude: 25.3176,
    longitude: 82.9739,
    altitude: 81,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'bengaluru',
    label: 'Bengaluru, India',
    place: 'Bengaluru, India',
    latitude: 12.9716,
    longitude: 77.5946,
    altitude: 920,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'kolkata',
    label: 'Kolkata, India',
    place: 'Kolkata, India',
    latitude: 22.5726,
    longitude: 88.3639,
    altitude: 9,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'chennai',
    label: 'Chennai, India',
    place: 'Chennai, India',
    latitude: 13.0827,
    longitude: 80.2707,
    altitude: 6,
    timezone: 'Asia/Kolkata',
  },
  {
    id: 'london',
    label: 'London, UK',
    place: 'London, United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278,
    altitude: 11,
    timezone: 'Europe/London',
  },
  {
    id: 'new-york',
    label: 'New York, USA',
    place: 'New York, USA',
    latitude: 40.7128,
    longitude: -74.006,
    altitude: 10,
    timezone: 'America/New_York',
  },
  {
    id: 'san-francisco',
    label: 'San Francisco, USA',
    place: 'San Francisco, USA',
    latitude: 37.7749,
    longitude: -122.4194,
    altitude: 16,
    timezone: 'America/Los_Angeles',
  },
];

export const DEFAULT_BIRTH_INPUT = {
  name: 'Aarav Sharma',
  date: '1994-08-15',
  time: '09:42',
  place: 'New Delhi, India',
  latitude: 28.6139,
  longitude: 77.209,
  altitude: 216,
  timezone: 'Asia/Kolkata',
  ayanamsa: 'lahiri' as const,
};
