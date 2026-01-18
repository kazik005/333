## Packages
framer-motion | Smooth animations for page transitions and interactions
recharts | Charts for financial calculators and currency trends
date-fns | Date formatting for articles and forum posts
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind classes safely

## Notes
- Backend routes are defined in @shared/routes
- Auth uses cookie-based sessions with /api/auth/* endpoints
- Admin routes should be protected by checking user.role === 'admin'
- AI Article generation uses /api/articles/generate endpoint
