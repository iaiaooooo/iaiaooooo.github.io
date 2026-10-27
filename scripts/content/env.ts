// SITE_ENV=production|staging. Anything else, or nothing, is production: a draft is hidden unless we ask for staging.
export const staging = () => process.env.SITE_ENV === 'staging';
