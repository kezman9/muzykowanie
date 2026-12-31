// Ikony PNG powstają z public/icon.svg: npx @vite-pwa/assets-generator
export default {
  preset: {
    transparent: { sizes: [192, 512], favicons: [], padding: 0 },
    maskable: { sizes: [512], padding: 0 },
    apple: { sizes: [180], padding: 0 },
  },
  images: ['public/icon.svg'],
};
