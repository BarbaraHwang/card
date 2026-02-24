# GitHub에 올리기

## 1단계: Git 준비 (한 번만)

**`GitHub에_올리기.bat`** 을 더블클릭해서 실행하세요.

- Git이 없으면: https://git-scm.com 에서 설치 후 다시 실행
- 저장소가 초기화되고, 파일이 추가·커밋됩니다

## 2단계: GitHub에 저장소 만들기

1. **https://github.com/new** 접속 (로그인 필요)
2. **Repository name**에 원하는 이름 입력 (예: `bbung-gostop`)
3. **Public** 선택 후 **Create repository** 클릭

## 3단계: 터미널에서 올리기

**명령 프롬프트(cmd)** 또는 **PowerShell**을 열고:

```bash
cd c:\Users\chick\Downloads\뻥
git remote add origin https://github.com/내GitHub아이디/저장소이름.git
git branch -M main
git push -u origin main
```

- **내GitHub아이디**: 본인 GitHub 사용자명
- **저장소이름**: 2단계에서 만든 저장소 이름

비밀번호를 물어보면 **GitHub Personal Access Token**을 입력합니다.  
(비밀번호 대신 토큰 사용: GitHub → Settings → Developer settings → Personal access tokens)

---

## 이미 원격(origin)이 있을 때

"error: remote origin already exists" 가 나오면, 기존 origin을 지우고 새 주소로 바꾸면 됩니다:

```bash
git remote remove origin
git remote add origin https://github.com/내GitHub아이디/저장소이름.git
git push -u origin main
```

이후 수정 후 올릴 때는:

```bash
cd c:\Users\chick\Downloads\뻥
git add .
git commit -m "수정 내용 요약"
git push
```
