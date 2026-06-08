# 블록체인 기반 학내 분실물 시스템 (시연용 MVP)

Next.js + Supabase(Auth/DB) + Solidity(Sepolia) + wagmi.
핵심 설계: **상세정보는 DB(metadata), 온체인엔 metadataURI와 핵심 이력만.**
**블록체인 트랜잭션이 실패해도 DB 흐름은 그대로 동작**하도록 try/catch로 분리했습니다.

---

## 1. 전체 구현 순서

1. Supabase 프로젝트 생성 → `supabase/schema.sql` 실행 → API 키 복사
2. Remix에서 `LostAndFoundMetadata.sol` 배포(Sepolia) → 컨트랙트 주소 복사
3. `npx create-next-app` 후 이 zip의 `src/`, `supabase/`, `contracts/` 덮어쓰기
4. 패키지 설치, `.env.local` 작성
5. `npm run dev` → 로그인 → 등록 → 조회 → 요청 → 반환 흐름 테스트
6. (선택) Vercel 배포

## 2. 폴더 구조

```
.env.local                         # 환경변수 (아래 6번)
contracts/
  LostAndFoundMetadata.sol         # 스마트 컨트랙트
supabase/
  schema.sql                       # DB 테이블 + RLS
src/
  lib/
    supabase.ts                    # Supabase 클라이언트
    useAuth.ts                     # 로그인 세션 훅
    admin.ts                       # ADMIN_EMAIL, 상태 라벨
    contract.ts                    # 컨트랙트 주소 + ABI
    metadata.ts                    # metadata JSON 생성
  app/
    providers.tsx                  # wagmi + react-query
    layout.tsx / globals.css / page.tsx
    login/page.tsx                 # /login
    items/page.tsx                 # /items
    items/[id]/page.tsx            # /items/[id]
    admin/page.tsx                 # /admin
    components/
      AuthGate.tsx                 # 로그인 가드 + 헤더
      WalletButton.tsx             # MetaMask 연결
```

## 3~14. 코드

- **3. Supabase 테이블 SQL** → `supabase/schema.sql`
- **4. Solidity 컨트랙트** → `contracts/LostAndFoundMetadata.sol`
- **5. ABI 파일** → `src/lib/contract.ts` (Remix 컴파일 후 ABI를 본인 것으로 교체 권장)
- **6. .env.local** → 아래
- **7. Supabase 클라이언트** → `src/lib/supabase.ts`
- **8. wagmi 설정** → `src/app/providers.tsx`
- **9. 로그인** → `src/app/login/page.tsx`
- **10. 목록** → `src/app/items/page.tsx`
- **11. 상세 + 요청** → `src/app/items/[id]/page.tsx`
- **12. 관리자** → `src/app/admin/page.tsx`
- **13. metadata 생성** → `src/lib/metadata.ts` (`buildMetadata`)
- **14. 블록체인 호출** → 상세/관리자 페이지의 `writeContractAsync(...)` 블록 (try/catch로 DB와 분리)

### 6. `.env.local` 예시
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_ADMIN_EMAIL=admin@example.com
NEXT_PUBLIC_CONTRACT_ADDRESS=0x여기에배포주소
```

## 15. 실행 명령어

```bash
# 1) Next.js 프로젝트 생성 (빈 폴더에서)
npx create-next-app@latest .
#   TypeScript Yes / Tailwind Yes / App Router Yes / src 디렉토리 Yes

# 2) 패키지 설치
npm install wagmi@2 viem@2 @tanstack/react-query @supabase/supabase-js

# 3) 이 zip의 src/ 를 덮어쓰고 .env.local 작성 후
npm run dev          # http://localhost:3000

# 4) 배포 (선택)
npm run build
# GitHub push → Vercel → 환경변수 4개 등록 후 Deploy
```

> ⚠️ Vercel에 올릴 땐 `.env.local`의 4개 변수를 Vercel 프로젝트 Settings → Environment Variables에 그대로 등록해야 합니다.

### Supabase 준비 (5분)
1. supabase.com → New project
2. SQL Editor → `supabase/schema.sql` 붙여넣고 RUN
3. Authentication → Providers → Email 켜기. **시연이면 "Confirm email" 끄기**(가입 즉시 로그인 가능)
4. Project Settings → API → URL과 anon key를 `.env.local`에 입력

---

## 16. 내일 시연 순서 (5~7분)

1. **로그인 화면 보여주기** — 관리자 이메일(`ADMIN_EMAIL`)로 로그인 → 헤더에 "관리자" 배지 표시
2. **관리자 등록** — `/admin`에서 "검은색 카드지갑" 등록 → 화면에 ✅ DB 저장 성공 + ⛓️ 블록체인 Tx 해시 표시
3. **(핵심 어필) Sepolia Etherscan**에서 그 Tx 열어 `ItemRegistered` 이벤트가 실제로 기록된 것 보여주기
4. **로그아웃 → 일반 사용자로 로그인** — `/items`에서 방금 등록된 분실물 조회 → 상세보기
5. **소유권 확인 요청** — 근거 입력 후 요청 → ✅ DB 저장 + ⛓️ `OwnershipRequested` Tx 표시, 상태가 "확인 요청됨"으로 변경
6. **다시 관리자 로그인** — `/admin` 요청 목록에서 "반환 처리" → 상태 "반환 완료", `ItemReturned` 이벤트 기록
7. **마무리 멘트** — "상세정보는 DB(metadata), 변조되면 안 되는 핵심 이력은 블록체인에 분리 저장했습니다."

> 💡 시연 안정 팁: 블록체인 Tx는 10~20초 걸리고 가끔 느립니다. **DB는 즉시 반영**되므로 흐름은 절대 끊기지 않습니다. 혹시 지갑 연결을 안 했거나 Tx가 실패해도 "DB 성공 / 블록체인 실패" 메시지가 뜨고 시연은 계속됩니다.

---

## 17. 교수님 예상 질문 & 답변

**Q. 왜 모든 데이터를 블록체인에 저장하지 않나요?**
A. 이미지·설명 같은 큰 데이터를 온체인에 저장하면 가스비가 비싸고 수정도 불가능합니다. 그래서 *변조되면 안 되는 핵심 이력*(등록·요청·반환)만 온체인에, 상세정보는 metadata로 오프체인에 두는 하이브리드 구조를 택했습니다.

**Q. metadataURI가 지금은 DB URL인데요?**
A. 시연 안정성을 위해 우선 Supabase row를 가리키는 URI로 처리했고, 구조상 이 자리에 **IPFS CID만 넣으면 그대로 탈중앙 저장으로 확장**됩니다.

**Q. 블록체인이 없어도 되는 것 아닌가요? (DB만으로 충분하지 않나요?)**
A. DB는 관리자가 기록을 수정·삭제할 수 있어 분쟁 시 신뢰가 약합니다. "누가 먼저 소유권을 주장했는가", "언제 반환했는가"를 온체인에 남기면 누구나 Etherscan에서 검증 가능해 처리 과정의 투명성이 보장됩니다.

**Q. 관리자 권한은 어떻게 구분하나요?**
A. 시연 버전은 `ADMIN_EMAIL` 상수로 구분합니다. 실제 서비스에서는 role 테이블과 RLS 정책으로 확장할 수 있습니다.

**Q. 블록체인 기록이 실패하면 서비스가 멈추나요?**
A. 아니요. DB 처리와 온체인 기록을 try/catch로 분리해서, 블록체인 트랜잭션이 실패해도 DB 흐름은 정상 동작하고 화면에 "DB 성공 / 블록체인 실패"가 따로 표시됩니다.

**Q. 사용자가 거짓으로 소유권을 주장하면?**
A. 요청은 누구나 할 수 있지만 *반환 승인은 관리자만* 가능합니다(`onlyAdmin`). 요청 근거는 DB에, 요청 사실은 온체인 이벤트로 남아 사후 검증이 가능합니다.

**Q. 지갑 주소와 로그인 계정의 관계는?**
A. 로그인(신원/권한)은 Supabase Auth가, 온체인 트랜잭션 서명은 MetaMask 지갑이 담당합니다. 요청 시 요청자 지갑 주소를 함께 기록해 둡니다.
