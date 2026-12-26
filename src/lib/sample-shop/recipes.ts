/**
 * 견본 레시피. 단계 사진은 `public/sample/r-<레시피>-<단계>.webp`, 완성한 접시는 `r-<레시피>.webp` 다.
 * `goods` 에는 `items.ts` 의 상품 id 를 적는다. 마지막 단계는 완성 사진을 쓴다.
 */
type SampleStep = {
  /** 영상에서 이 단계가 시작하는 초. */
  at: number;
  title: string;
  text: string;
  goods: string[];
};
export type SampleRecipe = {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  servings: number;
  /** 유튜브 주소나 mp4 주소. 비우면 단계 사진을 이어서 보여 준다. */
  video?: string;
  steps: SampleStep[];
  groceries: [name: string, amount: string][];
};

export const recipes: SampleRecipe[] = [
  {
    id: "tomato-eggs",
    title: "토마토 달걀 냄비",
    summary: "홀 토마토 한 병을 졸인 소스에 달걀 네 개를 익혀요.",
    minutes: 25,
    servings: 2,
    steps: [
      {
        at: 12,
        title: "양파와 마늘을 얇게",
        text: "양파 반 개는 결대로 얇게 썰고 마늘 3쪽은 편으로 썰어요.",
        goods: ["cutting-board", "kitchen-knife"],
      },
      {
        at: 58,
        title: "오일에 천천히 볶기",
        text: "냄비에 올리브 오일을 넉넉히 두르고 양파와 마늘을 약한 불에서 볶아요. 양파가 투명해질 때까지 저어요.",
        goods: ["shallow-pot", "olive-oil", "wood-spoon"],
      },
      {
        at: 145,
        title: "토마토를 붓고 으깨기",
        text: "홀 토마토 한 병을 붓고 스푼으로 으깨요. 소금 두 꼬집을 넣고 10분쯤 졸여요.",
        goods: ["tomato-jar", "sea-salt", "wood-spoon"],
      },
      {
        at: 262,
        title: "자리를 내고 달걀 넣기",
        text: "소스를 옆으로 밀어 자리를 만들고 달걀을 하나씩 깨 넣어요.",
        goods: ["shallow-pot"],
      },
      {
        at: 338,
        title: "후추와 오일로 마무리하기",
        text: "흰자가 익으면 불을 끄고 후추를 뿌리고 오일을 둘러요. 빵과 함께 먹어요.",
        goods: ["black-pepper", "olive-oil"],
      },
    ],
    groceries: [
      ["달걀", "4개"],
      ["양파", "반 개"],
      ["마늘", "3쪽"],
      ["바질", "조금"],
      ["빵", "2조각"],
    ],
  },
  {
    id: "lemon-chicken",
    title: "레몬 팬 치킨",
    summary: "닭다리를 껍질부터 굽고 팬에 고인 기름과 레몬즙을 끼얹어요.",
    minutes: 40,
    servings: 2,
    steps: [
      {
        at: 10,
        title: "닭다리에 밑간하기",
        text: "물기를 닦은 닭다리에 소금을 고르게 뿌리고 10분 둬요.",
        goods: ["sea-salt", "cutting-board"],
      },
      {
        at: 74,
        title: "껍질부터 굽기",
        text: "달군 팬에 껍질을 아래로 놓고 건드리지 않아요. 소리가 잦아들면 거의 됐어요.",
        goods: ["iron-pan", "olive-oil"],
      },
      {
        at: 196,
        title: "뒤집고 레몬 넣기",
        text: "껍질이 저절로 떨어지면 뒤집고, 레몬을 자른 면이 바닥에 닿게 놓아요.",
        goods: ["turner", "iron-pan"],
      },
      {
        at: 271,
        title: "팬을 기울여 끼얹기",
        text: "팬에 고인 기름과 레몬즙을 떠서 닭 위에 여러 번 끼얹어요.",
        goods: ["wood-spoon"],
      },
      {
        at: 352,
        title: "불을 끄고 5분 두기",
        text: "불을 끄고 5분 뒤 후추를 부수어 올려요.",
        goods: ["black-pepper", "iron-pan"],
      },
    ],
    groceries: [
      ["닭다리", "4개"],
      ["레몬", "1개"],
      ["통마늘", "6쪽"],
      ["타임", "2줄기"],
    ],
  },
  {
    id: "lotus-pot-rice",
    title: "연근 솥밥",
    summary: "불린 쌀 위에 연근을 얇게 썰어 올리고 밥을 지어요.",
    minutes: 45,
    servings: 3,
    steps: [
      {
        at: 8,
        title: "쌀을 씻어 불리기",
        text: "쌀 2컵을 물이 맑아질 때까지 세 번 씻고 20분간 불려요.",
        goods: ["linen-apron"],
      },
      {
        at: 66,
        title: "연근을 얇고 둥글게",
        text: "껍질을 벗긴 연근을 3mm 두께로 썰어요.",
        goods: ["kitchen-knife", "cutting-board"],
      },
      {
        at: 134,
        title: "쌀 위에 겹쳐 놓기",
        text: "불린 쌀을 솥에 담고 물을 같은 양으로 부어요. 연근을 돌려 가며 올려요.",
        goods: ["rice-pot", "sea-salt"],
      },
      {
        at: 215,
        title: "끓이고 뜸 들이기",
        text: "김이 오르면 약한 불로 12분 더 익히고 불을 끈 뒤 10분간 뜸을 들여요.",
        goods: ["rice-pot"],
      },
      {
        at: 304,
        title: "섞어서 덜기",
        text: "바닥까지 섞어 볼에 덜고 오일을 조금 둘러요.",
        goods: ["small-bowl", "wood-spoon", "olive-oil"],
      },
    ],
    groceries: [
      ["쌀", "2컵"],
      ["연근", "1마디"],
      ["쪽파", "3줄기"],
    ],
  },
  {
    id: "butter-mushroom-noodles",
    title: "버섯 간장버터 국수",
    summary: "느타리버섯을 구운 팬에 간장과 버터를 넣고 우동 면을 버무려요.",
    minutes: 15,
    servings: 1,
    steps: [
      {
        at: 9,
        title: "버섯은 손으로",
        text: "느타리버섯 한 줌을 결대로 찢어요.",
        goods: ["cutting-board"],
      },
      {
        at: 48,
        title: "마른 팬에 굽기",
        text: "기름 없이 센 불에 올리고 뒤집개로 눌러 물기를 날려요.",
        goods: ["iron-pan", "turner"],
      },
      {
        at: 112,
        title: "버터와 간장",
        text: "불을 줄이고 버터 20g을 녹인 뒤 간장 한 숟갈을 팬 가장자리로 둘러요.",
        goods: ["iron-pan"],
      },
      {
        at: 167,
        title: "면을 넣어 버무리기",
        text: "삶은 면과 면수 두 숟갈을 넣고 윤기가 날 때까지 섞어요.",
        goods: ["iron-pan", "sea-salt"],
      },
      {
        at: 221,
        title: "넓은 접시에 돌려 담기",
        text: "면을 돌려 담고 버섯을 올려요. 후추는 넉넉히 부숴요.",
        goods: ["deep-plate", "black-pepper"],
      },
    ],
    groceries: [
      ["우동 면", "1인분"],
      ["느타리버섯", "한 줌"],
      ["버터", "20g"],
      ["간장", "1숟갈"],
      ["쪽파", "조금"],
    ],
  },
  {
    id: "butter-clams",
    title: "바지락 버터찜",
    summary: "마늘 향을 낸 오일에 바지락을 쪄서 버터와 쪽파를 더해요.",
    minutes: 15,
    servings: 2,
    steps: [
      {
        at: 7,
        title: "바지락 헹구기",
        text: "해감한 바지락을 비벼 씻고 깨진 것은 골라내요.",
        goods: ["linen-apron"],
      },
      {
        at: 41,
        title: "마늘 향 내기",
        text: "차가운 냄비에 오일과 마늘을 함께 넣고 약한 불에 올려요.",
        goods: ["shallow-pot", "olive-oil"],
      },
      {
        at: 96,
        title: "뚜껑 덮고 4분 찌기",
        text: "바지락을 넣고 뚜껑을 덮어요. 국물은 저절로 생겨요.",
        goods: ["shallow-pot"],
      },
      {
        at: 158,
        title: "버터 한 조각",
        text: "입을 벌리면 불을 끄고 버터와 쪽파를 넣어 흔들어요.",
        goods: ["wood-spoon"],
      },
      {
        at: 204,
        title: "볼에 덜어 국물까지",
        text: "볼에 덜고 후추를 뿌려요. 남은 국물에는 면을 말아도 좋아요.",
        goods: ["small-bowl", "black-pepper"],
      },
    ],
    groceries: [
      ["바지락", "500g"],
      ["마늘", "4쪽"],
      ["버터", "25g"],
      ["쪽파", "3줄기"],
    ],
  },
  {
    id: "leek-oil-tofu",
    title: "파기름 두부",
    summary: "노릇하게 구운 두부에 파기름과 간장을 끓여 끼얹어요.",
    minutes: 20,
    servings: 2,
    steps: [
      {
        at: 11,
        title: "두껍게 썰고 물기 빼기",
        text: "두부를 2cm로 썰어 키친타월에 10분 올려 둬요.",
        goods: ["kitchen-knife", "cutting-board"],
      },
      {
        at: 63,
        title: "한 면씩 노릇하게",
        text: "오일을 두른 팬에 올리고 한 면에 4분씩 구워요.",
        goods: ["iron-pan", "olive-oil", "turner"],
      },
      {
        at: 148,
        title: "같은 팬에 파기름",
        text: "두부를 덜어 낸 팬에 파를 넣고 가장자리가 갈색이 될 때까지 볶아요.",
        goods: ["iron-pan", "wood-spoon"],
      },
      {
        at: 209,
        title: "뜨거울 때 끼얹기",
        text: "간장을 넣어 한 번 끓이고 두부 위에 바로 끼얹어요.",
        goods: ["deep-plate", "wood-spoon"],
      },
      {
        at: 255,
        title: "소금은 먹으면서",
        text: "싱거우면 굵은 소금을 조금만 집어 올려요.",
        goods: ["deep-plate", "sea-salt"],
      },
    ],
    groceries: [
      ["두부", "1모"],
      ["쪽파", "한 줌"],
      ["간장", "2숟갈"],
    ],
  },
];
