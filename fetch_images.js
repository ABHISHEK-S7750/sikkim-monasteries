import fs from 'fs';

const monasteries = [
  "Rumtek Monastery",
  "Pemayangtse Monastery",
  "Tashiding Monastery",
  "Enchey Monastery",
  "Phodong Monastery",
  "Ralang Monastery",
  "Dubdi Monastery",
  "Sanga Choeling Monastery",
  "Labrang Monastery",
  "Kartok Monastery",
  "Ngadak Monastery",
  "Gonjang Monastery",
  "Lingdum Monastery",
  "Do Drul Chorten",
  "Tsuklakhang Palace"
];

async function fetchImage(title) {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=800`;
    const res = await fetch(url);
    const data = await res.json();
    const pages = data.query.pages;
    const pageId = Object.keys(pages)[0];
    if (pageId !== "-1" && pages[pageId].thumbnail) {
      return pages[pageId].thumbnail.source;
    }
  } catch(e) {
    console.error(e);
  }
  return null;
}

async function run() {
  const images = {};
  for (const m of monasteries) {
    const img = await fetchImage(m);
    images[m] = img;
    console.log(`${m}: ${img}`);
  }
  fs.writeFileSync('images.json', JSON.stringify(images, null, 2));
}

run();
