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
const TO_FILL = "정보 미등록";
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
    description: "재료를 볶고 소스를 졸인 뒤 냄비째 식탁에 올릴 수 있어요.",
    images: ["shallow-pot.webp"],
    scenes: [
      {
        image: "use-shallow-pot.webp",
        title: "지름 24cm의 낮은 냄비",
        text: "옆면이 낮아 스푼으로 저으면서 소스가 얼마나 졸았는지 보기 편해요.",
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
    description: "양파를 썰거나 닭고기를 손질할 때 두루 쓰기 좋은 크기예요.",
    images: ["kitchen-knife.webp"],
    scenes: [
      {
        image: "use-kitchen-knife.webp",
        title: "날 길이 17cm",
        text: "칼날 옆면이 넓어 잘게 썬 채소를 한 번에 옮기기 편해요.",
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
    description: "마늘을 볶거나 완성한 토마토 소스에 둘러요.",
    images: ["olive-oil.webp"],
    scenes: [
      {
        image: "use-olive-oil.webp",
        title: "토마토 달걀 냄비에",
        text: "양파와 마늘을 볶을 때 넉넉히 두르고 불을 끈 뒤 한 번 더 둘러요.",
      },
    ],
    facts: food("500ml"),
  },
  {
    id: "iron-pan",
    name: "무쇠 팬 22",
    category: "cookware",
    price: 62000,
    description: "두부 한 모나 닭다리 네 개를 굽기 좋은 지름 22cm 팬이에요.",
    images: ["iron-pan.webp"],
    scenes: [
      {
        image: "use-iron-pan.webp",
        title: "달군 뒤에 올려요",
        text: "닭다리는 껍질 쪽부터 굽고 팬에서 쉽게 떨어질 때 뒤집어요.",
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
    description: "가로 36cm, 세로 22cm로 채소를 손질하거나 빵을 썰기 좋아요.",
    images: ["cutting-board.webp"],
    scenes: [
      {
        image: "use-cutting-board.webp",
        title: "여러 재료를 썰 때",
        text: "다진 마늘을 한쪽에 두고 남은 자리에서 양파를 썰어요.",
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
    description:
      "쌀 두 컵에 연근을 얹어 3인분의 솥밥을 짓는 내열 도기 냄비예요.",
    images: ["rice-pot.webp"],
    scenes: [
      {
        image: "use-rice-pot.webp",
        title: "연근 솥밥은 뜸을 10분",
        text: "김이 오르면 약한 불로 12분 더 익히고 불을 끈 뒤 10분간 뜸을 들여요.",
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
        text: "팬 바닥에 눌어붙은 재료를 긁어 소스와 섞어요.",
      },
    ],
    facts: tool("벚나무, 식물성 오일", ["길이", "31cm"]),
  },
  {
    id: "tomato-jar",
    name: "홀 토마토 병",
    category: "pantry",
    price: 9800,
    description: "껍질을 벗긴 토마토 550g을 한 병에 담았어요.",
    images: ["tomato-jar.webp"],
    scenes: [
      {
        image: "use-tomato-jar.webp",
        title: "토마토 달걀 냄비 2인분",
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
    description: "두툼한 리넨 100% 앞치마로 올리브와 먹색 두 가지가 있어요.",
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
        title: "닭다리에 밑간할 때",
        text: "소금이 한곳에 몰리지 않게 조금 높은 곳에서 고루 뿌려요.",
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
    text: "15분 만에 만드는 국수부터 연근 솥밥까지",
    href: "/recipes",
  },
];

export const about = {
  title: "퇴근하고 만드는 저녁",
  text: "밤 열 시, 팬 하나로 볶는 국수나 냄비째 내는 토마토 달걀 요리를 소개합니다. 집에 있는 도구와 재료는 선택을 해제하면 다른 레시피에서도 한 번에 담을 때 제외합니다.",
  images: ["camera.webp"],
  links: [],
};

export const sections: { title: string; image?: string; items: string[] }[] = [
  {
    title: "팬 요리에 쓰는 도구와 소금",
    items: ["iron-pan", "kitchen-knife", "wood-spoon", "sea-salt"],
  },
];

export const detailNotice = "";
