import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Search,
  Star,
  Store,
} from 'lucide-react';
import { LanguageCode } from '../types/pc.ts';

interface NearbyShopsMapProps {
  language: LanguageCode;
  userLocationLabel: string;
  onLocationSelected: (label: string) => void;
}

interface DiscoveredPlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  lat: number;
  lng: number;
  rating?: number;
  userRatingCount?: number;
  openNow?: boolean | null;
  googleMapsURI?: string;
  phoneNumber?: string;
}

type ShopCategoryFilter = 'pc_stores' | 'service_centers' | 'computer_markets';

const FILTER_QUERIES: Record<ShopCategoryFilter, { label: string; suffix: string }> = {
  pc_stores: { label: 'PC Hardware Stores', suffix: 'computer hardware PC components shop' },
  service_centers: { label: 'Authorized Service Centers', suffix: 'computer laptop hardware authorized service center' },
  computer_markets: { label: 'Computer Markets', suffix: 'computer electronics hardware market' },
};

// Default view centered neutrally over India (no specific city or market pre-selected!)
const INDIA_NEUTRAL_CENTER = { lat: 22.5937, lng: 78.9629 };
const INDIA_NEUTRAL_ZOOM = 5;

const MapsStoreExplorerInner: React.FC<{
  language: LanguageCode;
  userLocationLabel: string;
  onLocationSelected: (label: string) => void;
}> = ({ language, userLocationLabel, onLocationSelected }) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const [cityInput, setCityInput] = useState(userLocationLabel || '');
  const [filter, setFilter] = useState<ShopCategoryFilter>('pc_stores');
  const [places, setPlaces] = useState<DiscoveredPlace[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<DiscoveredPlace | null>(null);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const runPlacesTextSearch = async (
    locationText: string,
    activeFilter: ShopCategoryFilter,
    biasCoords?: { lat: number; lng: number }
  ) => {
    if (!placesLib) {
      setStatusMessage('Loading Google Maps Places library... please retry in a moment.');
      return;
    }

    setSearching(true);
    setStatusMessage(null);
    setSelectedPlace(null);

    try {
      const queryText = biasCoords
        ? FILTER_QUERIES[activeFilter].suffix
        : `${FILTER_QUERIES[activeFilter].suffix} in ${locationText}, India`;

      const request: Record<string, unknown> = {
        textQuery: queryText,
        fields: [
          'id',
          'displayName',
          'formattedAddress',
          'location',
          'rating',
          'userRatingCount',
          'regularOpeningHours',
          'googleMapsURI',
          'nationalPhoneNumber',
        ],
        region: 'IN',
        maxResultCount: 12,
      };

      if (biasCoords) {
        request.locationBias = {
          center: biasCoords,
          radius: 15000,
        };
      }

      // Places API (New): Place.searchByText
      const { places: rawPlaces } = await (placesLib.Place as any).searchByText(request);
      const mapped: DiscoveredPlace[] = (rawPlaces || [])
        .map((p: any) => {
          const lat = typeof p.location?.lat === 'function' ? p.location.lat() : p.location?.lat;
          const lng = typeof p.location?.lng === 'function' ? p.location.lng() : p.location?.lng;
          if (typeof lat !== 'number' || typeof lng !== 'number') return null;
          return {
            id: p.id || `${lat}-${lng}`,
            displayName: typeof p.displayName === 'string' ? p.displayName : p.displayName?.text || 'Computer Store',
            formattedAddress: p.formattedAddress || 'Address available on Google Maps',
            lat,
            lng,
            rating: typeof p.rating === 'number' ? p.rating : undefined,
            userRatingCount: typeof p.userRatingCount === 'number' ? p.userRatingCount : undefined,
            openNow: typeof p.isOpen === 'function' ? p.isOpen() : null,
            googleMapsURI:
              p.googleMapsURI ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`,
            phoneNumber: p.nationalPhoneNumber || undefined,
          };
        })
        .filter(Boolean) as DiscoveredPlace[];

      setPlaces(mapped);
      setHasSearched(true);

      if (mapped.length > 0 && map) {
        const gMaps = (window as any).google?.maps;
        if (gMaps?.LatLngBounds) {
          const bounds = new gMaps.LatLngBounds();
          mapped.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }));
          map.fitBounds(bounds, 56);
        } else {
          map.panTo({ lat: mapped[0].lat, lng: mapped[0].lng });
          map.setZoom(13);
        }
        setSelectedPlace(mapped[0]);
      } else {
        setStatusMessage('No matching stores returned for that query. Try a broader city name or PIN code.');
      }
    } catch (err: any) {
      const msg = String(err?.message || err || '');
      if (
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('OVER_QUERY_LIMIT') ||
        msg.includes('Quota') ||
        msg.includes('429')
      ) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        setStatusMessage('Google Maps quota limit reached. Please see the banner above.');
      } else {
        setStatusMessage(
          'Could not fetch live store results right now. Please verify your city/PIN code and try again.'
        );
      }
    } finally {
      setSearching(false);
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = cityInput.trim();
    if (!cleaned) {
      setStatusMessage('Enter your city, area, or 6-digit PIN code first.');
      return;
    }
    onLocationSelected(cleaned);
    runPlacesTextSearch(cleaned, filter);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setStatusMessage('Browser geolocation is unavailable. Please type your city or PIN code.');
      return;
    }
    setLocating(true);
    setStatusMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const label = 'Your Current Location';
        setCityInput(label);
        onLocationSelected(label);
        if (map) {
          map.panTo(coords);
          map.setZoom(13);
        }
        runPlacesTextSearch('', filter, coords);
      },
      () => {
        setLocating(false);
        setStatusMessage(
          'Location permission was not granted. You can enter any city or 6-digit PIN code above instead.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleFilterChange = (nextFilter: ShopCategoryFilter) => {
    setFilter(nextFilter);
    if (hasSearched && cityInput.trim() && cityInput !== 'Your Current Location') {
      runPlacesTextSearch(cityInput.trim(), nextFilter);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Permission Prompt Bar (STRICTLY NO DEFAULT CITY PRE-FILLED!) */}
      <div className="rounded-2xl bg-white border border-gray-200 p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-gray-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-sky-600" />
              <span>Nearby PC Hardware Stores & Service Centers</span>
            </h2>
            <p className="text-xs text-gray-600 mt-0.5">
              {language === 'en'
                ? 'Enter your city or 6-digit PIN code, or tap "Use My Location" to find computer stores near you. No default city is assumed.'
                : 'Apna shehar (city) ya 6-digit PIN code likho, ya "Use My Location" dabao — hum koi default city assume nahi karte.'}
            </p>
          </div>
          {userLocationLabel && (
            <span className="text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-lg whitespace-nowrap shrink-0">
              Active Area: {userLocationLabel}
            </span>
          )}
        </div>

        <form onSubmit={handleManualSearch} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Enter your city, locality, or 6-digit PIN code..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 bg-gray-50 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-sky-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
          >
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Search Stores</span>
          </button>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating || searching}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold transition whitespace-nowrap shrink-0"
          >
            {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4 text-sky-600" />}
            <span>Use My Location</span>
          </button>
        </form>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(FILTER_QUERIES) as ShopCategoryFilter[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleFilterChange(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                filter === key
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {FILTER_QUERIES[key].label}
            </button>
          ))}
        </div>

        {statusMessage && (
          <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {statusMessage}
          </div>
        )}
      </div>

      {/* Interactive Map + Live Store Results Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Map Container (Explicit Height per CF2 + Required Attribution ID + DEMO_MAP_ID) */}
        <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-gray-200 bg-white h-[440px] lg:h-[520px] relative">
          <GoogleMap
            defaultCenter={INDIA_NEUTRAL_CENTER}
            defaultZoom={INDIA_NEUTRAL_ZOOM}
            mapId="DEMO_MAP_ID"
            gestureHandling="greedy"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            {places.map((place) => (
              <AdvancedMarker
                key={place.id}
                position={{ lat: place.lat, lng: place.lng }}
                title={place.displayName}
                onClick={() => setSelectedPlace(place)}
              >
                <Pin
                  background={selectedPlace?.id === place.id ? '#0284C7' : '#111827'}
                  borderColor="#FFFFFF"
                  glyphColor="#FFFFFF"
                />
              </AdvancedMarker>
            ))}

            {selectedPlace && (
              <InfoWindow
                position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
                onCloseClick={() => setSelectedPlace(null)}
              >
                <div className="max-w-[230px] p-1 space-y-1.5 text-gray-900">
                  <div className="font-bold text-xs leading-snug">{selectedPlace.displayName}</div>
                  <div className="text-[11px] text-gray-600">{selectedPlace.formattedAddress}</div>
                  {selectedPlace.rating && (
                    <div className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>
                        {selectedPlace.rating} ({selectedPlace.userRatingCount || 0} reviews)
                      </span>
                    </div>
                  )}
                  {selectedPlace.googleMapsURI && (
                    <a
                      href={selectedPlace.googleMapsURI}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline pt-0.5"
                    >
                      Open in Google Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>

          {!hasSearched && (
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur border border-gray-200 rounded-xl p-3 shadow-md flex items-center gap-2.5 text-xs text-gray-700">
              <Compass className="w-4 h-4 text-sky-600 shrink-0" />
              <span>
                Enter your city/PIN code above or tap <strong>Use My Location</strong> to load live computer stores from Google Maps.
              </span>
            </div>
          )}
        </div>

        {/* Live Store List Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-gray-200 bg-white flex flex-col h-[440px] lg:h-[520px]">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Live Google Maps Results ({places.length})
            </span>
            <span className="text-[11px] text-gray-400">Verify hours & GST bill before visiting</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {!hasSearched ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2.5">
                <Store className="w-8 h-8 text-gray-300" />
                <p className="text-sm font-semibold text-gray-800">
                  No city selected yet
                </p>
                <p className="text-xs text-gray-500 max-w-xs leading-relaxed">
                  To respect your location and avoid assuming any city, results load only after you enter a city/PIN code or tap <strong>Use My Location</strong>.
                </p>
              </div>
            ) : places.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-500">
                No stores found for this search. Try another nearby city name or 6-digit PIN code.
              </div>
            ) : (
              places.map((p) => {
                const isSelected = selectedPlace?.id === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedPlace(p);
                      if (map) {
                        map.panTo({ lat: p.lat, lng: p.lng });
                        map.setZoom(15);
                      }
                    }}
                    className={`rounded-xl border p-3 cursor-pointer transition space-y-1.5 ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50/50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-gray-900 leading-snug">
                        {p.displayName}
                      </h3>
                      {p.rating && (
                        <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-700 shrink-0 font-mono-num">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {p.rating}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">{p.formattedAddress}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                      <div className="flex items-center gap-2 text-gray-500">
                        {p.openNow === true && <span className="text-emerald-700 font-semibold">Open now</span>}
                        {p.openNow === false && <span className="text-rose-700 font-semibold">Closed</span>}
                        {p.phoneNumber && (
                          <span className="inline-flex items-center gap-0.5">
                            <Phone className="w-3 h-3" /> {p.phoneNumber}
                          </span>
                        )}
                      </div>
                      {p.googleMapsURI && (
                        <a
                          href={p.googleMapsURI}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                        >
                          Directions <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const NearbyShopsMap: React.FC<NearbyShopsMapProps> = (props) => {
  const [apiKey, setApiKey] = useState<string>(import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '');
  const [loadingKey, setLoadingKey] = useState(!import.meta.env.VITE_GOOGLE_MAPS_API_KEY);

  useEffect(() => {
    if (apiKey) return;
    let mounted = true;
    fetch('/api/config/maps')
      .then((r) => r.json())
      .then((d) => {
        if (mounted && d?.apiKey) {
          setApiKey(d.apiKey);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingKey(false);
      });
    return () => {
      mounted = false;
    };
  }, [apiKey]);

  if (loadingKey) {
    return (
      <div className="rounded-2xl bg-white border border-gray-200 p-10 text-center space-y-2">
        <Loader2 className="w-6 h-6 animate-spin text-sky-600 mx-auto" />
        <p className="text-xs text-gray-600">Initializing Google Maps Platform...</p>
      </div>
    );
  }

  if (!apiKey) {
    return (
      <div className="rounded-2xl bg-white border border-amber-200 p-6 text-center space-y-2">
        <MapPin className="w-7 h-7 text-amber-600 mx-auto" />
        <h3 className="font-display font-bold text-base text-gray-900">
          Google Maps API Key Not Loaded
        </h3>
        <p className="text-xs text-gray-600 max-w-md mx-auto">
          Configure <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code> in your AI Studio Google Maps Settings to enable the live store locator.
        </p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} language="en" region="IN">
      <MapsStoreExplorerInner {...props} />
    </APIProvider>
  );
};
