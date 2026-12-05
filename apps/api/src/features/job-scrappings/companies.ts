import type { Provider } from 'ats-jobs';

export type CompanyBoard = {
    company: string;
    provider: Provider;
    slug: string;
    domain: string;
    logoUrl?: string;
};

/** Top 50 verified ATS company boards for initial India job scraping. */
export const COMPANIES: CompanyBoard[] = [
    { company: 'Rippling', provider: 'rippling', slug: 'rippling', domain: 'rippling.com' },
    { company: 'LinkedIn', provider: 'smartrecruiters', slug: 'linkedin3', domain: 'linkedin.com' },
    { company: 'Zscaler', provider: 'greenhouse', slug: 'zscaler', domain: 'zscaler.com' },
    { company: 'Okta', provider: 'greenhouse', slug: 'okta', domain: 'okta.com' },
    { company: 'Bosch', provider: 'smartrecruiters', slug: 'BoschGroup', domain: 'bosch.com' },
    { company: 'MongoDB', provider: 'greenhouse', slug: 'mongodb', domain: 'mongodb.com' },
    { company: 'Freshworks', provider: 'smartrecruiters', slug: 'Freshworks', domain: 'freshworks.com' },
    { company: 'Razorpay', provider: 'greenhouse', slug: 'razorpaysoftwareprivatelimited', domain: 'razorpay.com' },
    { company: 'Rubrik', provider: 'greenhouse', slug: 'rubrik', domain: 'rubrik.com' },
    { company: 'Stripe', provider: 'greenhouse', slug: 'stripe', domain: 'stripe.com' },
    { company: 'Zeta', provider: 'lever', slug: 'zeta', domain: 'zeta.tech' },
    { company: 'OpenAI', provider: 'ashby', slug: 'openai', domain: 'openai.com' },
    { company: 'Snowflake', provider: 'ashby', slug: 'snowflake', domain: 'snowflake.com' },
    { company: 'Databricks', provider: 'greenhouse', slug: 'databricks', domain: 'databricks.com' },
    { company: 'HighRadius', provider: 'greenhouse', slug: 'highradius', domain: 'highradius.com' },
    { company: 'Twilio', provider: 'greenhouse', slug: 'twilio', domain: 'twilio.com' },
    { company: 'Groww', provider: 'greenhouse', slug: 'groww', domain: 'groww.in' },
    { company: 'Hevo Data', provider: 'lever', slug: 'hevodata', domain: 'hevodata.com' },
    { company: 'GitLab', provider: 'greenhouse', slug: 'gitlab', domain: 'gitlab.com' },
    { company: 'Elastic', provider: 'greenhouse', slug: 'elastic', domain: 'elastic.co' },
    { company: 'Airbnb', provider: 'greenhouse', slug: 'airbnb', domain: 'airbnb.com' },
    { company: 'Glean', provider: 'greenhouse', slug: 'gleanwork', domain: 'glean.com' },
    { company: 'Coursera', provider: 'greenhouse', slug: 'coursera', domain: 'coursera.org' },
    { company: 'Toast', provider: 'greenhouse', slug: 'toast', domain: 'toasttab.com' },
    { company: 'CRED', provider: 'lever', slug: 'cred', domain: 'cred.club' },
    { company: 'Coinbase', provider: 'greenhouse', slug: 'coinbase', domain: 'coinbase.com' },
    { company: 'Anthropic', provider: 'greenhouse', slug: 'anthropic', domain: 'anthropic.com' },
    { company: 'Samsara', provider: 'greenhouse', slug: 'samsara', domain: 'samsara.com' },
    { company: 'ElevenLabs', provider: 'ashby', slug: 'elevenlabs', domain: 'elevenlabs.io' },
    { company: 'Disprz', provider: 'keka', slug: 'disprz', domain: 'disprz.ai' },
    { company: 'Zapier', provider: 'ashby', slug: 'zapier', domain: 'zapier.com' },
    { company: 'FamPay', provider: 'lever', slug: 'fampay', domain: 'fampay.in' },
    { company: 'Harvey', provider: 'ashby', slug: 'harvey', domain: 'harvey.ai' },
    { company: 'Datadog', provider: 'greenhouse', slug: 'datadog', domain: 'datadoghq.com' },
    { company: 'Mixpanel', provider: 'greenhouse', slug: 'mixpanel', domain: 'mixpanel.com' },
    { company: 'Druva', provider: 'greenhouse', slug: 'druva', domain: 'druva.com' },
    { company: 'Gainsight', provider: 'ashby', slug: 'gainsight', domain: 'gainsight.com' },
    { company: 'LaunchDarkly', provider: 'greenhouse', slug: 'launchdarkly', domain: 'launchdarkly.com' },
    { company: 'Figma', provider: 'greenhouse', slug: 'figma', domain: 'figma.com' },
    { company: 'Notion', provider: 'ashby', slug: 'notion', domain: 'notion.so' },
    { company: 'Temporal', provider: 'ashby', slug: 'temporal', domain: 'temporal.io' },
    { company: 'Giga', provider: 'ashby', slug: 'gigaml', domain: 'giga.ai' },
    { company: 'Grafana Labs', provider: 'greenhouse', slug: 'grafanalabs', domain: 'grafana.com' },
    { company: 'Scale AI', provider: 'greenhouse', slug: 'scaleai', domain: 'scale.com' },
    { company: 'Duolingo', provider: 'greenhouse', slug: 'duolingo', domain: 'duolingo.com' },
    { company: 'Deepgram', provider: 'ashby', slug: 'deepgram', domain: 'deepgram.com' },
    { company: 'Fastly', provider: 'greenhouse', slug: 'fastly', domain: 'fastly.com' },
    { company: 'Spotify', provider: 'lever', slug: 'spotify', domain: 'spotify.com' },
    { company: 'Cloudflare', provider: 'greenhouse', slug: 'cloudflare', domain: 'cloudflare.com' },
    { company: 'Braze', provider: 'greenhouse', slug: 'braze', domain: 'braze.com' },
];
