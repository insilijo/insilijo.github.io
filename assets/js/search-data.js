// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "about",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-publications",
          title: "publications",
          description: "Peer-reviewed papers, book chapters and thesis, in reverse chronological order. Citation counts are from Google Scholar.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/publications/";
          },
        },{id: "nav-blog",
          title: "blog",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/";
          },
        },{id: "nav-projects",
          title: "projects",
          description: "Platforms, research software and other work.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/projects/";
          },
        },{id: "nav-case-studies",
          title: "case studies",
          description: "Public-data walkthroughs in Forge — preprocessing, statistics, multi-omics integration, and pathway analysis on real biological questions.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/case-studies/";
          },
        },{id: "nav-cv",
          title: "cv",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/cv/";
          },
        },{id: "nav-contact",
          title: "contact",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/contact/";
          },
        },{id: "post-mendeleev-omics",
        
          title: "Mendeleev-Omics",
        
        description: "Using graph theory, interpolation, and contextualized tabular data to tell a more complete story",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/graph-substrate-projection/";
          
        },
      },{id: "post-fragmented-language-the-liminal-space",
        
          title: "Fragmented language: the liminal space",
        
        description: "Small molecule chemistry is a language that we can&#39;t seem to figure out.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/fragmented-language/";
          
        },
      },{id: "post-forge-update-multi-omics-integration",
        
          title: "Forge Update: Multi-Omics Integration",
        
        description: "A month in: what&#39;s landed in Forge since the launch post — multi-omics integration algorithms and dataset infrastructure.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/forge-multiomics/";
          
        },
      },{id: "post-forge-a-multiomics-analytical-platform",
        
          title: "Forge: A Multiomics Analytical Platform",
        
        description: "Introducing Forge: a production-deployed multiomics analytical platform built for the full arc from raw data ingestion to interactive biological interpretation.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/forge/";
          
        },
      },{id: "post-dunkies-data-and-defensive-equilibrium",
        
          title: "Dunkies, Data, and Defensive Equilibrium",
        
        description: "John Nash smiles wanly on our capital-constrained, AI-rich environment in biotech&#39;s beach days.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/biotechs-beach-days/";
          
        },
      },{id: "post-when-the-levees-break",
        
          title: "When the levees break",
        
        description: "AI without containment guarantees systemic cost reallocation and markets will eventually correct",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/artificial-boundaries/";
          
        },
      },{id: "post-boundary-illusions",
        
          title: "Boundary Illusions",
        
        description: "How we formulate is how we solve",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/boundary-illusions/";
          
        },
      },{id: "post-why-it-39-s-so-hard-to-feed-people",
        
          title: "Why it&#39;s so hard to feed people",
        
        description: "The logistical and contextual challenge of reducing food waste and giving it to our neediest",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/why-its-hard-to-feed/";
          
        },
      },{id: "post-anti-governance-original-sin-and-conway-39-s-law",
        
          title: "Anti-Governance, Original Sin, and Conway&#39;s Law",
        
        description: "&quot;All happy families are alike; each unhappy family is unhappy in its own way.&quot; - Leo Tolstoy",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/divergence-and-failure/";
          
        },
      },{id: "post-the-catalog-of-catalogs",
        
          title: "The Catalog of Catalogs",
        
        description: "Coherence, not completeness, is the limiting factor of data in modern scientific organizations.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/catalog-of-catalogs/";
          
        },
      },{id: "post-scientific-babylon",
        
          title: "Scientific Babylon",
        
        description: "An essay on how meaning, incentives, and governance shape scientific systems across teams and institutions.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/blog/2026/scientific-babylon/";
          
        },
      },{id: "books-a-brief-history-of-seven-killings",
          title: 'A Brief History of Seven Killings',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/a_brief_history_of_seven_killings/";
            },},{id: "books-lyrical-and-critical-essays",
          title: 'Lyrical and Critical Essays',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/albert_camus/";
            },},{id: "books-albion-39-s-seed",
          title: 'Albion&amp;#39;s Seed',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/albions_seed/";
            },},{id: "books-all-systems-red",
          title: 'All Systems Red',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/all_systems_red/";
            },},{id: "books-we-have-always-lived-in-the-castle",
          title: 'We Have Always Lived in the Castle',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/always_lived_in_castle/";
            },},{id: "books-better-a-surgeon-39-s-notes-on-performance",
          title: 'Better: A Surgeon&amp;#39;s Notes on Performance',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/better/";
            },},{id: "books-between-the-world-and-me",
          title: 'Between The World and Me',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/between_the_world_and_me/";
            },},{id: "books-the-buffalo-hunter-hunter",
          title: 'The Buffalo Hunter Hunter',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/buffalo_hunter_hunter/";
            },},{id: "books-catch-22",
          title: 'Catch-22',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/catch_22/";
            },},{id: "books-gigi-julie-de-carneilhan-and-chance-acquaintances-three-short-novels",
          title: 'Gigi, Julie de Carneilhan, and Chance Acquaintances: Three Short Novels',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/colette/";
            },},{id: "books-crying-in-h-mart",
          title: 'Crying in H Mart',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/crying_in_h_mart/";
            },},{id: "books-dubliners",
          title: 'Dubliners',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dubliners/";
            },},{id: "books-the-butcher-39-s-masquerade-dungeon-crawler-carl-5",
          title: 'The Butcher&amp;#39;s Masquerade (Dungeon Crawler Carl 5)',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dungeon_crawler_carl_5/";
            },},{id: "books-dungeon-crawler-carl",
          title: 'Dungeon Crawler Carl',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dungeoncrawler_carl_1/";
            },},{id: "books-carl-39-s-doomsday-scenario-dungeon-crawler-carl-2",
          title: 'Carl&amp;#39;s Doomsday Scenario (Dungeon Crawler Carl 2)',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dungeoncrawler_carl_2/";
            },},{id: "books-the-dungeon-anarchist-39-s-cookbook-dungeon-crawler-carl-3",
          title: 'The Dungeon Anarchist&amp;#39;s Cookbook (Dungeon Crawler Carl 3)',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dungeoncrawler_carl_3/";
            },},{id: "books-gate-of-the-feral-gods-dungeon-crawler-carl-4",
          title: 'Gate of the Feral Gods (Dungeon Crawler Carl 4)',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dungeoncrawler_carl_4/";
            },},{id: "books-the-eye-of-the-bedlam-bride-dungeon-crawler-carl-6",
          title: 'The Eye of the Bedlam Bride (Dungeon Crawler Carl 6)',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dungeoncrawler_carl_6/";
            },},{id: "books-dungeon-crawler-carl-book-7-this-inevitable-ruin",
          title: 'Dungeon Crawler Carl Book 7: This Inevitable Ruin',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/dungeoncrawler_carl_7/";
            },},{id: "books-family-furnishings-selected-stories-1995-2014",
          title: 'Family Furnishings: Selected Stories, 1995-2014',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/family_furnishings/";
            },},{id: "books-the-farthest-shore",
          title: 'The Farthest Shore',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/farthest_shore/";
            },},{id: "books-foundryside",
          title: 'Foundryside',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/foundryside/";
            },},{id: "books-get-in-trouble",
          title: 'Get in Trouble',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/get_in_trouble/";
            },},{id: "books-the-god-of-the-woods",
          title: 'The God of the Woods',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/god_of_the_woods/";
            },},{id: "books-john-steinbeck",
          title: 'John Steinbeck',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/grapes_of_wrath/";
            },},{id: "books-gravity-39-s-rainbow",
          title: 'Gravity&amp;#39;s Rainbow',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/gravitys_rainbow/";
            },},{id: "books-the-handmaid-39-s-tale",
          title: 'The Handmaid&amp;#39;s Tale',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/handmaids_tale/";
            },},{id: "books-the-house-on-mango-street",
          title: 'The House on Mango Street',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/house_on_mango_street/";
            },},{id: "books-how-to-solve-your-own-murder",
          title: 'How to Solve Your Own Murder',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/how_to_solve_your_own_murder/";
            },},{id: "books-intermezzo",
          title: 'Intermezzo',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/intermezzo/";
            },},{id: "books-the-invention-of-nature-alexander-von-humboldt-39-s-new-world",
          title: 'The Invention of Nature: Alexander von Humboldt&amp;#39;s New World',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/invention_of_nature/";
            },},{id: "books-james",
          title: 'James',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/james/";
            },},{id: "books-killers-of-the-flower-moon-the-osage-murders-and-the-birth-of-the-fbi",
          title: 'Killers of the Flower Moon: The Osage Murders and the Birth of the...',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/killers_of_the_flower_moon/";
            },},{id: "books-the-left-hand-of-darkness",
          title: 'The Left Hand of Darkness',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/left_hand_of_darkness/";
            },},{id: "books-lincoln-in-the-bardo",
          title: 'Lincoln in the Bardo',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/lincoln_in_the_bardo/";
            },},{id: "books-the-little-prince",
          title: 'The Little Prince',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/little_prince/";
            },},{id: "books-manchild-in-the-promised-land",
          title: 'Manchild in the Promised Land',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/manchild/";
            },},{id: "books-the-martian-chronicles",
          title: 'The Martian Chronicles',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/martian_chronicles/";
            },},{id: "books-maus-i",
          title: 'Maus I',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/maus_1/";
            },},{id: "books-maus-ii",
          title: 'Maus II',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/maus_2/";
            },},{id: "books-mexican-gothic",
          title: 'Mexican Gothic',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/mexican_gothic/";
            },},{id: "books-middlemarch",
          title: 'Middlemarch',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/middlemarch/";
            },},{id: "books-middlesex",
          title: 'Middlesex',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/middlesex/";
            },},{id: "books-never-flinch",
          title: 'Never Flinch',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/never_flinch/";
            },},{id: "books-one-hundred-years-of-solitude",
          title: 'One Hundred Years of Solitude',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/one_hundred_years_of_solitude/";
            },},{id: "books-our-town",
          title: 'Our Town',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/our_town/";
            },},{id: "books-pachinko",
          title: 'Pachinko',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/pachinko/";
            },},{id: "books-a-perfect-spy",
          title: 'A Perfect Spy',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/perfect_spy/";
            },},{id: "books-the-quiet-american",
          title: 'The Quiet American',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/quiet_american/";
            },},{id: "books-rattling-the-cages",
          title: 'Rattling the Cages',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/rattling_the_cages/";
            },},{id: "books-the-remains-of-the-day",
          title: 'The Remains of the Day',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/remains_of_the_day/";
            },},{id: "books-39-salem-39-s-lot",
          title: '&amp;#39;Salem&amp;#39;s Lot',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/salems_lot/";
            },},{id: "books-say-nothing-a-true-story-of-murder-and-memory-in-northern-ireland",
          title: 'Say Nothing: A True Story of Murder and Memory in Northern Ireland',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/say_nothing/";
            },},{id: "books-sea-of-tranquility",
          title: 'Sea of Tranquility',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/sea_of_tranquility/";
            },},{id: "books-the-silence-of-the-lambs",
          title: 'The Silence of the Lambs',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/silence_of_the_lambs/";
            },},{id: "books-the-sirens-of-titan",
          title: 'The Sirens of Titan',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/sirens_of_titan/";
            },},{id: "books-the-sound-and-the-fury",
          title: 'The Sound and the Fury',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/sound_and_fury/";
            },},{id: "books-station-eleven",
          title: 'Station Eleven',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/station_eleven/";
            },},{id: "books-the-storm-is-here",
          title: 'The Storm is Here',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/storm_is_here/";
            },},{id: "books-a-swim-in-the-pond-in-the-rain",
          title: 'A Swim in the Pond in the Rain',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/swim_in_the_pond/";
            },},{id: "books-the-devils",
          title: 'The Devils',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/the_devils/";
            },},{id: "books-under-the-glacier",
          title: 'Under the Glacier',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/under_the_glacier/";
            },},{id: "books-the-visual-display-of-quantitative-information",
          title: 'The Visual Display of Quantitative Information',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/visual_display/";
            },},{id: "books-watership-down",
          title: 'Watership Down',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/watership_down/";
            },},{id: "books-wide-sargasso-sea",
          title: 'Wide Sargasso Sea',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/wide_sargasso_sea/";
            },},{id: "books-world-war-z",
          title: 'World War Z',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/world_war_z/";
            },},{id: "books-you-dreamed-of-empires",
          title: 'You Dreamed of Empires',
          description: "",
          section: "Books",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/books/you_dreamed_of_empires/";
            },},{id: "news-published-in-msystems-investigating-the-unique-ability-of-trichodesmium-to-fix-carbon-and-nitrogen-simultaneously-using-mimosa-with-bri-mathias-hodge-and-nanette-boyle",
          title: 'Published in mSystems: Investigating the unique ability of Trichodesmium to fix carbon and...',
          description: "",
          section: "News",},{id: "news-launched-forge-an-analysis-platform-for-metabolomics-and-multiomics-data-introductory-post",
          title: 'Launched Forge, an analysis platform for metabolomics and multiomics data. Introductory post.',
          description: "",
          section: "News",},{id: "news-forge-now-runs-multiomics-integration-across-assays-what-changed",
          title: 'Forge now runs multiomics integration across assays. What changed.',
          description: "",
          section: "News",},{id: "projects-a-filament-run-you-can-explore",
          title: 'A filament run you can explore',
          description: "Four simulated days of Trichodesmium filaments, cell by cell. Each cell decides how to split its metabolism between growing and storing, from what it can see around it.",
          section: "Projects",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/projects/filament-run/";
            },},{id: "projects-forge",
          title: 'Forge',
          description: "An analysis platform for metabolomics and multiomics data, from public or uploaded data through QC, preprocessing, statistics, integration and pathway context.",
          section: "Projects",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/projects/forge/";
            },},{id: "projects-fresh-start-food-network",
          title: 'Fresh Start Food Network',
          description: "A Boston food recovery nonprofit I co-founded: moving food that would otherwise be wasted to neighborhoods that need it.",
          section: "Projects",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/projects/fresh-start-food-network/";
            },},{id: "projects-lc-ms-walkthroughs",
          title: 'LC-MS walkthroughs',
          description: "One public LC-MS study, followed from instrument to biology: where uncertainty enters each processing stage, and one feature, tryptophan, traced end to end.",
          section: "Projects",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/projects/lcms-walkthroughs/";
            },},{id: "projects-mimosa",
          title: 'MiMoSA',
          description: "Multiscale Multiobjective Systems Analysis, a metabolic modeling framework that tracks individual cells in space and time. Developed for my PhD.",
          section: "Projects",handler: () => {
              window.location.href = "/insilijo/insilijo.github.io/preview-mimosa-run/projects/mimosa/";
            },},{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%6A%6F%73%65%70%68.%6A.%67%61%72%64%6E%65%72@%67%6D%61%69%6C.%63%6F%6D", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/insilijo", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/microbesinsilico", "_blank");
        },
      },{
        id: 'social-rss',
        title: 'RSS Feed',
        section: 'Socials',
        handler: () => {
          window.open("/feed.xml", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=CgGMO7MAAAAJ", "_blank");
        },
      },{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
