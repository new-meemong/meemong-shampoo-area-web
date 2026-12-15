# 디자이너 커뮤니티 검색창 추가, UI 최신화

[기획](https://darkened-heather-e4b.notion.site/UI-4315f7435aa78090b439ea424c0c6e96) · [Figma 검색](https://www.figma.com/design/PpBrDyhMClSJOV0YuckBKU/-MEEMONG--Live?node-id=13141-22181)

2026-12-15 기준으로 웹 main 3fe9194 위의 미커밋 검색·지역 작업과 후속 변경을 함께 확인했다. 서버 계약은 [dev dba096cb](https://github.com/new-meemong/meemong-job-api-server/blob/dba096cb/docs/api/shampoo-rooms.md) 기준이다. 브라우저 확인은 375px 너비의 Aside에서 로컬 예시 데이터를 사용했다.

| Figma | 구현 | 확인 범위 |
| --- | --- | --- |
| 13141:5280, 13309:5948 | ShampooRoomSearch, CommunityConfirm | 최근 검색 표시와 전체삭제 확인창을 브라우저에서 확인했다. 취소와 확인 후 빈 목록은 테스트로 확인했다. 사용자 결정에 따라 키보드 검색과 최근 검색어 선택을 유지한다. |
| 13141:5354, 13141:5564, 13141:5853 | ShampooRoomCard, Chip, Drawer | 결과, 정렬 시트, 최신순 유지 후 자유글 0건을 확인했다. 실제 검색 순위와 다음 페이지는 미확인이다. |
| 13127:4678, 13335:46925, 13339:23566 | ShampooRoomList, RegionFilterSheet, RegionTabs | 목록과 지역 시트를 확인했다. 실계정 지역 적용 및 복귀, 내 글과 댓글 단 필터 전환은 미확인이다. |
| 13138:5248, 13324:7151, 13315:5984 | ShampooRoomCommentCard, CommentInput, CommunityAvatar | 공개·비밀 표시, 답글 작성자 띠, 수정 상태 및 삭제 확인창을 확인했다. 대댓글은 답글달기 없이 2단계를 유지한다. 삭제 표시의 높이 52px과 날짜, 답글 보존을 확인했다. |
| 13324:7243, 13321:6196, 13324:8518, 13324:9368 | CommunityActions, CommunityConfirm, 수정 및 삭제 알림 | 메뉴에서 수정과 삭제 진입을 확인했다. 성공 알림은 컴포넌트 테스트로 확인했다. 별도 웹뷰 복귀와 실기기 키보드·안전 영역은 미확인이다. |

자동리뷰 후 375px 로컬 브라우저에서 서울 지역 순서, 검색에서 연 글 삭제 후 검색어·최신순 유지 및 알림, 답글과 전송 화살표 두 상태를 재확인했다. 정렬 행 높이 54px, 간격 8px, 선택 체크 20px을 확인했다. 한 글자 검색 칩 최소 너비는 코드로만 확인했다.

Node 22.22.2에서 기능 수정 후 전체 Vitest 32개 통과(1.16초), 타입 검사와 Next lint 통과. 이후 댓글 아이콘 회전 변경은 관련 테스트 9개 통과(1.13초). 정렬 시트와 검색 칩 변경 후 최종 프로덕션 빌드 통과. 실제 서버 쓰기와 배포는 진행하지 않았다. 브라우저의 Firebase 설치 요청과 Amplitude 수집 요청은 실패했다.

## 12월 15일 댓글·검색 후속 합의

13시 28분~14시 35분 대화와 [개발 서버 안내](https://github.com/new-meemong/meemong-job-api-server/blob/dba096cb/docs/client-docs/shared/shampoo-room-comments-search-20261215.md)를 적용했다. 매장 이전 시 과거 게시물 주소는 유지한다. 삭제한 원댓글은 답글이 남은 동안만 표시한다. 댓글 수와 검색 확장 후보 순서는 서버 결과를 따른다. 정렬을 전환하면 해당 검색의 이전 페이지를 재사용하지 않는다.

삭제된 원댓글은 작성자도 isMine이 false다. 이 경우 비밀 답글의 열람 여부는 서버 마스킹 문구로 판별한다. 실제 본문이 ‘비밀댓글입니다.’와 완전히 같으면 가려진 상태와 구분할 수 없다.

웹 main 3fe9194 기준 후속 변경, Node 22.22.2에서 커뮤니티 13건, 전체 Vitest 36건(1.40초), tsc --noEmit, lint, 프로덕션 빌드 통과. 기존 테스트를 완화하지 않고 회귀 사례 4건을 추가했다. 실제 개발 서버에서 원댓글 삭제 전후 계정별 노출과 마지막 답글 삭제 후 집계, 검색 확장 순서는 미확인이다.
