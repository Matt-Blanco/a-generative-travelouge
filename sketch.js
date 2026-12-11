import tracery from "https://cdn.jsdelivr.net/npm/tracery-grammar@2.8.4/+esm";

const shapeRadius = 100;
const shapeGap = -75;
const cameraEasing = 0.1;

const fillColour = 255;
const outlineColour = "#5082b7";
const outlineWeight = 2;

const textColour = "#5082b7";
const descTextSize = 12;
const descBoxSize = shapeRadius * 1.4;

const hoverTint = [80, 130, 183]; // #5082b7
const hoverMaxAlpha = 32;
const hoverEasing = 0.2;

const backgroundTileScale = 0.5;

const illustrationFiles = ["camels.png", "dragon-02.png"];
// const illustrationFiles = [];
const illustrationChance = 0.3;
const illustrationScale = .33;

const directionCountRange = [3, 8];

const bridgeSpread = 60;
const bridgeTension = [0.25, 0.5];

let shapes = [];
let bridges = [];
let patches = [];
let gridOrigin;
let currentCell;
let camera;
let backgroundTile;
let illustrations = [];
let canvasEl;
let pointerOverCanvas = false;
let directionCounts;

let environmentGrammar = tracery.createGrammar({
  origin: "#story#",
  river: [
    "River\nA rushing river dividing the two banks. Even on a calm day it cannot be crossed.",
    "River\nA memory of a river whose bed have long since dried up",
    "River\nA lazy river.",
  ],
  fjord: ["Fjord\nCascading waterfalls line the fjord's cliffs.", "Fjord\n"],
  valley: [
    "Valley\nA subtle dip in the land",
    "Valley\nCreated over millions of years by a persistent river.",
  ],
  mountain: [
    "Mountain\nSnow capped peaks stretching into the sky.",
    "Mountain\nRocky and barren giants dot the land",
    "Mountain\nTree covered mountains fill the land.",
    "Mountain\nSteep vertical mountains almost impossible to pass.",
  ],
  forest: [
    "Forest\nA thick forest whose canopy blocks out the sun. It's almost impossible to pass through.",
    "Forest\nA forest of aspen trees. Their golden canopy fill the area with a brighter-than-normal light.",
    "Forest\nPine trees and a sandy soil that few other can survive in.",
  ],
  landscape: ["#river#", "#fjord#", "#valley#", "#mountain#", "#forest#"],
  story: "#landscape#",
});

let placeGrammar = tracery.createGrammar({
  origin: "#story#",
  direction: [
    "north",
    "south",
    "east",
    "west",
    "northwest",
    "southwest",
    "northeast",
    "southeast",
  ],
  locationName: [
    "nighthallow",
    "rogueland",
    "silkfell",
    "cragbrook",
    "darkhaven",
    "bronzepost",
    "knightwich",
    "chillforest",
    "stillham",
    "drywind",
    "Limasse",
    "Courbagne",
    "Poithune",
    "Drassis",
    "Auberlimar",
    "Dippes",
    "Chasir",
    "Lilles",
    "Draguizon",
    "Roassy",
    "Talavega",
    "Varrol",
    "Gipulicia",
    "Málid",
    "Navagona",
    "Castilla",
    "Valerteixo",
    "Munse",
    "Catalma",
    "Zaramora",
  ],
  orientation: "is #direction# along the #landscape#.",
  setSize: ["hamlet", "village", "city", "metropolis", "ghost town", "borough"],
  setFounders: [
    "gremlins",
    "witches",
    "protestants",
    "people",
    "wizards",
    "students",
    "kids",
    "bankers",
  ],
  setFoundingYear: ["1075", "512", "9", "85", "1", "303", ""],
  founding: `founded by #setFounders# in #setFoundingYear#`,
  setIndustry: [
    "fishing",
    "mining",
    "foresting",
    "truth-telling",
    "tourism",
    "art",
    "new media",
    "crafting",
  ],
  setLoudness: "[loudness:overflowing,quiet,quaint,loud,unkempt,meh]",
  personFirstName: [
    "Gavin",
    "Elliot",
    "Ray",
    "Marcus",
    "Rachel",
    "Cary",
    "Maria",
    "Oliver",
    "Matthew",
  ],
  familyNames: [
    "stoutswallow",
    "peacepike",
    "sternrock",
    "havenscribe",
    "crestriver",
    "hellshard",
    "dreambreeze",
    "marshshaper",
    "bladedreamer",
    "humblesworn",
    "Ramières",
    "Nerellard",
    "Limozin",
    "Bougailieu",
    "Saunac",
    "Ligninie",
    "Chalart",
    "Castenet",
    "Sublilart",
    "Larmallard",
  ],
  founderFamilyA: ["#familyNames#"],
  founderFamilyB: ["#familyNames#"],
  animalName: [
    "Antebbeat",
    "Manasteapsu",
    "Chickeassauc",
    "Panottoutsa",
    "peotsodo",
    "kleorsitar",
    "clitseaphant",
    "rootseaboon",
    "keoceor",
    "voogleasteo",
    "Catida",
    "Armupine",
  ],
  cityLocation: [
    "#[n:The Kneeling Hunt,The Jolly Sword,The Cheering Plum,The Screaming Monkey,The Fluffy Note,The Acclaimed Anvil,The Tasty Eagle Electronics,The Phony Search Butcher Shop,Go Figure,Clean Getaway]n.capitalize# #[p:barber,inn,tavern,shop,forge,tannery,shoppe,butcher,general store,laundromat,Patisserie,cafe]p.capitalize#"
  ],
  notableMoment: [
    "The #setSize# is notable for discovering the #animalName.capitalize#. #[adj:wild,friendly,dangerous,crazed,monsterous]adj.a.capitalize# #[c:carnivore,herbivore,plant,fish]c# native to the surrounding landscapes.",
    "#personFirstName.capitalize# #familyNames.capitalize# holds the record for #[rt:longest,fastest,loudest,quietest,happiest,most diggruntled]rt# #[r:smile,run,swim,breath,sleep]r#.",
  ],
  commerce: [
    "The economy of #place.capitalize# mostly relies on the #[t:trade,barter,selling,consumption]t# of #[i:fur,inheritance,cryptocurrency,timber,rare metals,iron,knowledge,prophecies,religion,sand,spices]i#."
  ],
  architecture: [
    "The buildings of #place.capitalize# are constructed of #[m:local,foreign,exquisite]m# #[t:wood,stone,bricks,sandstone]t# in a style known as #[s:Mesoamerican,Mezcala,Talud-tablero,elamite,sassanid,minoan,nabatean]s.capitalize#."
  ],
  warning: [
    "The mayor #personFirstName.capitalize# #familyNames.capitalize# is known to take bribes and be #[adj: unkindly, rude, brash, foreward]adj# to strangers.",
    "Each inn for travelers is known to use #[n:bricks,nails,coffins,arduinos]n# for beds.",
    "In case you run out of funds, #personFirstName.capitalize# #familyNames.capitalize# always welcomes a helping hand at the #cityLocation#."
  ],
  features: [
    "The most prominent feature of #place.capitalize# is its #[adj:boring,tempered,predictable,exciting,fascinating,grounded]adj# #[n:people,weather,pets,students,artists]n#."
  ],

  relations: [
    "The #setSize# has #[r:close,distant,hateful,friendly,grudging,borderline,quiet]r# ties to #locationName.capitalize#."
  ],
  story: "#place.capitalize#, a #loudness# #setSize#\n\n#storyParts.shuffle#",
  storyParts: "#notableMoment#~#commerce#~#warning#~#architecture#~#relations#",
  summaryA:
    "#place.capitalize# is a #setSize# filled with #setFounders#.",
  summaryB:
    "#place.capitalize#\nBest known as the birth place of #personFirstName.capitalize# #familyNames#",
  summaryC:
    "#place.capitalize#\n Ruled over by the rival #founderFamilyA.capitalize# and #founderFamilyB.capitalize# families.",
  summaryD:
    "#place.capitalize#\n A #loudness# #setSize# whose origins are unknown.",
  summary: ["#summaryA#", "#summaryB#", "#summaryC#"],
  cell: "#[place:#locationName#][setSize:#setSize#][setFounders:#setFounders#][setFoundingYear:#setFoundingYear#][setIndustry:#setIndustry#][#setLoudness#][loudness:#loudness#]cellParts#",
  cellParts: "#summary#|#story#",
});

placeGrammar.addModifiers(tracery.baseEngModifiers);
placeGrammar.addModifiers({
  shuffle: (s) =>
    shuffle(s.split("~").map((part) => part.trim()).filter(Boolean)).join(" "),
});
environmentGrammar.addModifiers(tracery.baseEngModifiers);

function cellSize() {
  return 2 * (shapeRadius + defaultWobble.wobble) + shapeGap;
}

function cellToWorld(cell) {
  return createVector(
    gridOrigin.x + cell.x * cellSize(),
    gridOrigin.y + cell.y * cellSize(),
  );
}

function shapeAt(cell) {
  return shapes.find((shp) => shp.cell.equals(cell));
}

function addShapeAt(cell) {
  const pos = cellToWorld(cell);
  const shape = new OrganicShape(pos.x, pos.y, shapeRadius);
  shape.cell = cell.copy();

  Object.values(directions).forEach(([dx, dy]) => {
    const neighbour = shapeAt(createVector(cell.x + dx, cell.y + dy));
    if (neighbour) {
      bridges.push(new OrganicBridge(neighbour, shape));
    }
  });

  shapes.push(shape);

  [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].forEach(([dx, dy]) => {
    const block = [
      shape,
      shapeAt(createVector(cell.x + dx, cell.y)),
      shapeAt(createVector(cell.x + dx, cell.y + dy)),
      shapeAt(createVector(cell.x, cell.y + dy)),
    ];
    if (block.every(Boolean)) {
      patches.push(new BlockPatch(block));
    }
  });
}

function preload() {
  backgroundTile = loadImage("assets/image.png");
  illustrations = illustrationFiles.map((file) =>
    loadImage(`assets/illustrations/${file}`),
  );
}

function setup() {
  canvasEl = createCanvas(windowWidth, windowHeight).elt;
  canvasEl.addEventListener("pointerenter", () => (pointerOverCanvas = true));
  canvasEl.addEventListener("pointerleave", () => (pointerOverCanvas = false));
  angleMode(DEGREES);

  gridOrigin = createVector(width / 2, height / 2);
  currentCell = createVector(0, 0);

  const [minCount, maxCount] = directionCountRange;
  directionCounts = Object.fromEntries(
    Object.keys(directions).map((k) => [
      k,
      floor(random(minCount, maxCount + 1)),
    ]),
  );

  addShapeAt(currentCell);
  camera = cellToWorld(currentCell);

  textFont("serif");

  document.querySelectorAll("#compass button").forEach((button) => {
    button.addEventListener("click", () => move(button.dataset.key));
  });
  updateCompass();
}

function draw() {
  background("#5082b7");

  const target = cellToWorld(currentCell);
  camera.lerp(target, cameraEasing);
  translate(width / 2 - camera.x, height / 2 - camera.y);

  drawBackgroundTiles();

  shapes.forEach((shp) => shp.update());

  const pieces = [...shapes, ...bridges, ...patches];

  noFill();
  stroke(outlineColour);
  strokeWeight(outlineWeight * 2);
  strokeJoin(ROUND);
  pieces.forEach((piece) => piece.draw());

  fill(fillColour);
  noStroke();
  pieces.forEach((piece) => piece.draw());

  // Illustrations sit on the white fill, inside the outline.
  shapes.forEach((shp) => shp.drawIllustration());

  // Hover: tint the interactable cell under the pointer (fading the others
  // back out), and show a hand cursor while over one.
  const under = pointerOverCanvas ? shapeAtScreen(mouseX, mouseY) : null;
  const hovered = under?.desc ? under : null;
  shapes.forEach((shp) => {
    shp.hover = lerp(shp.hover, shp === hovered ? 1 : 0, hoverEasing);
    if (shp.hover > 0.01) {
      fill(...hoverTint, hoverMaxAlpha * shp.hover);
      shp.draw();
    }
  });
  cursor(hovered ? HAND : ARROW);

  // Descriptions go last so they sit on top of the merged fill.
  fill(textColour);
  textSize(descTextSize);
  textAlign(CENTER, CENTER);
  textWrap(WORD);
  shapes.forEach((shp) => shp.drawDesc());
}

// Repeats the background image across the visible area. Tiles sit in world
// space, so the background scrolls with the map as the camera pans.
function drawBackgroundTiles() {
  const tileW = backgroundTile.width * backgroundTileScale;
  const tileH = backgroundTile.height * backgroundTileScale;

  // Visible world area (draw() has already translated by the camera).
  const left = camera.x - width / 2;
  const top = camera.y - height / 2;

  // Start on the grid line at or before the top-left corner, and cover a
  // little past the bottom-right one.
  const startX = floor(left / tileW) * tileW;
  const startY = floor(top / tileH) * tileH;

  tint(255, 127);
  for (let y = startY; y < top + height; y += tileH) {
    for (let x = startX; x < left + width; x += tileW) {
      image(backgroundTile, x, y, tileW, tileH);
    }
  }
  tint(255, 255);
}

const defaultWobble = {
  wobble: 25,
  noiseSpeed: 0.01,
  noiseScale: 1.2,
  easing: 0.15,
};

class OrganicPoint {
  constructor(shape, initX, initY) {
    this.shape = shape;

    this.orginalX = initX;
    this.orginalY = initY;

    this.x = initX;
    this.y = initY;
    this.prevX = initX;
    this.prevY = initY;

    this.angle = atan2(initY - shape.orgin[1], initX - shape.orgin[0]);

    const { noiseScale, noiseOffset } = shape.wobbleSettings;
    this.noiseX = (cos(this.angle) + 1) * noiseScale + noiseOffset;
    this.noiseY = (sin(this.angle) + 1) * noiseScale + noiseOffset;

    this.isSet = false;
  }

  update() {
    if (!this.isSet) {
      const { wobble, noiseSpeed, easing } = this.shape.wobbleSettings;

      this.prevX = this.x;
      this.prevY = this.y;

      const t = frameCount * noiseSpeed;
      const n = noise(this.noiseX, this.noiseY, t);
      const offset = (n - 0.5) * 2 * wobble;

      const targetX = this.orginalX + cos(this.angle) * offset;
      const targetY = this.orginalY + sin(this.angle) * offset;

      this.x = lerp(this.x, targetX, easing);
      this.y = lerp(this.y, targetY, easing);
    }
  }

  set() {
    this.isSet = !this.isSet;
  }
}

class OrganicShape {
  circleIncrements = 24;
  angleDelta = 360 / this.circleIncrements;

  constructor(
    originX,
    originY,
    width = 100,
    height = 100,
    wobbleSettings = {},
  ) {
    this.width = width;
    this.height = height;
    this.orgin = [originX, originY];
    this.points = [];
    this.isSet = false;
    this.hover = 0;
    const { summary, desc, illustration } = this.generateText();
    this.summary = summary;
    this.desc = desc;
    this.illustration = illustration; // p5.Image or null

    this.wobbleSettings = {
      ...defaultWobble,
      noiseOffset: random(1000),
      ...wobbleSettings,
    };

    for (let i = 0; i < this.circleIncrements; i++) {
      const getX = (i) => {
        return this.orgin[0] + this.width * cos(this.angleDelta * i);
      };

      const getY = (i) => {
        return this.orgin[1] + this.height * sin(this.angleDelta * i);
      };

      this.points.push(new OrganicPoint(this, getX(i), getY(i)));
    }
  }

  generateText() {
    const prob = Math.random();

    if (prob < 0.3) {
      // Empty cell: sometimes an illustration, otherwise left blank.
      const illustration =
        illustrations.length && random() < illustrationChance
          ? random(illustrations)
          : null;
      return { summary: "", desc: "", illustration };
    } else if (prob >= 0.3 && prob <= 0.7) {
      // Environment cells only show their summary in the cell. With no desc
      // they don't get the hover effect or open the modal.
      const summary = environmentGrammar.flatten("#origin#").trim();
      return { summary, desc: "", illustration: null };
    } else {
      const [summary, desc] = placeGrammar
        .flatten("#cell#")
        .split("|")
        .map((part) => part.trim());
      return { summary, desc, illustration: null };
    }
  }

  point(i) {
    const n = this.points.length;
    return this.points[((i % n) + n) % n];
  }

  tangent(i) {
    const next = this.point(i + 1);
    const prev = this.point(i - 1);
    return createVector(next.x - prev.x, next.y - prev.y).normalize();
  }

  draw() {
    beginShape();
    const last = this.points[this.points.length - 1];
    curveVertex(last.x, last.y);
    for (let i = 0; i < this.points.length; i++) {
      curveVertex(this.points[i].x, this.points[i].y);
    }
    curveVertex(this.points[0].x, this.points[0].y);
    curveVertex(this.points[1].x, this.points[1].y);
    endShape();
  }

  // Draws the whole illustration (if any) centred in the cell, clipped to
  // its wobbly outline in case the outline wobbles inward over it.
  drawIllustration() {
    const img = this.illustration;
    if (!img) return;

    const [x, y] = this.orgin;
    // Largest rectangle with the image's proportions that fits inside the
    // cell's base circle: its diagonal equals the circle's diameter.
    const diameter = 2 * min(this.width, this.height) * illustrationScale;
    const diagonal = sqrt(img.width ** 2 + img.height ** 2);
    const w = (img.width / diagonal) * diameter;
    const h = (img.height / diagonal) * diameter;

    push();
    beginClip();
    this.draw();
    endClip();
    imageMode(CENTER);
    image(img, x, y, w, h);
    pop();
  }

  drawDesc() {
    const [x, y] = this.orgin;
    text(
      this.summary,
      x - descBoxSize / 2,
      y - descBoxSize / 2,
      descBoxSize,
      descBoxSize,
    );
  }

  contains(px, py) {
    let inside = false;
    const pts = this.points;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i];
      const b = pts[j];
      if (
        a.y > py !== b.y > py &&
        px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x
      ) {
        inside = !inside;
      }
    }
    return inside;
  }

  update() {
    this.points.forEach((pnt) => pnt.update());
  }

  setInPlace() {
    this.isSet = true;
    this.points.forEach((pnt) => pnt.set());
  }
}

class OrganicBridge {
  constructor(a, b) {
    this.a = a;
    this.b = b;
    this.noiseOffset = random(1000);

    const n = a.circleIncrements;
    const angleToB = atan2(b.orgin[1] - a.orgin[1], b.orgin[0] - a.orgin[0]);
    this.aFacing = round(angleToB / a.angleDelta);
    this.bFacing = this.aFacing + n / 2;
    this.spread = max(1, round(bridgeSpread / a.angleDelta));
  }

  draw() {
    const { a, b, aFacing, bFacing, spread } = this;
    const t = frameCount * defaultWobble.noiseSpeed;
    const tension1 = lerp(...bridgeTension, noise(this.noiseOffset, t));
    const tension2 = lerp(...bridgeTension, noise(this.noiseOffset + 100, t));

    const a1 = a.point(aFacing + spread);
    const b1 = b.point(bFacing + spread);

    beginShape();
    vertex(a1.x, a1.y);
    this.side(a, aFacing + spread, b, bFacing - spread, tension1);
    vertex(b.orgin[0], b.orgin[1]);
    vertex(b1.x, b1.y);
    this.side(b, bFacing + spread, a, aFacing - spread, tension2);
    vertex(a.orgin[0], a.orgin[1]);
    endShape(CLOSE);
  }

  side(from, i, to, j, tension) {
    const p0 = from.point(i);
    const p3 = to.point(j);
    const len = dist(p0.x, p0.y, p3.x, p3.y) * tension;

    const c1 = from.tangent(i).mult(-len).add(p0.x, p0.y);
    const c2 = to.tangent(j).mult(len).add(p3.x, p3.y);

    bezierVertex(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y);
  }
}

class BlockPatch {
  constructor(block) {
    this.block = block;
  }

  draw() {
    beginShape();
    this.block.forEach((shp) => vertex(shp.orgin[0], shp.orgin[1]));
    endShape(CLOSE);
  }
}

const directions = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

function keyPressed() {
  if (!directions[key]) return;

  move(key);

  // Light up the matching compass button so the keys and buttons read as one.
  const button = document.querySelector(`#compass [data-key="${key}"]`);
  button?.classList.add("active");
  setTimeout(() => button?.classList.remove("active"), 150);
}

// Whether the cursor can move in a direction: onto an existing cell, or onto
// a new one if that direction still has growth left.
function canMove(dirKey) {
  const [dx, dy] = directions[dirKey];
  const nextCell = currentCell.copy().add(dx, dy);
  return Boolean(shapeAt(nextCell)) || directionCounts[dirKey] > 0;
}

// Moves one cell in a direction ("ArrowUp" etc.), growing the map if needed.
function move(dirKey) {
  if (!canMove(dirKey)) return;

  const [dx, dy] = directions[dirKey];
  const nextCell = currentCell.copy().add(dx, dy);
  const isNewCell = !shapeAt(nextCell);

  if (!shapes[shapes.length - 1].isSet) {
    shapes[shapes.length - 1].setInPlace();
  }

  currentCell.set(nextCell);

  if (isNewCell) {
    addShapeAt(currentCell);
    directionCounts[dirKey]--;
  }

  updateCompass();
}

// Disables compass buttons for directions you can't move in from here.
function updateCompass() {
  document.querySelectorAll("#compass button").forEach((button) => {
    button.disabled = !canMove(button.dataset.key);
  });
}

function shapeAtScreen(sx, sy) {
  const worldX = sx - (width / 2 - camera.x);
  const worldY = sy - (height / 2 - camera.y);

  return shapes
    .filter((shp) => shp.contains(worldX, worldY))
    .sort(
      (a, b) =>
        dist(worldX, worldY, ...a.orgin) - dist(worldX, worldY, ...b.orgin),
    )[0];
}

function mousePressed(event) {
  if (event?.target !== canvasEl) return;

  const hit = shapeAtScreen(mouseX, mouseY);
  if (hit && hit.desc) {
    openDescriptionModal(hit.desc);
  }
}

function openDescriptionModal(desc) {
  const modal = document.getElementById("modal");
  modal.replaceChildren();

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "modal-close";
  closeButton.textContent = "X";
  closeButton.setAttribute("aria-label", "Close description");
  closeButton.addEventListener("click", closeDescriptionModal);

  const modalContents = document.createElement("p");
  modalContents.textContent = desc;

  modal.append(closeButton, modalContents);

  modal.classList.remove("hidden");
}

function closeDescriptionModal() {
  const body = document.body;

  const modal = document.getElementById("modal");
  modal.innerHTML = "";
  modal.classList.add("hidden");
}

Object.assign(window, { preload, setup, draw, keyPressed, mousePressed });
