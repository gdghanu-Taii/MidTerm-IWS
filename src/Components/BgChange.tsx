import { useRef } from "react";
import NavBar from "./NavBar";
import WeatherData from "./WeatherData";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1514519273132-6a1abd48302c?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1463947628408-f8581a2f4aca?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
  "https://images.unsplash.com/photo-1498354136128-58f790194fa7?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
];

type Props = {
  city: string;
  setCity: (city: string) => void;
  bgImage: string;
  weatherData: any;
  error: string;
  loading: boolean;
  defaultCity: string;
  favoriteCities: string[];
  toggleFavorite: (city: string) => void;
};

const BgChange = ({
  city,
  setCity,
  bgImage,
  weatherData,
  error,
  loading,
  defaultCity,
  favoriteCities,
  toggleFavorite,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // Dùng ảnh cố định
  const resolvedBg = error || !bgImage ? FALLBACK_IMAGES[0] : bgImage;

  const handleSearchAgain = () => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  };

  const handleReturnHome = () => {
    setCity(defaultCity);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${resolvedBg})`,
          WebkitMaskImage: "linear-gradient(to bottom, black 65%, transparent 95%)",
          maskImage: "linear-gradient(to bottom, black 65%, transparent 95%)",
        }}
      />

      {/* Lớp mờ */}
      <div
        className="absolute inset-0 bg-black/45"
        style={{
          WebkitMaskImage: "linear-gradient(to bottom, black 65%, transparent 95%)",
          maskImage: "linear-gradient(to bottom, black 65%, transparent 95%)",
        }}
      />

      {/* Nội Dung Chính nha */}
      <div className="relative z-10 h-full w-full flex flex-col pt-safe">
        <NavBar
          setCity={setCity}
          inputRef={inputRef}
          city={city}
          favoriteCities={favoriteCities}
          toggleFavorite={toggleFavorite}
        />
        <WeatherData
          city={city}
          setCity={setCity}
          weatherData={weatherData}
          error={error}
          loading={loading}
          onSearchAgain={handleSearchAgain}
          onReturnHome={handleReturnHome}
          favoriteCities={favoriteCities}
          toggleFavorite={toggleFavorite}
        />
      </div>
    </div>
  );
};

export default BgChange;