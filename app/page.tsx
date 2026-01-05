import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-semibold">Spelling Bee Coach</h1>
        <p className="mt-2 text-gray-600">
          Import word lists, practice with voice prompts, and track progress.
        </p>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link className="rounded-2xl border p-5 hover:bg-gray-50" href="/sets">
            <div className="text-lg font-medium">Word Sets</div>
            <div className="text-sm text-gray-600 mt-1">Paste CSV word lists</div>
          </Link>

          <Link className="rounded-2xl border p-5 hover:bg-gray-50" href="/practice">
            <div className="text-lg font-medium">Practice</div>
            <div className="text-sm text-gray-600 mt-1">Bee-style spelling practice</div>
          </Link>

          <Link className="rounded-2xl border p-5 hover:bg-gray-50" href="/progress">
            <div className="text-lg font-medium">Progress</div>
            <div className="text-sm text-gray-600 mt-1">Accuracy + most missed</div>
          </Link>

          <div className="rounded-2xl border p-5 bg-gray-50">
            <div className="text-lg font-medium">How to start</div>
            <div className="text-sm text-gray-600 mt-1">
              Go to <b>Word Sets</b>, import a list, then open <b>Practice</b>.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
