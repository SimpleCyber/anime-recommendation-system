import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Sidebar from "./components/Sidebar.jsx";
import Search from "./components/Search.jsx";
import Spinner from "./components/Spinner.jsx";
import MovieCard from "./components/MovieCard.jsx";
import { useDebounce } from "react-use";
import {
  getTrendingMovies,
  updateSearchCount,
  getUserPrefs,
  updateUserPrefs,
} from "./appwrite.js";
import "./movieApp.css";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};

const AnimeApp = ({ user, setUser }) => {
  const mainContentRef = useRef(null);
  const [activeView, setActiveView] = useState("discover"); // "discover" or "profile"
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [movieList, setMovieList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [trendingMovies, setTrendingMovies] = useState([]);

  // Profile State
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    age: "",
    phone: "",
    profilePic: "",
    state: "",
    country: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ type: "", message: "" });
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);

  const fetchLocation = async () => {
    setIsDetectingLocation(true);
    try {
      const response = await fetch("https://ipapi.co/json/");
      const data = await response.json();
      if (data && data.region && data.country_name) {
        setProfileData((prev) => ({
          ...prev,
          state: prev.state || data.region,
          country: prev.country || data.country_name,
        }));
      }
    } catch (error) {
      console.error("Error fetching location", error);
    } finally {
      setIsDetectingLocation(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData((prev) => ({ ...prev, profilePic: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchMovies = async (query = "") => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      // TMDB Genre ID 16 is "Animation"
      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}&include_adult=false&with_genres=16`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc&with_genres=16`;

      const response = await fetch(endpoint, API_OPTIONS);

      if (!response.ok) {
        throw new Error("Failed to fetch anime");
      }

      const data = await response.json();

      if (data.results.length === 0 && query) {
        setErrorMessage("No anime found matching your search.");
        setMovieList([]);
        return;
      }

      setMovieList(data.results || []);

      if (query && data.results.length > 0) {
        await updateSearchCount(query, data.results[0]);
      }
    } catch (error) {
      console.error(`Error fetching anime: ${error}`);
      setErrorMessage("Error fetching anime. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();
      setTrendingMovies(movies);
    } catch (error) {
      console.error(`Error fetching trending anime: ${error}`);
    }
  };

  const loadProfilePrefs = async () => {
    try {
      const prefs = await getUserPrefs();
      if (prefs) {
        setProfileData((prev) => ({
          ...prev,
          age: prefs.age || "",
          phone: prefs.phone || "",
          profilePic: prefs.profilePic || "",
          state: prefs.state || "",
          country: prefs.country || "",
        }));

        // If location is missing, detect it
        if (!prefs.state || !prefs.country) {
          fetchLocation();
        }
      } else {
        fetchLocation();
      }
    } catch {
      console.error("Error loading profile prefs");
    }
  };

  useEffect(() => {
    if (activeView === "discover") {
      fetchMovies(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm, activeView]);

  useEffect(() => {
    loadTrendingMovies();
    loadProfilePrefs();

    // Entrance animation
    gsap.fromTo(
      mainContentRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1, ease: "power4.out", delay: 0.2 },
    );
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus({ type: "", message: "" });

    try {
      await updateUserPrefs({
        age: profileData.age,
        phone: profileData.phone,
        profilePic: profileData.profilePic,
        state: profileData.state,
        country: profileData.country,
      });
      setSaveStatus({
        type: "success",
        message: "Profile updated successfully!",
      });
    } catch (error) {
      setSaveStatus({
        type: "error",
        message: "Failed to save changes. Please try again.",
      });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus({ type: "", message: "" }), 3000);
    }
  };

  return (
    <div className="anime-hub-container">
      <Sidebar
        user={user}
        setUser={setUser}
        activeView={activeView}
        setActiveView={setActiveView}
        profilePic={profileData.profilePic}
      />

      <main className="main-content" ref={mainContentRef}>
        <div className="pattern" />

        {/* Floating background characters/elements */}
        <div className="floating-anime-bg">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="floating-element"
              style={{
                width: `${Math.random() * 300 + 100}px`,
                height: `${Math.random() * 300 + 100}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                background:
                  i % 2 === 0
                    ? "rgba(93, 63, 211, 0.2)"
                    : "rgba(59, 130, 246, 0.2)",
                animationDelay: `${i * 2}s`,
              }}
            />
          ))}
        </div>

        <div className="wrapper">
          {activeView === "discover" ? (
            <>
              <header>
                <h1 className="special-font font-zentry capitalize">
                  Find Your <span className="text-gradient">Anime</span> to
                  Enjoy <br />
                  Without the Hassle
                </h1>

                <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
              </header>

              {trendingMovies.length > 0 && !debouncedSearchTerm && (
                <section className="trending">
                  <h2 className="special-font uppercase tracking-tighter">
                    Trending Anime
                  </h2>

                  <ul>
                    {trendingMovies.map((movie, index) => (
                      <li key={movie.$id}>
                        <a
                          href={`/movies/${movie.movie_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative block group overflow-hidden rounded-2xl"
                        >
                          <p className="absolute left-[-10px] bottom-[-10px] text-7xl font-black text-white/20 select-none z-10 group-hover:text-blue-400/30 transition-colors">
                            {index + 1}
                          </p>
                          <img
                            src={movie.poster_url}
                            alt={movie.$id}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                            <span className="bg-white text-black text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-transform">
                              Watch Now
                            </span>
                          </div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="all-movies">
                <h2 className="special-font uppercase tracking-tighter">
                  {debouncedSearchTerm
                    ? `Search results for "${debouncedSearchTerm}"`
                    : "Discover More"}
                </h2>

                {isLoading ? (
                  <Spinner />
                ) : errorMessage ? (
                  <p className="text-red-400 font-bold bg-red-400/10 p-4 rounded-xl inline-block border border-red-400/20">
                    {errorMessage}
                  </p>
                ) : (
                  <ul>
                    {movieList.map((movie) => (
                      <MovieCard key={movie.id} movie={movie} />
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : (
            <section className="profile-section">
              <header>
                <h1 className="special-font font-zentry capitalize">
                  Manage Your <span className="text-gradient">Profile</span>
                </h1>
                <p className="text-blue-50/40 mt-4 max-w-lg">
                  Customize your identity in the Anime Sanctuary. These details
                  help us tune your experience.
                </p>
              </header>

              <div className="mt-12 max-w-2xl">
                <form onSubmit={handleProfileUpdate} className="space-y-8">
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="flex flex-col items-center gap-4">
                      <div className="relative group">
                        <div className="size-32 rounded-3xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-white text-5xl overflow-hidden shadow-2xl border-4 border-white/5">
                          {profileData.profilePic ? (
                            <img
                              src={profileData.profilePic}
                              alt="Profile"
                              className="size-full object-cover"
                            />
                          ) : user?.name ? (
                            user.name[0].toUpperCase()
                          ) : (
                            "U"
                          )}
                        </div>
                        <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-3xl">
                          <span className="text-white text-[10px] font-bold uppercase tracking-widest">
                            Change
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageUpload}
                          />
                        </label>
                      </div>
                      <p className="text-[10px] text-blue-50/40 uppercase tracking-widest">
                        Base64 Upload
                      </p>
                    </div>

                    <div className="flex-1 w-full space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="input-field">
                          <label>Full Name</label>
                          <input
                            type="text"
                            placeholder="Enter your name"
                            value={profileData.name}
                            onChange={(e) =>
                              setProfileData({
                                ...profileData,
                                name: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="input-field">
                          <label>Email ID</label>
                          <input
                            type="email"
                            placeholder="name@example.com"
                            value={profileData.email}
                            onChange={(e) =>
                              setProfileData({
                                ...profileData,
                                email: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="input-field">
                          <label>Age</label>
                          <input
                            type="number"
                            placeholder="How old are you?"
                            value={profileData.age}
                            onChange={(e) =>
                              setProfileData({
                                ...profileData,
                                age: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="input-field">
                          <label>Phone Number</label>
                          <input
                            type="tel"
                            placeholder="+1 (555) 000-0000"
                            value={profileData.phone}
                            onChange={(e) =>
                              setProfileData({
                                ...profileData,
                                phone: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="input-field">
                          <label>State</label>
                          <input
                            type="text"
                            placeholder="e.g. California"
                            value={profileData.state}
                            onChange={(e) =>
                              setProfileData({
                                ...profileData,
                                state: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="input-field">
                          <label>Country</label>
                          <input
                            type="text"
                            placeholder="e.g. USA"
                            value={profileData.country}
                            onChange={(e) =>
                              setProfileData({
                                ...profileData,
                                country: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>

                      {isDetectingLocation && (
                        <p className="text-[10px] text-violet-400 font-bold uppercase tracking-tighter animate-pulse">
                          Detecting your location...
                        </p>
                      )}

                      <div className="flex flex-col gap-4">
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="hero-btn !w-full md:!w-fit !bg-blue-100 !text-black !px-12 !py-4 hover:!scale-105 active:!scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSaving ? "Saving..." : "Save Changes"}
                        </button>

                        {saveStatus.message && (
                          <p
                            className={`text-sm font-bold animate-in fade-in slide-in-from-left-2 ${saveStatus.type === "success" ? "text-green-400" : "text-red-400"}`}
                          >
                            {saveStatus.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};

export default AnimeApp;
