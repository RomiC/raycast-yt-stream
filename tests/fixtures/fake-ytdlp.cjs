const mode = process.argv[2];

if (mode === "probe") {
  process.stdout.write("test-version");
} else if (mode === "batch") {
  process.stdout.write(
    `${JSON.stringify({ playlist_id: "first", id: "one", title: "First", live_status: "is_live" })}\n`,
  );
  setTimeout(
    () => process.stdout.write(`${JSON.stringify({ playlist_id: "second", id: "two", title: "Second" })}\n`),
    100,
  );
} else if (mode === "invalid") {
  process.stdout.write("not-json\n");
} else if (mode === "fail") {
  process.exitCode = 1;
} else {
  setInterval(() => {}, 1000);
}
