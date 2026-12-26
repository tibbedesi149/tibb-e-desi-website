export interface Post {
  slug: string;
  title: string;
  tag: string;
  date: string;
  excerpt: string;
  content: string;
  image: string;
}

// Shown only when the database cannot be reached.
export const posts: Post[] = [
  {
    slug: 'jigar-ki-safai-kyon-zaruri-hai',
    title: 'Jigar ki safai kyon zaruri hai? Kutki aur Haldi ka raaz',
    tag: 'Liver Health',
    date: 'Aug 20, 2025',
    excerpt:
      'Discover why liver detoxification is the foundation of Ayurvedic health. Learn how ancient herbs like Kutki and Haldi work together to restore energy levels and digestion naturally.',
    content:
      'Ayurveda considers the liver (Yakrit) as the primary seat of fire and metabolism (Pitta dosha). When daily toxins accumulate, it leads to fatigue, bloating, and dull skin. Classical herbs like Kutki and Haldi flush out accumulated impurities, tone bile secretion, and revitalize your digestive system.',
    image: '/images/jigar_gold.jpg',
  },
  {
    slug: 'mardana-taqat-ashwagandha-vs-shilajit',
    title: 'Mardana taqat: Ashwagandha vs Shilajit — kaunsa behtar hai?',
    tag: "Men's Wellness",
    date: 'Jul 15, 2025',
    excerpt:
      'Both Ashwagandha and Shilajit are legendary in Ayurveda, but which one should you choose for vitality? A deep dive into their distinct benefits and why combining them works best.',
    content:
      'Ashwagandha is a renowned adaptogen that calms mental stress and cortisol while fueling physical stamina. Shilajit, harvested from the high Himalayas, supplies 84+ ionic trace minerals and fulvic acid for ATP cellular energy. When taken in synergy, they provide comprehensive male rejuvenation.',
    image: '/images/mard_e_kamil.jpg',
  },
  {
    slug: 'blood-sugar-control-karela-methi',
    title: 'Blood sugar control karein — Karela aur Methi ka sahi tarika',
    tag: 'Sugar Management',
    date: 'Jun 10, 2025',
    excerpt:
      "Managing blood sugar spikes doesn't have to be complicated. Learn the traditional methods of preparing and consuming Karela and Methi for optimal glucose balance.",
    content:
      'Karela contains natural compounds that act like insulin in facilitating cellular glucose uptake. Methi dana provides concentrated soluble mucilaginous fiber that moderates carbohydrate breakdown. This dual action helps keep blood sugar steady throughout the day.',
    image: '',
  },
  {
    slug: 'ayurvedic-supplements-kab-lene-chahiye',
    title: 'Ayurvedic supplements kab lene chahiye? Subah ya raat?',
    tag: 'Ayurveda Basics',
    date: 'May 22, 2025',
    excerpt:
      'Timing is everything in Ayurveda. From liver detox on an empty stomach to calming herbs before bed, here is your definitive guide to supplement timing.',
    content:
      'In Ayurvedic pharmacology (Bhaishajya Kalpana), timing (Kaala) dramatically affects efficacy. Cleansing drops like Jigar Gold yield maximum results when consumed on an empty stomach in the morning. Rejuvenating vitality capsules should be consumed with warm milk before sleep for deep nighttime assimilation.',
    image: '/images/ojas_churna.jpg',
  },
];
