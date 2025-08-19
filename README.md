# Card Battle Battle - React Battle System

## 📋 프로젝트 개요

React로 제작된 픽셀 아트 스타일의 **카드 배틀 시스템 전용 프로젝트**입니다. 
원본 게임에서 전투 화면만을 분리하여 독립적으로 실행할 수 있도록 구성했습니다.

## 🎮 전투 시스템 특징

### 실시간 카드 배틀
- **4가지 원소 카드**: Fire, Water, Nature, None
- **백엔드 연동**: Spring MVC 백엔드와 실시간 통신
- **턴 기반 전투**: 플레이어와 몬스터의 턴제 시스템
- **에너지 관리**: 카드 사용을 위한 에너지 시스템

### 백엔드 통신
- **Spring MVC 연동**: `localhost:8090/testgame` 서버와 통신
- **실시간 전투 상태**: 백엔드에서 전투 로직 처리
- **연결 테스트**: 실시간 백엔드 연결 상태 모니터링

## 🖼️ 이미지 관리 시스템

### 전투 전용 이미지 관리
전투에 필요한 이미지만을 `src/utils/imageManager.js`에서 관리합니다.

#### 이미지 구조
```
src/
├── img/                        # 전투 이미지 폴더
│   ├── forest.png             # 배틀 배경
│   ├── m1.png                 # 기본 플레이어
│   ├── e1.png                 # 적 캐릭터
│   ├── w1.png                 # 전사 캐릭터
│   ├── d1.png                 # 마법사 캐릭터
│   ├── red.png                # Fire 카드 배경
│   ├── blue.png               # Water 카드 배경
│   ├── green.png              # Nature 카드 배경
│   ├── none.png               # None 카드 배경
│   ├── fire.png               # Fire 이펙트
│   ├── water.png              # Water 이펙트
│   ├── glass.png              # Nature 이펙트
│   └── nonee.png              # None 이펙트
└── utils/
    └── imageManager.js        # 전투 이미지 관리
```

## 📁 프로젝트 구조

```
card-battle-battle/
├── public/
├── src/
│   ├── img/                    # 전투 이미지
│   ├── utils/
│   │   └── imageManager.js     # 이미지 관리
│   ├── services/
│   │   └── battleService.js    # 백엔드 통신
│   ├── components/
│   │   └── ConnectionTest.js   # 연결 테스트
│   ├── battlescreen/
│   │   ├── CardBattleGame.js   # 메인 전투 컴포넌트
│   │   └── CardBattleGame.css  # 전투 스타일
│   ├── App.js                  # 앱 메인 (전투 화면만)
│   ├── App.css
│   └── index.js
└── package.json
```

## 🚀 실행 방법

### 프로젝트 생성 및 설치
```bash
# 프로젝트 생성
npx create-react-app card-battle-battle

# 폴더 이동
cd card-battle-battle

# 의존성 설치
npm install
```

### 파일 구성
1. 제공된 파일들을 적절한 위치에 배치
2. `src/img/` 폴더에 이미지 파일들 추가
3. 백엔드 서버 실행 (Spring MVC, port 8090)

### 개발 서버 실행
```bash
npm start
```

### 빌드
```bash
npm run build
```

## 🔧 백엔드 설정

### Spring MVC 서버 요구사항
- **포트**: 8090
- **Context Path**: `/testgame`
- **API 엔드포인트**:
  - `GET /api/test` - 연결 테스트
  - `POST /battle/start?PlayerID={id}` - 전투 시작
  - `POST /battle/battle?PlayerID={id}&SkillID={skill}&targetIndex={target}` - 전투 실행
  - `GET /battle/status?PlayerID={id}` - 전투 상태 조회
  - `POST /battle/end?PlayerID={id}` - 전투 종료

## 🎯 주요 기능

### 실시간 전투 시스템
- **완전 백엔드 의존**: 모든 전투 로직이 백엔드에서 처리
- **실시간 상태 동기화**: 프론트엔드는 UI만 담당
- **턴 관리**: 백엔드에서 플레이어/몬스터 턴 자동 관리

### 카드 시스템
```javascript
// 백엔드 SkillDB와 매칭되는 카드 데이터
const cards = [
  { id: 'SKILL_001', name: '화염구', element: 'fire', cost: 1 },
  { id: 'SKILL_002', name: '물의 구슬', element: 'water', cost: 1 },
  { id: 'SKILL_003', name: '자연의 구슬', element: 'nature', cost: 1 },
  { id: 'SKILL_004', name: '무속성 구슬', element: 'none', cost: 1 }
];
```

### 연결 테스트 시스템
- **실시간 모니터링**: 백엔드 연결 상태 실시간 표시
- **자동 테스트**: 컴포넌트 마운트 시 자동 연결 테스트
- **상세 정보**: 각 API 엔드포인트별 연결 상태 확인

## 🎨 스타일링 특징

### 픽셀 아트 렌더링
```css
image-rendering: pixelated;
image-rendering: -moz-crisp-edges;
image-rendering: crisp-edges;
```

### 전투 애니메이션
- **카드 선택 효과**: 3D 회전 및 스케일 애니메이션
- **스킬 이펙트**: 원소별 고유 이펙트 표시
- **캐릭터 애니메이션**: 플레이어/적 idle 애니메이션

### 반응형 디자인
- 1200px 이하: 태블릿 최적화
- 1920px 이상: 대형 모니터 최적화
- 2560px 이상: 4K 모니터 지원

## 🔍 디버깅 및 테스트

### 연결 테스트 컴포넌트
- 우측 상단에 실시간 연결 상태 표시
- API 테스트, 전투 시스템 테스트 자동 실행
- 상세 모드에서 에러 메시지 확인 가능

### 콘솔 로그
모든 백엔드 통신이 브라우저 콘솔에 상세하게 로깅됩니다:
```javascript
console.log('전투 시작 요청:', playerID);
console.log('전투 실행 응답:', battleResult);
console.log('전투 상태 업데이트:', status);
```

## 🛠️ 커스터마이징

### 캐릭터 추가
1. `src/img/`에 캐릭터 이미지 추가
2. `imageManager.js`의 characters 객체에 등록
3. `App.js`의 selectedCharacter에서 imageKey 설정

### 카드 추가
1. 백엔드 SkillDB에 스킬 추가
2. `CardBattleGame.js`의 cards 배열에 추가
3. 필요시 카드 배경/이펙트 이미지 추가

### 스타일 변경
- `CardBattleGame.css`에서 전투 화면 스타일 수정
- CSS 변수 활용으로 색상 테마 변경 가능

## 📝 주의사항

### 백엔드 의존성
- 백엔드 서버가 실행되지 않으면 전투 시스템이 작동하지 않습니다
- 연결 테스트 컴포넌트로 백엔드 상태를 먼저 확인하세요

### 이미지 파일
- `src/img/` 폴더의 모든 이미지 파일이 필요합니다
- 파일명과 imageManager.js의 import 문이 정확히 일치해야 합니다

### CORS 설정
백엔드 서버에서 CORS 설정이 필요합니다:
```java
@CrossOrigin(origins = "http://localhost:3000")
```

## 🔄 원본 프로젝트와의 차이점

### 제거된 기능
- ❌ StartScreen (시작 화면)
- ❌ StoryScreen (스토리 화면)  
- ❌ MainScreen (메인 화면)
- ❌ RewardScreen (보상 화면)
- ❌ SelectScreen (선택 화면)
- ❌ SituationScreen (상황 화면)

### 유지된 기능
- ✅ CardBattleGame (전투 화면)
- ✅ 백엔드 통신 시스템
- ✅ 이미지 관리 시스템 (전투용)
- ✅ 연결 테스트 컴포넌트
- ✅ 픽셀 아트 스타일링

### 새로 추가된 기능
- 🆕 독립적인 전투 화면 실행
- 🆕 간소화된 프로젝트 구조
- 🆕 전투 전용 이미지 관리
- 🆕 백엔드 연결 상태 모니터링

## 🚀 빠른 시작 가이드

### 1단계: 프로젝트 생성
```bash
npx create-react-app card-battle-battle
cd card-battle-battle
```

### 2단계: 파일 교체
기본 생성된 파일들을 다음과 같이 교체:
- `package.json` → 업데이트된 의존성
- `src/App.js` → 전투 화면 전용 App
- `src/App.css` → 기본 스타일
- `src/index.js` → 기본 React 진입점

### 3단계: 새 파일 추가
```
src/
├── utils/imageManager.js
├── services/battleService.js
├── components/ConnectionTest.js
├── battlescreen/
│   ├── CardBattleGame.js
│   └── CardBattleGame.css
└── img/ (이미지 파일들)
```

### 4단계: 이미지 파일 준비
다음 이미지들을 `src/img/` 폴더에 추가:
- `forest.png` - 배틀 배경
- `m1.png`, `e1.png` - 캐릭터들
- `w1.png`, `d1.png` - 추가 캐릭터들
- `red.png`, `blue.png`, `green.png`, `none.png` - 카드 배경
- `fire.png`, `water.png`, `glass.png`, `nonee.png` - 이펙트

### 5단계: 백엔드 서버 실행
Spring MVC 서버를 `localhost:8090`에서 실행

### 6단계: 프론트엔드 실행
```bash
npm start
```

## 🎯 테스트 시나리오

### 기본 전투 테스트
1. 프로젝트 실행 후 전투 화면 확인
2. 우측 상단 연결 테스트 컴포넌트에서 백엔드 연결 확인
3. 카드 클릭하여 스킬 사용 테스트
4. 턴 종료 버튼으로 턴 진행 테스트

### 백엔드 연동 테스트
1. 백엔드 서버 중지 상태에서 프론트엔드 실행
2. 연결 테스트에서 실패 상태 확인
3. 백엔드 서버 실행 후 "다시 테스트" 버튼 클릭
4. 연결 성공 후 정상 전투 진행 확인

## 🔧 문제 해결

### 자주 발생하는 문제들

#### 1. 이미지 로딩 실패
**증상**: 화면에 이미지가 표시되지 않음
**해결책**: 
- `src/img/` 폴더에 모든 이미지 파일이 있는지 확인
- 파일명이 `imageManager.js`의 import와 정확히 일치하는지 확인

#### 2. 백엔드 연결 실패
**증상**: 연결 테스트에서 ❌ 표시
**해결책**:
- Spring MVC 서버가 `localhost:8090`에서 실행 중인지 확인
- CORS 설정이 올바른지 확인
- 방화벽 설정 확인

#### 3. 카드 클릭이 작동하지 않음
**증상**: 카드를 클릭해도 반응하지 않음
**해결책**:
- 백엔드 연결 상태 확인
- 브라우저 콘솔에서 에러 메시지 확인
- 플레이어 턴인지 확인 (needsPlayerInput 상태)

#### 4. 빌드 에러
**증상**: `npm start` 또는 `npm run build` 실패
**해결책**:
- Node.js 버전 확인 (18+ 권장)
- `node_modules` 삭제 후 `npm install` 재실행
- 의존성 버전 충돌 확인

## 📊 성능 최적화

### 이미지 최적화
- PNG 파일 압축으로 로딩 속도 향상
- 프리로딩으로 부드러운 게임 경험
- 이미지 크기 최적화 (전투용만 포함)

### React 최적화
- `React.memo`로 불필요한 리렌더링 방지
- `useCallback`, `useMemo` 훅 활용
- 전투 관련 컴포넌트만 포함으로 번들 크기 최소화

### 네트워크 최적화
- 백엔드 통신 최소화
- 연결 상태 캐싱
- 에러 처리 및 재시도 로직

## 🔮 향후 확장 가능성

### 독립 실행 기능
- 오프라인 모드 (백엔드 없이 실행)
- 더미 데이터로 전투 시뮬레이션
- AI 상대와의 전투

### 추가 전투 기능
- 더 많은 카드 타입
- 스킬 조합 시스템
- 실시간 멀티플레이어

### 개발 도구
- 전투 로그 뷰어
- 디버그 모드
- 성능 모니터링

---

이 프로젝트는 원본 `card-battle-game`에서 전투 시스템만을 분리한 **경량화된 전용 프로젝트**입니다. 
전투 시스템의 테스트, 개발, 시연에 최적화되어 있습니다.