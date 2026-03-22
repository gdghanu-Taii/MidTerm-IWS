import { useState, useEffect } from "react";
import BgChange from "./Components/BgChange";

type WeatherDataType = {
  current: {
    temp: number;
    feels_like?: number;
    weather: [{ description: string; icon: string }];
    humidity: number;
    pressure: number;
    visibility: number;
    wind_speed: number;
    wind_deg: number;
    dt: number;
    coord: { lat: number; lon: number };
    name: string;
  };

  hourly: Array<{
    dt: number;
    temp: number;
    weather: [{ icon: string; description: string }];
  }>;

  daily: Array<{
    dt: number;
    temp: { min: number; max: number };
    weather: [{ icon: string }];
  }>;
  timezone_offset: number;
  weatherApi?: {
    pressure_mb: number;
    uv: number;
    sunrise?: string;
    sunset?: string;
    day_length?: string;
    moon_phase: string;
    moon_illumination: number;
    moonrise: string;
    moonset: string;
  };
  minutely?: any;
};

const FAVORITES_KEY = "weatherapp_favorites";

const App = () => {
  const [city, setCity] = useState("Hanoi");
  const [weatherData, setWeatherData] = useState<WeatherDataType | null>(null);
  const [bgImage, setBgImage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [defaultCity, setDefaultCity] = useState("Hanoi");
  const [favoriteCities, setFavoriteCities] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const toggleFavorite = (cityName: string) => {
    setFavoriteCities(prev => {
      const normalized = cityName.trim();
      const exists = prev.some(c => c.toLowerCase() === normalized.toLowerCase());
      const next = exists
        ? prev.filter(c => c.toLowerCase() !== normalized.toLowerCase())
        : [...prev, normalized];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!city) return;
      setLoading(true);
      setError("");

      try {
        // 1. Unsplash Background
        const unsplashRes = await fetch(
          `https://api.unsplash.com/photos/random?query=${city} landscape&client_id=60OekzNxWLyjmhGHpHFmDOivmDujp6tO3ddpSATGlkE`
        );
        const unsplashJson = await unsplashRes.json();
        // Chỉ set back nếu có API 
        const fetchedBg = unsplashJson.urls?.regular || "";
        setBgImage(fetchedBg);

        // 2. OpenWeather - Current + 5-day forecast
        const weatherRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=bf940dc76dec0f59979fdaa4a9554ea8&units=metric&lang=vi`
        );

        if (!weatherRes.ok) throw new Error("City not found");

        const current = await weatherRes.json();

        // 5-day forecast
        const forecastRes = await fetch(
          `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=bf940dc76dec0f59979fdaa4a9554ea8&units=metric&lang=vi`
        );
        const forecastJson = await forecastRes.json();
        const weatherApiKey = import.meta.env.VITE_WEATHERAPI_KEY;
        const weatherApiBase = "https://api.weatherapi.com/v1";

        let weatherApi: {
          pressure_mb: number;
          uv: number;
          sunrise?: string;
          sunset?: string;
          day_length?: string;
          moon_phase: string;
          moon_illumination: number;
          moonrise: string;
          moonset: string;
        } = {
          pressure_mb: 1013,
          uv: 0,
          moon_phase: "Trăng non",
          moon_illumination: 0,
          moonrise: "06:32",
          moonset: "18:45",
        };

        // Fetch WeatherAPI data nếu có key
        if (weatherApiKey) {

          const astroRes = await fetch(
            `${weatherApiBase}/astronomy.json?key=${weatherApiKey}&q=${city}&dt=${new Date().toISOString().split('T')[0]}`
          );

          if (astroRes.ok) {
            const astroJson = await astroRes.json();
            if (astroJson.astronomy?.astro) {
              weatherApi = {
                ...weatherApi,
                sunrise: astroJson.astronomy.astro.sunrise,
                sunset: astroJson.astronomy.astro.sunset,
                day_length: astroJson.astronomy.astro.day_length || "12 giờ",
                moon_phase: astroJson.astronomy.astro.moon_phase,
                moon_illumination: astroJson.astronomy.astro.moon_illumination,
                moonrise: astroJson.astronomy.astro.moonrise,
                moonset: astroJson.astronomy.astro.moonset,
              };
            }
          }
          try {
            const currentRes = await fetch(
              `${weatherApiBase}/current.json?key=${weatherApiKey}&q=${city}&aqi=no`
            );

            if (currentRes.ok) {
              const currentJson = await currentRes.json();
              if (currentJson.current) {
                weatherApi.pressure_mb = currentJson.current.pressure_mb ?? 1013;
                weatherApi.uv = currentJson.current.uv ?? 0;
              }
            }

            const astroRes = await fetch(
              `${weatherApiBase}/astronomy.json?key=${weatherApiKey}&q=${city}&dt=${new Date().toISOString().split('T')[0]}`
            );

            if (astroRes.ok) {
              const astroJson = await astroRes.json();
              if (astroJson.astronomy?.astro) {
                weatherApi.moon_phase = astroJson.astronomy.astro.moon_phase ?? "Trăng non";
                weatherApi.moon_illumination = astroJson.astronomy.astro.moon_illumination ?? 0;
                weatherApi.moonrise = astroJson.astronomy.astro.moonrise ?? "06:32";
                weatherApi.moonset = astroJson.astronomy.astro.moonset ?? "18:45";
              }
            }
          } catch (weatherApiErr) {
            console.warn("WeatherAPI error:", weatherApiErr);
          }
        }

        const firstHourly = {
          dt: current.dt,
          temp: Math.round(current.main.temp),
          weather: current.weather,
        };

        const hourlyFromForecast = forecastJson.list
          .slice(0, 7)
          .map((item: any) => ({
            dt: item.dt,
            temp: Math.round(item.main.temp),
            weather: item.weather,
          }));

        const hourly = [firstHourly, ...hourlyFromForecast];

        const dayBuckets: Record<string, any> = {};

        forecastJson.list.forEach((item: any) => {
          const dayKey = new Date(item.dt * 1000).toISOString().slice(0, 10);

          if (!dayBuckets[dayKey]) {
            dayBuckets[dayKey] = {
              dt: item.dt,
              temp: { min: item.main.temp_min, max: item.main.temp_max },
              weather: item.weather,
            };
          } else {
            dayBuckets[dayKey].temp.min = Math.min(dayBuckets[dayKey].temp.min, item.main.temp_min);
            dayBuckets[dayKey].temp.max = Math.max(dayBuckets[dayKey].temp.max, item.main.temp_max);
          }
        });

        const daily = Object.values(dayBuckets).slice(0, 10);

        setWeatherData({
          current: {
            temp: current.main.temp,
            feels_like: current.main.feels_like,
            weather: current.weather,
            humidity: current.main.humidity,
            pressure: current.main.pressure,
            visibility: current.visibility ?? 10000,
            wind_speed: current.wind.speed,
            wind_deg: current.wind.deg,
            dt: current.dt,
            coord: current.coord,
            name: current.name,
          },
          hourly,
          daily,
          timezone_offset: current.timezone,
          weatherApi,
        });
        // Tìm được thành phố -> save default city
        setDefaultCity(city);
      } catch (err: any) {
        setError(err.message === "City not found" ? "Không tìm thấy thành phố" : "Lỗi kết nối");
        setWeatherData(null);
        setBgImage(""); // Reset bgImage so BgChange uses fallback images
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [city]);

  return (
    <div className="min-h-screen">
      <BgChange
        city={city}
        setCity={setCity}
        bgImage={bgImage}
        weatherData={weatherData}
        error={error}
        loading={loading}
        defaultCity={defaultCity}
        favoriteCities={favoriteCities}
        toggleFavorite={toggleFavorite}
      />
    </div>
  );
};

export default App;
