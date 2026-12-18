// Play Projects Data
// Size options: "tall" (2 rows), "short" (1 row)
// Images: local paths under public/ (e.g. /projects/...)
// Video: CDN (optional local /projects/<id>/demo.mp4 later)

const CDN = "https://res.cloudinary.com/djldar8hj";
const vid = (id) => `${CDN}/video/upload/f_auto,q_auto/${id}.mp4`;

export const playProjects = [
  {
    id: "flow-tools",
    size: "tall",
    theme: "black",
    tags: ["Google", "Nano Banana 3", "AI Tool"],
    category: "digital",
    media: {
      image: "/projects/flow-tools/thumbnail.gif",
    },
    actions: [
      {
        type: "live",
        tooltip: "View Tool",
        url: "https://flow.google.com/shared/tool/558ce6c1-28cc-43d2-87c9-d36c79c7be32",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/FlowbyGoogle/status/2130435097681883138?a=3289hZKh6pl1qyQpn9I&s=20",
      },
    ],
  },
  {
    id: "block-party",
    size: "tall",
    theme: "white",
    tags: ["Gemini AI", "Interactive Installation", "Play"],
    category: "digital",
    caseStudyRoute: "/blockparty",
    media: {
      video: vid("v1778184515/block-party-demo_ghi2oo"),
      poster: "/projects/block-party/poster.jpg",
    },
    actions: [],
  },
  {
    id: "floral-jukebox",
    size: "tall",
    theme: "white",
    tags: ["React", "Web Audio API"],
    category: "digital",
    media: {
      video: vid("projects/floral-jukebox/demo"),
      poster: "/projects/floral-jukebox/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://floral-jukebox-visualizer.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2020402263144165869?s=20",
      },
    ],
  },
  {
    id: "art-gallery",
    size: "tall",
    theme: "white",
    tags: ["Three.js", "Web Art"],
    category: "digital",
    media: {
      video: vid("v1791081587/art-gallery_tsz2p2"),
      poster: "/projects/art-gallery/thumbnail.png",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://interactive-art-gallery-pink.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2106529118204657699?s=20",
      },
    ],
  },
  {
    id: "spherical-shopping",
    size: "tall",
    theme: "white",
    tags: ["React", "Three.js"],
    category: "digital",
    media: {
      video: vid("projects/spherical-shopping/demo"),
      poster: "/projects/spherical-shopping/poster.png",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://spherical-shopping.vercel.app",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2004345868296900737?s=20",
      },
    ],
  },
  {
    id: "emotional-canvas",
    size: "short",
    theme: "white",
    tags: ["R3F", "Three.js"],
    category: "digital",
    media: {
      video: vid("projects/emotional-canvas/demo"),
      poster: "/projects/emotional-canvas/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://emotional-canvas.vercel.app",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2004341121569399127?s=20",
      },
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-5-2b15b3e7f9e78003aeb2c9dbf1f077f8?source=copy_link",
      },
    ],
  },
  {
    id: "im-listening",
    size: "short",
    theme: "black",
    tags: ["Audio Analysis", "Three.js"],
    category: "digital",
    media: {
      video: vid("v1781737116/demo-vid_zzjrnz"),
      poster: "/projects/im-listening/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://bevyip.github.io/dream-mirror/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2004340156485324979?s=20",
      },
    ],
  },
  {
    id: "draw-canvas",
    size: "tall",
    theme: "white",
    tags: ["MediaPipe", "Three.js"],
    category: "digital",
    media: {
      video: vid("v1775790683/draw-canvas-work_wvmfqf"),
      poster: "/projects/draw-canvas/thumbnail-poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://3d-draw-canvas.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2042439062678565302?s=20",
      },
    ],
  },
  {
    id: "cat-box",
    size: "short",
    theme: "white",
    tags: ["Fabrication", "Woodworking"],
    category: "physical",
    media: {
      video: vid("projects/cat-box/demo"),
      poster: "/projects/cat-box/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View Portfolio Deck",
        url: "https://docs.google.com/presentation/d/1n0bsMJ6bRc6EFrK3dV13DUeooROi32we/edit?usp=sharing&ouid=100755772065646129206&rtpof=true&sd=true",
      },
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-1-Build-a-Box-1145b3e7f9e780a4b1a3e3d53f082f4d?source=copy_link",
      },
    ],
  },
  {
    id: "snowflake",
    size: "tall",
    theme: "white",
    tags: ["React", "Creative Coding"],
    category: "digital",
    media: {
      video: vid("v1779845191/demo1_rtym49"),
      poster: "/projects/snowflake/poster.png",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://text-snowflake.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2004334652463726714?s=20",
      },
    ],
  },
  {
    id: "emoji-ascii-art",
    size: "short",
    theme: "white",
    tags: ["React", "Creative Coding"],
    category: "digital",
    media: {
      video: vid("projects/ascii-art/demo"),
      poster: "/projects/ascii-art/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://emoji-ascii-art.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2004715444700405905?s=20",
      },
    ],
  },
  {
    id: "shopify-dap",
    size: "tall",
    theme: "white",
    tags: ["AI", "Interaction Design", "Concept"],
    category: "digital",
    media: {
      video: vid("v1781734207/demo_boxn8y"),
      poster: "/projects/shopify-dap/poster.png",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://shopify-dap-prototype.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2067362425045672164",
      },
    ],
  },
  {
    id: "gravity-text",
    size: "tall",
    theme: "white",
    tags: ["Creative Coding", "Three.js"],
    category: "digital",
    media: {
      iframe: "https://gravity-text.vercel.app",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://gravity-text.vercel.app",
      },
    ],
  },
  {
    id: "neumorphic-buttons",
    size: "short",
    theme: "white",
    tags: ["React", "Interaction Design"],
    category: "digital",
    media: {
      video: vid("projects/buttons/demo"),
      poster: "/projects/buttons/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://neumorphic-buttons-psi.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2004346763373871338?s=20",
      },
    ],
  },
  {
    id: "five-identical-fishes",
    size: "short",
    theme: "white",
    tags: ["Fabrication", "Woodworking"],
    category: "physical",
    media: {
      video: vid("projects/five-fishes/demo"),
      poster: "/projects/five-fishes/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View Portfolio Deck",
        url: "https://docs.google.com/presentation/d/1n0bsMJ6bRc6EFrK3dV13DUeooROi32we/edit?usp=sharing&ouid=100755772065646129206&rtpof=true&sd=true",
      },
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-2-5x1-1145b3e7f9e7803283e2fa835c9638e6?source=copy_link",
      },
    ],
  },
  {
    id: "cat-figurine",
    size: "short",
    theme: "white",
    tags: ["Fabrication", "Woodworking"],
    category: "physical",
    media: {
      video: vid("projects/cat-figurine/demo"),
      poster: "/projects/cat-figurine/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View Portfolio Deck",
        url: "https://docs.google.com/presentation/d/1n0bsMJ6bRc6EFrK3dV13DUeooROi32we/edit?usp=sharing&ouid=100755772065646129206&rtpof=true&sd=true",
      },
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-5-Clay-Wood-Cat-Figurine-1185b3e7f9e7805b98dcf7b4eee1da9c?source=copy_link",
      },
    ],
  },
  {
    id: "reflections-of-monet",
    size: "short",
    theme: "white",
    tags: ["Web Art", "Interaction Design"],
    category: "digital",
    media: {
      video: vid("projects/monet/demo"),
      poster: "/projects/monet/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://bevyip.github.io/reflections-of-monet/",
      },
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-7-1cb5b3e7f9e780cf84a3e28e81f5a15d?source=copy_link",
      },
    ],
  },
  {
    id: "puzzle-feeder",
    size: "short",
    theme: "white",
    tags: ["Fabrication", "Laser Cutting"],
    category: "physical",
    media: {
      video: vid("projects/puzzle-feeder/demo"),
      poster: "/projects/puzzle-feeder/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View Portfolio Deck",
        url: "https://docs.google.com/presentation/d/1n0bsMJ6bRc6EFrK3dV13DUeooROi32we/edit?usp=sharing&ouid=100755772065646129206&rtpof=true&sd=true",
      },
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-3-Laser-Cut-Join-1145b3e7f9e780f1ab86e927967316d6?source=copy_link",
      },
    ],
  },
  {
    id: "temple-of-fortune",
    size: "short",
    theme: "black",
    tags: ["Arduino", "Unity"],
    category: "physical",
    media: {
      image: "/projects/temple-of-fortune/thumbnail.jpg",
    },
    actions: [
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://www.notion.so/bevyip/Week-14-Temple-of-Fortune-Part-III-1525b3e7f9e78005a897f7a5340ac84f?source=copy_link#1585b3e7f9e7805999e8dd3bec708acek",
      },
    ],
  },
  {
    id: "whack-a-mouse",
    size: "short",
    theme: "white",
    tags: ["Fabrication", "Laser Cutting"],
    category: "physical",
    media: {
      video: vid("projects/whack-a-mouse/demo"),
      poster: "/projects/whack-a-mouse/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View Portfolio Deck",
        url: "https://docs.google.com/presentation/d/1n0bsMJ6bRc6EFrK3dV13DUeooROi32we/edit?usp=sharing&ouid=100755772065646129206&rtpof=true&sd=true",
      },
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-4-Enclosure-1145b3e7f9e7802fb6b6edab318c4214?source=copy_link",
      },
    ],
  },
  {
    id: "binary-pool",
    size: "tall",
    theme: "white",
    tags: ["Creative Coding", "Interactive"],
    category: "digital",
    media: {
      iframe: "https://binary-pool.vercel.app",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://binary-pool.vercel.app",
      },
    ],
  },
  {
    id: "picture-distortion",
    size: "tall",
    theme: "white",
    tags: ["React", "Creative Coding"],
    category: "digital",
    media: {
      video: vid("v1775194785/picture-distortion_zd6wtu"),
      poster: "/projects/picture-distortion/poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://picture-distortion.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2011731823676801478?s=20",
      },
    ],
  },
  {
    id: "page-canvas",
    size: "tall",
    theme: "white",
    tags: ["Pretext Library", "Creative Coding"],
    category: "digital",
    media: {
      video: vid("v1775193349/page-canvas_jwfwdd"),
      poster: "/projects/page-canvas/thumbnail-frame.jpg",
      thumbnail: "/projects/page-canvas/thumbnail-frame.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://page-canvas-doodle.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2039934698349068330?s=20",
      },
    ],
  },
  {
    id: "ascii-filter",
    size: "tall",
    theme: "white",
    tags: ["React", "Creative Coding"],
    category: "digital",
    media: {
      video: vid("v1775109597/ascii-filter_sjfgw1"),
      poster: "/projects/ascii-filter/thumbnail-poster.jpg",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://ascii-filter-weld.vercel.app/",
      },
      {
        type: "X",
        tooltip: "View on X",
        url: "https://x.com/bevdesigns/status/2039584760872272200?s=20",
      },
    ],
  },
  {
    id: "sticker-cats",
    size: "tall",
    theme: "white",
    tags: ["GSAP", "Interactive"],
    category: "digital",
    media: {
      iframe: "https://sticker-cats.vercel.app",
    },
    actions: [
      {
        type: "live",
        tooltip: "View App",
        url: "https://sticker-cats.vercel.app",
      },
    ],
  },
  {
    id: "starry-night",
    size: "short",
    theme: "white",
    tags: ["P5.js", "Creative Coding"],
    category: "digital",
    media: {
      iframe: "https://editor.p5js.org/bevyip/embed/M3nIH2bcE",
    },
    actions: [
      {
        type: "notion",
        tooltip: "View Documentation",
        url: "https://bevyip.notion.site/Week-9-12f5b3e7f9e780078522ea5905ee81f1?source=copy_link",
      },
    ],
  },
];
