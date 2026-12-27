export const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar || "",
  bio: user.bio || "",
  targetRole: user.targetRole || "",
  provider: user.provider,
  isVerified: Boolean(user.isVerified),
  createdAt: user.createdAt
});
