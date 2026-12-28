/**
 * Where the sun is over Lausanne, and what its light looks like. The page is lit
 * by the real thing: golden near the horizon, white at noon, moonlight at night.
 */
const LATITUDE = 46.52;
const LONGITUDE = 6.63;
const RAD = Math.PI / 180;

/** Height above the horizon and compass bearing, in degrees. Good to about half a degree. */
export function sunPosition(date: Date) {
  const days = date.getTime() / 86_400_000 - 10_957.5; // since J2000
  const meanAnomaly = (357.529 + 0.98560028 * days) * RAD;
  const eclipticLongitude =
    (280.459 + 0.98564736 * days + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly)) * RAD;
  const tilt = 23.439 * RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(eclipticLongitude));
  const rightAscension = Math.atan2(Math.cos(tilt) * Math.sin(eclipticLongitude), Math.cos(eclipticLongitude));
  const siderealTime = (280.46061837 + 360.98564736629 * days + LONGITUDE) * RAD;
  const hourAngle = siderealTime - rightAscension;
  const latitude = LATITUDE * RAD;
  const altitude = Math.asin(
    Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle),
  );
  const azimuth = Math.atan2(
    -Math.sin(hourAngle),
    Math.tan(declination) * Math.cos(latitude) - Math.sin(latitude) * Math.cos(hourAngle),
  );
  return { altitude: altitude / RAD, azimuth: (azimuth / RAD + 360) % 360 };
}

export type LightName = "night" | "dawn" | "golden" | "day" | "dusk";

export interface Light {
  name: LightName;
  color: [number, number, number];
  power: number;
  /** 0 by day, 1 once it's properly dark: fades the fireflies in. */
  night: number;
  /** -1 (light from the east, morning) to 1 (from the west, evening). */
  lean: number;
}

// Altitude -> color and strength; everything in between is interpolated.
const KEYS: { altitude: number; color: [number, number, number]; power: number }[] = [
  { altitude: -10, color: [0.66, 0.8, 0.92], power: 0.55 }, // moonlight
  { altitude: -3, color: [0.86, 0.74, 0.74], power: 0.6 }, // twilight
  { altitude: 3, color: [1, 0.72, 0.4], power: 1 }, // on the horizon
  { altitude: 14, color: [1, 0.84, 0.56], power: 1.05 },
  { altitude: 35, color: [1, 0.95, 0.78], power: 1 },
];

export function lightAt(date: Date): Light {
  const { altitude, azimuth } = sunPosition(date);
  const next = KEYS.findIndex((key) => key.altitude > altitude);
  const to = KEYS[next === -1 ? KEYS.length - 1 : next];
  const from = KEYS[next === -1 ? KEYS.length - 1 : Math.max(0, next - 1)];
  const mix = to === from ? 0 : (altitude - from.altitude) / (to.altitude - from.altitude);
  const lerp = (a: number, b: number) => a + (b - a) * mix;
  const morning = azimuth < 180;

  const name: LightName =
    altitude < -8 ? "night" : altitude < 0 ? (morning ? "dawn" : "dusk") : altitude < 12 ? "golden" : "day";

  return {
    name,
    color: [0, 1, 2].map((i) => lerp(from.color[i], to.color[i])) as Light["color"],
    power: lerp(from.power, to.power),
    night: Math.min(1, Math.max(0, (-altitude - 3) / 6)),
    lean: altitude < -8 ? -0.5 : Math.max(-1, Math.min(1, (azimuth - 180) / 70)),
  };
}
