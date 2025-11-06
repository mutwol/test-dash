import { execSync } from "child_process";

function run(command) {
  try {
    execSync(command, { stdio: "inherit" });
  } catch (err) {
    console.error(`❌ Error running: ${command}`);
    process.exit(1);
  }
}

function autoCommit() {
  console.log("🔍 Checking for changes...");

  // Check if there are changes to commit
  const status = execSync("git status --porcelain").toString().trim();
  if (status === "") {
    console.log("No changes to commit.");
    return;
  }

  console.log("Committing generated files...");
  run("git add .");
  run('git commit -m "auto: update generated files"');

  // Optional: Push changes
  run("git push");

  console.log("Auto-commit and push completed!");
}

// Run your file generation first
// e.g. generateFiles();
autoCommit();
