# 하나루프 탄소 관리 & PCF 인터랙티브 대시보드

본 프로젝트는 제조사, 물류사 등 기업 고객의 탄소 회계 관리를 돕는 **Next.js 기반 온실가스(GHG) 및 제품 탄소 발자국(PCF) 관리 SaaS 플랫폼** 데모 대시보드입니다.  
사용자 친화적인 인터페이스, 컴포넌트의 재사용성, 그리고 데이터 변경에 따른 실시간 전파 흐름을 극대화하여 구현하였습니다.

---

## 🚀 과제 요약 및 구동 방법

### 1. 기술 스택

- **Core**: Next.js 16.2.6 (Turbopack), React 19.0
- **Styling**: Tailwind CSS v4, Lucide-react Icons
- **State & Data**: React Hooks (State, Memo, Effect) + LocalStorage Simulated API (`db.ts`)

### 2. 구동 및 빌드 명령어

로컬에 본 리포지토리를 클론한 후 아래 명령어로 개발 서버 및 빌드 테스트를 수행하실 수 있습니다.

```bash
# 의존성 패키지 설치
npm install

# 로컬 개발 서버 구동 (localhost:3000)
npm run dev

# 프로덕션 빌드 및 최적화 검증
npm run build
```

---

## 🧑‍💻 개발 소요 시간

- **총 소요 시간**: 약 **8시간** (2일 기준)

---

## 🤖 AI 활용 방식 및 프롬프트 결정 사유

본 과제는 효율성과 품질을 극대화하기 위해 AI 도구(Antigravity)를 페어 프로그래머로 적극 활용했습니다.

1. **AI 활용 영역**:
   - **Tailwind CSS v4 스타일링 보조**: 라이트 테마 전환 시 눈이 피로하지 않으면서도 신뢰감을 주는 HSL 그린 계열 컬러 매칭 클래스 추천.
2. **대표적인 AI 프롬프트 예시**:
   - 링크되어 있는 두개의 자료를 pdf로 변형하여 aistudio, claude에 제공하여 기본적인 페이지에 대해 도움을 받았으며, 그렇게 생성된 파일을 안티그래비티의 에이전트로 수정하였습니다.
3. **AI 활용 결정 사유**:
   - nextjs를 사용해 본 적이 없어서 주어진 시간 내에 완성에 대한 확신이 없었습니다. 하지만 요구사항을 충족시키기 위해서 열심히 했습니다.

---

## 🌍 탄소 도메인 이해 (GHG Scope & PCF 반영)

본 대시보드는 글로벌 탄소 회계 기준(GHG Protocol)과 제품 탄소 발자국(PCF) 표준을 코드와 화면에 직관적으로 투영했습니다.

### 1. GHG Protocol Scope의 반영

- **전기 (Scope 2 / 간접 배출)**: 한국전력 전력 배출계수를 활용해 전기 사용량(kWh)을 이산화탄소 톤수(tCO₂e)로 환산.
- **원소재 (Scope 3 / 기타 간접 배출)**: 원료 제조 시 유발되는 플라스틱 1, 플라스틱 2 투입량(kg) 기준 산정.
- **운송 (Scope 3 / Downstream 물류)**: 화물트럭의 운송량 및 거리 단위인 톤킬로미터(ton-km)를 배출계수에 매핑.

### 2. PCF(Product Carbon Footprint) 산정 공식 코드화

각 레시피 카드 렌더링 시, 현재 실시간 배출계수를 찾아 동적으로 매핑 계산합니다.
$$\text{PCF} = \sum (\text{원소재 사용량} \times \text{원소재 계수}) + \sum (\text{전력 사용량} \times \text{전력 계수}) + \sum (\text{운송량} \times \text{운송 계수})$$
계산 로직은 [RecipeTab.tsx](../../components/dashboard/RecipeTab.tsx) 내에 무결하게 빌트인되어 있어, 배출계수가 바뀔 때마다 제품 1개당 탄소 발자국이 실시간으로 동적 갱신됩니다.

---

## 🏛️ 시스템 아키텍처 및 데이터 흐름

```mermaid
graph TD
    Page[app/page.tsx - 최상위 클라이언트 상태 관리]
    Page --> |Simulated API Fetch| DB[(LocalStorage DB)]
    Page --> Nav[Navbar - 데모 리셋 제어]
    Page --> Overview[OverviewTab - 실시간 GHG 시각화]
    Page --> Activity[ActivityTab - 활동기록 CRUD & 대량 임포트]
    Page --> Factor[FactorTab - 배출계수 개정 및 버전이력]
    Page --> Recipe[RecipeTab - PCF 실시간 계산 시뮬레이터]
    Page --> Post[PostTab - ESG 리포트 아카이브]
```

### 1. State Boundaries & Data Flow

- **글로벌 싱글 소스 오브 트루스 (Single Source of Truth)**: `app/page.tsx`가 최상위 컴포넌트로서 LocalStorage Simulated DB로부터 모든 상태 데이터를 병렬 로드하고 관리합니다.
- **단방향 데이터 전달 (Props Down)**: 하위 5개 탭 컴포넌트는 무상태(Stateless) 또는 폼 입력을 위한 로컬 상태만을 가지며, 전달받은 데이터 리스트를 순수하게 렌더링합니다.
- **이벤트 업 (Event Up / Mutations)**: 하위 탭에서 일어나는 모든 쓰기/수정/삭제 이벤트는 최상위 핸들러로 전달되어 비동기 API 통신을 수행한 후, 최상위 상태를 갱신함으로써 전체 탭에 일관된 실시간 변화를 전파합니다.

### 2. 렌더링 효율성 (Rendering Efficiency)

- **`useMemo` 기반 파생 상태 계산**: 전체 활동 리스트(`activities`)와 배출계수(`factors`)를 소스로 가공하여 월별 추이, 기여도 비중을 산출할 때 `useMemo` 디펜던시 어레이를 설정하여 불필요한 재계산을 원천 억제했습니다.
- **Tab Isolating**: 액티브 탭 상태(`activeTab`)를 분리하여 현재 보이지 않는 영역의 컴포넌트는 트리에서 언마운트함으로써 브라우저 렌더링 파이프라인 부담을 대폭 감소시켰습니다.

---

## 🎨 디자인 결정 사유 (Eco Mint Light Layout)

1. **에코 민트 라이트 테마**:
   - 딱딱하고 어두운 다크 테마에서 탈피하여, ESG 플랫폼 본연의 친환경적 아이덴티티를 심어줄 수 있도록 **맑고 청초한 라이트 에메랄드 그린**을 베이스 테마로 선정하였습니다.
   - 눈의 피로를 유도하는 원색 대신 소프트 민트 오버레이(`bg-emerald-50/50`)와 글래스모피즘 보더 테크닉을 활용해 모던하고 깨끗한 레이아웃을 형성했습니다.
2. **색상 대비 및 가독성 (Contrast)**:
   - 텍스트 컬러에 단순 검은색 대신 은은하고 깊은 포레스트 차콜 그린(`text-emerald-950`)을 매칭하여 훌륭한 시각적 계층 구조(Hierarchy)와 대비도를 완성했습니다.
3. **직관적인 모션**:
   - 탭이 활성화되거나 모달 창이 부드럽게 표출될 때 `animate-fadeIn`, `animate-scaleUp` 마이크로 애니메이션 효과를 부여하여 화면 전환에 부드러운 유기적 리듬감을 더했습니다.
