# Syncfusion Tree Grid 게시판

React TypeScript로 구현된 Syncfusion TreeGrid를 사용한 트리 구조 게시판입니다.

## 주요 기능

1. **Tree 구조 게시판**: 계층형 구조로 게시글을 표시합니다.
2. **페이지네이션**: 10, 20, 50, 100개 단위로 페이지네이션을 지원합니다.
3. **체크박스 선택**: 각 행의 체크박스를 통해 항목을 선택할 수 있습니다.
4. **상위 노드 일괄 선택**: 상위 노드의 체크박스를 클릭하면 하위 노드들이 자동으로 선택/해제됩니다.
5. **목록 삭제**: 선택한 항목들을 일괄 삭제할 수 있습니다.
6. **초기 접힘 상태**: 처음 로드 시 모든 트리 노드가 접혀있는 상태로 표시됩니다.

## 설치 방법

```bash
# 의존성 패키지 설치
npm install
```

## 실행 방법

```bash
# 개발 서버 실행
npm start
```

브라우저에서 `http://localhost:3000`으로 접속하면 게시판을 확인할 수 있습니다.

## 프로젝트 구조

```
front_test/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   └── TreeBoard.tsx      # 메인 게시판 컴포넌트
│   ├── data/
│   │   └── dummyData.json     # 더미 데이터
│   ├── styles/
│   │   └── treeboard.css      # 게시판 스타일
│   ├── App.tsx
│   ├── App.css
│   ├── index.tsx
│   └── index.css
├── package.json
└── tsconfig.json
```

## 사용된 라이브러리

- **React**: 18.2.0
- **TypeScript**: 5.0.0
- **@syncfusion/ej2-react-treegrid**: 24.1.41
- **@syncfusion/ej2-base**: 24.1.41
- 기타 Syncfusion 관련 패키지들

## 더미 데이터 구조

`src/data/dummyData.json` 파일에 게시판 데이터가 저장되어 있습니다. 각 항목은 다음과 같은 구조를 가집니다:

```json
{
  "id": 1,
  "title": "게시글 제목",
  "author": "작성자",
  "date": "2024-01-15",
  "views": 150,
  "parentId": null,
  "hasChildren": true
}
```

- `parentId`: 상위 노드의 ID (null이면 최상위 노드)
- `hasChildren`: 하위 노드가 있는지 여부

## 기능 설명

### 체크박스 선택
- 각 행의 체크박스를 클릭하여 항목을 선택할 수 있습니다.
- 상위 노드의 체크박스를 클릭하면 모든 하위 노드가 자동으로 선택/해제됩니다.

### 삭제 기능
- 상단의 "선택 삭제" 버튼을 클릭하면 선택한 항목들이 삭제됩니다.
- 상위 노드를 삭제하면 하위 노드들도 함께 삭제됩니다.

### 페이지네이션
- 하단의 페이지네이션 컨트롤을 통해 페이지를 이동할 수 있습니다.
- 페이지 크기를 10, 20, 50, 100개로 변경할 수 있습니다.

## 커스터마이징

### 데이터 수정
`src/data/dummyData.json` 파일을 수정하여 게시판 데이터를 변경할 수 있습니다.

### 스타일 수정
`src/styles/treeboard.css` 파일을 수정하여 게시판의 스타일을 변경할 수 있습니다.

## 빌드

```bash
# 프로덕션 빌드
npm run build
```

빌드된 파일은 `build/` 디렉토리에 생성됩니다.

