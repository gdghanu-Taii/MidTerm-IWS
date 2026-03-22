import { useState, useEffect, useRef } from "react";
import { CiSearch, CiHeart } from "react-icons/ci";
import { PiHeartFill } from "react-icons/pi";
import Logo from "../assets/Logo/Logo.png";

type GeoItem = { name: string; state?: string; country: string; lat: number; lon: number; };
type PropsofCity = {
  setCity: (city: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  city?: string;
  favoriteCities?: string[];
  toggleFavorite?: (city: string) => void;
};

const NavBar = ({ setCity, inputRef, city = "", favoriteCities = [], toggleFavorite }: PropsofCity) => {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<GeoItem[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const resolvedInputRef = inputRef ?? internalInputRef;

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, []);

  useEffect(() => {
    const fetchGeo = async () => {
      if (!input.trim()) {
        setSuggestions([]);
        return;
      }

      const apiKey = import.meta.env.VITE_OPENWEATHER_KEY || "bf940dc76dec0f59979fdaa4a9554ea8";
      try {
        const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(input)}&limit=5&appid=${apiKey}`);
        if (!res.ok) return;

        const data = await res.json();
        setSuggestions(
          Array.isArray(data)
            ? data.map((item: any) => ({
              name: item.name,
              state: item.state,
              country: item.country,
              lat: item.lat,
              lon: item.lon,
            }))
            : []
        );
        setOpen(true);
      } catch {
        setSuggestions([]);
      }
    };

    const t = setTimeout(fetchGeo, 250);
    return () => clearTimeout(t);
  }, [input]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setCity(input.trim());
    setInput("");
    setOpen(false);
  };

  return (
    <div className="shrink-0 z-50 flex justify-between items-center px-6 py-4 
    bg-black/50 border-b border-white/10">

      {/* LOGO */}
      <div className="hidden md:block text-white">
        <a href="/" title="Trang chủ">
          <img src={Logo} alt="WeatherApp Logo" className="h-[40px] w-auto object-contain cursor-pointer" />
        </a>
      </div>

      {/* SEARCH */}
      <div className="flex-1 flex justify-center md:justify-end" ref={ref}>

        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 relative"
        >
          {/* INPUT */}
          <input
            ref={resolvedInputRef}
            type="text"
            placeholder="Tìm thành phố..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setOpen(true)}
            className="
              w-[180px] md:w-[250px]
              bg-white/42
              rounded-full
              px-4 py-2
              text-white placeholder-white/70
              outline-none
              focus:bg-white/70
              transition  placeholder:transition-opacity 
              placeholder:duration-300 
              focus:placeholder:opacity-30
            "
          />

          {/* BUTTON */}
          <button
            type="submit"
            className="
              w-10 h-10
              flex items-center justify-center
              rounded-full
              bg-white/30 
              hover:bg-white/50
              transition
            "
          >
            <CiSearch className="text-white text-lg" />
          </button>

          {/* MOBILE FAVORITE BUTTON */}
          {city && toggleFavorite && (
            <button
              type="button"
              onClick={() => toggleFavorite(city.split(",")[0].trim())}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 border border-white/20 hover:border-white/40 text-white transition-all duration-200"
              title="Lưu thành phố"
            >
              {favoriteCities.some(f => f.toLowerCase() === city.split(",")[0].trim().toLowerCase())
                ? <PiHeartFill className="text-white text-lg flex-shrink-0" />
                : <CiHeart className="text-white text-lg flex-shrink-0" />
              }
            </button>
          )}

          {open && suggestions.length > 0 && (
            <ul className="absolute top-full mt-2 w-[250px] bg-black/90 backdrop-blur-xl border border-white/20 rounded-xl overflow-hidden z-50">
              {suggestions.map((item, idx) => (
                <li
                  key={`${item.name}-${idx}`}
                  onClick={() => {
                    const label = `${item.name}${item.state ? ", " + item.state : ""}, ${item.country}`;
                    setCity(label);
                    setInput(label);
                    setOpen(false);
                  }}
                  className="px-4 py-3 border-b last:border-b-0 border-white/10 hover:bg-white/10 cursor-pointer"
                >
                  <div className="text-white font-medium">{item.name}{item.state ? `, ${item.state}` : ""}</div>
                  <div className="text-xs text-white/70">{item.country} • {item.lat.toFixed(2)}, {item.lon.toFixed(2)}</div>
                </li>
              ))}
            </ul>
          )}
        </form>

      </div>
    </div>
  );
};

export default NavBar;