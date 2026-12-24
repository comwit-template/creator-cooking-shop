/**
 * 견본 상점의 상품과 홈. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 레시피는 `recipes.ts` 에 있다. 사진은 `public/sample/` 에 두고 확장자까지 적는다.
 * 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  images: string[];
  /** 협찬·제휴 표시. 상품 이름 옆에 나온다. */
  sponsor?: string;
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
};

/** 상품 사진은 1:1 이다. 나머지 사진의 크기만 여기 적는다. */
const sizes: Record<string, [width: number, height: number]> = {
  "table.webp": [1672, 941],
  "table-phone.webp": [1080, 1350],
  "cook.webp": [780, 975],
  "camera.webp": [780, 975],
};
export function pictureSize(file: string): [width: number, height: number] {
  if (sizes[file]) return sizes[file];
  if (file.startsWith("use-")) return [650, 812];
  if (/^r-.+-\d\.webp$/.test(file)) return [650, 1156];
  if (file.startsWith("r-")) return [900, 1600];
  return [880, 880];
}
/** 목록에서 쓰는 작은 사진(`-s.webp`)이 있는 파일. */
export const hasThumb = (file: string) => pictureSize(file)[0] >= 880;

/** 파는 사람만 아는 정보. 견본에는 지어 적지 않는다. */
const TO_FILL = "판매자가 적을 자리예요";
const tool = (material: string, ...more: [string, string][]) =>
  [
    ["소재", material],
    ...more,
    ["제조국", TO_FILL],
    ["세척과 보관", TO_FILL],
  ] satisfies [string, string][];
const food = (amount: string) =>
  [
    ["내용량", amount],
    ["원산지", TO_FILL],
    ["원재료와 알레르기 표시", TO_FILL],
    ["소비기한과 보관", TO_FILL],
    ["제조원", TO_FILL],
  ] satisfies [string, string][];

export const categories = [
  { id: "cookware", name: "냄비와 팬", image: "shallow-pot.webp" },
  { id: "tools", name: "칼과 도구", image: "kitchen-knife.webp" },
  { id: "table", name: "식탁", image: "deep-plate.webp" },
  { id: "pantry", name: "재료", image: "olive-oil.webp" },
];

export const items: SampleItem[] = [
  {
    id: "shallow-pot",
    name: "낮은 무쇠 냄비",
    category: "cookware",
    price: 128000,
    description: "볶다가 그대로 졸이고, 냄비째 식탁에 올려요.",
    images: ["shallow-pot.webp"],
    scenes: [
      {
        image: "use-shallow-pot.webp",
        title: "낮아서 자주 꺼내요",
        text: "벽이 낮아 스푼이 편하게 돌고, 졸아드는 것이 잘 보여요.",
      },
    ],
    facts: tool("무쇠, 검은 에나멜"),
    table: {
      title: "크기",
      columns: ["", "지름", "높이"],
      rows: [["냄비", "24cm", "10cm"]],
    },
  },
  {
    id: "kitchen-knife",
    name: "부엌칼 17",
    category: "tools",
    price: 89000,
    description: "양파부터 닭고기까지 한 자루로 끝내는 크기예요.",
    images: ["kitchen-knife.webp"],
    scenes: [
      {
        image: "use-kitchen-knife.webp",
        title: "얇게, 천천히",
        text: "날이 넓어 썬 것을 그대로 떠서 냄비로 옮겨요.",
      },
    ],
    facts: tool("스테인리스 강, 월넛 손잡이", ["날 길이", "17cm"]),
  },
  {
    id: "olive-oil",
    name: "올리브 오일 500ml",
    category: "pantry",
    price: 29000,
    sponsor: "광고 · 제품을 받았어요",
    description: "마늘을 볶을 때도, 다 끓인 냄비 위에도 둘러요.",
    images: ["olive-oil.webp"],
    scenes: [
      {
        image: "use-olive-oil.webp",
        title: "처음과 마지막에",
        text: "불에 올릴 때 한 번, 식탁에 놓기 전에 한 번 둘러요.",
      },
    ],
    facts: food("500ml"),
  },
  {
    id: "iron-pan",
    name: "무쇠 팬 22",
    category: "cookware",
    price: 62000,
    description: "두부 한 모, 닭다리 네 개가 딱 들어가요.",
    images: ["iron-pan.webp"],
    scenes: [
      {
        image: "use-iron-pan.webp",
        title: "달군 뒤에 올려요",
        text: "충분히 달구면 껍질이 스스로 떨어질 때까지 기다리기 쉬워요.",
      },
    ],
    facts: tool("길들인 무쇠"),
    table: {
      title: "크기",
      columns: ["", "지름", "높이"],
      rows: [["팬", "22cm", "4.5cm"]],
    },
  },
  {
    id: "cutting-board",
    name: "월넛 도마",
    category: "tools",
    price: 74000,
    description: "재료를 썰고, 닦아서 빵을 올려 내요.",
    images: ["cutting-board.webp"],
    scenes: [
      {
        image: "use-cutting-board.webp",
        title: "한 판에 다 놓고",
        text: "썬 것을 한쪽으로 밀어 두고 다음 재료를 바로 썰어요.",
      },
    ],
    facts: tool("월넛 통나무", ["크기", "36 × 22 × 2.5cm"]),
  },
  {
    id: "deep-plate",
    name: "넓은 접시 24",
    category: "table",
    price: 38000,
    description: "국물이 조금 있는 요리를 담기 좋게 가장자리를 올렸어요.",
    images: ["deep-plate.webp"],
    scenes: [
      {
        image: "use-deep-plate.webp",
        title: "소스까지 담겨요",
        text: "면도 두부도 소스와 함께 한 접시에 담아요.",
      },
    ],
    facts: tool("석기, 무광 유약", ["크기", "지름 24cm, 높이 4cm"]),
  },
  {
    id: "rice-pot",
    name: "솥밥 냄비",
    category: "cookware",
    price: 98000,
    description: "뚜껑을 여는 순간이 저녁의 시작이에요.",
    images: ["rice-pot.webp"],
    scenes: [
      {
        image: "use-rice-pot.webp",
        title: "불을 끄고 십 분",
        text: "두꺼운 벽이 열을 붙잡아 밥이 고르게 뜸 들어요.",
      },
    ],
    facts: tool("내열 도기", ["크기", "지름 20cm"]),
  },
  {
    id: "wood-spoon",
    name: "벚나무 스푼",
    category: "tools",
    price: 18000,
    description: "끝이 비스듬해 냄비 바닥을 고르게 긁어요.",
    images: ["wood-spoon.webp"],
    scenes: [
      {
        image: "use-wood-spoon.webp",
        title: "바닥까지 닿게",
        text: "눌어붙은 맛까지 긁어 소스에 녹여요.",
      },
    ],
    facts: tool("벚나무, 식물성 오일", ["길이", "31cm"]),
  },
  {
    id: "tomato-jar",
    name: "홀 토마토 병",
    category: "pantry",
    price: 9800,
    description: "껍질을 벗긴 토마토를 병째 부어 졸여요.",
    images: ["tomato-jar.webp"],
    scenes: [
      {
        image: "use-tomato-jar.webp",
        title: "한 병이 두 사람 저녁",
        text: "스푼으로 으깨며 졸이면 소스가 돼요.",
      },
    ],
    facts: food("550g"),
  },
  {
    id: "turner",
    name: "얇은 뒤집개",
    category: "tools",
    price: 32000,
    description: "얇고 잘 휘어서 두부 밑으로 쑥 들어가요.",
    images: ["turner.webp"],
    scenes: [
      {
        image: "use-turner.webp",
        title: "부서지지 않게",
        text: "비스듬한 끝을 바닥에 붙이고 한 번에 넣어요.",
      },
    ],
    facts: tool("스테인리스, 월넛 손잡이", ["길이", "29cm"]),
  },
  {
    id: "small-bowl",
    name: "굽 있는 볼 12",
    category: "table",
    price: 24000,
    description: "밥, 국물, 작은 반찬을 두루 담아요.",
    images: ["small-bowl.webp"],
    scenes: [
      {
        image: "use-small-bowl.webp",
        title: "덜어 먹는 그릇",
        text: "굽이 있어 뜨거운 것을 담아도 들기 편해요.",
      },
    ],
    facts: tool("석기, 무광 유약", ["크기", "지름 12cm, 높이 6.5cm"]),
  },
  {
    id: "linen-apron",
    name: "리넨 앞치마",
    category: "table",
    price: 68000,
    description: "두껍게 짜서 몇 번 빨면 몸에 맞게 늘어져요.",
    images: ["linen-apron.webp", "linen-apron-ink.webp"],
    options: [{ name: "색상", values: ["올리브", "먹색"] }],
    swatches: [
      { value: "올리브", color: "#565a3c", image: "linen-apron.webp" },
      { value: "먹색", color: "#35332f", image: "linen-apron-ink.webp" },
    ],
    scenes: [
      {
        image: "use-linen-apron.webp",
        title: "허리에서 한 번 묶고",
        text: "끈이 길어 앞으로 돌려 묶어도 남아요.",
      },
    ],
    facts: tool("리넨 100%", ["크기", "가로 72cm, 세로 86cm"]),
  },
  {
    id: "sea-salt",
    name: "굵은 소금",
    category: "pantry",
    price: 8500,
    description: "손끝으로 집어 뿌리기 좋은 굵기예요.",
    images: ["sea-salt.webp"],
    scenes: [
      {
        image: "use-sea-salt.webp",
        title: "높은 데서 뿌려요",
        text: "멀리서 뿌릴수록 한곳에 뭉치지 않아요.",
      },
    ],
    facts: food("180g"),
  },
  {
    id: "black-pepper",
    name: "통후추",
    category: "pantry",
    price: 9000,
    description: "먹기 직전에 거칠게 부수어 올려요.",
    images: ["black-pepper.webp"],
    scenes: [
      {
        image: "use-black-pepper.webp",
        title: "마지막 한 번",
        text: "굵게 부순 후추는 불을 끈 뒤에 뿌려요.",
      },
    ],
    facts: food("70g"),
  },
];

/** 홈 가운데에 화면 가득 놓는 식탁 사진. */
export const banners: {
  image: string;
  mobileImage?: string;
  color: string;
  title: string;
  text: string;
  href: string;
}[] = [
  {
    image: "table.webp",
    mobileImage: "table-phone.webp",
    color: "#1d2015",
    title: "늦게 앉아도 저녁은 저녁",
    text: "불 하나 켜고 만드는 레시피",
    href: "/recipes",
  },
];

export const about = {
  title: "퇴근하고 만드는 저녁을 찍어요",
  text: "밤 열 시에 부엌 불을 하나만 켜고 한 그릇을 만듭니다. 영상에 나온 냄비와 칼, 소금까지 제가 쓰는 것을 여기에서 같이 팔아요. 이미 집에 있는 것은 빼고 담으세요.",
  images: ["cook.webp", "camera.webp"],
  links: [
    { label: "유튜브", url: "https://www.youtube.com/" },
    { label: "인스타그램", url: "https://www.instagram.com/" },
  ],
};

export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "처음이라면 이 네 가지",
    items: ["iron-pan", "kitchen-knife", "wood-spoon", "sea-salt"],
  },
];

export const detailNotice =
  "견본 상품이에요. 사진은 AI로 만들었고 가격, 크기, 재고는 예시예요. 실제 상품으로 바꿔 주세요.";
