import { useState } from "react";
import { login, signUp, getCurrentUser } from "../appwrite";
import { useNavigate } from "react-router-dom";
import Button from "./Button";
import { TiLocationArrow } from "react-icons/ti";

const Auth = ({ setUser }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signUp(email, password, name);
      }

      const currentUser = await getCurrentUser();
      if (setUser) setUser(currentUser);

      navigate("/movies");
    } catch (err) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#010101] text-white">
      {/* Left Side: Branding & Visuals */}
      <div className="relative hidden md:flex md:w-1/2 flex-col justify-center items-center px-12 overflow-hidden bg-gradient-to-br from-violet-900/40 via-black to-blue-900/40 border-r border-white/10">
        <div className="absolute inset-0 z-0 h-full w-full bg-[radial-gradient(#ffffff10_1px,transparent_1px)] [background-size:20px_20px] opacity-30"></div>
        <div className="absolute top-[-10%] right-[-10%] w-72 h-72 bg-violet-600/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-72 h-72 bg-blue-600/20 rounded-full blur-[120px]"></div>

        <div className="relative z-10 text-center">
          <h1 className="special-font font-zentry text-6xl md:text-8xl lg:text-9xl uppercase leading-[0.8] mb-6">
            {isLogin ? "Welcome\nBack" : "Join the\nFandom"}
          </h1>
          <p className="mt-8 text-lg md:text-xl text-blue-50/60 font-circular-web max-w-md mx-auto">
            {isLogin
              ? "Continue your journey through the Anime Sanctuary and unlock new series."
              : "Create your account to join the Fandom and start your cinematic adventure."}
          </p>
        </div>
      </div>

      {/* Right Side: Authentication Form */}
      <div className="flex flex-1 flex-col justify-center items-center px-6 py-12 lg:px-24 bg-[#010101]">
        {/* Mobile Heading */}
        <div className="md:hidden text-center mb-10 w-full">
          <h2 className="special-font font-zentry text-5xl uppercase leading-[0.8] mb-4">
            {isLogin ? "Welcome Back" : "Join the Fandom"}
          </h2>
        </div>

        <div className="w-full max-w-md space-y-8">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white mb-2">
              {isLogin ? "Sign in to account" : "Create new account"}
            </h2>
            <p className="text-sm text-blue-50/60">
              Please enter your details below
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-5">
              {!isLogin && (
                <div>
                  <label className="block text-sm font-medium text-blue-50/80 mb-2 ml-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="relative block w-full appearance-none rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-blue-50 placeholder:text-blue-50/30 focus:z-10 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 sm:text-sm transition-all shadow-inner"
                    placeholder="Enter your name"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-blue-50/80 mb-2 ml-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="relative block w-full appearance-none rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-blue-50 placeholder:text-blue-50/30 focus:z-10 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 sm:text-sm transition-all shadow-inner"
                  placeholder="name@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-50/80 mb-2 ml-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="relative block w-full appearance-none rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-blue-50 placeholder:text-blue-50/30 focus:z-10 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 sm:text-sm transition-all shadow-inner"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="text-sm text-red-400 bg-red-400/10 p-4 rounded-xl border border-red-400/20">
                {error}
              </div>
            )}

            <div>
              <Button
                id="auth-submit"
                title={
                  loading
                    ? "Processing..."
                    : isLogin
                      ? "Login Now"
                      : "Create Account"
                }
                leftIcon={<TiLocationArrow />}
                containerClass="bg-yellow-300 w-full flex justify-center py-4 text-sm font-bold uppercase tracking-widest text-black hover:bg-yellow-400 transition-all rounded-2xl"
              />
            </div>
          </form>

          <div className="text-center mt-8">
            <p className="text-sm text-blue-50/60">
              {isLogin ? "New here? " : "Already have an account? "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="font-semibold text-blue-50 hover:text-violet-400 transition-colors underline underline-offset-4"
              >
                {isLogin ? "Sign Up for free" : "Log in to your account"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
