import axios from 'axios';

// Free OpenStreetMap services: no API keys, no billing.
// Overpass is the main source of places. Public Overpass servers are often busy,
// so when they fail we ask Nominatim instead (fewer places, but very reliable).
const OVERPASS_URLS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

// OSM tags for each value of the "Type" select.
const OVERPASS_FILTERS = {
  restaurants: ['nwr["amenity"~"^(restaurant|cafe|fast_food|bar|pub)$"]["name"]'],
  hotels: ['nwr["tourism"~"^(hotel|hostel|guest_house|motel|apartment)$"]["name"]'],
  attractions: [
    'nwr["tourism"~"^(attraction|museum|gallery|viewpoint|zoo|theme_park)$"]["name"]',
    'nwr["historic"~"^(monument|castle|memorial)$"]["name"]',
  ],
};

// Nominatim takes one category per request.
const NOMINATIM_CATEGORIES = {
  restaurants: '[amenity=restaurant]',
  hotels: '[tourism=hotel]',
  attractions: '[tourism=attraction]',
};

const MAX_PLACES = 60;

const buildAddress = (street, house, city) => [[street, house].filter(Boolean).join(' '), city].filter(Boolean).join(', ');

const splitList = (value) => (value ? value.split(';').map((c) => c.trim().replace(/_/g, ' ')).filter(Boolean) : []);

// One place object for the UI, from OSM tags.
const makePlace = ({ osmType, osmId, name, lat, lng, kind, tags, address }) => ({
  id: `${osmType}/${osmId}`,
  name,
  latitude: Number(lat),
  longitude: Number(lng),
  kind: (kind || '').replace(/_/g, ' '),
  cuisine: splitList(tags.cuisine),
  address,
  phone: tags.phone || tags['contact:phone'],
  website: tags.website || tags['contact:website'],
  openingHours: tags.opening_hours,
  osmUrl: `https://www.openstreetmap.org/${osmType}/${osmId}`,
});

const isValid = (place) => place.name && place.latitude && place.longitude;

// --- Nominatim: at most 1 request per second for the whole app ---

let lastNominatimAt = 0;

const nominatimGet = async (params, signal) => {
  const wait = 1000 - (Date.now() - lastNominatimAt);
  if (wait > 0) await new Promise((resolve) => { setTimeout(resolve, wait); });
  lastNominatimAt = Date.now();

  const { data } = await axios.get(NOMINATIM_URL, {
    params: { format: 'jsonv2', 'accept-language': 'en', ...params },
    signal,
    timeout: 15000,
  });
  return data;
};

// --- Places in the map bounds ---

const fromOverpass = async (type, sw, ne, signal) => {
  const bbox = `${sw.lat},${sw.lng},${ne.lat},${ne.lng}`;
  const filters = OVERPASS_FILTERS[type] || OVERPASS_FILTERS.restaurants;
  const query = `[out:json][timeout:15];(${filters.map((f) => `${f}(${bbox});`).join('')});out center ${MAX_PLACES};`;

  let lastError;
  // eslint-disable-next-line no-restricted-syntax
  for (const url of OVERPASS_URLS) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const { data } = await axios.post(url, `data=${encodeURIComponent(query)}`, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal,
        timeout: 8000,
      });
      // A broken server can answer 200 with an HTML error page.
      if (!Array.isArray(data?.elements)) throw new Error('Bad Overpass answer');

      return data.elements
        .map((el) => {
          const tags = el.tags || {};
          return makePlace({
            osmType: el.type,
            osmId: el.id,
            name: tags['name:en'] || tags.name,
            lat: el.lat ?? el.center?.lat,
            lng: el.lon ?? el.center?.lon,
            kind: tags.amenity || tags.tourism || tags.historic,
            tags,
            address: buildAddress(tags['addr:street'], tags['addr:housenumber'], tags['addr:city']),
          });
        })
        .filter(isValid);
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      lastError = error;
    }
  }
  throw lastError;
};

const fromNominatim = async (type, sw, ne, signal) => {
  const data = await nominatimGet({
    q: NOMINATIM_CATEGORIES[type] || NOMINATIM_CATEGORIES.restaurants,
    viewbox: `${sw.lng},${ne.lat},${ne.lng},${sw.lat}`,
    bounded: 1,
    limit: 40,
    extratags: 1,
    addressdetails: 1,
  }, signal);

  return data
    .map((item) => {
      const a = item.address || {};
      return makePlace({
        osmType: item.osm_type,
        osmId: item.osm_id,
        name: item.name,
        lat: item.lat,
        lng: item.lon,
        kind: item.type,
        tags: item.extratags || {},
        address: buildAddress(a.road, a.house_number, a.city || a.town || a.village),
      });
    })
    .filter(isValid);
};

// After Overpass fails, skip it for a while so the user does not wait for it every time.
const OVERPASS_PAUSE_MS = 5 * 60 * 1000;
let overpassDownUntil = 0;

export const getPlacesData = async (type, sw, ne, signal) => {
  if (Date.now() >= overpassDownUntil) {
    try {
      return await fromOverpass(type, sw, ne, signal);
    } catch (error) {
      if (axios.isCancel(error)) throw error;
      overpassDownUntil = Date.now() + OVERPASS_PAUSE_MS;
    }
  }
  return fromNominatim(type, sw, ne, signal);
};

// --- City or address search ---

// Runs only on Enter, never while typing: the Nominatim usage policy
// does not allow client-side autocomplete.
export const searchLocation = async (text) => {
  const data = await nominatimGet({ q: text, limit: 5 });
  return data.map((item) => ({
    id: item.place_id,
    label: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon),
  }));
};
