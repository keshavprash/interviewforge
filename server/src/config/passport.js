import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";

export const isGoogleOAuthConfigured = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const configurePassport = () => {
  if (!isGoogleOAuthConfigured()) return false;

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || `http://localhost:${process.env.PORT || 5000}/api/auth/google/callback`
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) return done(new Error("Google account has no email"));

          const user = await User.findOneAndUpdate(
            { email },
            {
              name: profile.displayName,
              email,
              avatar: profile.photos?.[0]?.value,
              provider: "google",
              isVerified: true
            },
            { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
          );
          done(null, user);
        } catch (error) {
          done(error);
        }
      }
    )
  );
  return true;
};

export default passport;
