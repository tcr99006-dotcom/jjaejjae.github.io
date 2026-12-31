/**
 * SHIN JAEHO · Podcast Portfolio Data Layer
 * - 경력 로드맵, 프로젝트 히스토리, 에피소드 상세 콘텐츠, 멀티캠 메타 정보 관리
 * - 신규 프로젝트나 산출물 이미지 경로 추가 시 이 파일만 수정하면 화면에 자동 반영됩니다.
 */

window.PORTFOLIO_DATA = {
  // 멀티캠 스위처 상단 상태 라벨
  CAM_META: {
    home: { label: 'CAM 01 · STUDIO LIVE', dotClass: 'bg-emerald-400' },
    about: { label: 'CAM 02 · HOST DESK', dotClass: 'bg-sky-400' },
    episodes: { label: 'CAM 03 · EPISODE ARCHIVE', dotClass: 'bg-pink-400' },
    contact: { label: 'CAM 04 · ON-AIR LINE', dotClass: 'bg-amber-400' }
  },

  // 주요 프로젝트 에피소드 (11)
  EPISODES: [
    {
      ep: 'EP.11',
      title: "마이데이터 주식 커뮤니티 'X815' 데이터·UI 공통 가이드",
      company: '(주)핀테크',
      role: '사업기획팀 과장(PO)',
      period: '2026.04 – 2026.09',
      duration: '18개월',
      domain: '금융 / 마이데이터',
      meta: {
        field: '금융',
        type: '신규 구축 · WEB/APP',
        myRole: 'PO · UX/UI 기획',
        tool: 'Figma'
      },
      tags: ['금융', '신규 구축 · WEB/APP', 'PO · UX/UI 기획', 'Figma'],
      overview: {
        team: '총 11명 (PM 1, PMO 1, 기획 3, 디자인 2, 프론트엔드 2, 백엔드 2)',
        contribution: '서비스 구조 설계 70% / 프론트 화면 설계 70%',
        tools: 'Figma, Excel'
      },
      summary:
        '마이데이터 기반 주식 커뮤니티 ‘X815’ 구축에서 화면목록·데이터 정의서 양식을 만들어 배포하고, UI 공통 가이드와 6개 핵심 메뉴(메인·알림·검색·전체메뉴·포트폴리오·도와주세요) 화면설계 및 커뮤니티 활동점수 산출 정책을 담당했습니다.',
      policyPoints: [
        '공통 가이드와 함께 메인, 알림, 검색, 전체메뉴, 포트폴리오, 도와주세요 등 6개 주요 메뉴 화면설계 진행',
        '커뮤니티 활동점수 산출 정책 수립 (반복·특수문자 어뷰징 제외 기준 등 포함)',
        '화면목록 및 데이터 정의서 표준 양식 작성'
      ],
      collabPoints: [
        '화면목록·데이터 정의서 양식을 직접 작성해 팀 내 배포함으로써 파트 간 산출물 기준 통일',
        'Gemini를 활용해 와이어프레임 초안을 빠르게 작성하며 초기 화면설계 속도 개선'
      ],
      deliverables: [
        {
          title: '핵심 지표 데이터 정의서',
          caption: '한국수출입은행 환율 API 출처, 기간별 시간평잔 수익률 가중치 산식, 제약조건(>=0) 및 활동지수 어뷰징 제외 기준 명세표',
          accent: '#38bdf8',
          imageData: './Episodes/x815/1. 데이터 정의서.png'
        },
        {
          title: '프론트 화면설계서 · 홈 피드',
          caption: '수익률 상위 10% 포트폴리오·나와 비슷한 투자자·커뮤니티/투자일지 HOT 및 버전별 변경이력까지 포함한 Figma 화면설계서',
          accent: '#10b981',
          imageData: './Episodes/x815/2. 프론트_화면설계서_1.png'
        },
        {
          title: '프론트 화면설계서 · 보유현황 (포트폴리오)',
          caption: '프로필 편집·수익률 상세·방문자 시점 보기·상위 1% 멤버십 분기 및 수정이력을 정의한 Figma 화면설계서',
          accent: '#f59e0b',
          imageData: './Episodes/x815/3. 프론트_화면설계서_2.png'
        },
        {
          title: 'WEB/APP Figma UI 공통 가이드',
          caption: '피드·투자일지·관심종목 전반에 적용된 공통 컴포넌트 및 상태별 인터랙션 가이드 전체 구조',
          accent: '#ec4899',
          imageData: './Episodes/x815/4. 공통가이드.png'
        }
      ]
    },
    {
      ep: 'EP.10',
      title: "대출지원 플랫폼 '파피노스' PO 기획 및 어드민 표준화",
      company: '(주)핀테크',
      role: '사업기획팀 과장(PO)',
      period: '2025.02 – 2026.09',
      duration: '20개월',
      domain: '금융 / 모바일 APP',
      meta: {
        field: '금융',
        type: '신규 구축 · APP/Admin',
        myRole: 'PO · UX/UI 기획',
        tool: 'Figma · FigJam'
      },
      tags: ['금융', '신규 구축 · APP/Admin', 'PO · UX/UI 기획', 'Figma · FigJam'],
      overview: {
        team: '총 6명 (PO 1, 디자인 1, 프론트엔드 2, 백엔드 2)',
        contribution: '서비스 구조 설계 100% / 프로젝트 관리 80% / QA 70%',
        tools: 'Figma, FigJam, Jira'
      },
      summary:
        '불명확했던 초기 요건을 정책·예외 기준으로 재명세하고, 외부 서류 스크래핑 연동과 시스템 어드민 공통 가이드·전자계약 프로세스까지 통합 설계해 정식 오픈을 완수했습니다.',
      policyPoints: [
        '외부 서류 스크래핑 API 응답 지연·누락 상황에 대비한 오류 상태값 예외 분기 설계로 고객 이탈 방어',
        '운영·관리 화면의 일관성을 높이는 시스템 어드민 공통 가이드 및 권한 정책 수립',
        '전자계약·모집인 라운지 분기 플로우차트(본인인증·OCR 재촬영·안면인식·서명상태) 설계'
      ],
      collabPoints: [
        '팀 내 Jira를 직접 도입해 요구사항·결함·스프린트 백로그 우선순위를 체계적으로 관리',
        '파피노스 앱 및 간편서류제출 서비스 정식 오픈 일정 준수'
      ],
      deliverables: [
        {
          title: '프론트 프로세스 플로우차트',
          caption: '모집인 라운지·비대면 대출지원(스크래핑·신분증 OCR·안면인식·전자서명)·간편서류제출·전자계약 전체 흐름도',
          accent: '#38bdf8',
          imageData: './Episodes/파피노스/1. front_프로세스.png'
        },
        {
          title: '어드민 프로세스 플로우차트',
          caption: '고객사 어드민(대출신청·약정·지급·간편서류제출) 심사담당자 배정·보완요청·승인/거절·지급 전체 흐름도',
          accent: '#818cf8',
          imageData: './Episodes/파피노스/2. admin_프로세스.png'
        },
        {
          title: '제품요구사항 정의서 (PRD)',
          caption: '모집인라운지·전자계약·동적 폼·감사추적인증서·CI 일치 검증 등 1·2차 기능 요구사항 명세표',
          accent: '#10b981',
          imageData: './Episodes/파피노스/3. 제품요구사항 정의서.png'
        },
        {
          title: '프론트 화면설계서 · 서류 제출 목록',
          caption: '간편서류제출 현황, 기관별 진행내역 타임라인 및 서류보완요청 바텀시트 연동 명세',
          accent: '#f59e0b',
          imageData: './Episodes/파피노스/4. front_화면설계서_1.png'
        },
        {
          title: '프론트 화면설계서 · 서류제출 상태별 Case',
          caption: '제출요청·보완요청·제출완료·기간만료·검토완료 5가지 상태별 카드 UI 및 버튼 분기 정의',
          accent: '#ec4899',
          imageData: './Episodes/파피노스/5. front_화면설계서_2.png'
        },
        {
          title: '어드민 화면설계서 · 간편서류제출 목록',
          caption: '제출일·상태·조건검색 필터, 정렬·페이징, CSV 다운로드 및 상태별 목록 조회 백오피스 명세',
          accent: '#a855f7',
          imageData: './Episodes/파피노스/6.admin_화면설계서_1.png'
        },
        {
          title: '어드민 화면설계서 · 간편서류제출 상세',
          caption: '심사담당자 변경, 제출서류 뷰어 미리보기·PDF 다운로드 및 상태 변경 히스토리 백오피스 명세',
          accent: '#06b6d4',
          imageData: './Episodes/파피노스/6.admin_화면설계서_2.png'
        }
      ]
    },
    {
      ep: 'EP.09',
      title: "한국가정진흥원 '인적성 검사정보 시스템' 기획 및 무결함 QA",
      company: '아이웍스인터렉티브',
      role: '기획팀 대리',
      period: '2024.10 – 2025.01',
      duration: '4개월',
      domain: '공공 / 웹 및 Admin',
      meta: {
        field: '공공',
        type: '신규 구축 · 웹/Admin',
        myRole: 'UX/UI 기획 · QA',
        tool: 'PPT · Excel'
      },
      tags: ['공공', '신규 구축 · 웹/Admin', 'UX/UI 기획 · QA', 'PPT · Excel'],
      overview: {
        team: '총 6명 (PM 1, 기획 1, 디자인 1, 퍼블 1, 개발 2)',
        contribution: '고객 요구사항 정의 80% / 서비스 구조 설계 100% / 프로젝트 관리 70% / QA 100%',
        tools: 'PPT, Excel'
      },
      summary:
        '검사 응시자 웹과 기관 관리자 백오피스 업무 흐름을 기획하고, 개발 완료 전 단계별 테스트 시나리오와 QA 검수 기준을 사전 수립해 기간 내 결함 0%로 완료했습니다.',
      policyPoints: [
        '응시자 검사 진행·임시저장·제출 예외 처리 및 기관 관리자 결과 조회·집계 백오피스 흐름 정립',
        '권한별 메뉴 접근 제어 및 민감 검사 결과 데이터 보안 출력 기준 명세'
      ],
      collabPoints: [
        '단계별 QA 체크리스트와 결함 판정 기준을 개발팀과 사전 합의해 오픈 전 결함 0% 달성',
        '공공기관 검수 일정 지연 없이 최종 인도 완료'
      ],
      deliverables: [
        {
          title: '어드민 업무 프로세스',
          caption: '기관 가입 신청·본인인증·유효성 검증·DB 연동 및 한가원 승인/반려 분기 흐름도',
          accent: '#10b981',
          imageData: './Episodes/한국가정진흥원/admin_업무 프로세스.png'
        },
        {
          title: '어드민 화면설계서 · 센터 담당자관리',
          caption: '등록일·지역·계정상태 필터, 계정 만료일·재신청 횟수, 승인/반려 상태 관리 및 계정 삭제 백오피스 명세',
          accent: '#38bdf8',
          imageData: './Episodes/한국가정진흥원/admin_화면설계서.png'
        },
        {
          title: '프론트 업무 프로세스',
          caption: '인적성 검사 응시(150문항·시간제한)·통과/재검사 흐름과 관리자 조회·통계 연계 프로세스',
          accent: '#f59e0b',
          imageData: './Episodes/한국가정진흥원/front_업무 프로세스.png'
        },
        {
          title: '프론트 화면설계서 · 인적성 검사',
          caption: 'STEP 1~5 진행률·제한시간 타이머·미응답/시간초과/최종제출 알럿 예외 처리까지 정의한 화면 명세',
          accent: '#ec4899',
          imageData: './Episodes/한국가정진흥원/front_화면설계서.png'
        }
      ]
    },
    {
      ep: 'EP.08',
      title: '신세계 스타필드 웹·앱 운영 PL 및 메인 리뉴얼',
      company: '플립커뮤니케이션즈',
      role: '운영팀 책임(PL)',
      period: '2024.01 – 2024.07',
      duration: '7개월',
      domain: '커머스 / 리테일 플랫폼',
      meta: {
        field: '커머스',
        type: '운영 · 앱 리뉴얼',
        myRole: '운영 PL',
        tool: 'Figma · Notion · PPT'
      },
      tags: ['커머스', '운영 · 앱 리뉴얼', '운영 PL', 'Figma · Notion · PPT'],
      overview: {
        team: '총 10명 (PM 1, 기획 4, 디자인 3, 퍼블 1, 개발 1)',
        contribution: '기획 파트 리딩(PL) 70% / 운영·개선 기획 30%',
        tools: 'Figma, Notion, PPT'
      },
      summary:
        '여러 채널로 흩어져 유입되던 현업 요청과 고객 VOC를 Notion으로 일원화하고, 트래픽·VOC 데이터를 근거로 스타필드 모바일 앱 메인 리뉴얼을 리딩했습니다.',
      policyPoints: [
        '산발적 VOC·유지보수 요청의 접수·분류·우선순위 판정 프로세스를 Notion 위키·템플릿으로 표준화',
        '방문자 트래픽 및 매장 탐색 VOC 분석을 기반으로 정보 탐색 효율을 높이는 앱 메인 구조 개편'
      ],
      collabPoints: [
        '운영 기획 파트 PL로서 업무 배분, 현업 부서 요구 조율, 사이드 프로젝트 일정 총괄',
        '운영 파트 내 Figma를 도입해 디자인·개발 조직 간 산출물 공유 및 수정 대응 속도 개선'
      ],
      deliverables: [
        {
          title: '스타필드 모바일 앱 화면',
          caption: '보안 정책상 실제 산출물 대신 운영 및 메인 리뉴얼이 반영된 앱 화면으로 대체하였습니다.',
          accent: '#f472b6',
          surface: 'light',
          imageData: './Episodes/스타필드/스타필드.png'
        }
      ]
    },
    {
      ep: 'EP.07',
      title: "대학교육협회 '어디가' 포털 전사 UI 공통 가이드 및 리뉴얼",
      company: '기대소프트 → 아이웍스',
      role: '기획파트 과장',
      period: '2023.06 – 2023.12',
      duration: '7개월',
      domain: '공공 / 대용량 포털',
      meta: {
        field: '공공',
        type: '포털 리뉴얼',
        myRole: 'UX/UI 기획',
        tool: 'PPT'
      },
      tags: ['공공', '포털 리뉴얼', 'UX/UI 기획', 'PPT'],
      overview: {
        team: '총 17명 (PM 1, 기획 4, 디자인 3, 퍼블 3, 개발 6)',
        contribution: '고객 요구사항 정의 70% / UX/UI 화면 설계 60%',
        tools: 'PPT'
      },
      summary:
        '대학교육협회 ‘어디가’ 포털 리뉴얼에서 고객 요구사항 정의, 핵심 정보 탐색 영역(진로정보·대학/학과/전형·지도검색) 기획 및 포털 UI 공통 기준 수립을 담당했습니다.',
      policyPoints: [
        '‘진로정보’, ‘대학·학과·전형’, ‘지도검색’ 데이터의 분류 체계와 복합 조건 필터링·탐색 구조 설계',
        '포털 전반의 UI 공통 가이드 및 기준을 정립해 화면·기능 간 정책 일관성 확보'
      ],
      collabPoints: [
        '다중 검색 조건과 데이터 노출 기준을 상세 명세해 개발 조직과 조율',
        '소속 전환(기대소프트 → 아이웍스인터렉티브) 과정에서도 공백 없이 담당 영역 설계를 연속 수행해 완료'
      ],
      deliverables: [
        {
          title: '대학정보 조회 화면설계서 (PC)',
          caption: '다중 필터·실시간 건수 집계·대학 상세 리스트·하단 대학비교 플로팅 바(최대 3개) 화면 설계',
          accent: '#38bdf8',
          imageData: './Episodes/대학교육협회/PC)대학학과전형_화면설계서_1.png'
        },
        {
          title: '대학·학과·전형 공통 필터 케이스 정의',
          caption: '대학구분·나의 검색조건·접힘/펼침·전체선택·라디오·드롭다운 등 필터 상태별 UI 공통 규칙 명세',
          accent: '#818cf8',
          imageData: './Episodes/대학교육협회/PC)대학학과전형_화면설계서_2.png'
        },
        {
          title: '지도검색 메인 화면설계서 (PC)',
          caption: '대학·학과 검색, 최근 검색어, 인기·관심 리스트, 다중 필터 및 지도 마커 연동 메인 화면 설계',
          accent: '#10b981',
          imageData: './Episodes/대학교육협회/PC)지도검색_화면설계서_2.png'
        },
        {
          title: '지도검색 리스트 카드 상세 케이스',
          caption: '인기/관심·학교/학과 검색 결과별 카드 상태, 검색어 강조, 클릭 시 지도 포커스·관심대학 인터랙션 명세',
          accent: '#f59e0b',
          imageData: './Episodes/대학교육협회/PC)지도검색_화면설계서_1.png'
        }
      ]
    },
    {
      ep: 'EP.06',
      title: "OK금융그룹 'OK페이' (Web3/NFT) 고도화",
      company: '기대소프트',
      role: '기획팀 과장 · UX/UI 기획',
      period: '2023.01 – 2023.09',
      duration: '9개월',
      domain: '금융 / Web3 · 플랫폼',
      meta: {
        field: '금융',
        type: 'Web3/NFT 고도화',
        myRole: 'UX/UI 기획',
        tool: 'PPT'
      },
      tags: ['금융', 'Web3/NFT 고도화', 'UX/UI 기획', 'PPT'],
      overview: {
        team: '총 13명 (PM 1, 기획 3, 디자인 2, 퍼블 2, 개발 5)',
        contribution: '고객 요구사항 정의 70% / UX/UI 화면 설계 50%',
        tools: 'PPT'
      },
      summary:
        'OK금융그룹 Web3·NFT 플랫폼 OK페이 고도화 프로젝트에서 월렛 생성·복구 예외 분기 프로세스와 NFT 거래·복구 관리 어드민 화면을 기획했습니다.',
      policyPoints: [
        '신규 가입·기존 회원 앱 재설치·휴대폰 본인인증·ARS 인증 등 회원 상태별 월렛 생성 및 복구 상태 전이 플로우차트 설계',
        '사용자 복구구문 입력 실패 시 관리자 수동 복구 요청으로 이어지는 이중 복구 경로와 예외 케이스 정의',
        'NFT 거래 내역 조회 및 월렛 복구 요청 처리용 백오피스 화면 설계'
      ],
      collabPoints: [
        '화면 설계에 앞서 백엔드 데이터 흐름과 엣지 케이스를 프로세스 다이어그램으로 먼저 정리해 개발 파트와의 해석 차이를 줄임',
        'Web3·월렛 복구 도메인의 복잡한 예외 상황을 체계적으로 분기해 운영 이슈 차단'
      ],
      deliverables: [
        {
          title: '월렛 생성·복구 프로세스 플로우차트',
          caption: '회원가입·앱 재설치·월렛 생성·복구구문 백업 및 관리자 수동 복구 분기 전체 흐름도',
          accent: '#f472b6',
          imageData: './Episodes/OK금융그룹/프로세스.png'
        },
        {
          title: '화면설계서 · 월렛 홈 (APP)',
          caption: 'dNFT 프로필·월렛 주소(QR)·복구구문 백업 여부별 안내 및 머니/NFT 탭 상세 명세',
          accent: '#38bdf8',
          imageData: './Episodes/OK금융그룹/화면설계서_1.png'
        },
        {
          title: '화면설계서 · 관리자 복구 요청 (APP)',
          caption: '복구 요청 접수, 관리자 승인 완료 알림(PUSH/SMS) 및 월렛 재생성 약관 동의 흐름 명세',
          accent: '#f97316',
          imageData: './Episodes/OK금융그룹/화면설계서_2.png'
        },
        {
          title: '어드민 설계서 · Wallet 복구관리',
          caption: '복구상태·요청일 필터, 기존/신규 월렛 주소·잔여 자산 조회 및 일괄 복구 승인 백오피스 명세',
          accent: '#10b981',
          imageData: './Episodes/OK금융그룹/어드민 설계서.png'
        }
      ]
    },
    {
      ep: 'EP.05',
      title: "한화금융서비스 '오렌지터치' 신규 구축",
      company: '기대소프트',
      role: '기획팀 과장 · 기획 및 PMO',
      period: '2022.01 – 2022.12',
      duration: '12개월',
      domain: '금융 / 모바일 APP',
      meta: {
        field: '금융',
        type: '신규 구축 · APP',
        myRole: 'UX/UI 기획 · PMO',
        tool: 'Figma'
      },
      tags: ['금융', '신규 구축 · APP', 'UX/UI 기획 · PMO', 'Figma'],
      overview: {
        team: '총 16명 (PM 1, PMO/기획 1, 기획 4, 디자인 2, 퍼블 3, 개발 5)',
        contribution: '고객 요구사항 70% / 서비스 구조 설계 60% / 프로젝트 관리 70%',
        tools: 'Figma'
      },
      summary:
        '한화금융서비스 영업지원 앱 ‘오렌지터치’ 신규 구축에서 핵심 UX/UI 설계와 PMO 역할을 병행했습니다. 프로젝트에 Figma를 도입해 파트 간 협업 흐름을 정리하고, 납기 내 완수해 고객사 계약 연장 제안까지 이끌었습니다.',
      policyPoints: [
        '고객사 요구사항을 명확히 정의하고 서비스 전체 구조 및 핵심 화면 설계를 리딩',
        '프로젝트 내 Figma를 도입해 각 파트와의 수정 프로세스와 커뮤니케이션 효율화',
        'PMO 역할을 병행하며 파트 간 협업 조율 및 단계별 진척도 관리 수행'
      ],
      collabPoints: [
        '설계 및 소통 30% 절감 : Figma 도입으로 화면 수정 및 협업 리드타임 단축',
        '지연율 0% 달성 : 체계적인 PMO 리딩으로 납기 준수 및 안정적 오픈 완수',
        '프로젝트 관리 역량을 인정받아 고객사로부터 계약 연장 제안 수주'
      ],
      deliverables: [
        {
          title: '고객등록 프로세스 플로우차트',
          caption: '셀프·직접 등록, 성인·기등록 판별, 가족 DB 연동 및 동의요청(셀프 동의/SMS 인증) 분기 흐름도',
          accent: '#f97316',
          imageData: './Episodes/한화금융/고객등록 프로세스.png'
        },
        {
          title: '화면설계서 · 메모/일정 관리',
          caption: '고객별 메모 조회·중요 즐겨찾기·기간 필터·다중 삭제 및 알럿 분기까지 정의한 Figma 기능 명세',
          accent: '#38bdf8',
          imageData: './Episodes/한화금융/화면설계서_1.png'
        },
        {
          title: '화면설계서 · 고객 보장현황',
          caption: '보유계약 유무 분기, 계약상태 필터(전체/유지/완납), 보고서 발송 및 안내 팝업 상세 명세',
          accent: '#10b981',
          imageData: './Episodes/한화금융/화면설계서_2.png'
        },
        {
          title: '화면설계서 · MY+ 홈',
          caption: 'FP 등급·포인트·쿠폰, 바른활동 캠페인(진행중/완료 UI), 미션·기본활동 리워드 화면 명세',
          accent: '#ec4899',
          imageData: './Episodes/한화금융/화면설계서_3.png'
        },
        {
          title: '화면목록(IA) · 진척관리표',
          caption: '1~4Depth 메뉴 구조, 화면ID, 1·2차 범위 및 단계별 일정·진척률을 통합 관리한 PMO 산출물',
          accent: '#a855f7',
          imageData: './Episodes/한화금융/화면목록.png'
        }
      ]
    },
    {
      ep: 'EP.04',
      title: '교보생명 APP 리뉴얼',
      company: '기대소프트',
      role: '기획팀 과장 · 기획/PMO 브릿지',
      period: '2021.08 – 2021.12',
      duration: '5개월',
      domain: '금융 / 모바일 APP',
      meta: {
        field: '금융',
        type: '대형 APP 리뉴얼',
        myRole: 'PMO · 브릿지 기획',
        tool: 'PPT · Excel'
      },
      tags: ['금융', '대형 APP 리뉴얼', 'PMO · 브릿지 기획', 'PPT · Excel'],
      overview: {
        team: '총 70명 (PM 1, PMO 3, 기획/디자인/퍼블 16, 개발 약 50)',
        contribution: '일정관리 70% / 협업 조율 50% / 산출물 관리 50% / QA 리딩 60%',
        tools: 'PPT, Excel'
      },
      summary:
        '총 70명 규모의 교보생명 앱 리뉴얼 프로젝트에서 기획·디자인·퍼블리싱과 개발 파트 사이를 잇는 PMO 브릿지 역할을 맡았습니다. 산출물 양식 표준화와 체계적인 진척·QA 관리로 대형 조직 내 업무 그레이존 이슈를 정리했습니다.',
      policyPoints: [
        '70명 규모의 대형 조직 내 기획·디자인·퍼블리싱과 개발 파트 간 커뮤니케이션 브릿지 역할 수행',
        '문서 파편화를 막기 위해 파트별로 엇갈리던 화면목록과 산출물 양식을 공통 포맷으로 표준화',
        '체계적인 진척률 관리와 QA 진행으로 개발팀과의 이슈에 대응'
      ],
      collabPoints: [
        '의사결정 20% 단축 : 파트 간 브릿지 조율로 커뮤니케이션 병목 해소',
        '표준화 도입을 통해 거대 조직 내 업무 경계가 모호해지는 UI/UX 파트 그레이존 이슈 해소'
      ],
      deliverables: [
        {
          title: '교보생명 APP 리뉴얼 화면',
          caption: '보안 정책상 실제 산출물 대신 리뉴얼 오픈된 앱 화면으로 대체하였습니다.',
          accent: '#38bdf8',
          surface: 'light',
          imageData: './Episodes/교보생명/교보생명.png'
        }
      ]
    },
    {
      ep: 'EP.03',
      title: "KB국민은행 'KB스타뱅킹' 외환 파트 리뉴얼",
      company: '미디어포스 얼라이언스',
      role: '기획팀 선임 · UX/UI 기획',
      period: '2020.12 – 2021.07',
      duration: '10개월',
      domain: '금융 / 뱅킹 APP',
      meta: {
        field: '금융',
        type: '뱅킹 APP 리뉴얼',
        myRole: 'UX/UI 기획',
        tool: 'PPT · Excel'
      },
      tags: ['금융', '뱅킹 APP 리뉴얼', 'UX/UI 기획', 'PPT · Excel'],
      overview: {
        team: '총 약 23명 (PM 1, PMO 2, 기획 4, 디자인 3, 퍼블 3, 개발 10)',
        contribution: '고객 요구사항 정의 40% / UX/UI 기획 40%',
        tools: 'PPT, Excel'
      },
      summary:
        'KB스타뱅킹 외환 파트 리뉴얼에서 빠른 환전과 환차익 투자를 원하는 사용자를 위한 ‘환율픽’ 메뉴를 기획했습니다. 복잡한 외환 거래 흐름을 투자자 관점에서 직관적으로 풀어내며 현업으로부터 높은 호평을 받았습니다.',
      policyPoints: [
        '실시간 환율 변동을 보고 빠르게 환전하거나 환전 차액으로 수익을 얻으려는 투자자를 위한 ‘환율픽’ 메뉴 기획',
        '환율 확인부터 환전 실행까지 불필요한 단계를 줄여 원하는 타이밍에 바로 거래할 수 있는 화면 흐름 설계',
        '외환·트레이딩 현업 부서와 요구사항을 직접 조율해 기존 외환 서비스와 자연스럽게 이어지도록 구성'
      ],
      collabPoints: [
        '현업 만족도가 매우 높아 국민은행 트레이딩부 팀장님이 직접 찾아와 감사 인사를 전해주실 정도로 좋은 평가를 받음',
        '리뉴얼 오픈 후 진행된 KB국민은행 자체 고객 만족도 조사에서 "우수" 응답 달성'
      ],
      deliverables: [
        {
          title: 'KB국민은행 외환 서비스 화면',
          caption: '보안 정책상 실제 기획 산출물 대신 오픈된 외환 서비스 화면으로 대체하였습니다.',
          accent: '#f59e0b',
          surface: 'light',
          imageData: './Episodes/KB국민은행 · NH농협카드 · 신한카드/국민은행.png'
        }
      ]
    },
    {
      ep: 'EP.02',
      title: "NH농협카드 '스마트앱' 리뉴얼",
      company: '미디어포스 얼라이언스',
      role: '기획팀 선임 · UX/UI 기획',
      period: '2020.05 – 2020.10',
      duration: '6개월',
      domain: '금융 / 뱅킹 APP',
      meta: {
        field: '금융',
        type: '카드 APP 리뉴얼',
        myRole: 'UX/UI 기획',
        tool: 'PPT · Excel'
      },
      tags: ['금융', '카드 APP 리뉴얼', 'UX/UI 기획', 'PPT · Excel'],
      overview: {
        team: '총 약 27명 (PM 1, 기획 6, 디자인 3, 퍼블 2, 개발 15)',
        contribution: '고객 요구사항 정의 40% / UX/UI 기획 40%',
        tools: 'PPT, Excel'
      },
      summary:
        '흩어져 있던 카드 혜택과 포인트 정보를 마케팅 관점에서 직관적으로 재구성하고, 사용성 중심의 포인트 조회·사용 메뉴 IA를 개편해 오픈 이후 운영 및 유지보수 사업 연속 수주를 이끌었습니다.',
      policyPoints: [
        '흩어져 있던 카드 혜택과 포인트 정보를 마케팅 관점에서 직관적으로 재구성',
        '본사 포인트 현업 인터뷰를 바탕으로 사용성 중심의 포인트 조회 및 사용 메뉴 IA 개편',
        '고객의 비즈니스 요구사항을 명확한 산출물로 변환하여 기획 품질 향상'
      ],
      collabPoints: [
        '포인트 및 혜택 메뉴의 접근성 개선으로 앱 내 마케팅 활용도 상승 기여',
        '성공적인 리뉴얼 수행과 원활한 커뮤니케이션 능력을 인정받아 오픈 이후 운영 및 유지보수 사업 연속 제안 수주'
      ],
      deliverables: [
        {
          title: 'NH농협카드 스마트앱 화면',
          caption: '보안 정책상 실제 기획 산출물 대신 리뉴얼 오픈된 앱 화면으로 대체하였습니다.',
          accent: '#10b981',
          surface: 'light',
          imageData: './Episodes/KB국민은행 · NH농협카드 · 신한카드/농협카드.png'
        }
      ]
    },
    {
      ep: 'EP.01',
      title: "신한카드 '마이카' 웹 표준 및 웹접근성 인증",
      company: '미디어포스 얼라이언스',
      role: '기획팀 선임',
      period: '2020.11',
      duration: '15개월',
      domain: '금융 / 웹 표준·접근성',
      meta: {
        field: '금융',
        type: '웹 표준 · 접근성 인증',
        myRole: '웹접근성 기획',
        tool: 'PPT · Excel'
      },
      tags: ['금융', '웹 표준 · 접근성 인증', '웹접근성 기획', 'PPT · Excel'],
      summary:
        '신한카드 마이카 서비스의 웹 표준 및 한국형 웹 콘텐츠 접근성 지침 심사 항목별 결함을 전수 검토하고, 퍼블리싱·개발팀과의 신속한 협의로 단기간 내 웹접근성 인증 마크를 취득했습니다.',
      policyPoints: [
        '신한카드 마이카 웹접근성 심사 항목별 결함 검토 및 명도 대비·대체텍스트·키보드 포커스 기준 반영',
        '주요 금융 화면의 접근성 보완 요건을 정리해 개발·퍼블리싱 수정 가이드 명세'
      ],
      collabPoints: [
        '퍼블리싱·개발팀과 접근성 기준을 빠르게 합의해 단기간 내 웹접근성 인증 마크 취득',
        '심사 피드백 대응 및 재검수 프로세스를 체계적으로 정리해 일정 내 완료'
      ],
      deliverables: [
        {
          title: '신한카드 마이카 웹·앱 화면',
          caption: '보안 정책상 실제 검수 산출물 대신 서비스 웹·앱 화면으로 대체하였습니다.',
          accent: '#38bdf8',
          surface: 'light',
          imageData: './Episodes/KB국민은행 · NH농협카드 · 신한카드/신한카드.png'
        }
      ]
    }
  ],

  // Company Roadmap 상단 행 (최근 → 과거)
  ROADMAP_ROW_1: [
    { period: '25.02 – 26.09', company: '(주)핀테크', role: '사업기획팀 과장', current: true },
    { period: '24.10 – 25.01', company: '아이웍스인터렉티브', role: '기획팀 대리' },
    { period: '24.08 – 24.10', company: '앵커스', role: '기획파트 책임' },
    { period: '24.01 – 24.07', company: '플립 커뮤니케이션즈', role: '운영팀 책임(PL)' },
    { period: '23.09 – 23.12', company: '아이웍스인터렉티브', role: '기획파트 과장' }
  ],

  // Company Roadmap 하단 행 (초기 → 중기, S자 연결)
  ROADMAP_ROW_2: [
    { period: '18.03 – 18.10', company: '예성멀티컴', role: '온라인마케팅팀 사원' },
    { period: '18.11 – 19.07', company: '인포랑', role: 'SI사업본부 사원' },
    { period: '19.10 – 20.04', company: '매스티지', role: '기획팀 사원' },
    { period: '20.05 – 21.07', company: '미디어포스 얼라이언스', role: '기획팀 사원' },
    { period: '21.08 – 23.09', company: '기대소프트', role: '기획팀 과장' }
  ],

  // 주요 프로젝트 히스토리 테이블 (11건)
  PROJECT_HISTORY: [
    { period: '26.04 - 26.09', name: "마이데이터 주식 커뮤니티 'X815' 기획", company: '(주)핀테크', domain: '금융 / 마이데이터', role: 'PO · UX/UI 기획' },
    { period: '25.02 - 26.09', name: "자사 모바일 대출지원 '파피노스' APP 기획", company: '(주)핀테크', domain: '금융 / 모바일 APP', role: 'UX/UI 기획' },
    { period: '24.10 - 25.01', name: '한국가정진흥원 인적성 검사정보 시스템', company: '아이웍스', domain: '공공 / 웹 및 Admin', role: '기획 및 QA' },
    { period: '24.08 - 24.10', name: '현대엔지니어링 내부 업무관리 툴 고도화', company: '앵커스', domain: '제조·건설 / B2B 사내툴', role: '기획 파트장' },
    { period: '24.01 - 24.07', name: '신세계 스타필드 홈페이지/APP 유지보수 및 운영', company: '플립커뮤니케이션즈', domain: '커머스 / 플랫폼', role: '운영 파트 PL' },
    { period: '23.06 - 23.12', name: "대학교육협회 '어디가' 포털 리뉴얼", company: '아이웍스', domain: '공공 / 포털', role: 'UX/UI 기획' },
    { period: '23.01 - 23.09', name: "OK금융그룹 'OK페이' (Web3/NFT) 고도화", company: '기대소프트', domain: '금융 / 플랫폼', role: 'UX/UI 기획' },
    { period: '22.01 - 22.12', name: "한화금융서비스 '오렌지터치' 신규 구축", company: '기대소프트', domain: '금융 / 모바일 APP', role: '기획 및 PMO' },
    { period: '21.08 - 21.12', name: '교보생명 APP 리뉴얼', company: '기대소프트', domain: '금융 / 모바일 APP', role: '기획/PMO 브릿지' },
    { period: '20.12 - 21.07', name: "KB국민은행 'KB스타뱅킹' 외환 파트 리뉴얼", company: '미디어포스', domain: '금융 / 뱅킹 APP', role: 'UX/UI 기획' },
    { period: '20.05 - 20.10', name: "NH농협카드 '스마트앱' 리뉴얼", company: '미디어포스', domain: '금융 / 뱅킹 APP', role: 'UX/UI 기획' }
  ]
};
