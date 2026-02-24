# 앞으로 모든 배포가 card_ 로만 가게 설정하기

한 번만 아래 순서대로 하면, **Git push 할 때마다 card_ 에만** 배포됩니다.

---

## 1. card 프로젝트에서 GitHub 연결 끊기

1. 브라우저에서 **https://vercel.com** 접속 후 로그인
2. **Projects** → **card** 프로젝트 클릭 (이름이 "card" 인 것, card_ 아님)
3. 위쪽 **Settings** 탭 클릭
4. 왼쪽 메뉴에서 **Git** 클릭
5. **Connected Git Repository** 에서 **Disconnect** 클릭해서 연결 해제

→ 이제 푸시해도 **card** 는 자동 배포되지 않습니다.

---

## 2. card_ 프로젝트에 GitHub 연결하기

1. **Projects** 목록에서 **card_** 프로젝트 클릭
2. **Settings** 탭 → 왼쪽 **Git** 클릭
3. **Connect Git Repository** (또는 **Connect Repository**) 클릭
4. **GitHub** 선택 후 **BarbaraHwang/card** 저장소 선택
5. **Production Branch** 를 **main** 으로 두고 저장

→ 이제 **git push** 하면 **card_** 로만 자동 배포됩니다.

---

## 3. 수동 배포 (선택)

- 로컬에서 바로 **card_** 로만 배포하고 싶을 때: **Vercel_card_배포.bat** 더블클릭
- 이 배치 파일은 항상 **card_** 프로젝트**로만** 배포합니다 (`.vercel` 에 card_ 연결됨)

---

정리: **1번 + 2번** 하면 앞으로 수정 후 `git push` 할 때마다 **card_** 에만 올라갑니다.
