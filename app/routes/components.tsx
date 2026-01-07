import type { Route } from "./+types/components";
import { BoxInput } from "~/shared/ui/BoxInput";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "BoxInput 컴포넌트 데모" },
    { name: "description", content: "BoxInput 컴포넌트의 6가지 상태 확인" },
  ];
}

export default function ComponentsPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-[#222] mb-2">
          BoxInput 컴포넌트
        </h1>
        <p className="text-[#7d8487] mb-12">
          6가지 상태를 지원하는 입력 필드 컴포넌트
        </p>

        <div className="space-y-8">
          {/* Empty State */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-[#222] mb-2">
              1. Empty (기본 상태)
            </h2>
            <p className="text-sm text-[#7d8487] mb-4">
              비어있는 상태로, placeholder가 표시됩니다.
            </p>
            <BoxInput variant="empty" question="question" />
          </div>

          {/* Filled State */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-[#222] mb-2">
              2. Filled (값 입력됨)
            </h2>
            <p className="text-sm text-[#7d8487] mb-4">
              상단에 작은 라벨, 하단에 값이 표시됩니다.
            </p>
            <BoxInput variant="filled" question="question" answer="answer" />
          </div>

          {/* Selected State */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-[#222] mb-2">
              3. Selected (포커스/선택됨)
            </h2>
            <p className="text-sm text-[#7d8487] mb-4">
              검은색 테두리로 강조됩니다.
            </p>
            <BoxInput variant="selected" question="question" answer="answer" />
          </div>

          {/* Error State */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-[#222] mb-2">
              4. Error (에러 상태)
            </h2>
            <p className="text-sm text-[#7d8487] mb-4">
              빨간색 테두리와 하단에 에러 메시지가 표시됩니다.
            </p>
            <BoxInput
              variant="error"
              question="question"
              errorMessage="Enter an email"
            />
          </div>

          {/* Disabled State */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-[#222] mb-2">
              5. Disabled (비활성화)
            </h2>
            <p className="text-sm text-[#7d8487] mb-4">
              회색 배경으로 비활성화 상태를 나타냅니다.
            </p>
            <BoxInput variant="disabled" question="question" />
          </div>

          {/* Uneditable State */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-[#222] mb-2">
              6. Uneditable (읽기 전용)
            </h2>
            <p className="text-sm text-[#7d8487] mb-4">
              값 표시만 가능하고 편집할 수 없습니다.
            </p>
            <BoxInput
              variant="uneditable"
              question="question"
              answer="answer"
            />
          </div>

          {/* Icon 옵션 테스트 */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-[#222] mb-2">
              7. 아이콘 없음 (showIcon=false)
            </h2>
            <p className="text-sm text-[#7d8487] mb-4">
              검색 아이콘을 숨길 수 있습니다.
            </p>
            <BoxInput
              variant="filled"
              question="question"
              answer="answer"
              showIcon={false}
            />
          </div>
        </div>

        {/* 사용 예시 코드 */}
        <div className="mt-12 bg-[#222] text-white p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">사용 예시</h3>
          <pre className="text-sm overflow-x-auto">
            <code>{`import { BoxInput } from "~/shared/ui/BoxInput";

// Empty 상태
<BoxInput variant="empty" question="question" />

// Filled 상태
<BoxInput variant="filled" question="question" answer="answer" />

// Error 상태
<BoxInput
  variant="error"
  question="question"
  errorMessage="Enter an email"
/>`}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
