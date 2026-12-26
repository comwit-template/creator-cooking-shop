/** 가게 이름과 정보. 화면 제목, 앱 이름, 공유 문구, 하단 정보가 모두 여기서 나온다. 판매를 시작하기 전에 실제 정보로 바꾼다. */
export const shopInfo = {
  name: "Late Supper",
  /** 검색 결과와 공유 미리보기에 나오는 한 문장. */
  description:
    "밤 열 시에 만드는 저녁. 조리 순서를 보며 집에 없는 도구와 재료만 한 번에 담을 수 있습니다.",
  company: "레이트서퍼",
  owner: "홍길동",
  businessNumber: "000-00-00000",
  mailOrderNumber: "0000-지역-0000",
  address: "가게 주소",
  /** 하단에 나온다. 비우면 나오지 않는다. */
  hours: "평일 10:00–18:00",
  phone: "010-0000-0000",
  email: "hello@example.com",
} as const;
