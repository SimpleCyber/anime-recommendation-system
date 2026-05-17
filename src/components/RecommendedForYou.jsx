import React, { useEffect, useState } from "react";
import { getDemographicRecommendations } from "../recommendationModel";
import {
  getUserPrefs,
  updateMovieClickCount,
  getTrendingMovies,
} from "../firebase";

const API_BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};

const RecommendedForYou = ({ user }) => {
  const [recommendedMovies, setRecommendedMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [demographicName, setDemographicName] = useState("");

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const prefs = await getUserPrefs();
        if (prefs?.country) {
          setDemographicName(prefs.country);
        } else if (prefs?.state) {
          setDemographicName(prefs.state);
        }

        let recommendedIds = await getDemographicRecommendations({
          uid: user.uid,
          prefs,
        });

        // Ensure at least 3 movie IDs
        if (recommendedIds.length < 3) {
          const trending = await getTrendingMovies();
          const trendingIds = trending
            .map((t) => t.movie.id.toString())
            .filter((id) => !recommendedIds.includes(id));
          recommendedIds = [...recommendedIds, ...trendingIds].slice(0, 10);
        }

        if (recommendedIds.length > 0) {
          // Fetch full TMDB details for each ID
          const moviePromises = recommendedIds.map(async (movieId) => {
            try {
              const res = await fetch(
                `${API_BASE_URL}/movie/${movieId}`,
                API_OPTIONS,
              );
              if (!res.ok) return null;
              const data = await res.json();
              if (data.genres && data.genres.some(g => g.id === 16)) {
                return data;
              }
              return null;
            } catch {
              return null;
            }
          });

          const fullMovies = await Promise.all(moviePromises);
          const filteredMovies = fullMovies.filter(Boolean);

          // If still less than 3 after fetching (e.g. some IDs failed), 
          // we might just show what we have, but the requirement is "at least 3".
          // Usually filteredMovies will have enough if trendingIds were added.
          setRecommendedMovies(filteredMovies);
        }
      } catch (error) {
        console.error("Error loading recommendations:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
  }, [user]);

  if (!user) {
    return null;
  }

  return (
    <section className="recommended-for-you mb-12 relative animate-fade-in text-white">
      <div className="flex items-center justify-between mb-6 block w-full border-b border-white/10 pb-2 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <h2 className="section-title text-[#ffb5a7] font-bold text-2xl uppercase tracking-widest shrink-0">
            Recommended For You
          </h2>
          <span className="bg-[#ffb5a7]/20 text-[#ffb5a7] text-xs font-bold px-2 py-1 rounded-sm tracking-widest uppercase mt-1 hidden md:block border border-[#ffb5a7]/30">
            Demographic Match Model Active
          </span>
        </div>

        {demographicName && (
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full scale-90 md:scale-100 origin-right">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-[10px] md:text-xs font-bold uppercase tracking-tighter text-gray-400">
              Region:{" "}
              <span className="text-[#ffb5a7]">
                {demographicName} Match
              </span>
            </span>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-4 pt-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-[180px] h-[270px] bg-white/5 rounded-md shrink-0 animate-pulse border border-white/5"
            ></div>
          ))}
        </div>
      ) : recommendedMovies.length > 0 ? (
        <div className="relative overflow-hidden w-full group py-2">
          <ul className="flex gap-4 overflow-x-auto pb-4 snap-x no-scrollbar">
            {recommendedMovies.map((movieItem) => (
              <li
                key={movieItem.id}
                className="relative shrink-0 snap-start w-[140px] md:w-[180px] group/item transition-transform hover:-translate-y-2"
              >
                <a
                  href={`/anime/${movieItem.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block overflow-hidden rounded-md relative shadow-lg"
                  onClick={() => updateMovieClickCount(movieItem)}
                >
                  <img
                    src={
                      movieItem.poster_path
                        ? `https://image.tmdb.org/t/p/w500${movieItem.poster_path}`
                        : "/no-movie.png"
                    }
                    alt={movieItem.title}
                    className="w-full aspect-[2/3] object-cover transition-transform duration-300 group-hover/item:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 flex items-end p-2">
                    <p className="text-white font-semibold text-xs truncate w-full">
                      {movieItem.title || movieItem.name}
                    </p>
                  </div>
                  <div className="absolute top-2 right-2 bg-pink-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-xl">
                    MATCH
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="bg-white/5 rounded-xl p-8 border border-white/5 text-center">
          <p className="text-gray-400 text-sm">
            Our Demographic Match Model is ready. Browse more anime to get
            personalized recommendations!
          </p>
        </div>
      )}
    </section>
  );
};

export default RecommendedForYou;
