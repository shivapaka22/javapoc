export interface CountryOption {
  name: string;
  iso2: string;
}

export interface StateOption {
  name: string;
  stateCode: string;
}

const COUNTRY_ALIASES: Record<string, string> = {
  usa: 'United States',
  us: 'United States',
  'u.s.': 'United States',
  'u.s.a.': 'United States',
  'united states of america': 'United States',
  uk: 'United Kingdom',
  'great britain': 'United Kingdom',
};

export async function fetchCountries(): Promise<CountryOption[]> {
  const response = await fetch('https://countriesnow.space/api/v0.1/countries/positions');
  if (!response.ok) throw new Error('Could not load countries.');
  const body = await response.json() as { error?: boolean; data?: { name?: string; iso2?: string }[] };
  if (body.error || !body.data) throw new Error('Could not load countries.');
  return body.data
    .filter((item): item is { name: string; iso2: string } => Boolean(item.name && item.iso2))
    .map((item) => ({ name: item.name, iso2: item.iso2.toUpperCase() }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

export async function fetchStates(country: string): Promise<StateOption[]> {
  const response = await fetch(`https://countriesnow.space/api/v0.1/countries/states/q?country=${encodeURIComponent(country)}`);
  if (!response.ok) throw new Error('Could not load states.');
  const body = await response.json() as { error?: boolean; data?: { states?: { name?: string; state_code?: string }[] } };
  if (body.error) throw new Error('Could not load states.');
  return (body.data?.states || [])
    .filter((item): item is { name: string; state_code?: string } => Boolean(item.name))
    .map((item) => ({ name: item.name, stateCode: (item.state_code || '').toUpperCase() }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

export async function fetchCities(country: string, state: string): Promise<string[]> {
  const response = await fetch(`https://countriesnow.space/api/v0.1/countries/state/cities/q?country=${encodeURIComponent(country)}&state=${encodeURIComponent(state)}`);
  if (!response.ok) throw new Error('Could not load cities.');
  const body = await response.json() as { error?: boolean; data?: string[] };
  if (body.error) throw new Error('Could not load cities.');
  return [...new Set(body.data || [])].sort((left, right) => left.localeCompare(right));
}

export async function fetchPostalCodes(iso2: string, stateCode: string, city: string): Promise<string[]> {
  if (!iso2 || !stateCode || !city) return [];
  const response = await fetch(`https://api.zippopotam.us/${encodeURIComponent(iso2.toLowerCase())}/${encodeURIComponent(stateCode.toLowerCase())}/${encodeURIComponent(city.toLowerCase())}`);
  if (response.status === 404) return [];
  if (!response.ok) throw new Error('Could not load postal codes.');
  const body = await response.json() as { places?: { 'post code'?: string }[] };
  return [...new Set((body.places || []).map((place) => place['post code'] || '').filter(Boolean))]
    .sort((left, right) => left.localeCompare(right));
}

export function resolveCountryName(value: string, countries: CountryOption[]) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const exact = countries.find((country) => country.name.toLowerCase() === trimmed.toLowerCase());
  if (exact) return exact.name;
  const byCode = countries.find((country) => country.iso2.toLowerCase() === trimmed.toLowerCase());
  if (byCode) return byCode.name;
  const alias = COUNTRY_ALIASES[trimmed.toLowerCase()];
  if (!alias) return trimmed;
  return countries.find((country) => country.name === alias)?.name || trimmed;
}

export function resolveStateName(value: string, states: StateOption[]) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const exact = states.find((state) => state.name.toLowerCase() === trimmed.toLowerCase());
  if (exact) return exact.name;
  const byCode = states.find((state) => state.stateCode && state.stateCode.toLowerCase() === trimmed.toLowerCase());
  return byCode?.name || trimmed;
}
