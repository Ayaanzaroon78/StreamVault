export default function LoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-vault-bg text-white">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-vault-red" />
        <p className="font-heading text-xl">STREAMVAULT</p>
      </div>
    </main>
  );
}

