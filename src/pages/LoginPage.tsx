import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { FiLock, FiMail, FiEye, FiEyeOff } from "react-icons/fi";

// If you want to import your logo:
import bondLogo from "../assets/bond-logo.png"; // <-- adjust the path if different!

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/"); // Redirect after successful login
    } catch (err) {
      if (err instanceof Error) setError(err.message);
      else setError("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-violet-800">
      <div className="flex flex-col md:flex-row w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl">
        {/* Left Side - Decorative Panel */}
        <div className="hidden md:flex w-1/2 bg-gradient-to-tr from-indigo-600 to-purple-500 p-12 flex-col justify-between relative">
          <div>
            <img
              src={bondLogo}
              alt="Bond Logo"
              className="mx-auto w-32 mb-8"
              style={{
                filter: "drop-shadow(0 0 18px #a689f9)",
                background: "transparent",
              }}
            />
            <h1 className="text-4xl font-bold mb-4 text-white">
              Welcome to Bond!
            </h1>
            <p className="text-lg text-violet-100 opacity-90">
              A modern, secure chat for friends and close connections.
            </p>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full md:w-1/2 bg-white p-8 sm:p-10 flex flex-col justify-center">
          {/* Bond logo top center (mobile and desktop) */}
          <div className="flex flex-col items-center mb-6">
            <img
              src={bondLogo}
              alt="Bond Logo"
              className="w-16 h-16 mb-2"
              style={{
                filter: "drop-shadow(0 0 12px #a689f9)",
                background: "transparent",
              }}
            />
            <span className="text-2xl font-extrabold text-violet-700 tracking-tight">
              Bond
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2 text-center">
            Sign in to your Bond account
          </h2>
          <form onSubmit={handleLogin} className="space-y-6 mt-6">
            <div className="space-y-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMail className="text-gray-400" />
                </div>
                <input
                  type="email"
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition text-black"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className="text-gray-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full pl-10 pr-10 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition text-black"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <FiEyeOff className="text-gray-400 hover:text-gray-600" />
                  ) : (
                    <FiEye className="text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="text-red-500 text-sm py-2 px-4 bg-red-50 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-3 rounded-lg transition transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl disabled:opacity-70"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-500">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              className="font-medium text-violet-600 hover:text-violet-500"
              onClick={() => navigate("/register")}
            >
              Create account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
